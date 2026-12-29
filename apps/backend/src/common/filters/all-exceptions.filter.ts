import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

/** Formato padronizado de erro retornado pela API. */
export interface ApiErrorBody {
  statusCode: number;
  error: string;
  message: string;
  details?: unknown;
  path: string;
  timestamp: string;
  requestId?: string;
}

const PRISMA_ERROR_MAP: Record<string, { status: number; message: string }> = {
  P2002: { status: HttpStatus.CONFLICT, message: 'Registro duplicado: valor já cadastrado' },
  P2003: { status: HttpStatus.CONFLICT, message: 'Operação viola um relacionamento existente' },
  P2025: { status: HttpStatus.NOT_FOUND, message: 'Registro não encontrado' },
};

function isPrismaKnownError(error: unknown): error is { code: string; meta?: unknown } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as { code: unknown }).code === 'string' &&
    /^P\d{4}$/.test((error as { code: string }).code)
  );
}

/**
 * Filtro global: converte qualquer exceção no formato ApiErrorBody,
 * sem vazar detalhes internos (stack, SQL) para o cliente.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request & { requestId?: string }>();
    const response = ctx.getResponse<Response>();

    let status: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Erro interno do servidor';
    let details: unknown;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        message = body;
      } else if (typeof body === 'object' && body !== null) {
        const raw = (body as { message?: unknown }).message;
        if (Array.isArray(raw)) {
          message = 'Dados de entrada inválidos';
          details = raw;
        } else if (typeof raw === 'string') {
          message = raw;
        }
      }
    } else if (isPrismaKnownError(exception) && PRISMA_ERROR_MAP[exception.code]) {
      const mapped = PRISMA_ERROR_MAP[exception.code];
      status = mapped.status;
      message = mapped.message;
    }

    if (status >= 500) {
      this.logger.error(
        `${request.method} ${request.url} [${request.requestId ?? '-'}]`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const payload: ApiErrorBody = {
      statusCode: status,
      error: HttpStatus[status] ?? 'ERROR',
      message,
      ...(details !== undefined ? { details } : {}),
      path: request.url,
      timestamp: new Date().toISOString(),
      requestId: request.requestId,
    };

    response.status(status).json(payload);
  }
}
