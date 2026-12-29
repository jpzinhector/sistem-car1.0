import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { validateUpload } from './file-validation.js';

// Assinaturas mínimas (magic bytes) — nenhum arquivo real é utilizado.
const PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489',
  'hex',
);
const PDF = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n');

describe('validateUpload', () => {
  it('aceita PNG válido', async () => {
    await expect(validateUpload(PNG, 'comprovante.png')).resolves.toMatchObject({
      mimeType: 'image/png',
    });
  });

  it('aceita PDF válido', async () => {
    await expect(validateUpload(PDF, 'nota.pdf')).resolves.toMatchObject({
      mimeType: 'application/pdf',
    });
  });

  it('rejeita arquivo vazio', async () => {
    await expect(validateUpload(Buffer.alloc(0), 'a.pdf')).rejects.toThrow(BadRequestException);
  });

  it('rejeita arquivo acima do limite', async () => {
    await expect(validateUpload(PDF, 'a.pdf', 10)).rejects.toThrow(/limite/);
  });

  it('rejeita conteúdo não permitido, mesmo com extensão permitida', async () => {
    await expect(validateUpload(Buffer.from('MZ executavel'), 'virus.pdf')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rejeita extensão que não corresponde ao conteúdo', async () => {
    await expect(validateUpload(PNG, 'imagem.pdf')).rejects.toThrow(/extensão/);
  });
});
