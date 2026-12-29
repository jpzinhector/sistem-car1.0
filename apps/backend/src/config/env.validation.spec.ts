import { describe, expect, it } from 'vitest';
import { validateEnv } from './env.validation.js';

const valid = {
  DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
  JWT_ACCESS_SECRET: 'x'.repeat(32),
};

describe('validateEnv', () => {
  it('aplica valores padrão', () => {
    const env = validateEnv(valid);
    expect(env.PORT).toBe(3333);
    expect(env.LOGIN_MAX_ATTEMPTS).toBe(5);
    expect(env.CORS_ORIGINS).toEqual(['http://localhost:3000']);
    expect(env.COOKIE_SECURE).toBe(false);
  });

  it('separa as origens de CORS por vírgula', () => {
    expect(
      validateEnv({ ...valid, CORS_ORIGINS: 'https://a.test, https://b.test' }).CORS_ORIGINS,
    ).toEqual(['https://a.test', 'https://b.test']);
  });

  it('falha sem DATABASE_URL', () => {
    expect(() => validateEnv({ JWT_ACCESS_SECRET: 'x'.repeat(32) })).toThrow(/DATABASE_URL/);
  });

  it('rejeita segredo JWT curto', () => {
    expect(() => validateEnv({ ...valid, JWT_ACCESS_SECRET: 'curto' })).toThrow(
      /JWT_ACCESS_SECRET/,
    );
  });
});
