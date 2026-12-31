import { hash, verify } from 'argon2';
import type { PrismaClient } from '../src/generated/prisma/client.js';

const ADMIN_ROLE = 'SUPER_ADMIN';
/** Mesmos limites da redefinição de senha pela API (ver auth.dto.ts). */
const PASSWORD_MIN = 10;
const PASSWORD_MAX = 128;

export interface AdminCredentials {
  email: string;
  password: string;
}

/** Lê e valida SEED_ADMIN_*. As mensagens de erro nunca incluem os valores. */
export function readAdminCredentials(env: NodeJS.ProcessEnv): AdminCredentials | null {
  // Mesma normalização de e-mail usada no login (AuthService).
  const email = env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = env.SEED_ADMIN_PASSWORD;
  if (!email && !password) return null;
  if (!email || !password) {
    throw new Error('Defina SEED_ADMIN_EMAIL e SEED_ADMIN_PASSWORD juntos no .env');
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('SEED_ADMIN_EMAIL não é um e-mail válido');
  }
  if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
    throw new Error(
      `SEED_ADMIN_PASSWORD deve ter entre ${PASSWORD_MIN} e ${PASSWORD_MAX} caracteres`,
    );
  }
  return { email, password };
}

/**
 * Cria o administrador se não existir. Uma conta existente nunca é alterada aqui
 * (o seed não pode desfazer uma troca de senha); os avisos retornados dizem por
 * que as credenciais do .env não funcionariam no login.
 */
export async function ensureAdmin(
  prisma: PrismaClient,
  { email, password }: AdminCredentials,
): Promise<{ created: boolean; warnings: string[] }> {
  const existing = await prisma.user.findUnique({ where: { email }, include: { role: true } });
  if (!existing) {
    const role = await prisma.role.findUniqueOrThrow({ where: { code: ADMIN_ROLE } });
    await prisma.user.create({
      data: {
        name: 'Administrador (seed)',
        email,
        passwordHash: await hash(password),
        roleId: role.id,
      },
    });
    return { created: true, warnings: [] };
  }

  const warnings: string[] = [];
  if (!(await verify(existing.passwordHash, password).catch(() => false))) {
    warnings.push('a senha da conta é diferente de SEED_ADMIN_PASSWORD');
  }
  if (existing.lockedUntil && existing.lockedUntil > new Date()) {
    warnings.push(
      `a conta está bloqueada por tentativas incorretas até ${existing.lockedUntil.toLocaleString('pt-BR')}`,
    );
  }
  if (!existing.isActive) warnings.push('a conta está desativada');
  if (existing.role.code !== ADMIN_ROLE) warnings.push(`a conta não possui o perfil ${ADMIN_ROLE}`);
  return { created: false, warnings };
}

/**
 * Recuperação explícita: sincroniza a conta com o .env, desbloqueia, reativa,
 * garante o perfil, encerra as sessões abertas e registra em auditoria.
 */
export async function resetAdmin(
  prisma: PrismaClient,
  { email, password }: AdminCredentials,
): Promise<void> {
  const passwordHash = await hash(password);
  await prisma.$transaction(async (tx) => {
    const role = await tx.role.findUniqueOrThrow({ where: { code: ADMIN_ROLE } });
    const user = await tx.user.upsert({
      where: { email },
      update: {
        passwordHash,
        roleId: role.id,
        isActive: true,
        deactivatedAt: null,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
      create: { name: 'Administrador (seed)', email, passwordHash, roleId: role.id },
    });
    const now = new Date();
    await tx.session.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: now },
    });
    // Links de recuperação pendentes não podem sobrescrever a nova senha.
    await tx.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: now },
    });
    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'ADMIN_RESET',
        module: 'auth',
        entityType: 'User',
        entityId: user.id,
        justification: 'comando_db_reset_admin',
        result: 'SUCCESS',
      },
    });
  });
}
