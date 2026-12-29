import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'node:crypto';
import { AppConfigService } from '../../config/app-config.service.js';
import { PrismaService } from '../../database/prisma/prisma.service.js';
import type { AuthenticatedUser, RequestContext } from '../../common/types/authenticated-user.js';
import { AuditService } from '../audit/audit.service.js';
import { PasswordService } from './password.service.js';
import { MailService } from './mail.service.js';
import type { RoleCode } from '../permissions/permissions.catalog.js';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  accessTtlSeconds: number;
  refreshTtlSeconds: number;
}

export interface AccessTokenPayload {
  sub: string;
  sid: string;
}

const INVALID_CREDENTIALS = 'E-mail ou senha inválidos';
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: AppConfigService,
    private readonly passwords: PasswordService,
    private readonly audit: AuditService,
    private readonly mail: MailService,
  ) {}

  async login(
    email: string,
    password: string,
    ctx: RequestContext,
  ): Promise<{ user: AuthenticatedUser; tokens: TokenPair }> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { role: { include: { permissions: { include: { permission: true } } } } },
    });

    // Mesma resposta para usuário inexistente, inativo ou senha errada (evita enumeração).
    if (!user || !user.isActive) {
      await this.audit.record({
        userId: user?.id,
        action: 'LOGIN',
        module: 'auth',
        result: 'FAILURE',
        justification: 'usuario_inexistente_ou_inativo',
        newValues: { email: normalizedEmail },
        context: ctx,
      });
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      await this.audit.record({
        userId: user.id,
        action: 'LOGIN',
        module: 'auth',
        result: 'DENIED',
        justification: 'conta_bloqueada_temporariamente',
        context: ctx,
      });
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    const valid = await this.passwords.verify(user.passwordHash, password);
    if (!valid) {
      await this.registerFailedAttempt(user.id, user.failedLoginAttempts, ctx);
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { failedLoginAttempts: 0, lockedUntil: null, lastLoginAt: new Date() },
    });

    const tokens = await this.createSession(user.id, ctx);
    await this.audit.record({
      userId: user.id,
      action: 'LOGIN',
      module: 'auth',
      result: 'SUCCESS',
      context: ctx,
    });

    return {
      user: this.toAuthenticatedUser(user, tokens.sessionId),
      tokens: tokens.pair,
    };
  }

  /** Rotaciona o refresh token. Reuso de token antigo revoga a sessão (possível roubo). */
  async refresh(refreshToken: string | undefined, ctx: RequestContext): Promise<TokenPair> {
    const parsed = this.parseRefreshToken(refreshToken);
    if (!parsed) throw new UnauthorizedException('Sessão inválida');

    const session = await this.prisma.session.findUnique({ where: { id: parsed.sessionId } });
    const now = new Date();
    if (!session || session.revokedAt || session.expiresAt <= now) {
      throw new UnauthorizedException('Sessão expirada');
    }

    if (session.refreshTokenHash !== sha256(parsed.secret)) {
      await this.prisma.session.update({ where: { id: session.id }, data: { revokedAt: now } });
      await this.audit.record({
        userId: session.userId,
        action: 'REFRESH_TOKEN_REUSE',
        module: 'auth',
        result: 'DENIED',
        context: ctx,
      });
      throw new UnauthorizedException('Sessão inválida');
    }

    const inactivityMs = this.config.get('SESSION_INACTIVITY_MINUTES') * 60_000;
    if (now.getTime() - session.lastActivityAt.getTime() > inactivityMs) {
      await this.prisma.session.update({ where: { id: session.id }, data: { revokedAt: now } });
      throw new UnauthorizedException('Sessão encerrada por inatividade');
    }

    const user = await this.prisma.user.findUnique({ where: { id: session.userId } });
    if (!user || !user.isActive) throw new UnauthorizedException('Sessão inválida');

    const newSecret = randomBytes(32).toString('base64url');
    await this.prisma.session.update({
      where: { id: session.id },
      data: { refreshTokenHash: sha256(newSecret), lastActivityAt: now },
    });
    return this.buildPair(user.id, session.id, newSecret);
  }

  async logout(sessionId: string, userId: string, ctx: RequestContext): Promise<void> {
    await this.prisma.session.updateMany({
      where: { id: sessionId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    await this.audit.record({
      userId,
      action: 'LOGOUT',
      module: 'auth',
      result: 'SUCCESS',
      context: ctx,
    });
  }

  /** Resolve o usuário a partir do JWT de acesso (usado pelo JwtAuthGuard). */
  async authenticate(payload: AccessTokenPayload): Promise<AuthenticatedUser> {
    const session = await this.prisma.session.findUnique({ where: { id: payload.sid } });
    const now = new Date();
    if (
      !session ||
      session.revokedAt ||
      session.expiresAt <= now ||
      session.userId !== payload.sub
    ) {
      throw new UnauthorizedException('Sessão inválida');
    }
    const inactivityMs = this.config.get('SESSION_INACTIVITY_MINUTES') * 60_000;
    if (now.getTime() - session.lastActivityAt.getTime() > inactivityMs) {
      throw new UnauthorizedException('Sessão encerrada por inatividade');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: { role: { include: { permissions: { include: { permission: true } } } } },
    });
    if (!user || !user.isActive) throw new UnauthorizedException('Sessão inválida');

    // Atualiza a atividade no máximo a cada minuto para evitar escrita a cada requisição.
    if (now.getTime() - session.lastActivityAt.getTime() > 60_000) {
      await this.prisma.session.update({
        where: { id: session.id },
        data: { lastActivityAt: now },
      });
    }
    return this.toAuthenticatedUser(user, session.id);
  }

  /** Sempre responde igual, exista ou não o e-mail. */
  async forgotPassword(email: string, ctx: RequestContext): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    if (!user || !user.isActive) return;

    const token = randomBytes(32).toString('base64url');
    const ttl = this.config.get('PASSWORD_RESET_TTL_MINUTES');
    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: sha256(token),
        expiresAt: new Date(Date.now() + ttl * 60_000),
      },
    });
    const link = `${this.config.get('FRONTEND_URL')}/recuperar-senha?token=${token}`;
    await this.mail.send({
      to: user.email,
      subject: 'SIGF — Recuperação de senha',
      text: `Use o link para redefinir sua senha (válido por ${ttl} minutos): ${link}`,
    });
    await this.audit.record({
      userId: user.id,
      action: 'PASSWORD_RESET_REQUESTED',
      module: 'auth',
      result: 'SUCCESS',
      context: ctx,
    });
  }

  async resetPassword(token: string, newPassword: string, ctx: RequestContext): Promise<void> {
    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash: sha256(token) },
    });
    if (!record || record.usedAt || record.expiresAt <= new Date()) {
      throw new UnauthorizedException('Token inválido ou expirado');
    }
    const passwordHash = await this.passwords.hash(newPassword);
    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash, failedLoginAttempts: 0, lockedUntil: null },
      }),
      this.prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: now } }),
      this.prisma.session.updateMany({
        where: { userId: record.userId, revokedAt: null },
        data: { revokedAt: now },
      }),
    ]);
    await this.audit.record({
      userId: record.userId,
      action: 'PASSWORD_RESET',
      module: 'auth',
      result: 'SUCCESS',
      context: ctx,
    });
  }

  // ---------------------------------------------------------------------------

  private async registerFailedAttempt(
    userId: string,
    current: number,
    ctx: RequestContext,
  ): Promise<void> {
    const attempts = current + 1;
    const max = this.config.get('LOGIN_MAX_ATTEMPTS');
    const lock = attempts >= max;
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        failedLoginAttempts: lock ? 0 : attempts,
        lockedUntil: lock
          ? new Date(Date.now() + this.config.get('LOGIN_LOCK_MINUTES') * 60_000)
          : undefined,
      },
    });
    await this.audit.record({
      userId,
      action: 'LOGIN',
      module: 'auth',
      result: 'FAILURE',
      justification: lock ? 'senha_incorreta_conta_bloqueada' : 'senha_incorreta',
      context: ctx,
    });
    if (lock) this.logger.warn(`Conta ${userId} bloqueada temporariamente`);
  }

  private async createSession(userId: string, ctx: RequestContext) {
    const secret = randomBytes(32).toString('base64url');
    const session = await this.prisma.session.create({
      data: {
        userId,
        refreshTokenHash: sha256(secret),
        ipAddress: ctx.ipAddress,
        userAgent: ctx.userAgent?.slice(0, 500),
        expiresAt: new Date(Date.now() + this.config.get('REFRESH_TOKEN_TTL_DAYS') * 86_400_000),
      },
    });
    return { sessionId: session.id, pair: await this.buildPair(userId, session.id, secret) };
  }

  private async buildPair(
    userId: string,
    sessionId: string,
    refreshSecret: string,
  ): Promise<TokenPair> {
    const accessTtlSeconds = this.config.get('JWT_ACCESS_TTL_SECONDS');
    const payload: AccessTokenPayload = { sub: userId, sid: sessionId };
    const accessToken = await this.jwt.signAsync(payload, { expiresIn: accessTtlSeconds });
    return {
      accessToken,
      refreshToken: `${sessionId}.${refreshSecret}`,
      accessTtlSeconds,
      refreshTtlSeconds: this.config.get('REFRESH_TOKEN_TTL_DAYS') * 86_400,
    };
  }

  private parseRefreshToken(token?: string): { sessionId: string; secret: string } | null {
    if (!token) return null;
    const [sessionId, secret] = token.split('.');
    if (!sessionId || !secret) return null;
    return { sessionId, secret };
  }

  private toAuthenticatedUser(
    user: {
      id: string;
      name: string;
      email: string;
      departmentId: string | null;
      driverId: string | null;
      role: { code: string; permissions: { permission: { code: string } }[] };
    },
    sessionId: string,
  ): AuthenticatedUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role.code as RoleCode,
      departmentId: user.departmentId,
      driverId: user.driverId,
      permissions: user.role.permissions.map((rp) => rp.permission.code),
      sessionId,
    };
  }
}
