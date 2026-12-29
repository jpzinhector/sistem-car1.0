import { defineConfig } from 'prisma/config';

// Prisma 7 não carrega o .env automaticamente. Em desenvolvimento, carregamos
// o .env da raiz do monorepo (se existir) usando o recurso nativo do Node.js.
for (const file of ['../../.env', '.env']) {
  try {
    process.loadEnvFile(file);
  } catch {
    // arquivo ausente: variáveis devem vir do ambiente (Docker/CI)
  }
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // Placeholder permite `prisma generate`/`validate` sem banco disponível.
    url:
      process.env.DATABASE_URL ?? 'postgresql://placeholder:placeholder@localhost:5432/placeholder',
  },
});
