# Banco de dados

> Modelo **proposto** — ver `docs/requisitos/PENDENCIAS.md`. Schema: `apps/backend/prisma/schema.prisma`. Diagrama: `docs/diagramas/ER_DIAGRAM.md`.

## Convenções

- PostgreSQL 17; Prisma 7. Tabelas e colunas em `snake_case` (`@@map`/`@map`).
- PK `uuid` (`gen_random_uuid()`); exceção: `audit_logs.id` é `bigserial`.
- Datas/horas em `timestamptz` (UTC); datas sem hora (`vencimento`, `despesa`) em `date`.
- Dinheiro `Decimal(12,2)`; litros `Decimal(10,3)`.
- **Sem exclusão física** de dados operacionais: `is_active`, `deactivated_at`, `canceled_at`, status.
- Dados pessoais (LGPD): CPF de motoristas, e-mail e nome de usuários; sem CNH.

## Tabelas

| Domínio      | Tabelas                                                                                  |
| ------------ | ---------------------------------------------------------------------------------------- |
| Acesso       | `users`, `roles`, `permissions`, `role_permissions`, `sessions`, `password_reset_tokens` |
| Cadastros    | `departments`, `drivers`, `vehicles`                                                     |
| Operação     | `trips`, `driver_authorizations`, `fueling_authorizations`, `fuelings`, `maintenances`   |
| Financeiro   | `expenses`, `expense_categories`                                                         |
| Documentação | `documents`, `fines`, `attachments`                                                      |
| Transversal  | `audit_logs`, `notifications`                                                            |

## Pontos de atenção

- **Despesas**: `expenses.source` (`FUELING`/`MAINTENANCE`/`OTHER`) mantém a origem; `fueling_id` e `maintenance_id` são únicos para impedir duplicidade. Registro, autorização e pagamento são distintos (`registered_by`, `authorized_by`, `paid_by`).
- **Manutenção**: concluir (`COMPLETED`) não libera o veículo; a liberação é explícita (`vehicle_released_by_id/at`).
- **Multas**: `driver_id` é opcional e nunca preenchido automaticamente.
- **Tokens**: apenas hashes são armazenados (`refresh_token_hash`, `token_hash`).
- **Sem número de patrimônio**, CNH, posto, tipo de combustível, preço/litro ou odômetro no abastecimento (não exigidos).

## Migrations

`apps/backend/prisma/migrations/20261220000000_init/migration.sql` foi gerada com `prisma migrate diff` e complementada com índices parciais, `CHECK`s e trigger de auditoria.

> [!NOTE]
> A migration foi **aplicada com sucesso em um PostgreSQL 17 real** (Docker) e as regras foram verificadas manualmente: o índice `trips_one_open_per_vehicle` rejeita a segunda viagem aberta do mesmo veículo, o `CHECK` rejeita quilometragem final menor que a inicial, e o trigger bloqueia `UPDATE` e `DELETE` em `audit_logs`. O seed criou 4 perfis, 37 permissões e 83 vínculos. Os demais `CHECK`s (valores não negativos, período da autorização, coerência da origem da despesa) foram aplicados, mas não exercitados individualmente.

## Comandos

```bash
npm run db:generate   # gera o cliente Prisma
npm run db:deploy     # aplica migrations existentes
npm run db:migrate    # cria/aplica migration em desenvolvimento
npm run db:seed       # perfis, permissões (+ admin fictício se SEED_ADMIN_* definido)
npm run db:reset-admin # sincroniza o admin com SEED_ADMIN_* do .env e desbloqueia a conta
```

## Backup (proposta — não implementado)

Backup diário automático (RDS automated backups / AWS Backup) com cópia separada; metas RPO 24 h e RTO 8 h. Testar restauração periodicamente.
