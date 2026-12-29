# Guia da API

Base: `http://localhost:3333/api/v1` · Swagger UI: `http://localhost:3333/api/docs` · OpenAPI JSON: `/api/docs-json`
(habilitado por `SWAGGER_ENABLED=true`; desabilite em produção).

## Autenticação

`POST /auth/login` define os cookies `httpOnly` `sigf_access` (15 min) e `sigf_refresh` (7 dias, caminho `/api/v1/auth`) e também devolve o `accessToken` (use `Authorization: Bearer <token>` em clientes sem cookies, como o Swagger). Renove com `POST /auth/refresh`.

## Endpoints implementados

| Método | Rota                     | Acesso                                                           |
| ------ | ------------------------ | ---------------------------------------------------------------- |
| GET    | `/health`                | público                                                          |
| POST   | `/auth/login`            | público (limite 10/min)                                          |
| POST   | `/auth/refresh`          | cookie de refresh                                                |
| POST   | `/auth/logout`           | autenticado                                                      |
| GET    | `/auth/me`               | autenticado                                                      |
| POST   | `/auth/forgot-password`  | público; resposta sempre igual; **e-mail não é enviado de fato** |
| POST   | `/auth/reset-password`   | público (token)                                                  |
| GET    | `/roles`, `/permissions` | `roles:read`                                                     |

Todos os demais módulos (veículos, motoristas, viagens, etc.) **não têm endpoints ainda**.

## Formato de erro

```json
{
  "statusCode": 400,
  "error": "BAD_REQUEST",
  "message": "Dados de entrada inválidos",
  "details": ["email must be an email"],
  "path": "/api/v1/auth/login",
  "timestamp": "2026-12-20T17:00:00.000Z",
  "requestId": "…"
}
```

O `requestId` também vem no cabeçalho `x-request-id`.

## Convenções

- Prefixo `/api/v1`; JSON; nomes de campos em `camelCase`.
- Permissões no formato `recurso:ação` (`@RequirePermissions`); escopo por secretaria aplicado nos services.
- Entradas validadas por DTOs (campos desconhecidos são rejeitados).
- Upload: PDF/JPG/JPEG/PNG até 10 MB, validado por conteúdo (endpoint ainda não existe).
