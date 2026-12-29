# Casos de uso

> Derivados do PRD (seções 6 e 7). Implementados nesta fase: apenas **autenticação** (UC-01, UC-02).

```mermaid
flowchart LR
  SA(["Administrador principal"])
  FA(["Administrador da frota"])
  GM(["Gestor de secretaria"])
  DR(["Motorista"])

  subgraph Acesso
    UC1["UC-01 Entrar / sair"]
    UC2["UC-02 Recuperar senha"]
    UC3["UC-03 Gerenciar usuários e permissões"]
  end
  subgraph Cadastros
    UC4["UC-04 Gerenciar veículos"]
    UC5["UC-05 Gerenciar motoristas"]
    UC6["UC-06 Gerenciar secretarias"]
  end
  subgraph Operação
    UC7["UC-07 Registrar saída e retorno"]
    UC8["UC-08 Solicitar/aprovar uso intersecretarial"]
    UC9["UC-09 Confirmar autorização intersecretarial"]
    UC10["UC-10 Registrar abastecimento"]
    UC11["UC-11 Conferir abastecimento"]
    UC12["UC-12 Solicitar manutenção"]
    UC13["UC-13 Autorizar/gerenciar manutenção e liberar veículo"]
    UC14["UC-14 Informar ocorrência"]
  end
  subgraph Gestão
    UC15["UC-15 Gerenciar despesas"]
    UC16["UC-16 Gerenciar documentos e multas"]
    UC17["UC-17 Consultar dashboard e relatórios"]
    UC18["UC-18 Consultar auditoria"]
  end

  SA --> UC3
  SA --> UC1
  FA --> UC1
  GM --> UC1
  DR --> UC1
  SA --> UC2
  FA --> UC4
  FA --> UC5
  FA --> UC7
  FA --> UC9
  FA --> UC11
  FA --> UC13
  FA --> UC15
  FA --> UC16
  FA --> UC18
  FA --> UC17
  SA --> UC6
  GM --> UC5
  GM --> UC8
  GM --> UC12
  GM --> UC17
  DR --> UC10
  DR --> UC14
```

## Observações

- O motorista **não** registra saída/retorno nesta versão.
- O gestor enxerga apenas a própria secretaria; o motorista, apenas seus dados.
- A matriz exata de permissões está em `apps/backend/src/modules/permissions/permissions.catalog.ts` (proposta).
- O administrador principal possui todas as permissões (inclusive as da frota); quem pode _criar secretarias_ não foi explicitado no PRD (ver PENDENCIAS).
