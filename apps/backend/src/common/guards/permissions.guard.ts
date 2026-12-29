import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import { PERMISSIONS_KEY } from '../decorators/require-permissions.decorator.js';
import type { AuthenticatedUser } from '../types/authenticated-user.js';

/**
 * Autorização baseada em permissões (RBAC). Executa após o JwtAuthGuard.
 * Rotas sem @RequirePermissions exigem apenas autenticação.
 * A restrição por secretaria é aplicada nos services (ver common/utils/data-scope.ts).
 */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, targets)) {
      return true;
    }

    const required = this.reflector.getAllAndOverride<string[] | undefined>(
      PERMISSIONS_KEY,
      targets,
    );
    if (!required || required.length === 0) {
      return true;
    }

    const user = context.switchToHttp().getRequest<{ user?: AuthenticatedUser }>().user;
    const granted = new Set(user?.permissions ?? []);
    const allowed = required.every((permission) => granted.has(permission));

    if (!allowed) {
      throw new ForbiddenException('Você não possui permissão para executar esta operação');
    }
    return true;
  }
}
