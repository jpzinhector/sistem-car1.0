/**
 * Catálogo de permissões e matriz perfil → permissões (PROPOSTA inicial).
 *
 * Fonte única de verdade usada pelo seed do banco e pelos guards.
 * A matriz reflete as responsabilidades descritas no PRD (seção 6).
 * Ajustes devem ser registrados em docs/requisitos/PENDENCIAS.md.
 */

export const RoleCode = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  FLEET_ADMIN: 'FLEET_ADMIN',
  DEPARTMENT_MANAGER: 'DEPARTMENT_MANAGER',
  DRIVER: 'DRIVER',
} as const;
export type RoleCode = (typeof RoleCode)[keyof typeof RoleCode];

export const ROLE_LABELS: Record<RoleCode, string> = {
  SUPER_ADMIN: 'Administrador principal',
  FLEET_ADMIN: 'Administrador da frota',
  DEPARTMENT_MANAGER: 'Gestor de secretaria',
  DRIVER: 'Motorista',
};

/** Permissões no formato `<recurso>:<ação>`. */
export const Permission = {
  USERS_READ: 'users:read',
  USERS_MANAGE: 'users:manage',
  /** Criar administradores e gestores (exclusivo do administrador principal). */
  USERS_MANAGE_PRIVILEGED: 'users:manage-privileged',
  /** Cadastrar/convidar usuários motoristas da própria secretaria. */
  USERS_INVITE_DRIVER: 'users:invite-driver',
  ROLES_READ: 'roles:read',
  ROLES_MANAGE: 'roles:manage',

  DEPARTMENTS_READ: 'departments:read',
  DEPARTMENTS_MANAGE: 'departments:manage',

  VEHICLES_READ: 'vehicles:read',
  VEHICLES_MANAGE: 'vehicles:manage',

  DRIVERS_READ: 'drivers:read',
  DRIVERS_MANAGE: 'drivers:manage',

  TRIPS_READ: 'trips:read',
  /** Registrar saída e retorno (administrador da frota). */
  TRIPS_MANAGE: 'trips:manage',
  /** Motorista informa ocorrências durante a utilização. */
  TRIPS_REPORT_OCCURRENCE: 'trips:report-occurrence',

  DRIVER_AUTHORIZATIONS_READ: 'driver-authorizations:read',
  DRIVER_AUTHORIZATIONS_REQUEST: 'driver-authorizations:request',
  DRIVER_AUTHORIZATIONS_APPROVE: 'driver-authorizations:approve',
  DRIVER_AUTHORIZATIONS_CONFIRM: 'driver-authorizations:confirm',

  FUELING_READ: 'fueling:read',
  FUELING_CREATE: 'fueling:create',
  FUELING_REVIEW: 'fueling:review',
  FUELING_AUTHORIZATIONS_MANAGE: 'fueling-authorizations:manage',

  MAINTENANCE_READ: 'maintenance:read',
  MAINTENANCE_REQUEST: 'maintenance:request',
  MAINTENANCE_MANAGE: 'maintenance:manage',
  MAINTENANCE_RELEASE_VEHICLE: 'maintenance:release-vehicle',

  FINANCE_READ: 'finance:read',
  FINANCE_MANAGE: 'finance:manage',

  DOCUMENTS_READ: 'documents:read',
  DOCUMENTS_MANAGE: 'documents:manage',

  FINES_READ: 'fines:read',
  FINES_MANAGE: 'fines:manage',

  AUDIT_READ: 'audit:read',
  DASHBOARD_READ: 'dashboard:read',
  REPORTS_READ: 'reports:read',
  NOTIFICATIONS_READ: 'notifications:read',
} as const;
export type Permission = (typeof Permission)[keyof typeof Permission];

export const ALL_PERMISSIONS: readonly Permission[] = Object.values(Permission);

/**
 * Escopo de dados aplicado pelo backend:
 * - GLOBAL: todas as secretarias.
 * - DEPARTMENT: somente a secretaria do usuário.
 * - OWN: somente registros vinculados ao próprio motorista.
 */
export type DataScope = 'GLOBAL' | 'DEPARTMENT' | 'OWN';

export const ROLE_SCOPE: Record<RoleCode, DataScope> = {
  SUPER_ADMIN: 'GLOBAL',
  FLEET_ADMIN: 'GLOBAL',
  DEPARTMENT_MANAGER: 'DEPARTMENT',
  DRIVER: 'OWN',
};

const P = Permission;

export const ROLE_PERMISSIONS: Record<RoleCode, readonly Permission[]> = {
  SUPER_ADMIN: ALL_PERMISSIONS,

  FLEET_ADMIN: [
    P.USERS_READ,
    P.DEPARTMENTS_READ,
    P.VEHICLES_READ,
    P.VEHICLES_MANAGE,
    P.DRIVERS_READ,
    P.DRIVERS_MANAGE,
    P.TRIPS_READ,
    P.TRIPS_MANAGE,
    P.DRIVER_AUTHORIZATIONS_READ,
    P.DRIVER_AUTHORIZATIONS_CONFIRM,
    P.FUELING_READ,
    P.FUELING_REVIEW,
    P.FUELING_AUTHORIZATIONS_MANAGE,
    P.MAINTENANCE_READ,
    P.MAINTENANCE_MANAGE,
    P.MAINTENANCE_RELEASE_VEHICLE,
    P.FINANCE_READ,
    P.FINANCE_MANAGE,
    P.DOCUMENTS_READ,
    P.DOCUMENTS_MANAGE,
    P.FINES_READ,
    P.FINES_MANAGE,
    P.AUDIT_READ,
    P.DASHBOARD_READ,
    P.REPORTS_READ,
    P.NOTIFICATIONS_READ,
  ],

  DEPARTMENT_MANAGER: [
    P.USERS_INVITE_DRIVER,
    P.DEPARTMENTS_READ,
    P.VEHICLES_READ,
    P.DRIVERS_READ,
    P.DRIVERS_MANAGE,
    P.TRIPS_READ,
    P.DRIVER_AUTHORIZATIONS_READ,
    P.DRIVER_AUTHORIZATIONS_REQUEST,
    P.DRIVER_AUTHORIZATIONS_APPROVE,
    P.MAINTENANCE_READ,
    P.MAINTENANCE_REQUEST,
    P.DASHBOARD_READ,
    P.REPORTS_READ,
    P.NOTIFICATIONS_READ,
  ],

  DRIVER: [
    P.VEHICLES_READ,
    P.TRIPS_READ,
    P.TRIPS_REPORT_OCCURRENCE,
    P.FUELING_READ,
    P.FUELING_CREATE,
    P.NOTIFICATIONS_READ,
  ],
};
