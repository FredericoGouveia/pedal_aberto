# Product Backlog — Pedal Aberto

O *Product Backlog* organiza as histórias de utilizador da aplicação Pedal Aberto por prioridade, critérios de aceitação e estimativa relativa.

**Convenções adotadas:**

- **Prioridade:** `Alta` (essencial para o percurso principal da v1), `Média` (funcionalidade incluída na v1 que complementa o fluxo principal) e `Baixa` (fora do âmbito da v1, registada apenas para análise).
- **Estimativa:** *Story Points* na escala de Fibonacci (`1`, `2`, `3`, `5`, `8`), refletindo complexidade técnica, regras de validação, persistência e esforço de teste.
- **Estado:** `v1 (no âmbito)` para histórias entregues na primeira versão; `Análise (fora da v1)` para a alteração 11.

## 1. Resumo do backlog

| ID | História de utilizador | Requisito | Prioridade | Estimativa | Estado |
|---|---|---|---|---|---|
| **US01** | Registar cliente e bicicleta | RF01 | Alta | 3 pts | v1 (no âmbito) |
| **US02** | Registar pedido de reparação e emitir código | RF01 | Alta | 5 pts | v1 (no âmbito) |
| **US03** | Consultar pedidos com filtros e histórico por bicicleta | RF08 | Alta | 3 pts | v1 (no âmbito) |
| **US04** | Atribuir pedido a mecânico | RF02 | Alta | 2 pts | v1 (no âmbito) |
| **US05** | Consultar pedidos atribuídos | RF08 | Alta | 2 pts | v1 (no âmbito) |
| **US06** | Iniciar reparação | RF03 | Alta | 3 pts | v1 (no âmbito) |
| **US07** | Atualizar progresso da reparação | RF04 | Média | 3 pts | v1 (no âmbito) |
| **US08** | Concluir reparação | RF05 | Alta | 2 pts | v1 (no âmbito) |
| **US09** | Entregar bicicleta com validação de estado | RF06 | Alta | 5 pts | v1 (no âmbito) |
| **US10** | Cancelar pedido antes de iniciar reparação | RF07 | Média | 2 pts | v1 (no âmbito) |
| **US11** | Consultar estado e progresso pelo código | RF08 | Alta | 3 pts | v1 (no âmbito) |
| **US12** | Reabrir pedido cancelado (Alteração 11) | RF07 (proposta) | Baixa | 3 pts | Análise (fora da v1) |

**Total estimado para a v1 entregue (`US01`–`US11`):** 33 *Story Points*. **Total incluindo a proposta de análise (`US12`):** 36 *Story Points*.

## 2. Detalhe das histórias de utilizador

### US01 — Registar cliente e bicicleta (`RF01` | Alta | 3 pts)
**Como** Rececionista, **quero** registar um novo cliente e a sua bicicleta **para** poder abrir pedidos de reparação quando ainda não existem na oficina.

- **Critérios de aceitação:**
  - Cria cliente com `nome`, `telefone`, `email` e `morada` opcional.
  - Cria bicicleta associada a um cliente existente com `marca`, `modelo`, `numeroSerie` único e `observacoes` opcional.
  - Recusa campos obrigatórios em falta (`400`), cliente inexistente (`404`) ou `numeroSerie` duplicado (`409`).

### US02 — Registar pedido de reparação e emitir código (`RF01` | Alta | 5 pts)
**Como** Rececionista, **quero** registar um pedido de reparação para uma bicicleta com a descrição da avaria **para** iniciar o acompanhamento com um código único.

- **Critérios de aceitação:**
  - Cria o pedido no estado `RECEBIDO` com `dataEntrada` em ISO 8601 e código único `PA-AAAA-NNNN`.
  - Verifica se a bicicleta não tem outro pedido em aberto (regra garantida em serviço e pelo índice único parcial no SQLite).
  - Recusa (`409`) o registo duplicado quando a bicicleta já tem um pedido não `ENTREGUE` nem `CANCELADO`.

### US03 — Consultar pedidos com filtros e histórico por bicicleta (`RF08` | Alta | 3 pts)
**Como** Rececionista, **quero** listar pedidos com filtros e ver o histórico de uma bicicleta **para** acompanhar rapidamente o estado da oficina.

- **Critérios de aceitação:**
  - Permite filtrar por `estado`, `mecanicoId` e `bicicletaId`.
  - Mostra rótulos legíveis em PT-PT (`Recebido`, `Em reparação`, etc.) e trata estado vazio e erros de rede.
  - Permite aceder aos pedidos anteriores e atuais de uma bicicleta.

### US04 — Atribuir pedido a mecânico (`RF02` | Alta | 2 pts)
**Como** Rececionista, **quero** atribuir um pedido em aberto a um mecânico **para** definir o responsável pela reparação.

- **Critérios de aceitação:**
  - Aceita apenas funcionários com papel `MECANICO` e pedidos em aberto.
  - Permite reatribuir enquanto o pedido não estiver `ENTREGUE` nem `CANCELADO`, sem mudar o estado.
  - Recusa (`409`) em pedidos `ENTREGUE` ou `CANCELADO` e (`400`/`404`) se o mecânico for inválido.

### US05 — Consultar pedidos atribuídos (`RF08` | Alta | 2 pts)
**Como** Mecânico, **quero** consultar apenas os pedidos que me estão atribuídos **para** focar-me no trabalho da minha bancada.

- **Critérios de aceitação:**
  - Permite selecionar o perfil do mecânico em `/mecanico` e listar apenas os seus pedidos atribuídos.
  - Não apresenta ações de operação para pedidos de outros mecânicos.

### US06 — Iniciar reparação (`RF03` | Alta | 3 pts)
**Como** Mecânico, **quero** iniciar um pedido que me está atribuído **para** registar que o trabalho começou na bancada.

- **Critérios de aceitação:**
  - Exige estado `RECEBIDO` e `mecanicoId` igual ao mecânico atribuído.
  - Altera o estado para `EM_REPARACAO` e grava `dataInicioReparacao`.
  - Recusa (`409`) se o pedido não estiver `RECEBIDO`, não tiver mecânico ou pertencer a outro mecânico.

### US07 — Atualizar progresso da reparação (`RF04` | Média | 3 pts)
**Como** Mecânico, **quero** registar notas de progresso durante a reparação **para** manter histórico do trabalho executado e informar o cliente.

- **Critérios de aceitação:**
  - Exige estado `EM_REPARACAO`, descrição não vazia e mecânico igual ao atribuído.
  - Grava novo registo imutável (triggers impedem `UPDATE` e `DELETE`) sem mudar o estado do pedido.
  - Recusa (`400`) descrição vazia e (`409`) estado diferente de `EM_REPARACAO` ou mecânico errado.

### US08 — Concluir reparação (`RF05` | Alta | 2 pts)
**Como** Mecânico, **quero** marcar uma reparação como concluída **para** sinalizar à receção que a bicicleta pode ser entregue.

- **Critérios de aceitação:**
  - Exige estado `EM_REPARACAO` e mecânico igual ao atribuído.
  - Altera o estado para `PRONTO_PARA_ENTREGA` e grava `dataConclusao`.
  - Recusa (`409`) fora do estado `EM_REPARACAO` ou por mecânico não atribuído.

### US09 — Entregar bicicleta com validação de estado (`RF06` | Alta | 5 pts)
**Como** Rececionista, **quero** confirmar a entrega de uma bicicleta usando o código do pedido **para** garantir que só sai da oficina quando está pronta.

- **Critérios de aceitação:**
  - Se o código estiver vazio ou não existir, mostra aviso/erro (`404`) sem alterar dados.
  - Se o pedido estiver `PRONTO_PARA_ENTREGA`, altera para `ENTREGUE` e grava `dataEntrega`.
  - Nos restantes estados, recusa a entrega (`409`), apresenta aviso claro e mantém o estado atual.

### US10 — Cancelar pedido antes de iniciar reparação (`RF07` | Média | 2 pts)
**Como** Rececionista, **quero** cancelar um pedido que ainda não começou a ser reparado **para** libertar a bicicleta para eventuais pedidos futuros.

- **Critérios de aceitação:**
  - Aceite apenas no estado `RECEBIDO`; altera para `CANCELADO` e grava `dataCancelamento`.
  - Recusa (`409`) em qualquer outro estado, mantendo o pedido inalterado.

### US11 — Consultar estado e progresso pelo código (`RF08` | Alta | 3 pts)
**Como** Cliente, **quero** consultar o estado e o progresso da reparação com o código do pedido **para** saber se a minha bicicleta já está pronta sem contactar a oficina.

- **Critérios de aceitação:**
  - A rota `/cliente` permite introduzir o código `PA-AAAA-NNNN` e mostra o estado atual (rótulo PT-PT) e o histórico de progresso por ordem cronológica.
  - Apresenta mensagem clara quando o código não existe (`404`), sem expor dados de outros pedidos nem erros internos.

### US12 — Reabrir pedido cancelado (`Alteração 11` | Baixa | 3 pts | Análise — fora da v1)
**Como** Rececionista, **quero** reabrir um pedido cancelado caso a bicicleta não tenha outro pedido em aberto **para** retomar reparações canceladas por engano ou desistência temporária.

- **Critérios de aceitação (proposta documental, não implementada na v1):**
  - Aceite apenas quando o estado atual é `CANCELADO` e a bicicleta não possui outro pedido em aberto.
  - Passa novamente para `RECEBIDO` e regista `dataReabertura`, mantendo o código original.
  - Recusa (`409`) noutros estados ou se já existir outro pedido em aberto para a mesma bicicleta.