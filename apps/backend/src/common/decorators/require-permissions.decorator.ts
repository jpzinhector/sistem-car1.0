import { SetMetadata } from '@nestjs/common';
import type { Permission } from '../../modules/permissions/permissions.catalog.js';

export const PERMISSIONS_KEY = 'sigf:permissions';

/** Exige que o usuário possua TODAS as permissões informadas. */
export const RequirePermissions = (...permissions: Permission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
