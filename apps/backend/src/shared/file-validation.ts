import { BadRequestException } from '@nestjs/common';
import { fileTypeFromBuffer } from 'file-type';

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/** Tipos permitidos (PRD 8): PDF, JPG, JPEG e PNG — validados pelo conteúdo real. */
const ALLOWED: Record<string, string[]> = {
  'application/pdf': ['pdf'],
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
};

export interface ValidatedFile {
  mimeType: string;
  extension: string;
  sizeBytes: number;
}

/**
 * Valida tamanho, extensão declarada e tipo real (magic bytes) do arquivo.
 * Nunca confie em Content-Type enviado pelo cliente.
 */
export async function validateUpload(
  buffer: Buffer,
  originalName: string,
  maxBytes: number = MAX_UPLOAD_BYTES,
): Promise<ValidatedFile> {
  if (buffer.length === 0) throw new BadRequestException('Arquivo vazio');
  if (buffer.length > maxBytes) {
    throw new BadRequestException(
      `Arquivo excede o limite de ${Math.floor(maxBytes / 1024 / 1024)} MB`,
    );
  }

  const detected = await fileTypeFromBuffer(buffer);
  const allowedExtensions = detected ? ALLOWED[detected.mime] : undefined;
  if (!detected || !allowedExtensions) {
    throw new BadRequestException('Formato não permitido. Envie PDF, JPG, JPEG ou PNG');
  }

  const declared = originalName.split('.').pop()?.toLowerCase() ?? '';
  if (!allowedExtensions.includes(declared)) {
    throw new BadRequestException('A extensão do arquivo não corresponde ao seu conteúdo');
  }

  return { mimeType: detected.mime, extension: declared, sizeBytes: buffer.length };
}
