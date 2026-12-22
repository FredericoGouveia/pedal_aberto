# Diagramas

Diagramas do Pedal Aberto em Mermaid. Cada pasta tem o fonte editável em `vetorizado/`, o PDF e o PNG com o mesmo nome da pasta.

| Pasta | Diagrama | Ficheiros |
|---|---|---|
| `diagrama_casos_uso` | Diagrama de Casos de Uso | `vetorizado/diagrama_casos_uso.mmd`, `.pdf`, `.png` |
| `diagrama_classes` | Diagrama de Classes | `vetorizado/diagrama_classes.mmd`, `.pdf`, `.png` |
| `diagrama_sequencia` | Diagrama de Sequência de Entregar bicicleta | `vetorizado/diagrama_sequencia.mmd`, `.pdf`, `.png` |
| `diagrama_estados` | Diagrama de Estados do PedidoReparacao | `vetorizado/diagrama_estados.mmd`, `.pdf`, `.png` |

## Diagrama de Casos de Uso

Atores: Rececionista, Mecânico e Cliente. A fronteira do sistema contém os casos de uso; os atores ficam fora.

- **«include» Registar pedido -> Verificar pedido em aberto da bicicleta**: o registo só avança se a bicicleta não tiver outro pedido em aberto. É comportamento obrigatório.
- **«include» Entregar bicicleta -> Verificar estado do pedido**: a entrega exige que o pedido esteja Pronto para entrega.
- **«include» Cancelar pedido -> Verificar estado do pedido**: só se pode cancelar antes de iniciar a reparação.
- **«include» Iniciar reparação -> Verificar estado do pedido**: a reparação só começa se o pedido estiver Recebido e tiver mecânico atribuído.
- **«include» Concluir reparação -> Verificar estado do pedido**: a conclusão só é válida a partir de Em reparação.
- **«extend» Registar bicicleta -> Registar pedido**: a bicicleta só é criada no registo quando ainda não existe; se já existir, o registo usa a bicicleta existente.
- `Atribuir pedido a mecânico` é um caso de uso base do Rececionista: o enunciado dá a atribuição como uma ação própria, que pode acontecer depois do registo. `Entregar bicicleta` também é um caso base do Rececionista, com o mesmo nome do caso de uso detalhado no enunciado.
- Não foi usada generalização: os três atores têm responsabilidades distintas e nenhum caso de uso é uma especialização de outro.

## Diagrama de Classes

- **Funcionario <|-- Rececionista** e **Funcionario <|-- Mecanico**: os dois funcionários partilham `idFuncionario` e `nome`; `Funcionario` é abstrata.
- **Cliente "1" -- "0..*" Bicicleta (possui)**: cada bicicleta pertence a um cliente; um cliente pode ter várias bicicletas.
- **Bicicleta "1" -- "0..*" PedidoReparacao (refere-se)**: cada pedido refere-se a uma única bicicleta; uma bicicleta pode ter vários pedidos ao longo do tempo. A regra "só um pedido em aberto" fica na nota da classe e em `temPedidoEmAberto()`.
- **Mecanico "0..1" -- "0..*" PedidoReparacao (responsável)**: cada pedido pode ter zero ou um mecânico responsável; um mecânico pode ter vários pedidos.
- **Rececionista "1" -- "0..*" PedidoReparacao (regista)**: cada pedido é registado por um rececionista; um rececionista pode registar vários pedidos.
- **Rececionista** tem `registarBicicleta(...)` para o caso de uso `Registar bicicleta` e `registarPedido(...)` para o registo do pedido.
- **Cliente** tem `consultarPedido(codigoPedido)` para obter o pedido completo (estado, avaria e progresso) e `consultarEstado(codigoPedido)` para obter apenas o estado.
- **PedidoReparacao "1" *-- "0..*" RegistoProgresso (histórico)**: composição; o histórico de progresso pertence ao pedido e não existe sem ele.
- **Mecanico "1" -- "0..*" RegistoProgresso (atualiza)**: cada registo de progresso é criado por um mecânico; um mecânico pode criar vários.
- **PedidoReparacao --> EstadoPedido**: o estado do pedido é uma enumeração com os cinco estados do enunciado.
- **Cliente ..> PedidoReparacao (consulta)**: o cliente consulta o estado com o código do pedido, mas não é dono do pedido; por isso é uma dependência e não uma associação.
- Tipos usados segundo a UC: `Texto`, `Data`, `Booleano`. Os identificadores são `Texto` porque códigos e números de série não são quantidades.

## Diagrama de Sequência de Entregar bicicleta

O Rececionista confirma a entrega com o código do pedido no ecrã `Entrega`. O ecrã chama `confirmarEntrega()` no objeto `pedido: PedidoReparacao`, que valida e regista a mudança. O fragmento `alt` separa os dois resultados:

- `[estado = Pronto para entrega]`: o pedido devolve `aceite`, o ecrã confirma e o Rececionista entrega a bicicleta ao Cliente.
- `[estado ≠ Pronto para entrega]`: o pedido devolve `recusado` e o ecrã apresenta o aviso; o estado mantém-se.

## Diagrama de Estados do PedidoReparacao

- `[*] --> Recebido`: estado inicial quando o pedido é criado.
- `Recebido --> Em reparação`: evento `iniciarReparacao`, guarda `[mecanicoAtribuido]`, efeito `/ registarInicioReparacao()`.
- `Recebido --> Cancelado`: evento `cancelar`, guarda `[estado = Recebido]`, efeito `/ registarCancelamento()`.
- `Em reparação --> Em reparação`: evento `atualizarProgresso`, guarda `[descricao != ""]`, efeito `/ adicionarRegistoProgresso()`; representa a atualização de progresso sem mudar de estado.
- `Em reparação --> Pronto para entrega`: evento `concluirReparacao`, efeito `/ registarConclusaoReparacao()`.
- `Pronto para entrega --> Entregue`: evento `confirmarEntrega`, guarda `[estado = Pronto para entrega]`, efeito `/ registarDataEntrega()`.
- `Entregue` e `Cancelado` são estados finais.

## Renderizar

Com o Mermaid CLI (`mmdc`) e, como o Chromium do sistema é o `/usr/bin/chromium`, um `puppeteer-config.json` com `executablePath`:

```bash
mmdc -i vetorizado/diagrama_classes.mmd -o diagrama_classes.pdf -f -w 2400
mmdc -i vetorizado/diagrama_classes.mmd -o diagrama_classes.png -w 3000 -s 2 -b white
```
