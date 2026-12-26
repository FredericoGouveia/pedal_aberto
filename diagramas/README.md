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

Atores: Rececionista, Mecânico e Cliente. A fronteira `Sistema Pedal Aberto` contém 20 casos de uso.

### Atores e casos de uso

- **Rececionista:** `Registar cliente`, `Registar bicicleta`, `Registar pedido`, `Atribuir pedido a mecânico`, `Consultar pedidos`, `Consultar histórico de pedidos`, `Cancelar pedido`, `Entregar bicicleta` e `Reabrir pedido cancelado`.
- **Mecânico:** `Consultar pedidos atribuídos`, `Iniciar reparação`, `Atualizar progresso da reparação` e `Concluir reparação`.
- **Cliente:** `Solicitar reparação`, `Consultar estado do pedido`, `Consultar progresso da reparação` e `Entregar bicicleta` (recebe a bicicleta).

O cliente não cria o registo diretamente. O caso de uso `Solicitar reparação` representa o pedido do cliente no balcão e inclui `Registar pedido`, que é executado pelo Rececionista. Assim, o cliente pode pedir a reparação, consultar o estado e o progresso com o código e receber a bicicleta.

### Relações include

- `Solicitar reparação` include `Registar pedido`: o pedido do cliente implica o registo do pedido no sistema.
- `Registar pedido` include `Verificar pedido em aberto da bicicleta`: o registo só avança se a bicicleta não tiver outro pedido em aberto.
- `Registar pedido` include `Emitir código do pedido`: o registo termina com a emissão do código que o cliente usa para consultar.
- `Cancelar pedido` include `Verificar estado do pedido`: só se cancela antes de iniciar a reparação.
- `Entregar bicicleta` include `Verificar estado do pedido`: só se entrega no estado Pronto para entrega.
- `Reabrir pedido cancelado` include `Verificar estado do pedido` e `Verificar pedido em aberto da bicicleta`: só se reabre um pedido Cancelado e se a bicicleta não tiver outro pedido em aberto.
- `Atribuir pedido a mecânico` include `Verificar estado do pedido`: só se atribui um mecânico a um pedido em aberto.
- `Iniciar reparação`, `Atualizar progresso da reparação` e `Concluir reparação` include `Verificar estado do pedido`: a operação só é válida no estado adequado.
- `Iniciar reparação`, `Atualizar progresso da reparação` e `Concluir reparação` include `Verificar atribuição do pedido`: o mecânico só opera pedidos que lhe foram atribuídos.

### Relações extend

- `Registar bicicleta` extend `Registar pedido`: só acontece quando a bicicleta ainda não está registada; se já existir, o registo usa a bicicleta existente.
- `Registar cliente` extend `Registar bicicleta`: só acontece quando o cliente ainda não existe.
- `Consultar progresso da reparação` extend `Consultar estado do pedido`: acrescenta o histórico de progresso quando o cliente o pede.

Não foi usada generalização: os três atores têm responsabilidades distintas e nenhum caso de uso é uma especialização de outro.

### Regras e alteração

- Notas do diagrama: um pedido em aberto por bicicleta; entrega só em Pronto para entrega; cancelar só antes de iniciar a reparação; o cliente consulta com o código; o registo do cliente e da bicicleta só quando ainda não existem.
- `Reabrir pedido cancelado` cobre a alteração pedida pela oficina (item 11 do enunciado): reabrir um pedido cancelado se a bicicleta não tiver outro pedido em aberto. O diagrama de classes (`PedidoReparacao.reabrir()`) e o diagrama de estados (transição `Cancelado --> Recebido`) refletem a mesma regra.

## Diagrama de Classes

Classes: Oficina, Funcionario (abstrata), Rececionista, Mecanico, Cliente, Bicicleta, PedidoReparacao, RegistoProgresso, RegistoPedidos, RegistoClientes, RegistoBicicletas, RegistoFuncionarios e a enumeração EstadoPedido.

- **Oficina "1" o-- "0..*" Funcionario (emprega)**: agregação; os funcionários existem independentemente da oficina.
- **Oficina "1" -- "0..*" PedidoReparacao (gere)**: cada pedido é gerido por uma oficina; uma oficina gere vários pedidos.
- **Oficina "1" *-- "1" RegistoPedidos, RegistoClientes, RegistoBicicletas e RegistoFuncionarios (mantém)**: composição; os registos pertencem à oficina e não existem sem ela.
- **Funcionario <|-- Rececionista** e **Funcionario <|-- Mecanico**: generalização; os dois partilham `idFuncionario`, `nome` e `contacto`.
- **Cliente "1" -- "0..*" Bicicleta (possui)**: cada bicicleta pertence a um cliente; um cliente pode ter várias bicicletas.
- **Bicicleta "1" -- "0..*" PedidoReparacao (refere-se)**: cada pedido refere-se a uma única bicicleta; uma bicicleta pode ter vários pedidos ao longo do tempo. A regra de um pedido em aberto fica na nota da classe, em `Bicicleta.temPedidoEmAberto()` e em `RegistoPedidos.existePedidoEmAberto()`.
- **Mecanico "0..1" -- "0..*" PedidoReparacao (responsável)**: cada pedido pode ter zero ou um mecânico responsável; um mecânico pode ter vários pedidos.
- **Rececionista "1" -- "0..*" PedidoReparacao (regista)**: cada pedido é registado por um rececionista; um rececionista pode registar vários pedidos.
- **PedidoReparacao "1" *-- "0..*" RegistoProgresso (histórico)**: composição; o histórico de progresso pertence ao pedido e não existe sem ele.
- **Mecanico "1" -- "0..*" RegistoProgresso (atualiza)**: cada registo de progresso é criado por um mecânico; um mecânico pode criar vários.
- **RegistoPedidos "1" o-- "0..*" PedidoReparacao (armazena)**, **RegistoClientes "1" o-- "0..*" Cliente (armazena)**, **RegistoBicicletas "1" o-- "0..*" Bicicleta (armazena)** e **RegistoFuncionarios "1" o-- "0..*" Funcionario (armazena)**: agregação; os registos guardam referências e os objetos existem fora deles. O `RegistoPedidos` é o repositório usado no diagrama de sequência.
- **PedidoReparacao --> EstadoPedido (estado)** e **RegistoProgresso --> EstadoPedido (estado)**: o estado atual do pedido e o estado registado em cada progresso usam a enumeração com os cinco estados do enunciado.
- **Cliente ..> PedidoReparacao (consulta)** e **Cliente ..> RegistoProgresso (consulta progresso)**: dependência; o cliente consulta o pedido e o progresso pelo código, mas não é dono deles.

Operações relevantes para as regras:

- `PedidoReparacao` tem `atribuirMecanico()`, `iniciarReparacao()`, `atualizarProgresso()`, `concluirReparacao()`, `confirmarEntrega()`, `cancelar()` e `reabrir()`. As operações privadas `registarInicio()`, `registarConclusao()`, `registarDataEntrega()`, `registarCancelamento()`, `registarReabertura()` e `adicionarRegistoProgresso()` correspondem aos efeitos das transições do diagrama de estados.
- `podeCancelar()`, `podeEntregar()`, `podeReabrir()`, `estaEmAberto()` e `temMecanicoAtribuido()` tornam explícitas as guardas dos casos de uso e das transições.
- `Bicicleta` tem `temPedidoEmAberto()`, `pedidoEmAberto()` e `historicoPedidos()`. `RegistoPedidos` tem `existePedidoEmAberto()`, `listarPorMecanico()`, `listarPorBicicleta()` e `listarPedidos(estado)`.
- `Rececionista` tem as operações de registo de cliente, bicicleta e pedido, atribuição, consulta, cancelamento, reabertura e entrega. `Mecanico` tem consulta de pedidos atribuídos, início, progresso e conclusão. `Cliente` tem consulta de pedido, estado e progresso.
- A reabertura usa `dataReabertura` e `reabrir()` e só é permitida se a bicicleta não tiver outro pedido em aberto.
- Tipos usados segundo a UC: `Texto`, `Data`, `Booleano`. Os identificadores são `Texto` porque códigos e números de série não são quantidades.

## Diagrama de Sequência de Entregar bicicleta

Participantes: Rececionista, `ecrã: Receção`, `registo: RegistoPedidos`, `pedido: PedidoReparacao` e Cliente.

1. Na lista da Receção, o Rececionista escolhe o cartão do pedido e carrega em «Confirmar entrega». O botão só aparece nos pedidos no estado Pronto para entrega.
2. O ecrã pede confirmação e o Rececionista confirma.
3. O ecrã pede o pedido ao `RegistoPedidos` (`obterPedido(codigoPedido)`), relendo o estado atual.
4. Se o pedido não existir, o ecrã devolve erro de pedido não encontrado.
5. Se existir, o ecrã chama `confirmarEntrega()` no objeto `PedidoReparacao`, que valida o estado.
6. `[estado = Pronto para entrega]`: o pedido regista a data de entrega e devolve `aceite`; o ecrã guarda o pedido, confirma ao Rececionista o estado Entregue, e o Rececionista entrega a bicicleta ao Cliente, que confirma a receção.
7. `[estado ≠ Pronto para entrega]`: o pedido devolve `recusado` com o estado atual e o ecrã apresenta o aviso; o estado mantém-se.
8. A nota do diagrama regista a regra: a lista só mostra a ação nos pedidos Pronto para entrega e a entrega só é aceite nesse estado.

## Diagrama de Estados do PedidoReparacao

- `[*] --> Recebido`: estado inicial quando o pedido é criado.
- `Recebido --> Em reparação`: evento `iniciarReparacao`, guarda `[mecanicoAtribuido]`, efeito `/ registarInicio()`.
- `Recebido --> Cancelado`: evento `cancelar`, guarda `[estado = Recebido]`, efeito `/ registarCancelamento()`.
- `Em reparação --> Em reparação`: evento `atualizarProgresso`, guarda `[descricao != ""]`, efeito `/ adicionarRegistoProgresso(descricao)`; atualiza o progresso sem mudar de estado.
- `Em reparação --> Pronto para entrega`: evento `concluirReparacao`, guarda `[estado = Em reparação]`, efeito `/ registarConclusao()`.
- `Pronto para entrega --> Entregue`: evento `confirmarEntrega`, guarda `[estado = Pronto para entrega]`, efeito `/ registarDataEntrega()`.
- `Cancelado --> Recebido`: evento `reabrir`, guarda `[bicicleta sem outro pedido em aberto]`, efeito `/ registarReabertura()`; cobre a alteração pedida pela oficina.
- `Entregue --> [*]`: estado final. `Cancelado` fica terminal enquanto não for reaberto; a reabertura é a única saída para `Recebido`.
- Cada estado tem uma descrição do que representa. As notas registam o cancelamento, a regra de entrega, o efeito das atualizações de progresso e a reabertura.
- A atribuição de mecânico é um evento interno que não muda de estado; fica no caso de uso `Atribuir pedido a mecânico` e na operação `PedidoReparacao.atribuirMecanico()`, por isso não aparece como transição do diagrama de estados.

## Renderizar

Com o Mermaid CLI 12 (o `usecase-beta` exige Mermaid 12) e, quando o Chromium do sistema não é encontrado, um `puppeteer-config.json` com `executablePath`:

```bash
npx @mermaid-js/mermaid-cli@12 -i vetorizado/diagrama_classes.mmd -o diagrama_classes.pdf --size 2400
npx @mermaid-js/mermaid-cli@12 -i vetorizado/diagrama_classes.mmd -o diagrama_classes.png --size 2400 -s 2 -b white
```

Para passar o Chromium do sistema: `-p puppeteer-config.json`. O `diagrama_casos_uso` usa o mesmo comando e o tipo `usecase-beta`.
