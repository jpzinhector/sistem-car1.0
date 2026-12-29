import { describe, expect, it } from 'vitest';
import { forgotPasswordSchema, loginSchema } from './schemas';

describe('loginSchema', () => {
  it('aceita credenciais bem formadas', () => {
    expect(loginSchema.safeParse({ email: 'a@b.test', password: 'x' }).success).toBe(true);
  });

  it('rejeita e-mail inválido', () => {
    const result = loginSchema.safeParse({ email: 'invalido', password: 'x' });
    expect(result.success).toBe(false);
  });

  it('exige senha', () => {
    const result = loginSchema.safeParse({ email: 'a@b.test', password: '' });
    expect(result.success).toBe(false);
  });
});

describe('forgotPasswordSchema', () => {
  it('valida o e-mail', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'a@b.test' }).success).toBe(true);
    expect(forgotPasswordSchema.safeParse({ email: '' }).success).toBe(false);
  });
});
