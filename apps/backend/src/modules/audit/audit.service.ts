import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma/prisma.service.js';
import type { RequestContext } from '../../common/types/authenticated-user.js';

export interface AuditEntry {
  userId?: string | null;
  action: string;
  module: string;
  entityType?: string;
  entityId?: string;
  oldValues?: unknown;
  newValues?: unknown;
  justification?: string;
  result: 'SUCCESS' | 'FAILURE' | 'DENIED';
  context?: RequestContext;
}

/**
 * Registro de auditoria (somente inserção). Não há métodos de update/delete
 * por design; a imutabilidade também é reforçada por trigger no banco.
 */
@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async record(entry: AuditEntry): Promise<void> {
    await this.prisma.auditLog.create({
      data: {
        userId: entry.userId ?? null,
        action: entry.action,
        module: entry.module,
        entityType: entry.entityType,
        entityId: entry.entityId,
        oldValues: (entry.oldValues ?? undefined) as never,
        newValues: (entry.newValues ?? undefined) as never,
        justification: entry.justification,
        result: entry.result,
        ipAddress: entry.context?.ipAddress,
        userAgent: entry.context?.userAgent?.slice(0, 500),
      },
    });
  }
}
