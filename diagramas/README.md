# Diagramas

Diagramas do Pedal Aberto em Mermaid. Cada pasta tem o fonte editável em `vetorizado/`, o PDF e o PNG com o mesmo nome da pasta.

| Pasta | Diagrama | Ficheiros |
|---|---|---|
| `diagrama_casos_uso` | Diagrama de Casos de Uso (`usecase-beta`) | `vetorizado/diagrama_casos_uso.mmd`, `.pdf`, `.png` |
| `diagrama_classes` | Diagrama de Classes | `vetorizado/diagrama_classes.mmd`, `.pdf`, `.png` |
| `diagrama_sequencia` | Diagrama de Sequência de Entregar bicicleta | `vetorizado/diagrama_sequencia.mmd`, `.pdf`, `.png` |
| `diagrama_estados` | Diagrama de Estados do PedidoReparacao | `vetorizado/diagrama_estados.mmd`, `.pdf`, `.png` |

## Diagrama de Casos de Uso

Feito com o tipo nativo `usecase-beta` do Mermaid 12: atores em boneco, casos de uso em elipse, fronteira do sistema e relações UML.

Atores: Rececionista, Mecânico e Cliente. A fronteira `Sistema Pedal Aberto` contém 14 casos de uso.

- **«include» Registar pedido -> Verificar pedido em aberto da bicicleta**: o registo só avança se a bicicleta não tiver outro pedido em aberto. O comportamento é obrigatório.
- **«include» Entregar bicicleta -> Verificar estado do pedido**: a entrega exige que o pedido esteja Pronto para entrega.
- **«include» Cancelar pedido -> Verificar estado do pedido**: só se pode cancelar antes de iniciar a reparação.
- **«include» Iniciar reparação -> Verificar estado do pedido**: a reparação só começa se o pedido estiver Recebido e tiver mecânico atribuído.
- **«include» Atualizar progresso da reparação -> Verificar estado do pedido**: só há progresso enquanto o pedido estiver Em reparação.
- **«include» Concluir reparação -> Verificar estado do pedido**: a conclusão só é válida a partir de Em reparação.
- **«extend» Registar bicicleta -> Registar pedido**: a bicicleta só é criada no registo quando ainda não existe; se já existir, o registo usa a bicicleta existente.
- `Atribuir pedido a mecânico` é um caso de uso base do Rececionista, porque o enunciado dá a atribuição como uma ação própria que pode acontecer depois do registo. `Entregar bicicleta` também é um caso base do Rececionista, com o nome usado no enunciado.
- As notas do diagrama registam as duas regras de negócio principais: um pedido em aberto por bicicleta e entrega só no estado Pronto para entrega.
- Não foi usada generalização: os três atores têm responsabilidades distintas e nenhum caso de uso é uma especialização de outro.

## Diagrama de Classes

Classes: Oficina, Funcionario (abstrata), Rececionista, Mecanico, Cliente, Bicicleta, PedidoReparacao, RegistoProgresso, RegistoPedidos e a enumeração EstadoPedido.

- **Oficina "1" o-- "0..*" Funcionario (emprega)**: agregação; os funcionários existem independentemente da oficina.
- **Oficina "1" -- "0..*" PedidoReparacao (gere)**: cada pedido é gerido por uma oficina; uma oficina gere vários pedidos.
- **Funcionario <|-- Rececionista** e **Funcionario <|-- Mecanico**: generalização; os dois partilham `idFuncionario`, `nome` e `contacto`.
- **Cliente "1" -- "0..*" Bicicleta (possui)**: cada bicicleta pertence a um cliente; um cliente pode ter várias bicicletas.
- **Bicicleta "1" -- "0..*" PedidoReparacao (refere-se)**: cada pedido refere-se a uma única bicicleta; uma bicicleta pode ter vários pedidos ao longo do tempo. A regra "só um pedido em aberto" fica na nota da classe e em `temPedidoEmAberto()`.
- **Mecanico "0..1" -- "0..*" PedidoReparacao (responsável)**: cada pedido pode ter zero ou um mecânico responsável; um mecânico pode ter vários pedidos.
- **Rececionista "1" -- "0..*" PedidoReparacao (regista)**: cada pedido é registado por um rececionista; um rececionista pode registar vários pedidos.
- **PedidoReparacao "1" *-- "0..*" RegistoProgresso (histórico)**: composição; o histórico de progresso pertence ao pedido e não existe sem ele.
- **Mecanico "1" -- "0..*" RegistoProgresso (atualiza)**: cada registo de progresso é criado por um mecânico; um mecânico pode criar vários.
- **RegistoPedidos "1" o-- "0..*" PedidoReparacao (armazena)**: agregação; o repositório guarda referências aos pedidos e é usado na pesquisa por código.
- **PedidoReparacao --> EstadoPedido**: o estado do pedido é uma enumeração com os cinco estados do enunciado.
- **Cliente ..> PedidoReparacao (consulta)**: dependência; o cliente consulta o pedido com o código, mas não é dono dele.
- As operações privadas `registarInicio()`, `registarConclusao()`, `registarDataEntrega()`, `registarCancelamento()` e `adicionarRegistoProgresso()` correspondem aos efeitos das transições do diagrama de estados.
- Tipos usados segundo a UC: `Texto`, `Data`, `Booleano`. Os identificadores são `Texto` porque códigos e números de série não são quantidades.

## Diagrama de Sequência de Entregar bicicleta

Participantes: Rececionista, `ecrã: Entrega`, `registo: RegistoPedidos`, `pedido: PedidoReparacao` e Cliente.

1. O Rececionista indica o código no ecrã; o ecrã pede o pedido ao `RegistoPedidos`.
2. Se o pedido não existir, o ecrã devolve erro de código inválido.
3. Se existir, o ecrã chama `confirmarEntrega()` no objeto `PedidoReparacao`, que valida o estado.
4. `[estado = Pronto para entrega]`: o pedido devolve `aceite`, o ecrã confirma a entrega e o Rececionista entrega a bicicleta ao Cliente.
5. `[estado ≠ Pronto para entrega]`: o pedido devolve `recusado` e o ecrã apresenta o aviso; o estado mantém-se.

## Diagrama de Estados do PedidoReparacao

- `[*] --> Recebido`: estado inicial quando o pedido é criado.
- `Recebido --> Em reparação`: evento `iniciarReparacao`, guarda `[mecanicoAtribuido]`, efeito `/ registarInicio()`.
- `Recebido --> Cancelado`: evento `cancelar`, guarda `[estado = Recebido]`, efeito `/ registarCancelamento()`.
- `Em reparação --> Em reparação`: evento `atualizarProgresso`, guarda `[descricao != ""]`, efeito `/ adicionarRegistoProgresso(descricao)`; atualiza o progresso sem mudar de estado.
- `Em reparação --> Pronto para entrega`: evento `concluirReparacao`, efeito `/ registarConclusao()`.
- `Pronto para entrega --> Entregue`: evento `confirmarEntrega`, guarda `[estado = Pronto para entrega]`, efeito `/ registarDataEntrega()`.
- `Entregue` e `Cancelado` são estados finais.
- Cada estado tem uma descrição do que representa; as notas registam o cancelamento, a regra de entrega e o efeito das atualizações de progresso.

## Renderizar

Com o Mermaid CLI 12 (o `usecase-beta` exige Mermaid 12) e, como o Chromium do sistema é o `/usr/bin/chromium`, um `puppeteer-config.json` com `executablePath`:

```bash
npx @mermaid-js/mermaid-cli@12 -i vetorizado/diagrama_classes.mmd -o diagrama_classes.pdf --size 2400
npx @mermaid-js/mermaid-cli@12 -i vetorizado/diagrama_classes.mmd -o diagrama_classes.png --size 2400 -s 2 -b white
```
