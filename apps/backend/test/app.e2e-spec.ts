import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Variáveis mínimas, definidas ANTES de carregar o AppModule. Valores fictícios.
process.env.DATABASE_URL = 'postgresql://teste:teste@localhost:5432/teste';
process.env.JWT_ACCESS_SECRET = 'segredo-de-teste-com-mais-de-32-caracteres!!';

const { AppModule } = await import('../src/app.module.js');
const { PrismaService } = await import('../src/database/prisma/prisma.service.js');
const { buildSwaggerDocument } = await import('../src/swagger.js');

/** Teste de integração da camada HTTP SEM banco de dados (Prisma substituído por stub). */
describe('API (sem banco)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue({ isHealthy: async () => false })
      .compile();
    app = moduleRef.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health é público e reporta banco indisponível com 503', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/health');
    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({ status: 'degraded', database: 'down' });
  });

  it('GET /auth/me exige autenticação (401 no formato padronizado)', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body).toMatchObject({ statusCode: 401, path: '/api/v1/auth/me' });
    expect(res.headers['x-request-id']).toBeTruthy();
  });

  it('GET /roles exige autenticação', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/roles');
    expect(res.status).toBe(401);
  });

  it('rejeita token inválido', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer token-invalido');
    expect(res.status).toBe(401);
  });

  it('POST /auth/login valida o corpo (400 com detalhes)', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'nao-e-email' });
    expect(res.status).toBe(400);
    expect(res.body.details).toBeInstanceOf(Array);
  });

  it('gera o documento OpenAPI com as rotas de autenticação', () => {
    const doc = buildSwaggerDocument(app);
    expect(Object.keys(doc.paths)).toEqual(
      expect.arrayContaining([
        '/api/v1/auth/login',
        '/api/v1/auth/me',
        '/api/v1/health',
        '/api/v1/roles',
      ]),
    );
  });
});
