import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../database/prisma/prisma.service.js';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator.js';
import { Permission as P } from '../permissions/permissions.catalog.js';

@ApiTags('roles')
@ApiBearerAuth()
@ApiCookieAuth('sigf_access')
@Controller('roles')
export class RolesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @RequirePermissions(P.ROLES_READ)
  @ApiOperation({ summary: 'Lista os perfis e suas permissões' })
  async list() {
    const roles = await this.prisma.role.findMany({
      orderBy: { code: 'asc' },
      include: { permissions: { include: { permission: { select: { code: true } } } } },
    });
    return roles.map((role) => ({
      id: role.id,
      code: role.code,
      name: role.name,
      description: role.description,
      permissions: role.permissions.map((rp) => rp.permission.code).sort(),
    }));
  }
}
