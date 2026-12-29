import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { Public } from '../../common/decorators/public.decorator.js';
import { PrismaService } from '../../database/prisma/prisma.service.js';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Verifica a disponibilidade da API e do banco de dados' })
  async check(@Res({ passthrough: true }) res: Response) {
    const database = await this.prisma.isHealthy();
    if (!database) res.status(HttpStatus.SERVICE_UNAVAILABLE);
    return {
      status: database ? 'ok' : 'degraded',
      database: database ? 'up' : 'down',
      timestamp: new Date().toISOString(),
    };
  }
}
