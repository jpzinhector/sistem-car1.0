import { Injectable, Logger } from '@nestjs/common';

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
}

/**
 * Envio de e-mail. Nesta fase só existe o driver "log" (não envia nada de fato).
 * O provedor real (SES/SMTP) está pendente — ver docs/requisitos/PENDENCIAS.md.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  send(message: MailMessage): Promise<void> {
    // Não registra o corpo (contém token de redefinição).
    this.logger.log(
      `[mail:log] para=${message.to} assunto="${message.subject}" (envio real não configurado)`,
    );
    return Promise.resolve();
  }
}
