# SIGF — Sistema Integrado de Gestão de Frotas

Sistema web para gestão integrada da frota de veículos de uma prefeitura municipal. Monólito modular em monorepo: **frontend** Next.js e **backend** NestJS, com PostgreSQL.

> **Estado atual: fundação técnica.** Estão prontos: estrutura do monorepo, autenticação (login, refresh, logout, recuperação de senha), RBAC, schema do banco, Swagger, layout do painel e testes iniciais. **Os módulos de negócio (veículos, motoristas, viagens, abastecimentos, manutenções, financeiro, etc.) ainda NÃO estão implementados** — suas telas exibem "Módulo em desenvolvimento".

## Tecnologias

| Camada   | Tecnologia                                                                                                            |
| -------- | --------------------------------------------------------------------------------------------------------------------- |
| Frontend | Next.js 16.5 (App Router), React 19.3, TypeScript, Tailwind CSS 4.3, React Hook Form, Zod 4, TanStack Query, Recharts |
| Backend  | NestJS 12.7, TypeScript, Prisma 7.10, JWT, Swagger/OpenAPI, class-validator                                           |
| Banco    | PostgreSQL 17                                                                                                         |
| Testes   | Vitest (ver `docs/arquitetura/TECHNICAL_DECISIONS.md`, ADR-005)                                                       |
| Infra    | Docker, Docker Compose (AWS futura)                                                                                   |

## Pré-requisitos

- Node.js ≥ 24 (`.nvmrc`) e npm ≥ 11
- Docker + Docker Compose (para o PostgreSQL local) — ou um PostgreSQL 17 próprio

## Instalação e execução local

```bash
# 1. dependências (gera também o cliente Prisma)
npm install

# 2. variáveis de ambiente
cp .env.example .env          # Windows: copy .env.example .env
node scripts/generate-secret.mjs   # use a saída em JWT_ACCESS_SECRET no .env
# edite POSTGRES_PASSWORD (e a mesma senha em DATABASE_URL)

# 3. banco de dados
npm run docker:db             # sobe só o PostgreSQL
npm run db:deploy             # aplica as migrations
npm run db:seed               # perfis e permissões
#   (opcional) defina SEED_ADMIN_EMAIL e SEED_ADMIN_PASSWORD no .env antes do seed
#   para criar um administrador principal FICTÍCIO de desenvolvimento
#   sem acesso (senha divergente ou conta bloqueada)? npm run db:reset-admin

# 4. aplicação (backend + frontend)
npm run dev
```

| Serviço  | URL                                 |
| -------- | ----------------------------------- |
| Frontend | http://localhost:3000               |
| API      | http://localhost:3333/api/v1        |
| Swagger  | http://localhost:3333/api/docs      |
| Health   | http://localhost:3333/api/v1/health |

## Tudo em Docker

```bash
npm run docker:up      # sobe postgres + backend + frontend (build das imagens)
npm run docker:logs
npm run docker:down    # encerra (dados preservados no volume sigf_pgdata)
```

Com o backend em container, aplique migrations e seed pelo host (`npm run db:deploy` e `npm run db:seed`, com `DATABASE_URL` apontando para `localhost`). Para apagar os dados: `docker compose down -v`.

> [!NOTE]
> **Validado** (Docker 29 / Compose v5, Windows): PostgreSQL com healthcheck, migration inicial aplicada, seed, imagens do backend e do frontend construídas e os 3 containers em execução (health `ok`, Swagger e tela de login acessíveis). O backend em container **não aplica migrations sozinho** — rode `npm run db:deploy` e `npm run db:seed` pelo host. O primeiro build das imagens pode levar vários minutos.

## Comandos úteis

| Comando                            | Descrição                                  |
| ---------------------------------- | ------------------------------------------ |
| `npm run dev`                      | backend e frontend em modo desenvolvimento |
| `npm run build`                    | build de backend e frontend                |
| `npm run lint`                     | ESLint nos dois apps                       |
| `npm run typecheck`                | verificação de tipos                       |
| `npm test`                         | testes unitários (backend e frontend)      |
| `npm run test:e2e -w apps/backend` | testes de integração HTTP (sem banco)      |
| `npm run format` / `format:check`  | Prettier                                   |
| `npm run db:migrate`               | cria/aplica migration em desenvolvimento   |

## Estrutura

```
apps/backend    API NestJS (src/common, config, database, modules, shared; prisma/)
apps/frontend   Next.js (src/app, components, features, lib, constants, types…)
docs/           requisitos, arquitetura, diagramas (Mermaid), banco-de-dados, api
infrastructure/ docker/ (Dockerfiles) e aws/ (reservado)
scripts/        utilitários
```

## Segurança

- Cadastro público **desabilitado**; contas são criadas por administradores.
- Senhas com argon2id; JWT curto + refresh rotativo (hash no banco); cookies `httpOnly`.
- Bloqueio temporário após tentativas inválidas; tentativas de login auditadas.
- Permissões e escopo por secretaria validados **no backend**.
- `.env` nunca é versionado; use apenas valores fictícios em desenvolvimento.

## Documentação

- [PRD](docs/requisitos/PRD.md) · [Pendências](docs/requisitos/PENDENCIAS.md)
- [Arquitetura](docs/arquitetura/ARCHITECTURE.md) · [Decisões técnicas](docs/arquitetura/TECHNICAL_DECISIONS.md)
- [Casos de uso](docs/diagramas/USE_CASES.md) · [ER](docs/diagramas/ER_DIAGRAM.md) · [Arquitetura do sistema](docs/diagramas/SYSTEM_ARCHITECTURE.md)
- [Banco de dados](docs/banco-de-dados/DATABASE.md) · [Guia da API](docs/api/API_GUIDE.md)

## Próximos passos

Implementar os módulos um a um, conforme o PRD e após resolver as [pendências](docs/requisitos/PENDENCIAS.md): usuários e secretarias → veículos e motoristas → viagens e autorizações → abastecimentos → manutenções → financeiro → documentos e multas → dashboard, relatórios e notificações.
