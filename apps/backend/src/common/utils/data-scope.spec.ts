import { ForbiddenException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import type { AuthenticatedUser } from '../types/authenticated-user.js';
import { assertDepartmentAccess, buildDepartmentScope } from './data-scope.js';

const user = (overrides: Partial<AuthenticatedUser>): AuthenticatedUser => ({
  id: 'u1',
  name: 'Teste',
  email: 'teste@exemplo.test',
  role: 'DEPARTMENT_MANAGER',
  departmentId: 'dep-a',
  driverId: null,
  permissions: [],
  sessionId: 's1',
  ...overrides,
});

describe('data-scope', () => {
  it('perfis globais não têm restrição de secretaria', () => {
    expect(buildDepartmentScope(user({ role: 'FLEET_ADMIN', departmentId: null }))).toEqual({});
    expect(buildDepartmentScope(user({ role: 'SUPER_ADMIN', departmentId: null }))).toEqual({});
  });

  it('gestor é restrito à própria secretaria', () => {
    expect(buildDepartmentScope(user({}))).toEqual({ departmentId: 'dep-a' });
  });

  it('gestor sem secretaria é negado', () => {
    expect(() => buildDepartmentScope(user({ departmentId: null }))).toThrow(ForbiddenException);
  });

  it('assertDepartmentAccess bloqueia outra secretaria e libera a própria', () => {
    expect(() => assertDepartmentAccess(user({}), 'dep-b')).toThrow(ForbiddenException);
    expect(() => assertDepartmentAccess(user({}), 'dep-a')).not.toThrow();
    expect(() => assertDepartmentAccess(user({ role: 'FLEET_ADMIN' }), 'dep-b')).not.toThrow();
  });
});
