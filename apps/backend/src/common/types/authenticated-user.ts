import type { RoleCode } from '../../modules/permissions/permissions.catalog.js';

/** Usuário autenticado anexado à requisição pelo JwtAuthGuard. */
export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: RoleCode;
  departmentId: string | null;
  driverId: string | null;
  permissions: readonly string[];
  sessionId: string;
}

/** Contexto da requisição usado em auditoria. */
export interface RequestContext {
  ipAddress?: string;
  userAgent?: string;
}
