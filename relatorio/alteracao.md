# Análise do Pedido de Alteração 11 — Reabrir Pedido Cancelado

**Descrição do pedido de alteração (enunciado, item 11):** a oficina quer permitir reabrir um pedido cancelado se a bicicleta não tiver outro pedido em aberto.

**Estado na entrega (v1):** apenas análise documental, requisito atualizado, referência ao modelo e especificação de teste. Conforme `AGENTS.md` e `app/README.md`, **esta alteração não é implementada na aplicação entregue** (não existe endpoint `/reabrir` nem ação na interface).

## 1. O que é necessário esclarecer com a oficina

Antes de avançar para a implementação numa versão futura, é necessário clarificar os seguintes pontos:

1. **Prazo e motivo obrigatório:** existe um prazo máximo após o cancelamento para reabrir (por exemplo, 30 dias) ou pode ser reaberto em qualquer altura? O rececionista deve indicar um motivo obrigatório?
2. **Código do pedido e datas originais:** mantém-se o mesmo código `PA-AAAA-NNNN` (preservando `dataEntrada` e `dataCancelamento` originais e preenchendo `dataReabertura`) ou cria-se um novo pedido ligado ao anterior?
3. **Mecânico atribuído e descrição da avaria:** ao voltar para `Recebido`, o pedido mantém o mecânico anteriormente atribuído (se existir) ou limpa a atribuição? Deve permitir editar a `descricaoAvaria` no ato da reabertura?
4. **Múltiplas reaberturas e auditoria:** um pedido pode ser cancelado e reaberto mais do que uma vez? Se sim, basta guardar a data da última reabertura (`dataReabertura`) ou é necessário um histórico separado de transições/auditoria?
5. **Permissões e visibilidade para o cliente:** apenas o Rececionista pode reabrir o pedido (como modelado atualmente) ou também um responsável da oficina? O Cliente deve ver a indicação de que o pedido foi reaberto na consulta por código?
6. **Cancelamento após reabertura:** um pedido reaberto (novamente em `Recebido`) pode voltar a ser cancelado antes de iniciar a reparação?

## 2. Requisito atualizado (`RF07`)

- **Versão atual (v1 entregue — `RF07: Cancelar pedido`):** apenas pedidos no estado `RECEBIDO` podem ser cancelados pelo Rececionista, passando a `CANCELADO` com registo de `dataCancelamento`. Na v1, `CANCELADO` é terminal.
- **Versão atualizada (proposta com Alteração 11 — `RF07: Cancelar e reabrir pedido`):**
  1. Mantém-se a regra de cancelamento apenas no estado `RECEBIDO` (passando a `CANCELADO` com `dataCancelamento`).
  2. Acrescenta-se a operação de **reabertura**: o Rececionista pode reabrir um pedido que esteja no estado `CANCELADO`, desde que a bicicleta associada **não tenha outro pedido em aberto** (estado diferente de `ENTREGUE` e `CANCELADO`).
  3. Quando aceite, o pedido regressa ao estado `RECEBIDO`, mantém o código original (`PA-AAAA-NNNN`) e regista `dataReabertura` em ISO 8601 (preservando `dataEntrada` e `dataCancelamento`).
  4. Quando recusada (pedido não está `CANCELADO` ou bicicleta já tem outro pedido em aberto), a operação devolve conflito (`409`) e não altera nenhum dado.

## 3. Referência ao modelo e impacto técnico

Os modelos UML do repositório já contemplam esta alteração, mantendo coerência entre análise e modelação:

- **Diagrama de Estados (`diagramas/diagrama_estados/vetorizado/diagrama_estados.mmd`):**
  - Transição `Cancelado --> Recebido : reabrir [bicicleta sem outro pedido em aberto] / registarReabertura()`.
  - Estado `Cancelado` descrito como "Pedido cancelado antes de iniciar a reparação, pode ser reaberto" e acompanhado de nota sobre a condição da bicicleta.
- **Diagrama de Casos de Uso (`diagramas/diagrama_casos_uso/vetorizado/diagrama_casos_uso.mmd`):**
  - Caso de uso `Reabrir pedido cancelado` (`RPC`), associado ao ator `Rececionista`, com relações `include` para `Verificar estado do pedido` (`VEP`) e `Verificar pedido em aberto da bicicleta` (`VPO`).
- **Diagrama de Classes (`diagramas/diagrama_classes/vetorizado/diagrama_classes.mmd`):**
  - `PedidoReparacao`: atributo `-dataReabertura : Data [0..1]` e operações `+reabrir() Booleano`, `+podeReabrir() Booleano` e `-registarReabertura() void`.
  - `Rececionista`: operação `+reabrirPedido(pedido : PedidoReparacao) Booleano`.
- **Impacto caso viesse a ser implementado na aplicação:**
  - *Esquema SQLite (`app/dados/esquema.sql`):* a coluna `data_reabertura TEXT` já existe na tabela `pedidos` e o índice único parcial `um_pedido_em_aberto_por_bicicleta` (`WHERE estado NOT IN ('ENTREGUE', 'CANCELADO')`) já impediria reabertura se existisse outro pedido em aberto para a mesma bicicleta.
  - *Domínio e serviço (`app/src/lib/`):* acrescentar a transição transacional `reabrir` validando `estado === 'CANCELADO'` e ausência de pedido em aberto.
  - *API (`app/src/app/api/`):* criar `POST /api/pedidos/[codigo]/reabrir` (`200` aceite, `404` inexistente, `409` conflito de estado ou bicicleta com pedido em aberto).
  - *Frontend (`/rececao`):* disponibilizar ação "Reabrir pedido" apenas para pedidos no estado `Cancelado`, apresentando mensagem clara em caso de recusa.

## 4. Teste especificado (não executado na v1)

| Campo | Descrição |
|---|---|
| **Identificador** | `T-ALT11` — Reabertura válida de pedido cancelado |
| **Condição inicial** | Existe a bicicleta `BI-0001` com o pedido `PA-2026-0002` no estado `CANCELADO` (`dataCancelamento` preenchida e `dataReabertura` nula) e **sem nenhum outro pedido em aberto** para `BI-0001`. |
| **Ação** | O Rececionista executa a operação `reabrir` sobre o pedido `PA-2026-0002` (futura chamada `POST /api/pedidos/PA-2026-0002/reabrir`). |
| **Resultado esperado** | Operação aceite (`200`). O pedido `PA-2026-0002` passa ao estado `RECEBIDO`, mantém o código original e `dataCancelamento`, e regista `dataReabertura` em ISO 8601. Um novo pedido para `BI-0001` passa a ser recusado (`409`) enquanto `PA-2026-0002` estiver em aberto. |

**Cenário de recusa complementar (guarda da alteração):** se `BI-0001` já tiver outro pedido em aberto (por exemplo, `RECEBIDO` ou `EM_REPARACAO`), a tentativa de reabrir `PA-2026-0002` é recusada (`409`), mantendo `PA-2026-0002` no estado `CANCELADO` com `dataReabertura` nula.