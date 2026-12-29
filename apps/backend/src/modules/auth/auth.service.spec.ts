import { UnauthorizedException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { AuthService } from './auth.service.js';

function setup(userOverrides: Record<string, unknown> | null) {
  const user = userOverrides && {
    id: 'u1',
    name: 'Fulano',
    email: 'fulano@exemplo.test',
    passwordHash: 'hash',
    isActive: true,
    failedLoginAttempts: 0,
    lockedUntil: null,
    departmentId: null,
    driverId: null,
    role: { code: 'SUPER_ADMIN', permissions: [] },
    ...userOverrides,
  };
  const prisma = {
    user: { findUnique: vi.fn().mockResolvedValue(user), update: vi.fn().mockResolvedValue({}) },
    session: { create: vi.fn().mockResolvedValue({ id: 's1' }) },
  };
  const jwt = { signAsync: vi.fn().mockResolvedValue('jwt') };
  const config = {
    get: vi.fn(
      (key: string) =>
        ({
          LOGIN_MAX_ATTEMPTS: 3,
          LOGIN_LOCK_MINUTES: 15,
          JWT_ACCESS_TTL_SECONDS: 900,
          REFRESH_TOKEN_TTL_DAYS: 7,
        })[key],
    ),
  };
  const passwords = { verify: vi.fn() };
  const audit = { record: vi.fn().mockResolvedValue(undefined) };
  const mail = { send: vi.fn() };
  const service = new AuthService(
    prisma as never,
    jwt as never,
    config as never,
    passwords as never,
    audit as never,
    mail as never,
  );
  return { service, prisma, passwords, audit };
}

const ctx = { ipAddress: '127.0.0.1', userAgent: 'vitest' };

describe('AuthService.login', () => {
  it('rejeita usuário inexistente com mensagem genérica e audita a falha', async () => {
    const { service, audit } = setup(null);
    await expect(service.login('x@y.test', 'senha', ctx)).rejects.toThrow(UnauthorizedException);
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'LOGIN', result: 'FAILURE' }),
    );
  });

  it('rejeita usuário inativo', async () => {
    const { service } = setup({ isActive: false });
    await expect(service.login('fulano@exemplo.test', 'senha', ctx)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('incrementa tentativas em senha incorreta', async () => {
    const { service, prisma, passwords } = setup({});
    passwords.verify.mockResolvedValue(false);
    await expect(service.login('fulano@exemplo.test', 'errada', ctx)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ failedLoginAttempts: 1 }) }),
    );
  });

  it('bloqueia temporariamente ao atingir o limite de tentativas', async () => {
    const { service, prisma, passwords } = setup({ failedLoginAttempts: 2 });
    passwords.verify.mockResolvedValue(false);
    await expect(service.login('fulano@exemplo.test', 'errada', ctx)).rejects.toThrow(
      UnauthorizedException,
    );
    const data = prisma.user.update.mock.calls[0][0].data;
    expect(data.lockedUntil).toBeInstanceOf(Date);
  });

  it('nega login de conta bloqueada sem verificar a senha', async () => {
    const { service, passwords, audit } = setup({ lockedUntil: new Date(Date.now() + 60_000) });
    await expect(service.login('fulano@exemplo.test', 'certa', ctx)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(passwords.verify).not.toHaveBeenCalled();
    expect(audit.record).toHaveBeenCalledWith(expect.objectContaining({ result: 'DENIED' }));
  });

  it('autentica com sucesso, zera tentativas e cria sessão', async () => {
    const { service, prisma, passwords } = setup({ failedLoginAttempts: 2 });
    passwords.verify.mockResolvedValue(true);
    const result = await service.login('FULANO@exemplo.test', 'certa', ctx);
    expect(result.user.role).toBe('SUPER_ADMIN');
    expect(result.tokens.refreshToken.startsWith('s1.')).toBe(true);
    expect(prisma.session.create).toHaveBeenCalled();
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ failedLoginAttempts: 0, lockedUntil: null }),
      }),
    );
  });
});
