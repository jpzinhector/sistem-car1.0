import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../database/prisma/prisma.service.js';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator.js';
import { Permission as P } from './permissions.catalog.js';

@ApiTags('roles')
@ApiBearerAuth()
@ApiCookieAuth('sigf_access')
@Controller()
export class PermissionsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('permissions')
  @RequirePermissions(P.ROLES_READ)
  @ApiOperation({ summary: 'Lista o catálogo de permissões' })
  listPermissions() {
    return this.prisma.permission.findMany({ orderBy: [{ module: 'asc' }, { code: 'asc' }] });
  }
}
