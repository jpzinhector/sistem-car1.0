# Diagrama de arquitetura do sistema

> Status: proposto. Itens marcados "(futuro)" **não existem** ainda.

## Componentes (ambiente local)

```mermaid
flowchart LR
  U["Usuário (navegador)"] -->|HTTP :3000| FE["Frontend Next.js"]
  U -->|"HTTP :3333 /api/v1 (cookies httpOnly)"| BE["Backend NestJS"]
  FE -.->|"proxy.ts: redireciona sem cookie"| U
  BE -->|"Prisma + adapter-pg"| DB[("PostgreSQL 17")]
  BE -->|"driver log (e-mail não enviado)"| MAIL["Mail (futuro: SES/SMTP)"]
  BE -.->|futuro| FS["Armazenamento de arquivos (local/S3)"]
  BE -.->|futuro| Q["Fila BullMQ + Redis"]
```

## Pipeline de uma requisição

```mermaid
flowchart TD
  R["Requisição"] --> RID["RequestIdMiddleware"]
  RID --> TH["ThrottlerGuard"]
  TH --> JWT["JwtAuthGuard: valida JWT e sessão"]
  JWT --> PG["PermissionsGuard: RBAC"]
  PG --> VP["ValidationPipe: DTO"]
  VP --> C["Controller"]
  C --> S["Service: regras + escopo por secretaria"]
  S --> P["PrismaService"]
  P --> DB[("PostgreSQL")]
  S --> A["AuditService"]
  C -->|erro| EF["AllExceptionsFilter: formato padronizado"]
```

## Implantação futura na AWS (proposta, nada provisionado)

```mermaid
flowchart LR
  Internet --> ALB["Application Load Balancer"]
  ALB --> FE["Frontend (container)"]
  ALB --> BE["Backend (container)"]
  BE --> RDS[("RDS PostgreSQL")]
  BE --> S3["S3 (anexos)"]
  BE --> SES["SES (e-mail)"]
  RDS --> BK["AWS Backup: diário + cópia em outra região/conta"]
```
