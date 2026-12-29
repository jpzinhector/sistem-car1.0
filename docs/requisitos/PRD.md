# PRD — SIGF · Sistema Integrado de Gestão de Frotas

> **Versão:** 0.1 (rascunho inicial) · **Data:** 2026-12-19
> **Situação do documento:** em elaboração — nenhum item deste PRD está aprovado formalmente.

## Legenda de status

| Status | Significado |
|---|---|
| **Definido pelo solicitante** | Requisito descrito explicitamente pelo solicitante no prompt de construção. Não foi alterado. |
| **Proposto — aguardando validação** | Interpretação, detalhamento ou escolha de modelagem feita pela equipe técnica. Precisa de validação. |
| **Pendente** | Ponto não definido. Registrado em [PENDENCIAS.md](./PENDENCIAS.md) com alternativa recomendada. |

> [!IMPORTANT]
> Nesta primeira entrega, **nenhum módulo de negócio está implementado**. Existe apenas a fundação técnica (autenticação, perfis/permissões, health check, estrutura modular, schema de banco proposto). Ver [API_GUIDE.md](../api/API_GUIDE.md#endpoints-implementados).

---

## 1. Contexto e objetivo

**Definido pelo solicitante.** O SIGF é um sistema web para gestão integrada da frota de veículos de uma prefeitura municipal. Objetivo: centralizar informações administrativas, operacionais e financeiras dos veículos municipais, sendo utilizado por diferentes secretarias com separação dos dados de cada secretaria.

Escopo funcional (alto nível):

1. Cadastro e gerenciamento de veículos.
2. Cadastro e gerenciamento de motoristas.
3. Gerenciamento de secretarias.
4. Controle de viagens e utilização dos veículos.
5. Controle de abastecimentos.
6. Controle de manutenções.
7. Gestão financeira das despesas da frota.
8. Controle de documentação dos veículos.
9. Gerenciamento de multas.
10. Controle de usuários e permissões.
11. Auditoria das operações.
12. Dashboard administrativo.
13. Relatórios gerenciais.
14. Notificações automáticas.

## 2. Perfis de usuário

**Definido pelo solicitante** (responsabilidades). O código técnico de cada perfil é **Proposto — aguardando validação**.

| Perfil | Código técnico | Escopo de dados (proposto) |
|---|---|---|
| Administrador principal | `SUPER_ADMIN` | Global (todas as secretarias) |
| Administrador da frota | `FLEET_ADMIN` | Global (todas as secretarias) |
| Gestor de secretaria | `DEPARTMENT_MANAGER` | Somente a própria secretaria |
| Motorista | `DRIVER` | Somente os próprios registros |

### 2.1 Administrador principal — Definido pelo solicitante
- Gerenciar administradores e gestores.
- Gerenciar usuários e permissões.
- Acessar todas as secretarias.
- Ter acesso administrativo global.

### 2.2 Administrador da frota — Definido pelo solicitante
- Gerenciar veículos e motoristas de todas as secretarias.
- Gerenciar viagens e registrar saídas e retornos.
- Conferir abastecimentos.
- Autorizar e gerenciar manutenções; registrar a liberação dos veículos após manutenção.
- Gerenciar despesas, documentação e multas.
- Gerenciar autorizações intersecretariais.
- Consultar relatórios e auditoria.

### 2.3 Gestor de secretaria — Definido pelo solicitante
- Visualizar dados **exclusivamente** da própria secretaria.
- Cadastrar, consultar e acompanhar motoristas da própria secretaria.
- Consultar veículos e viagens relacionados à sua secretaria.
- Solicitar manutenções.
- Solicitar ou aprovar a utilização de veículos de outra secretaria, conforme o fluxo de autorização.
- Consultar dashboard e relatórios da própria secretaria.
- **Não pode** administrar outras secretarias nem realizar aprovações finais que pertencem ao administrador da frota.

### 2.4 Motorista — Definido pelo solicitante
- Consultar seus próprios dados cadastrais e histórico de viagens.
- Consultar veículos para os quais possui autorização.
- Registrar e consultar seus abastecimentos.
- Informar ocorrências durante uma utilização.
- **Não** registra saídas nem retornos de viagens nesta versão.
- **Não** gerencia usuários, veículos, despesas ou manutenções.

### 2.5 Regras de segurança de acesso — Definido pelo solicitante
- RS-01 Cadastro público desabilitado.
- RS-02 Somente o administrador principal cria administradores e gestores.
- RS-03 Gestores podem cadastrar ou convidar motoristas da própria secretaria.
- RS-04 Motoristas não podem criar contas.
- RS-05 Controle de acesso baseado em papéis e permissões (RBAC).
- RS-06 Restrição de acesso por secretaria.
- RS-07 Todas as validações de permissão ocorrem também no backend (a interface não é fonte de autorização).

A matriz perfil × permissão proposta está em [ARCHITECTURE.md](../arquitetura/ARCHITECTURE.md#5-autorização-rbac--escopo-de-dados) (**Proposto — aguardando validação**).

---

## 3. Requisitos funcionais por módulo

Identificadores `RF-<módulo>-<n>`. Salvo indicação, o conteúdo é **Definido pelo solicitante**.

### 3.1 Veículos (VEI)

| ID | Requisito | Status |
|---|---|---|
| RF-VEI-01 | Campos obrigatórios: placa, Renavam, marca, modelo, ano de fabricação, ano do modelo, tipo, secretaria responsável, situação. | Definido pelo solicitante |
| RF-VEI-02 | Tipos: carros, motos, ambulâncias, ônibus, micro-ônibus, caminhões, máquinas e equipamentos automotores, outros. | Definido pelo solicitante |
| RF-VEI-03 | Situações: Disponível, Em uso, Em manutenção, Inativo. | Definido pelo solicitante |
| RF-VEI-04 | Cada veículo pertence a uma única secretaria. | Definido pelo solicitante |
| RF-VEI-05 | A situação operacional acompanha eventos de utilização e manutenção, evitando alterações manuais inconsistentes. | Definido pelo solicitante |
| RF-VEI-06 | Número de patrimônio municipal **não** é obrigatório (e não foi modelado). | Definido pelo solicitante |
| RF-VEI-07 | Placa e Renavam únicos; placa normalizada (maiúsculas, sem hífen, padrão antigo e Mercosul). | Proposto — aguardando validação |
| RF-VEI-08 | Regras de transição para/desde "Inativo". | Pendente |

### 3.2 Motoristas (MOT)

| ID | Requisito | Status |
|---|---|---|
| RF-MOT-01 | Campos: nome completo, CPF, secretaria de origem, situação ativo/inativo. | Definido pelo solicitante |
| RF-MOT-02 | CNH **não** é obrigatória nesta versão. | Definido pelo solicitante |
| RF-MOT-03 | Motorista e usuário do sistema são entidades diferentes. | Definido pelo solicitante |
| RF-MOT-04 | CPF único, armazenado somente com dígitos, validado por dígito verificador. | Proposto — aguardando validação |
| RF-MOT-05 | Vínculo opcional 1:1 entre motorista e usuário. Obrigatoriedade de conta para todo motorista. | Pendente |

### 3.3 Secretarias (SEC)

| ID | Requisito | Status |
|---|---|---|
| RF-SEC-01 | Campos: nome, sigla, gestor responsável, situação ativa/inativa. | Definido pelo solicitante |
| RF-SEC-02 | Nome e sigla únicos. | Proposto — aguardando validação |
| RF-SEC-03 | Cardinalidade gestor ↔ secretaria (um gestor por secretaria; gestor em várias secretarias). | Pendente |

### 3.4 Viagens e utilização (VIA)

| ID | Requisito | Status |
|---|---|---|
| RF-VIA-01 | O administrador da frota registra a saída e o retorno. | Definido pelo solicitante |
| RF-VIA-02 | Saída: veículo, motorista, destino, finalidade, data/hora de saída, quilometragem inicial. | Definido pelo solicitante |
| RF-VIA-03 | Retorno: data/hora de chegada, quilometragem final, ocorrências. | Definido pelo solicitante |
| RF-VIA-04 | Um veículo não pode ter duas viagens abertas simultaneamente. | Definido pelo solicitante |
| RF-VIA-05 | Toda viagem é vinculada a um veículo e a um motorista. | Definido pelo solicitante |
| RF-VIA-06 | Quilometragem final ≥ inicial. | Definido pelo solicitante |
| RF-VIA-07 | O sistema calcula a distância percorrida. | Definido pelo solicitante |
| RF-VIA-08 | O histórico é preservado. | Definido pelo solicitante |
| RF-VIA-09 | Ao encerrar, o veículo volta a "Disponível", desde que não exista outro impedimento operacional. | Definido pelo solicitante |
| RF-VIA-10 | Motorista informa ocorrências durante a utilização. | Definido pelo solicitante |
| RF-VIA-11 | Viagem de veículo de outra secretaria exige autorização intersecretarial válida no momento da saída. | Definido pelo solicitante (derivado de 7.5) |
| RF-VIA-12 | Cancelamento de viagem (status `CANCELED`, com motivo e responsável). | Proposto — aguardando validação / Pendente quem pode cancelar |
| RF-VIA-13 | A distância calculada é persistida no encerramento para relatórios. | Proposto — aguardando validação |

### 3.5 Autorizações intersecretariais (AUT)

| ID | Requisito | Status |
|---|---|---|
| RF-AUT-01 | Motorista pode usar veículo de outra secretaria mediante autorização. | Definido pelo solicitante |
| RF-AUT-02 | Fluxo: (1) gestor da secretaria proprietária solicita ou aprova; (2) administrador da frota confirma; (3) sistema registra responsáveis, veículo, motorista, período e justificativa; (4) motorista usa o veículo enquanto a autorização estiver válida. | Definido pelo solicitante |
| RF-AUT-03 | Não permitir utilização sem autorização válida. | Definido pelo solicitante |
| RF-AUT-04 | Estados `REQUESTED → MANAGER_APPROVED → CONFIRMED`, com `DENIED` e `CANCELED`. | Proposto — aguardando validação |
| RF-AUT-05 | Quem inicia a solicitação (gestor da secretaria do motorista ou da proprietária). | Pendente |
| RF-AUT-06 | Se veículos da própria secretaria também exigem autorização explícita por motorista. | Pendente |

### 3.6 Abastecimentos (ABA)

| ID | Requisito | Status |
|---|---|---|
| RF-ABA-01 | Campos: veículo, motorista, data/hora, litros, valor total, nota fiscal ou comprovante. | Definido pelo solicitante |
| RF-ABA-02 | O motorista registra e anexa o comprovante. | Definido pelo solicitante |
| RF-ABA-03 | O administrador da frota realiza a conferência. | Definido pelo solicitante |
| RF-ABA-04 | Uma ordem/autorização de abastecimento pode ser reutilizada várias vezes. | Definido pelo solicitante |
| RF-ABA-05 | Não assumir limite financeiro ou quantitativo da ordem. | Definido pelo solicitante (regra pendente de confirmação) |
| RF-ABA-06 | Posto, tipo de combustível, preço por litro e quilometragem atual **não** obrigatórios. | Definido pelo solicitante |
| RF-ABA-07 | Estados de conferência `PENDING_REVIEW`, `APPROVED`, `REJECTED`. | Proposto — aguardando validação |

### 3.7 Manutenções (MAN)

| ID | Requisito | Status |
|---|---|---|
| RF-MAN-01 | Tipos: preventiva, corretiva. Oficina própria ou terceirizada. | Definido pelo solicitante |
| RF-MAN-02 | Campos: veículo, tipo, descrição, oficina, data de entrada, data de conclusão, valor total, NF ou OS, situação. | Definido pelo solicitante |
| RF-MAN-03 | Situações: Solicitada, Autorizada, Em andamento, Concluída, Cancelada. | Definido pelo solicitante |
| RF-MAN-04 | Gestor pode solicitar; administrador da frota autoriza e gerencia. | Definido pelo solicitante |
| RF-MAN-05 | Histórico preservado. | Definido pelo solicitante |
| RF-MAN-06 | Concluir ≠ liberar. A liberação do veículo é ação explícita e auditada. | Definido pelo solicitante |
| RF-MAN-07 | Veículo passa a "Em manutenção" quando a manutenção entra "Em andamento". | Proposto — aguardando validação |

### 3.8 Financeiro (FIN)

| ID | Requisito | Status |
|---|---|---|
| RF-FIN-01 | Despesas integradas com abastecimentos, manutenções e despesas avulsas. | Definido pelo solicitante |
| RF-FIN-02 | Despesa avulsa: veículo, categoria, descrição, valor, data, comprovante, situação. | Definido pelo solicitante |
| RF-FIN-03 | Situações: Pendente, Autorizada, Paga. | Definido pelo solicitante |
| RF-FIN-04 | Categorias exemplificativas: lavagem, pneus, peças, acessórios, serviços diversos. | Definido pelo solicitante |
| RF-FIN-05 | Evitar duplicidade entre despesas operacionais e avulsas; origem identificável. | Definido pelo solicitante |
| RF-FIN-06 | Distinguir registro, autorização e pagamento. | Definido pelo solicitante |
| RF-FIN-07 | Tabela única `expenses` com `source` e FKs únicas para abastecimento/manutenção. | Proposto — aguardando validação |
| RF-FIN-08 | Cancelamento via `canceled_at` (sem novo status). | Proposto — aguardando validação |

### 3.9 Documentação (DOC)

| ID | Requisito | Status |
|---|---|---|
| RF-DOC-01 | Tipos: CRLV, licenciamento anual, seguro, documentos de manutenção. | Definido pelo solicitante |
| RF-DOC-02 | Anexos e alertas de vencimento. | Definido pelo solicitante |
| RF-DOC-03 | Antecedência dos alertas (proposta: 30 dias, configurável). | Proposto — aguardando validação |

### 3.10 Multas (MUL)

| ID | Requisito | Status |
|---|---|---|
| RF-MUL-01 | Campos: veículo, motorista (quando identificado), tipo de infração, descrição, data da infração, valor, vencimento, situação, notificação/comprovante. | Definido pelo solicitante |
| RF-MUL-02 | Situações: Pendente, Paga, Contestada. | Definido pelo solicitante |
| RF-MUL-03 | Não atribuir automaticamente a multa ao motorista só por estar vinculado ao veículo. | Definido pelo solicitante |
| RF-MUL-04 | Fluxo de contestação (resultado deferido/indeferido). | Pendente |

### 3.11 Auditoria (AUD)

| ID | Requisito | Status |
|---|---|---|
| RF-AUD-01 | Registrar usuário, operação, data/hora, módulo, registro afetado, valores anteriores e novos, justificativa, resultado. | Definido pelo solicitante |
| RF-AUD-02 | Registrar operações importantes, autorizações, cancelamentos, alterações e tentativas de login. | Definido pelo solicitante |
| RF-AUD-03 | Usuários comuns não alteram nem apagam auditoria. | Definido pelo solicitante |
| RF-AUD-04 | Tabela somente-inserção com trigger que bloqueia UPDATE/DELETE. | Proposto — aguardando validação |

### 3.12 Dashboard (DAS) — Definido pelo solicitante

- **Frota:** total de veículos, disponíveis, em uso, em manutenção, inativos.
- **Financeiro:** gastos do mês, com abastecimento, com manutenção, despesas avulsas.
- **Operacional:** viagens do mês, km percorridos, abastecimentos, manutenções pendentes.
- **Alertas:** documentos próximos do vencimento, manutenções pendentes, abastecimentos aguardando conferência, multas pendentes.
- Administrador visualiza a frota inteira; gestor visualiza apenas a própria secretaria.
- Definição de "gasto do mês" (por data da despesa, autorização ou pagamento): **Pendente**.

### 3.13 Notificações (NOT) — Definido pelo solicitante

- Canais: painel do sistema e e-mail.
- Eventos: documento próximo do vencimento; manutenção solicitada; manutenção autorizada; veículo liberado; abastecimento aguardando conferência; multa cadastrada ou próxima do vencimento; autorização concedida ou negada.
- Registrar o status de envio.
- Destinatários por evento: **Pendente**.

### 3.14 Relatórios (REL) — Definido pelo solicitante

- Exportação em PDF e Excel.
- Filtros: período, secretaria, veículo, categoria.
- Respeitar as permissões do usuário.
- Biblioteca de geração: **Pendente**.

### 3.15 Autenticação e segurança (SEG)

| ID | Requisito | Status |
|---|---|---|
| RF-SEG-01 | Login por e-mail e senha; hash seguro; JWT. | Definido pelo solicitante |
| RF-SEG-02 | Recuperação de senha por e-mail. | Definido pelo solicitante |
| RF-SEG-03 | Controle de sessão e encerramento por inatividade. | Definido pelo solicitante |
| RF-SEG-04 | Bloqueio temporário após tentativas incorretas; auditoria das tentativas. | Definido pelo solicitante |
| RF-SEG-05 | Guards de autenticação/autorização, validação de entradas, erros padronizados, CORS, proteção de dados sensíveis. | Definido pelo solicitante |
| RF-SEG-06 | Parâmetros padrão: 5 tentativas → bloqueio de 15 min; inatividade 30 min; access token 15 min; refresh 7 dias; token de redefinição 1 h. | Proposto — aguardando validação |

---

## 4. Requisitos não funcionais — Definido pelo solicitante

> Os valores são **metas iniciais**, não garantias de desempenho ou disponibilidade.

| ID | Requisito |
|---|---|
| RNF-01 | Interface responsiva (computador, tablet, celular). |
| RNF-02 | Disponibilidade desejada 24×7. |
| RNF-03 | 20 a 50 usuários simultâneos. |
| RNF-04 | Consultas e operações comuns: até 3 s. |
| RNF-05 | Relatórios simples: até 5 s. |
| RNF-06 | Processamento em segundo plano para operações pesadas. |
| RNF-07 | Arquivos de até 10 MB; formatos PDF, JPG, JPEG, PNG. |
| RNF-08 | Arquivos fora do banco de dados; validação de tipo e conteúdo no servidor. |
| RNF-09 | Backup diário automático com cópia separada. |
| RNF-10 | RPO 24 h; RTO 8 h. |
| RNF-11 | Segurança e proteção de dados conforme a LGPD. |
| RNF-12 | Identidade visual institucional e sóbria, navegação lateral, cabeçalho com usuário, tabelas com filtros e paginação, estados de carregamento/sucesso/erro/vazio, acessibilidade. |

## 5. Fora de escopo desta versão — Definido pelo solicitante

- Microsserviços.
- Registro de saída/retorno pelo motorista.
- CNH obrigatória; número de patrimônio obrigatório.
- Campos obrigatórios de posto, combustível, preço/litro e quilometragem no abastecimento.
- Recursos pagos/reais da AWS e deploy automático.

## 6. Situação da entrega atual

| Item | Situação |
|---|---|
| Monorepo, frontend e backend configurados | Em construção nesta entrega |
| Autenticação (login, refresh, logout, me, recuperação de senha) | Implementado nesta entrega (ver API_GUIDE) — testes dependem de banco disponível |
| Perfis/permissões (consulta) | Implementado nesta entrega (`GET /roles`, `GET /permissions`) |
| Módulos de negócio (veículos, motoristas, viagens, etc.) | **Não implementado** — apenas esqueleto de módulo |
| Docker Compose | Arquivos criados; **não validado** (Docker ausente na máquina de desenvolvimento) |
| AWS | **Não provisionado** — apenas proposta |

## 7. Documentos relacionados

- [PENDENCIAS.md](./PENDENCIAS.md)
- [ARCHITECTURE.md](../arquitetura/ARCHITECTURE.md) · [TECHNICAL_DECISIONS.md](../arquitetura/TECHNICAL_DECISIONS.md)
- [USE_CASES.md](../diagramas/USE_CASES.md) · [ER_DIAGRAM.md](../diagramas/ER_DIAGRAM.md) · [SYSTEM_ARCHITECTURE.md](../diagramas/SYSTEM_ARCHITECTURE.md)
- [DATABASE.md](../banco-de-dados/DATABASE.md) · [API_GUIDE.md](../api/API_GUIDE.md)
