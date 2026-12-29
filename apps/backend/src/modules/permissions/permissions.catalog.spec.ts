import { describe, expect, it } from 'vitest';
import {
  ALL_PERMISSIONS,
  Permission,
  ROLE_PERMISSIONS,
  ROLE_SCOPE,
} from './permissions.catalog.js';

describe('catálogo de permissões', () => {
  it('só os administradores principais possuem permissões de gestão de usuários privilegiados', () => {
    expect(ROLE_PERMISSIONS.SUPER_ADMIN).toContain(Permission.USERS_MANAGE_PRIVILEGED);
    expect(ROLE_PERMISSIONS.FLEET_ADMIN).not.toContain(Permission.USERS_MANAGE_PRIVILEGED);
    expect(ROLE_PERMISSIONS.DEPARTMENT_MANAGER).not.toContain(Permission.USERS_MANAGE_PRIVILEGED);
    expect(ROLE_PERMISSIONS.DRIVER).not.toContain(Permission.USERS_MANAGE_PRIVILEGED);
  });

  it('administrador principal possui todas as permissões', () => {
    expect(new Set(ROLE_PERMISSIONS.SUPER_ADMIN)).toEqual(new Set(ALL_PERMISSIONS));
  });

  it('motorista não gerencia usuários, veículos, despesas, manutenções nem viagens', () => {
    const forbidden = [
      Permission.USERS_MANAGE,
      Permission.VEHICLES_MANAGE,
      Permission.FINANCE_MANAGE,
      Permission.MAINTENANCE_MANAGE,
      Permission.MAINTENANCE_REQUEST,
      Permission.TRIPS_MANAGE,
    ];
    forbidden.forEach((p) => expect(ROLE_PERMISSIONS.DRIVER).not.toContain(p));
  });

  it('gestor não realiza aprovações finais da frota', () => {
    const gestor = ROLE_PERMISSIONS.DEPARTMENT_MANAGER;
    expect(gestor).toContain(Permission.MAINTENANCE_REQUEST);
    expect(gestor).not.toContain(Permission.MAINTENANCE_MANAGE);
    expect(gestor).not.toContain(Permission.DRIVER_AUTHORIZATIONS_CONFIRM);
    expect(gestor).not.toContain(Permission.FUELING_REVIEW);
  });

  it('administrador da frota confirma autorizações e libera veículos', () => {
    expect(ROLE_PERMISSIONS.FLEET_ADMIN).toContain(Permission.DRIVER_AUTHORIZATIONS_CONFIRM);
    expect(ROLE_PERMISSIONS.FLEET_ADMIN).toContain(Permission.MAINTENANCE_RELEASE_VEHICLE);
  });

  it('define escopo de dados para cada perfil', () => {
    expect(ROLE_SCOPE).toEqual({
      SUPER_ADMIN: 'GLOBAL',
      FLEET_ADMIN: 'GLOBAL',
      DEPARTMENT_MANAGER: 'DEPARTMENT',
      DRIVER: 'OWN',
    });
  });

  it('não há permissões duplicadas e todas seguem o formato recurso:ação', () => {
    expect(new Set(ALL_PERMISSIONS).size).toBe(ALL_PERMISSIONS.length);
    ALL_PERMISSIONS.forEach((p) => expect(p).toMatch(/^[a-z-]+:[a-z-]+$/));
  });
});
