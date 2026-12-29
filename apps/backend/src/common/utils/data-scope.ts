import { ForbiddenException } from '@nestjs/common';
import { ROLE_SCOPE } from '../../modules/permissions/permissions.catalog.js';
import type { AuthenticatedUser } from '../types/authenticated-user.js';

/**
 * Filtro de secretaria a ser aplicado nas consultas dos services.
 * - Perfis globais: sem restrição (undefined).
 * - Gestor: somente a própria secretaria.
 * - Motorista: dados próprios — cada módulo aplica o filtro por driverId.
 *
 * Retorna um objeto compatível com `where: { departmentId }` do Prisma.
 */
export function buildDepartmentScope(user: AuthenticatedUser): { departmentId?: string } {
  const scope = ROLE_SCOPE[user.role];
  if (scope === 'GLOBAL') {
    return {};
  }
  if (!user.departmentId) {
    throw new ForbiddenException('Usuário sem secretaria vinculada');
  }
  return { departmentId: user.departmentId };
}

/** Verifica se o usuário pode acessar um registro de determinada secretaria. */
export function assertDepartmentAccess(user: AuthenticatedUser, departmentId: string): void {
  if (ROLE_SCOPE[user.role] === 'GLOBAL') {
    return;
  }
  if (user.departmentId !== departmentId) {
    throw new ForbiddenException('Acesso restrito aos dados da sua secretaria');
  }
}
