# Decisões técnicas (ADRs)

Todas as decisões abaixo são **propostas — aguardando validação**, salvo indicação contrária.

## ADR-001 — Monólito modular em monorepo com npm workspaces

**Contexto:** exigência de monólito modular; pnpm não instalado.
**Decisão:** npm workspaces (`apps/backend`, `apps/frontend`); sem Turborepo/Nx por ora.
**Consequências:** simples; podem-se adicionar ferramentas de cache de build depois.

## ADR-002 — Raiz do projeto é o próprio workspace

O PRD sugere `gestao-frota/`; como o workspace já é a raiz do projeto, o conteúdo ficou direto em `sistemas_car/`.

## ADR-003 — Versões

Node 24, TypeScript **~6.0** (a 7.x existe, mas `typescript-eslint` e ferramentas só suportam < 6.1), Next.js 16.5, React 19.3, Tailwind 4.3, NestJS 12.7, Prisma **7.10.1** (Prisma 8 está em RC e foi evitado), PostgreSQL 17, Zod 4.

## ADR-004 — Prisma 7

Gerador `prisma-client` ESM com saída em `src/generated/prisma`, URL do banco em `prisma.config.ts` e adaptador `@prisma/adapter-pg` em runtime.

## ADR-005 — Vitest no lugar de Jest _(desvio do requisito)_

**Contexto:** o PRD pede Jest; NestJS 12 é somente ESM e seu scaffold oficial usa Vitest. Jest com ESM exige modo experimental.
**Decisão:** Vitest no backend e no frontend (API compatível: `describe/it/expect`, `vi.fn`).
**Pendente de confirmação** (ver PENDENCIAS #17).

## ADR-006 — ESLint em vez de oxlint

O scaffold do Nest 12 trazia oxlint; foi substituído por ESLint 10 + typescript-eslint, conforme o requisito. Também foram removidos `@nestjs/observe` e `@nestjs/mau` (telemetria/serviços externos de terceiros, fora do escopo sem autorização).

## ADR-007 — `proxy.ts` em vez de `middleware.ts`

O Next.js 16 renomeou a convenção `middleware` para `proxy`. O arquivo `src/proxy.ts` cumpre o papel pedido. Ele é só conveniência de navegação; a segurança real está no backend.

## ADR-008 — Autenticação

E-mail + senha (argon2id); JWT de acesso curto (15 min) + refresh token rotativo guardado apenas como hash na tabela `sessions`; cookies `httpOnly`, `SameSite=Lax`, `Secure` em produção; cabeçalho Bearer também aceito. Reuso de refresh token revoga a sessão. Bloqueio temporário após tentativas falhas; todas as tentativas de login são auditadas; resposta idêntica para usuário inexistente/senha errada.

## ADR-009 — Autorização

RBAC (perfil → permissões `recurso:ação`) + escopo por secretaria aplicado nos services. Guards globais na ordem: throttler → JWT → permissões.

## ADR-010 — Validação e erros

DTOs `class-validator` com `whitelist` e `forbidNonWhitelisted`; Zod no frontend e nas variáveis de ambiente. Filtro global devolve `{ statusCode, error, message, details?, path, timestamp, requestId }` sem vazar detalhes internos.

## ADR-011 — Banco de dados

UUID como PK; `Decimal(12,2)` para dinheiro; `timestamptz`; sem exclusão física operacional. Regras que o Prisma não expressa foram adicionadas à migration em SQL: índice único parcial (uma viagem aberta por veículo), `CHECK`s e trigger que bloqueia `UPDATE/DELETE` em `audit_logs`.

## ADR-012 — Arquivos

Metadados em `attachments`, conteúdo fora do banco. Validação por _magic bytes_ (`file-type`), extensão coerente e limite de 10 MB (`shared/file-validation.ts`). **Ainda não há endpoint de upload nem driver de armazenamento** (S3 previsto).

## ADR-013 — Processamento em segundo plano

Previsto BullMQ + Redis; **não instalado**.
