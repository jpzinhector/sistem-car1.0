# AWS (futuro)

**Nada foi provisionado e nenhuma credencial AWS existe no repositório.** Esta pasta é reservada para a infraestrutura como código (ex.: Terraform/CDK) quando houver autorização.

Alvo proposto: containers (ECS Fargate) atrás de um ALB, RDS PostgreSQL com backups automáticos e cópia separada, S3 para anexos, SES para e-mail, CloudWatch para logs, Secrets Manager para segredos. Metas: RPO 24 h, RTO 8 h. Ver `docs/diagramas/SYSTEM_ARCHITECTURE.md`.
