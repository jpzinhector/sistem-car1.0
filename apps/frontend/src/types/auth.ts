export type RoleCode = 'SUPER_ADMIN' | 'FLEET_ADMIN' | 'DEPARTMENT_MANAGER' | 'DRIVER';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: RoleCode;
  departmentId: string | null;
  permissions: string[];
}

export const ROLE_LABELS: Record<RoleCode, string> = {
  SUPER_ADMIN: 'Administrador principal',
  FLEET_ADMIN: 'Administrador da frota',
  DEPARTMENT_MANAGER: 'Gestor de secretaria',
  DRIVER: 'Motorista',
};
