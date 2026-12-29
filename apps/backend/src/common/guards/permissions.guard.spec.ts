import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { describe, expect, it } from 'vitest';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import { PERMISSIONS_KEY } from '../decorators/require-permissions.decorator.js';
import { PermissionsGuard } from './permissions.guard.js';

function contextWith(
  metadata: Record<string, unknown>,
  permissions: string[] = [],
): ExecutionContext {
  const handler = () => undefined;
  class Controller {}
  const reflector = new Reflector();
  Object.entries(metadata).forEach(([key, value]) => Reflect.defineMetadata(key, value, handler));
  void reflector;
  return {
    getHandler: () => handler,
    getClass: () => Controller,
    switchToHttp: () => ({ getRequest: () => ({ user: { permissions } }) }),
  } as unknown as ExecutionContext;
}

describe('PermissionsGuard', () => {
  const guard = new PermissionsGuard(new Reflector());

  it('libera rotas públicas', () => {
    expect(guard.canActivate(contextWith({ [IS_PUBLIC_KEY]: true }))).toBe(true);
  });

  it('libera rotas sem permissões exigidas (apenas autenticação)', () => {
    expect(guard.canActivate(contextWith({}, []))).toBe(true);
  });

  it('libera quando o usuário possui todas as permissões', () => {
    const ctx = contextWith({ [PERMISSIONS_KEY]: ['vehicles:read', 'vehicles:manage'] }, [
      'vehicles:read',
      'vehicles:manage',
    ]);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('nega quando falta qualquer permissão', () => {
    const ctx = contextWith({ [PERMISSIONS_KEY]: ['vehicles:read', 'vehicles:manage'] }, [
      'vehicles:read',
    ]);
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('nega quando não há usuário na requisição', () => {
    const ctx = contextWith({ [PERMISSIONS_KEY]: ['vehicles:read'] });
    (ctx.switchToHttp as () => unknown) = () => ({ getRequest: () => ({}) });
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });
});
