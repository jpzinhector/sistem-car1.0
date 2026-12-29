import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function buildSwaggerDocument(app: INestApplication) {
  const options = new DocumentBuilder()
    .setTitle('SIGF — API')
    .setDescription('Sistema Integrado de Gestão de Frotas. Módulos de negócio em desenvolvimento.')
    .setVersion('0.1.0')
    .addBearerAuth()
    .addCookieAuth('sigf_access')
    .build();
  return SwaggerModule.createDocument(app, options);
}

/** Documentação interativa em /api/docs e JSON em /api/docs-json. */
export function setupSwagger(app: INestApplication): void {
  SwaggerModule.setup('api/docs', app, buildSwaggerDocument(app), {
    jsonDocumentUrl: 'api/docs-json',
  });
}
