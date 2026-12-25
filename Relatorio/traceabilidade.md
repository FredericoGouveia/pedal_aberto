# Matriz de Rastreabilidade — Pedal Aberto

Esta tabela relaciona seis requisitos funcionais essenciais (`RF01`, `RF02`, `RF03`, `RF05`, `RF06` e `RF08`) com os respetivos casos de uso (`diagramas/diagrama_casos_uso/`), ecrãs/rotas e endpoints da API, e testes previstos (manuais `T01`–`T06` em `relatorio/testes.md` e automáticos em `app/tests/`).

| Requisito | Caso(s) de uso | Ecrã / Rota / API | Teste(s) |
|---|---|---|---|
| **RF01** — Registar pedido de reparação (válido e duplicado recusado) | `Registar pedido` (`include` `Verificar pedido em aberto da bicicleta` e `Emitir código do pedido`; `extend` `Registar bicicleta` e `Registar cliente`; incluído por `Solicitar reparação`) | `/rececao` · `POST /api/pedidos` (apoio: `POST /api/clientes`, `POST /api/bicicletas`) | **T01** — Registo válido de pedido (`201`, estado `RECEBIDO`, código `PA-AAAA-NNNN`).<br>**T02** — Registo duplicado recusado para bicicleta com pedido em aberto (`409`). |
| **RF02** — Atribuir pedido a mecânico | `Atribuir pedido a mecânico` (`include` `Verificar estado do pedido`) | `/rececao` · `POST /api/pedidos/[codigo]/atribuir` | **T03** (pré-condição de atribuição antes de iniciar) + teste automático Vitest de atribuição válida e recusa em estado terminal / funcionário não mecânico. |
| **RF03** — Iniciar reparação | `Iniciar reparação` (`include` `Verificar estado do pedido` e `Verificar atribuição do pedido`) | `/mecanico` · `POST /api/pedidos/[codigo]/iniciar` | **T03** — Início de reparação válido (`RECEBIDO` → `EM_REPARACAO`) + teste automático Vitest de recusa sem mecânico atribuído, mecânico errado ou estado inválido. |
| **RF05** — Concluir reparação | `Concluir reparação` (`include` `Verificar estado do pedido` e `Verificar atribuição do pedido`) | `/mecanico` · `POST /api/pedidos/[codigo]/concluir` | **T04** — Conclusão válida (`EM_REPARACAO` → `PRONTO_PARA_ENTREGA`) + teste automático Vitest de recusa fora de `EM_REPARACAO` ou mecânico errado. |
| **RF06** — Entregar bicicleta | `Entregar bicicleta` (`include` `Verificar estado do pedido`; também modelado no Diagrama de Sequência) | `/rececao` · `POST /api/pedidos/[codigo]/entregar` | **T05** — Entrega válida em `PRONTO_PARA_ENTREGA` (`ENTREGUE`).<br>**T06** — Entrega prematura recusada (`409`, estado mantém-se inalterado). |
| **RF08** — Consultar pedidos, histórico, estado e progresso | `Consultar pedidos`, `Consultar histórico de pedidos`, `Consultar pedidos atribuídos`, `Consultar estado do pedido` (`extend` `Consultar progresso da reparação`) | `/rececao`, `/mecanico`, `/cliente` · `GET /api/pedidos`, `GET /api/pedidos/[codigo]` | Teste automático Vitest de consulta por código válido (`200`) e código inválido/inexistente (`404`), e verificação manual dos percursos de consulta e filtros. |

## Notas de cobertura

- O ecrã inicial (`/`) faz a escolha do perfil de teste (`Rececionista`, `Mecânico` ou `Cliente`), encaminhando para `/rececao`, `/mecanico` e `/cliente`.
- Os dois requisitos não incluídos nesta tabela curta de seis linhas continuam cobertos na aplicação e na suíte automática de testes em `app/tests/`:
  - **RF04** (Atualizar progresso da reparação): caso de uso `Atualizar progresso da reparação`, rota `/mecanico` e endpoint `POST /api/pedidos/[codigo]/progresso`.
  - **RF07** (Cancelar pedido): caso de uso `Cancelar pedido`, rota `/rececao` e endpoint `POST /api/pedidos/[codigo]/cancelar`.
- A numeração `T01` a `T06` corresponde aos seis cenários obrigatórios (registo válido, duplicado, início, conclusão, entrega válida e entrega prematura recusada) e deve manter-se alinhada com `relatorio/testes.md`.