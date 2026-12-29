# Arquitetura do SIGF

> Status: **proposta inicial** — aguardando validação do solicitante.

## Visão geral

Monólito modular em monorepo (npm workspaces): um frontend Next.js e uma API NestJS, com PostgreSQL. Sem microsserviços nesta fase.

```
sistemas_car/
├── apps/
│   ├── backend/    API NestJS + Prisma
│   └── frontend/   Next.js (App Router)
├── docs/           documentação
├── infrastructure/ docker/ e aws/
├── scripts/
└── docker-compose.yml
```

## Backend (`apps/backend/src`)

| Pasta               | Responsabilidade                                                                                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `common/`           | decorators (`@Public`, `@RequirePermissions`, `@CurrentUser`), guards (JWT, permissões), filtro global de erros, middleware de request-id, utilitários de escopo |
| `config/`           | variáveis de ambiente validadas com Zod (falha rápida)                                                                                                           |
| `database/prisma/`  | `PrismaService` — único ponto de acesso ao banco                                                                                                                 |
| `modules/`          | um módulo NestJS por domínio                                                                                                                                     |
| `shared/`           | utilitários transversais (validação de upload)                                                                                                                   |
| `generated/prisma/` | cliente Prisma gerado (não versionado)                                                                                                                           |

Regra: **controller** recebe a requisição e delega; **service** concentra regras de negócio e consultas ao banco do módulo; DTOs com `class-validator` protegem as entradas.

### Estado dos módulos

| Módulo                                                                                                                                        | Estado                                                                             |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `auth`                                                                                                                                        | login, refresh rotativo, logout, `me`, recuperação de senha (e-mail em modo `log`) |
| `audit`                                                                                                                                       | serviço de registro (somente inserção); usado por auth                             |
| `roles`, `permissions`                                                                                                                        | listagem de perfis e permissões                                                    |
| `health`                                                                                                                                      | verificação da API e do banco                                                      |
| `users`, `vehicles`, `drivers`, `departments`, `trips`, `fueling`, `maintenance`, `finance`, `documents`, `fines`, `reports`, `notifications` | **apenas módulo vazio registrado — regras de negócio NÃO implementadas**           |

## Autenticação e autorização

1. `ThrottlerGuard` (limite de requisições) →
2. `JwtAuthGuard` (cookie httpOnly `sigf_access` ou `Authorization: Bearer`; valida sessão ativa no banco) →
3. `PermissionsGuard` (RBAC via `@RequirePermissions`).

Escopo por secretaria: `ROLE_SCOPE` (`GLOBAL`, `DEPARTMENT`, `OWN`) e helpers em `common/utils/data-scope.ts`, que os **services** devem aplicar nas consultas. A matriz perfil → permissões fica em `modules/permissions/permissions.catalog.ts` (fonte única, usada também no seed).

## Frontend (`apps/frontend/src`)

`app/` (rotas `(auth)` e `(dashboard)`), `components/` (`ui`, `layout`, `shared`, …), `features/<domínio>/`, `lib/`, `services/`, `hooks/`, `types/`, `constants/`, `proxy.ts`. As páginas dos módulos de negócio exibem apenas "Módulo em desenvolvimento" — sem dados fictícios.

## Requisitos não funcionais (metas, não garantias)

Responsivo; 20–50 usuários simultâneos; respostas ≤ 3 s (relatórios simples ≤ 5 s); uploads ≤ 10 MB (PDF/JPG/JPEG/PNG, validados por conteúdo); backup diário com cópia separada; RPO 24 h / RTO 8 h. Itens de infraestrutura/backup **não estão implementados** — ver `infrastructure/aws/README.md`.
