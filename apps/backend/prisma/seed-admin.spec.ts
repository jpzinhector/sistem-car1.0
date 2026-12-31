import { hash, verify } from 'argon2';
import { describe, expect, it, vi } from 'vitest';
import { ensureAdmin, readAdminCredentials, resetAdmin } from './seed-admin.js';

const credentials = { email: 'admin@exemplo.test', password: 'senha-de-teste' };

function setup(user: Record<string, unknown> | null) {
  const prisma = {
    role: { findUniqueOrThrow: vi.fn().mockResolvedValue({ id: 'r1' }) },
    user: {
      findUnique: vi.fn().mockResolvedValue(user),
      create: vi.fn(),
      update: vi.fn(),
      upsert: vi.fn().mockResolvedValue({ id: 'u1' }),
    },
    session: { updateMany: vi.fn() },
    passwordResetToken: { updateMany: vi.fn() },
    auditLog: { create: vi.fn() },
    $transaction: vi.fn((run: (tx: unknown) => unknown) => run(prisma)),
  };
  return prisma;
}

describe('readAdminCredentials', () => {
  it('normaliza o e-mail como no login', () => {
    const env = { SEED_ADMIN_EMAIL: ' Admin@Exemplo.test ', SEED_ADMIN_PASSWORD: 'senha-de-teste' };
    expect(readAdminCredentials(env)).toEqual(credentials);
  });

  it('retorna null quando nada foi definido', () => {
    expect(readAdminCredentials({ SEED_ADMIN_EMAIL: '', SEED_ADMIN_PASSWORD: '' })).toBeNull();
  });

  it('rejeita configuração incompleta', () => {
    expect(() => readAdminCredentials({ SEED_ADMIN_EMAIL: 'a@b.test' })).toThrow('juntos');
  });

  it('rejeita senha curta sem expor o valor', () => {
    const read = () =>
      readAdminCredentials({ SEED_ADMIN_EMAIL: 'a@b.test', SEED_ADMIN_PASSWORD: 'xyz123' });
    expect(read).toThrow('entre 10 e 128');
    expect(read).not.toThrow('xyz123');
  });
});

describe('ensureAdmin', () => {
  it('cria o administrador com hash argon2 quando não existe', async () => {
    const prisma = setup(null);
    expect((await ensureAdmin(prisma as never, credentials)).created).toBe(true);
    const { data } = prisma.user.create.mock.calls[0][0];
    expect(data.roleId).toBe('r1');
    expect(await verify(data.passwordHash, credentials.password)).toBe(true);
  });

  it('não altera nem avisa quando a conta existente está correta', async () => {
    const prisma = setup({
      passwordHash: await hash(credentials.password),
      isActive: true,
      lockedUntil: null,
      role: { code: 'SUPER_ADMIN' },
    });
    expect(await ensureAdmin(prisma as never, credentials)).toEqual({
      created: false,
      warnings: [],
    });
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('avisa sobre senha divergente, bloqueio, desativação e perfil sem alterar a conta', async () => {
    const prisma = setup({
      passwordHash: await hash('outra-senha'),
      isActive: false,
      lockedUntil: new Date(Date.now() + 60_000),
      role: { code: 'DRIVER' },
    });
    const { warnings } = await ensureAdmin(prisma as never, credentials);
    expect(warnings).toHaveLength(4);
    expect(warnings.join()).not.toContain(credentials.password);
    expect(prisma.user.update).not.toHaveBeenCalled();
    expect(prisma.user.upsert).not.toHaveBeenCalled();
  });
});

describe('resetAdmin', () => {
  it('sincroniza a senha, desbloqueia, revoga sessões e audita', async () => {
    const prisma = setup(null);
    await resetAdmin(prisma as never, credentials);
    const { update } = prisma.user.upsert.mock.calls[0][0];
    expect(await verify(update.passwordHash, credentials.password)).toBe(true);
    expect(update).toMatchObject({
      roleId: 'r1',
      isActive: true,
      failedLoginAttempts: 0,
      lockedUntil: null,
    });
    expect(prisma.session.updateMany).toHaveBeenCalled();
    expect(prisma.passwordResetToken.updateMany).toHaveBeenCalled();
    expect(prisma.auditLog.create).toHaveBeenCalled();
  });
});
