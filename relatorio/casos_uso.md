# Casos de uso

Casos de uso detalhados do sistema **Pedal Aberto**: `Registar pedido` e `Entregar bicicleta`.

O texto segue o Diagrama de Casos de Uso (atores, relações `include` e `extend`), o Diagrama de Sequência de `Entregar bicicleta` e o Diagrama de Estados do `PedidoReparacao`. Os nomes das classes, operações e estados são os do Diagrama de Classes.

## 1. Registar pedido

| Campo | Descrição |
|---|---|
| Ator principal | Rececionista |
| Ator interessado | Cliente (pede a reparação no balcão; o registo no sistema é feito pelo Rececionista) |
| Casos de uso incluídos | `Verificar pedido em aberto da bicicleta`, `Emitir código do pedido` |
| Casos de uso que estendem este | `Registar bicicleta` (quando a bicicleta ainda não está registada) e, por sua vez, `Registar cliente` (quando o cliente ainda não existe) |
| Regra de negócio | Uma bicicleta só pode ter um pedido em aberto (não `ENTREGUE` nem `CANCELADO`) |

O Cliente não cria o pedido diretamente. O caso de uso `Solicitar reparação`, do Cliente, inclui `Registar pedido`: o cliente pede a reparação no balcão e o Rececionista executa o registo no sistema.

### Pré-condições

- O Rececionista tem acesso ao sistema (na aplicação, o perfil de teste **Rececionista** está escolhido).
- O Cliente entregou a bicicleta no balcão e indicou a avaria, para que a descrição da avaria possa ser registada.
- A bicicleta e o Cliente existem no sistema. Se ainda não existirem, o fluxo estende-se com `Registar cliente` e `Registar bicicleta` antes de continuar.

### Fluxo principal

1. O Rececionista inicia `Registar pedido` e indica a bicicleta, o rececionista que faz o registo e a descrição da avaria.
2. O sistema valida os dados recebidos: a bicicleta, o rececionista e a descrição da avaria são obrigatórios, e a descrição não pode estar vazia nem só com espaços.
3. O sistema consulta o `RegistoBicicletas` (`obterBicicleta`) e confirma que a bicicleta existe. A associação da bicicleta a um cliente registado vem da chave estrangeira `bicicletas.cliente_id`.
4. O sistema consulta o `RegistoFuncionarios` (`obterFuncionario`) e confirma que o rececionista existe e tem o papel `RECECIONISTA`.
5. O sistema executa o caso de uso incluído `Verificar pedido em aberto da bicicleta`: consulta `RegistoPedidos.existePedidoEmAberto(bicicleta)`. Um pedido está em aberto quando não está `ENTREGUE` nem `CANCELADO`. O resultado é falso: a bicicleta não tem pedido em aberto.
6. O sistema executa o caso de uso incluído `Emitir código do pedido`: gera um código único no formato `PA-AAAA-NNNN` para o ano corrente, a seguir ao último código emitido nesse ano. O código nunca é reutilizado.
7. O sistema cria o `PedidoReparacao` no estado `RECEBIDO`, com o código emitido, a data de entrada igual à data e hora do registo, a descrição da avaria, a bicicleta e o rececionista associados e com `mecanicoId` nulo (sem mecânico atribuído).
8. O sistema guarda o pedido no `RegistoPedidos` (`guardar(pedido)`).
9. O sistema apresenta o código do pedido ao Rececionista.
10. O Rececionista comunica o código ao Cliente.
11. O caso de uso termina.

### Fluxo de recusa

1. **Bicicleta com pedido em aberto (passo 5).** O sistema deteta que a bicicleta já tem um pedido que não está `ENTREGUE` nem `CANCELADO`. O registo é recusado com a mensagem «Esta bicicleta já tem um pedido em aberto.» (HTTP 409 na API). Não é criado pedido nem emitido código, e o pedido existente mantém-se como estava. O Rececionista informa o Cliente de que a bicicleta já tem uma reparação em curso.
2. **Descrição da avaria em falta, vazia ou em branco (passo 2).** Se o campo não for indicado (ou não for texto), o sistema recusa com «O campo descrição da avaria é obrigatório.»; se for vazio ou só com espaços, com «O campo descrição da avaria não pode estar vazio.» (HTTP 400 nos dois casos). Não é criado pedido. O Rececionista pede a descrição da avaria ao Cliente e repete o registo.
3. **Bicicleta inexistente (passo 3).** A bicicleta não existe no registo: o sistema devolve «Bicicleta não encontrada.» (HTTP 404) e não cria o pedido.
4. **Rececionista inválido (passo 4).** O funcionário indicado não existe (HTTP 404, «Rececionista não encontrado.») ou não tem o papel `RECECIONISTA` (HTTP 400, «O funcionário indicado não é rececionista.»). O pedido não é criado.
5. **Registo simultâneo para a mesma bicicleta.** O índice único parcial da base de dados garante que existe no máximo um pedido em aberto por bicicleta. Se outro registo entrar primeiro, o segundo é recusado com a mesma mensagem e o mesmo HTTP 409 do ponto 1.

### Extensões (casos de uso que estendem Registar pedido)

Se o Cliente ou a bicicleta ainda não estiverem registados, o registo não é recusado: o fluxo estende-se com os casos de uso do Diagrama de Casos de Uso e retoma no passo 3 do fluxo principal.

- **Bicicleta ainda não registada.** O caso de uso `Registar bicicleta` estende `Registar pedido`: o Rececionista regista a bicicleta para um cliente existente e retoma o passo 3.
- **Cliente ainda não registado.** O caso de uso `Registar cliente` estende `Registar bicicleta`: o Rececionista regista primeiro o cliente, depois a bicicleta e retoma o passo 3. Estes dois casos de uso só acontecem quando o registo ainda não existe.

### Resultado

- Em caso de sucesso, existe um novo `PedidoReparacao` no estado `RECEBIDO`, com código único `PA-AAAA-NNNN`, data de entrada preenchida e `mecanicoId` nulo (sem mecânico atribuído). É o estado inicial do Diagrama de Estados (`[*] --> Recebido`).
- A bicicleta passa a ter um pedido em aberto: enquanto o pedido não estiver `ENTREGUE` ou `CANCELADO`, não é aceite um novo registo para a mesma bicicleta.
- O código do pedido foi emitido e comunicado ao Cliente, que o pode usar em `Consultar estado do pedido` e `Consultar progresso da reparação`.
- O pedido fica disponível para as operações seguintes: `Atribuir pedido a mecânico` (pedido em aberto), `Iniciar reparação` (depois de atribuído o mecânico) e `Cancelar pedido` (enquanto estiver `RECEBIDO`).
- Em caso de recusa, não há pedido novo nem código novo, e o estado do sistema mantém-se.

## 2. Entregar bicicleta

| Campo | Descrição |
|---|---|
| Ator principal | Rececionista (confirma a entrega no sistema e entrega a bicicleta) |
| Ator secundário | Cliente (recebe a bicicleta e confirma a receção) |
| Caso de uso incluído | `Verificar estado do pedido` |
| Regra de negócio | A entrega só é aceite no estado `PRONTO_PARA_ENTREGA`; nos restantes estados é recusada e o estado mantém-se |

### Pré-condições

- O Rececionista tem acesso ao sistema (na aplicação, o perfil de teste **Rececionista** está escolhido).
- O pedido existe no sistema e é identificado pelo código `PA-AAAA-NNNN`.
- O Cliente está presente no balcão para receber a bicicleta.

O estado do pedido não é pré-condição: é verificado dentro do caso de uso, no caso de uso incluído `Verificar estado do pedido` (passo 4). Se o pedido não estiver `PRONTO_PARA_ENTREGA`, aplica-se o fluxo de recusa 3 e o estado mantém-se.

### Fluxo principal

1. O Rececionista indica o código do pedido no ecrã de entrega (`indicarCodigo(codigoPedido)`).
2. O ecrã confirma que o código está preenchido.
3. O ecrã pede o pedido ao `RegistoPedidos` (`obterPedido(codigoPedido)`) e obtém o `PedidoReparacao` correspondente.
4. O sistema executa o caso de uso incluído `Verificar estado do pedido`: o pedido está no estado `PRONTO_PARA_ENTREGA`.
5. O ecrã chama `confirmarEntrega()` no `PedidoReparacao`.
6. O pedido valida a guarda `[estado = Pronto para entrega]`, regista a data de entrega (`registarDataEntrega()`) e passa ao estado `ENTREGUE`; devolve `aceite`.
7. O ecrã guarda o pedido atualizado no `RegistoPedidos` (`guardar(pedido)`).
8. O ecrã confirma ao Rececionista que a entrega foi registada, com o estado `Entregue` (rótulo de `ENTREGUE`).
9. O Rececionista entrega a bicicleta ao Cliente.
10. O Cliente recebe a bicicleta e confirma a receção.
11. O caso de uso termina.

### Fluxo de recusa

1. **Código vazio (passo 2).** O ecrã devolve o aviso «Indique o código do pedido» e não consulta o `RegistoPedidos`. Nada é alterado.
2. **Código inexistente (passo 3).** O `RegistoPedidos` não encontra o pedido. O ecrã devolve o erro «Código de pedido inválido» (HTTP 404 na API, «Pedido não encontrado.»). Nada é alterado.
3. **Pedido noutro estado (passos 4 a 6).** O caso de uso `Verificar estado do pedido` não se confirma: `confirmarEntrega()` devolve `recusado` com o estado atual, o pedido não regista a data de entrega e mantém o estado. O ecrã apresenta o aviso «O pedido não está pronto para entrega» (HTTP 409 na API, «A entrega só é possível quando o pedido está pronto para entrega.»). Aplica-se a `RECEBIDO`, `EM_REPARACAO` e `CANCELADO`; aplica-se também a `ENTREGUE`, porque uma entrega já confirmada não pode ser repetida. O Rececionista informa o Cliente do estado atual do pedido.

### Resultado

- Se a entrega for aceite, o pedido fica no estado `ENTREGUE`, com a data de entrega preenchida. É a transição `Pronto para entrega --> Entregue` do Diagrama de Estados, com o evento `confirmarEntrega`, a guarda `[estado = Pronto para entrega]` e o efeito `/ registarDataEntrega()`. É o estado final do `PedidoReparacao` (`Entregue --> [*]`).
- A bicicleta deixa de ter um pedido em aberto e pode voltar a ser registada num pedido novo. A bicicleta é entregue ao Cliente e o atendimento termina.
- Se a entrega for recusada, o estado, as datas e o histórico do pedido mantêm-se exatamente iguais, e o Rececionista é informado do motivo da recusa.

## 3. Relação com os diagramas

| Diagrama | O que fica confirmado |
|---|---|
| `diagrama_casos_uso` | `Solicitar reparação` inclui `Registar pedido`; `Registar pedido` inclui `Verificar pedido em aberto da bicicleta` e `Emitir código do pedido`; `Registar bicicleta` estende `Registar pedido` e `Registar cliente` estende `Registar bicicleta`; `Entregar bicicleta` é do Rececionista e do Cliente e inclui `Verificar estado do pedido` |
| `diagrama_sequencia` | O fluxo de `Entregar bicicleta` segue as mensagens do ecrã `Entrega` com o `RegistoPedidos` e o `PedidoReparacao`, incluindo os casos de código vazio, código inválido e estado diferente de Pronto para entrega |
| `diagrama_estados` | `[*] --> Recebido` no registo do pedido; `Pronto para entrega --> Entregue` com a guarda `[estado = Pronto para entrega]` e o efeito `/ registarDataEntrega()`; `Entregue --> [*]` |
| `diagrama_classes` | `Rececionista.registarPedido`, `Rececionista.entregarBicicleta`, `RegistoPedidos.obterPedido`, `RegistoPedidos.existePedidoEmAberto`, `RegistoPedidos.guardar`, `PedidoReparacao.confirmarEntrega`, `PedidoReparacao.registarDataEntrega` e `PedidoReparacao.podeEntregar` |
