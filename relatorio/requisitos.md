# Especificação de Requisitos — Pedal Aberto

Projeto de Análise e Desenvolvimento de Software (ADS), CTeSP em Desenvolvimento Web e Multimédia, 1.º ano / 1.º semestre, 2026/2027.

Este documento identifica os atores, delimita a primeira versão da aplicação, justifica a abordagem de desenvolvimento, apresenta riscos e mitigações, especifica os oito requisitos funcionais (`RF01` a `RF08`) e os quatro requisitos não funcionais (`RNF01` a `RNF04`), e distingue as regras dadas no enunciado dos pressupostos assumidos pela equipa.

## 1. Atores e necessidades

| Ator | Necessidades principais |
|---|---|
| **Rececionista** | Registar clientes e bicicletas (quando ainda não existem), registar pedidos de reparação com descrição da avaria e emissão de código, atribuir pedidos a mecânicos, consultar pedidos e histórico por bicicleta, cancelar pedidos ainda não iniciados e confirmar entregas de bicicletas prontas. |
| **Mecânico** | Consultar os pedidos que lhe foram atribuídos, iniciar reparações atribuídas, registar atualizações de progresso com descrição do trabalho realizado e marcar reparações como concluídas. |
| **Cliente** | Solicitar reparações no balcão (registadas pelo rececionista), consultar o estado atual e o histórico de progresso através do código do pedido (`PA-AAAA-NNNN`) e receber a bicicleta após a conclusão. |

## 2. Âmbito da primeira versão

A primeira versão corresponde à versão final entregue e implementa por inteiro o fluxo principal da oficina, com base de dados SQLite, validações no servidor e testes automáticos e manuais.

**Incluído no âmbito (v1):**

- Escolha de perfil de teste no ecrã inicial (`/`): Rececionista, Mecânico ou Cliente.
- Registo de clientes (`nome`, `telefone`, `email`, `morada` opcional) e bicicletas (`clienteId`, `marca`, `modelo`, `numeroSerie` único, `observacoes` opcional).
- Registo de pedidos de reparação com código único (`PA-AAAA-NNNN`) e impedimento de mais de um pedido em aberto por bicicleta.
- Atribuição de pedido a mecânico em pedidos em aberto.
- Ciclo de vida com cinco estados (`RECEBIDO` / `Recebido`, `EM_REPARACAO` / `Em reparação`, `PRONTO_PARA_ENTREGA` / `Pronto para entrega`, `ENTREGUE` / `Entregue`, `CANCELADO` / `Cancelado`).
- Início, registo imutável de progresso e conclusão da reparação pelo mecânico atribuído.
- Cancelamento permitido apenas no estado `Recebido`.
- Confirmação de entrega permitida apenas no estado `Pronto para entrega`, com recusa nos restantes estados.
- Consulta de pedidos com filtros, histórico por bicicleta, pedidos atribuídos ao mecânico e consulta pública do estado/progresso por código do pedido.
- Utilização exclusiva de dados fictícios e reprodutibilidade local com `npm run db:reset`.

**Fora do âmbito (v1):**

- Autenticação real (passwords, cookies de sessão, gestão de contas ou controlo de acesso real).
- Pagamentos, faturação e orçamentos.
- Notificações externas (email, SMS ou push) e integrações com serviços de terceiros.
- Reabertura de pedidos cancelados (alteração 11 do enunciado): documentada na análise (`relatorio/alteracao.md`) e refletida nos diagramas UML, mas não implementada na aplicação entregue.

## 3. Abordagem de desenvolvimento

Foi adotada uma abordagem **iterativa e incremental** apoiada em modelação UML prévia (`diagramas/`) e integração contínua através de *branches* por tarefa e *Pull Requests* revistos pelo líder antes do *merge* em `main`.

Esta abordagem justifica-se por três motivos:

1. **Coerência entre análise, modelos e código:** os requisitos e os diagramas (Casos de Uso, Classes, Sequência e Estados) definem um contrato único que orienta o esquema SQLite, os serviços de domínio, a API e os ecrãs.
2. **Trabalho paralelo sem bloqueios:** permite dividir documentação, dados fictícios, frontend e testes automáticos em tarefas independentes com dependências claras (base e API publicadas primeiro na `main`, seguidas de ecrãs e testes).
3. **Verificação contínua dentro do prazo:** com entrega prevista para 23/01/2027 e defesa a 28/01/2027, entregar a versão completa desde o início e validá-la incrementalmente com testes automáticos e manuais reduz o risco de falhas de última hora.

## 4. Riscos e mitigação

| ID | Risco | Impacto | Mitigação |
|---|---|---|---|
| **R01** | **Divergência entre modelos UML, esquema SQLite, API, ecrãs e documentação** (por exemplo, nomes de estados distintos, regras omitidas ou implementação acidental da alteração 11). | Elevado — compromete a coerência exigida na avaliação e gera erros entre camadas. | Adotar o `AGENTS.md` como referência técnica comum; exigir revisão e aprovação do líder em todos os PRs; manter a matriz de rastreabilidade (`relatorio/traceabilidade.md`) e atualizar modelos, testes e README sempre que uma regra mude. |
| **R02** | **Problemas de integração entre equipas ou falha na execução a frio no momento da entrega/defesa** (por exemplo, contratos de API desalinhados com os ecrãs, dependências em falta ou base de dados inconsistente). | Elevado — impede demonstrar o percurso completo na defesa ou executar o ZIP submetido. | Publicar a base, o esquema e a API primeiro na `main`; garantir `npm run lint`, `npm run test` e `npm run build` verdes antes do *merge*; validar a aplicação com testes Vitest em memória, testes manuais com evidências e um teste a frio do ZIP seguindo apenas `app/README.md`. |

## 5. Requisitos funcionais (RF01 a RF08)

Escala de prioridade adotada: **Alta** (essencial para o percurso principal da v1) e **Média** (funcionalidade obrigatória no âmbito da v1, complementar ao fluxo mínimo de registo até entrega).

| ID | Requisito | Atores | Prioridade | Critérios de aceitação |
|---|---|---|---|---|
| **RF01** | **Registar pedido de reparação** (incluindo registo de cliente e bicicleta quando ainda não existem) | Rececionista (incluído por `Solicitar reparação` do Cliente) | Alta | 1. Permite registar um cliente (`nome`, `telefone`, `email`, `morada` opcional) e uma bicicleta (`clienteId`, `marca`, `modelo`, `numeroSerie` único, `observacoes` opcional) caso ainda não existam.<br>2. Cria o pedido com `descricaoAvaria` não vazia no estado `RECEBIDO`, regista `dataEntrada` em ISO 8601 e emite código único no formato `PA-AAAA-NNNN` (nunca reutilizado).<br>3. Recusa o registo (`409`) se a bicicleta já tiver um pedido em aberto (estado diferente de `ENTREGUE` e `CANCELADO`), sem alterar dados.<br>4. Recusa entradas inválidas (`400`) ou referências inexistentes (`404`). |
| **RF02** | **Atribuir pedido a mecânico** | Rececionista | Alta | 1. Permite atribuir ou reatribuir um mecânico existente (papel `MECANICO`) a um pedido que esteja em aberto (`RECEBIDO`, `EM_REPARACAO` ou `PRONTO_PARA_ENTREGA`).<br>2. Não altera o estado do pedido.<br>3. Recusa (`409`) se o pedido já estiver `ENTREGUE` ou `CANCELADO`, ou (`400`/`404`) se o funcionário não existir ou não tiver papel `MECANICO`. |
| **RF03** | **Iniciar reparação** | Mecânico | Alta | 1. Exige pedido no estado `RECEBIDO` e com mecânico atribuído igual ao mecânico que executa a ação.<br>2. Passa o estado para `EM_REPARACAO` e regista `dataInicioReparacao` em ISO 8601.<br>3. Recusa (`409`) se o pedido estiver noutro estado, não tiver mecânico atribuído ou pertencer a outro mecânico, mantendo o estado atual. |
| **RF04** | **Atualizar progresso da reparação** | Mecânico | Média | 1. Exige pedido no estado `EM_REPARACAO`, descrição não vazia e mecânico igual ao atribuído.<br>2. Acrescenta um novo registo imutável ao histórico (`dataHora`, `descricao`, `estado` = `EM_REPARACAO`, `mecanicoId`), sem alterar o estado do pedido.<br>3. Recusa (`400`) se a descrição estiver vazia e (`409`) se o pedido não estiver `EM_REPARACAO` ou pertencer a outro mecânico. |
| **RF05** | **Concluir reparação** | Mecânico | Alta | 1. Exige pedido no estado `EM_REPARACAO` e mecânico igual ao atribuído.<br>2. Passa o estado para `PRONTO_PARA_ENTREGA` e regista `dataConclusao` em ISO 8601.<br>3. Recusa (`409`) se o pedido estiver noutro estado ou pertencer a outro mecânico, mantendo o estado atual. |
| **RF06** | **Entregar bicicleta** | Rececionista e Cliente | Alta | 1. Exige indicação do código do pedido e que o estado atual seja exatamente `PRONTO_PARA_ENTREGA`.<br>2. Passa o estado para `ENTREGUE`, regista `dataEntrega` em ISO 8601 e permite confirmar a entrega física ao cliente.<br>3. Em qualquer outro estado (`RECEBIDO`, `EM_REPARACAO`, `ENTREGUE` ou `CANCELADO`), recusa (`409`), apresenta aviso claro e mantém o estado inalterado.<br>4. Devolve `404` se o código não existir e aviso se estiver vazio. |
| **RF07** | **Cancelar pedido** | Rececionista | Média | 1. Permite cancelar apenas pedidos no estado `RECEBIDO` (antes de iniciar a reparação).<br>2. Passa o estado para `CANCELADO` e regista `dataCancelamento` em ISO 8601.<br>3. Recusa (`409`) em qualquer outro estado (`EM_REPARACAO`, `PRONTO_PARA_ENTREGA`, `ENTREGUE` ou `CANCELADO`), mantendo o estado atual.<br>4. Na v1 entregue, `CANCELADO` é terminal (a reabertura corresponde apenas à análise da alteração 11). |
| **RF08** | **Consultar pedidos, histórico, estado e progresso** | Rececionista, Mecânico e Cliente | Alta | 1. Rececionista lista pedidos com filtros opcionais (`estado`, `mecanicoId`, `bicicletaId`) e consulta o histórico por bicicleta.<br>2. Mecânico consulta apenas os pedidos que lhe estão atribuídos.<br>3. Cliente consulta o estado atual e o histórico de progresso através do código `PA-AAAA-NNNN`.<br>4. Código inexistente ou inválido devolve `404` com mensagem clara em português. |

## 6. Requisitos não funcionais (RNF01 a RNF04)

| ID | Requisito | Prioridade | Como verificar |
|---|---|---|---|
| **RNF01** | **Integridade e persistência transacional dos dados:** persistência em SQLite local (`better-sqlite3`, `app/dados/pedal_aberto.db`) com `PRAGMA foreign_keys = ON`, restrições `NOT NULL`, `CHECK` e `UNIQUE`, índice único parcial `um_pedido_em_aberto_por_bicicleta`, imutabilidade de `registos_progresso` via triggers e todas as mudanças de estado executadas em transação no servidor. | Alta | Correr `npm run db:reset`, executar os testes Vitest em memória (`npm run test`) validando duplicado, entrega prematura e tentativa de `UPDATE`/`DELETE` em `registos_progresso`, e confirmar que os registos se mantêm após reiniciar `npm run dev`. |
| **RNF02** | **Usabilidade, acessibilidade básica e idioma PT-PT:** ecrãs claros por perfil (`/`, `/rececao`, `/mecanico`, `/cliente`), rótulos em português com acentos (nunca mostrar códigos internos como `EM_REPARACAO` ao utilizador), estados de carregamento, vazio e erro, formulários com `<label>`, `name`, `type` correto, botões `disabled` durante o envio e mensagens com `role="status"` ou `aria-live="polite"`. | Alta | Inspeção visual dos ecrãs e do código dos formulários, execução dos 6 testes manuais registados em `relatorio/testes.md` e sessão de experimentação com outro grupo documentada em `relatorio/melhoria.md`. |
| **RNF03** | **Segurança básica e privacidade:** uso exclusivo de dados fictícios; ausência de segredos ou credenciais reais no repositório; consultas SQL preparadas (`prepare` com parâmetros, sem concatenação); ausência de `dangerouslySetInnerHTML`; validação no servidor com erros JSON `{ "erro": "..." }` sem stack traces nem caminhos internos. | Alta | Revisão de código em `app/src/lib/`, `app/src/app/api/` e `app/dados/dados_iniciais.sql`, e testes de chamadas com entradas inválidas/códigos inexistentes confirmando respostas `400`/`404`/`409` sem detalhes internos. |
| **RNF04** | **Manutenibilidade e reprodutibilidade local:** TypeScript em modo `strict: true` sem `any`, separação em camadas (`dominio`, `persistencia`, `servicos`, `validacao`, `http`), convenções de nomenclatura do `AGENTS.md`, execução apenas com Node.js (`>= 22.12`) e npm (sem servidor de base de dados externo nem ORM) e instruções completas em `app/README.md`. | Média | Executar `npm run lint`, `npm run test` e `npm run build` dentro de `app/`, e efetuar teste a frio numa pasta limpa seguindo exclusivamente `app/README.md` (`npm install`, `npm run db:reset`, `npm run dev`). |

## 7. Regras dadas vs pressupostos da equipa

### Regras dadas (enunciado)

- Existem três atores: Rececionista, Mecânico e Cliente.
- O rececionista regista a bicicleta e a avaria, atribui o pedido e confirma a entrega.
- O mecânico consulta os pedidos que lhe foram atribuídos e atualiza o progresso.
- O cliente consulta o estado do pedido com o código do pedido.
- Cada pedido refere-se a uma única bicicleta e pode ter um mecânico responsável.
- Uma bicicleta só pode ter um pedido em aberto (não `Entregue` nem `Cancelado`).
- Os estados são cinco: `Recebido`, `Em reparação`, `Pronto para entrega`, `Entregue` e `Cancelado`.
- A entrega exige que o pedido esteja no estado `Pronto para entrega`.
- Só se pode cancelar um pedido antes de iniciar a reparação.
- Os dados utilizados têm de ser fictícios.
- Pagamentos e notificações estão fora do âmbito.
- A alteração 11 (reabrir pedido cancelado se a bicicleta não tiver outro pedido em aberto) exige apenas análise, requisito atualizado, modelo e teste.

### Pressupostos da equipa

- Não existe autenticação real na v1: o acesso aos fluxos faz-se por seleção de perfil de teste no ecrã inicial (`/`).
- O código do pedido segue o formato `PA-AAAA-NNNN`, é único e nunca é reutilizado.
- O cliente não regista o pedido diretamente no sistema: solicita-o no balcão e o rececionista executa o registo (`Solicitar reparação` inclui `Registar pedido`).
- Cliente (`nome`, `telefone`, `email`, `morada` opcional) e bicicleta (`marca`, `modelo`, `numeroSerie` único, `observacoes` opcional) só são registados quando ainda não existem.
- `Iniciar reparação` exige que exista um mecânico previamente atribuído ao pedido; `Atribuir pedido a mecânico` é aceite em qualquer pedido em aberto, e só o mecânico atribuído pode iniciar, atualizar o progresso ou concluir.
- Os registos de progresso são imutáveis (apenas inserção, sem edição nem eliminação) e exigem descrição não vazia enquanto o pedido está em `Em reparação`.
- A persistência é local em SQLite (`better-sqlite3`), sem servidor de base de dados externo nem ORM, e os IDs são `TEXT` com datas em ISO 8601.
- A alteração 11 não é implementada na aplicação entregue, embora os diagramas UML e a coluna opcional `data_reabertura` no esquema já contemplem o conceito para coerência documental.