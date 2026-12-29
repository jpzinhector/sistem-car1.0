# Diagrama entidade-relacionamento

> Modelo **proposto**. Fonte: `apps/backend/prisma/schema.prisma`. Campos de auditoria/cancelamento omitidos por legibilidade.

```mermaid
erDiagram
  ROLE ||--o{ USER : "perfil"
  ROLE ||--o{ ROLE_PERMISSION : ""
  PERMISSION ||--o{ ROLE_PERMISSION : ""
  DEPARTMENT ||--o{ USER : "lotação"
  DEPARTMENT ||--o{ DRIVER : "origem"
  DEPARTMENT ||--o{ VEHICLE : "responsável"
  USER |o--o| DRIVER : "vínculo opcional"
  USER ||--o{ SESSION : ""
  USER ||--o{ PASSWORD_RESET_TOKEN : ""
  USER ||--o{ AUDIT_LOG : "autor"
  USER ||--o{ NOTIFICATION : "destinatário"

  VEHICLE ||--o{ TRIP : ""
  DRIVER ||--o{ TRIP : ""
  VEHICLE ||--o{ DRIVER_AUTHORIZATION : ""
  DRIVER ||--o{ DRIVER_AUTHORIZATION : ""
  DRIVER_AUTHORIZATION |o--o{ TRIP : "uso intersecretarial"

  FUELING_AUTHORIZATION |o--o{ FUELING : "ordem reutilizável"
  VEHICLE ||--o{ FUELING : ""
  DRIVER ||--o{ FUELING : ""
  VEHICLE ||--o{ MAINTENANCE : ""
  VEHICLE ||--o{ EXPENSE : ""
  FUELING |o--o| EXPENSE : "origem"
  MAINTENANCE |o--o| EXPENSE : "origem"
  EXPENSE_CATEGORY |o--o{ EXPENSE : ""
  VEHICLE ||--o{ DOCUMENT : ""
  MAINTENANCE |o--o{ DOCUMENT : ""
  VEHICLE ||--o{ FINE : ""
  DRIVER |o--o{ FINE : "se identificado"
  ATTACHMENT |o--o| FUELING : "comprovante"
  ATTACHMENT |o--o| MAINTENANCE : "NF/OS"
  ATTACHMENT |o--o| EXPENSE : "comprovante"
  ATTACHMENT |o--o| DOCUMENT : "arquivo"
  ATTACHMENT |o--o| FINE : "notificação"

  USER { uuid id PK
    string email UK
    uuid role_id FK
    uuid department_id FK
    uuid driver_id FK }
  DEPARTMENT { uuid id PK
    string name UK
    string acronym UK
    uuid manager_id FK }
  DRIVER { uuid id PK
    string cpf UK
    uuid department_id FK
    boolean is_active }
  VEHICLE { uuid id PK
    string plate UK
    string renavam UK
    enum type
    enum status
    uuid department_id FK }
  TRIP { uuid id PK
    uuid vehicle_id FK
    uuid driver_id FK
    enum status
    int initial_odometer_km
    int final_odometer_km }
  EXPENSE { uuid id PK
    enum source
    uuid fueling_id UK
    uuid maintenance_id UK
    decimal amount
    enum status }
  AUDIT_LOG { bigint id PK
    uuid user_id FK
    string action
    string module
    enum result }
```

## Regras garantidas no banco

- `trips_one_open_per_vehicle`: índice único parcial — no máximo uma viagem `OPEN` por veículo.
- `CHECK` de quilometragem final ≥ inicial, período de autorização válido, valores não negativos e coerência da origem da despesa.
- Trigger `audit_logs_immutable`: bloqueia `UPDATE`/`DELETE` em auditoria.

## Regras ainda **não** garantidas (a implementar nos services)

Transições de status, situação do veículo acompanhando eventos, validade da autorização intersecretarial, escopo por secretaria.
