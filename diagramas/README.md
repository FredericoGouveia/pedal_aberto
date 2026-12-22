# Diagramas

Diagramas do Pedal Aberto em Mermaid. Cada pasta tem o fonte editável em `vetorizado/`, o PDF e o PNG com o mesmo nome da pasta.

| Pasta | Diagrama | Ficheiros |
|---|---|---|
| `diagrama_casos_uso` | Casos de uso | `vetorizado/diagrama_casos_uso.mmd`, `.pdf`, `.png` |
| `diagrama_classes` | Classes | `vetorizado/diagrama_classes.mmd`, `.pdf`, `.png` |
| `diagrama_sequencia` | Sequência de Entregar bicicleta | `vetorizado/diagrama_sequencia.mmd`, `.pdf`, `.png` |
| `diagrama_estados` | Estados do pedido | `vetorizado/diagrama_estados.mmd`, `.pdf`, `.png` |
| `diagrama_atividades` | Atividades do processo | `vetorizado/diagrama_atividades.mmd`, `.pdf`, `.png` |

## Casos de uso

Atores: Rececionista, Mecânico e Cliente.

- **«include» Registar pedido -> Verificar pedido em aberto da bicicleta**: o registo só pode avançar se a bicicleta não tiver outro pedido em aberto, porque a regra é impedir dois pedidos em aberto para a mesma bicicleta.
- **«include» Confirmar entrega -> Verificar estado do pedido**: a entrega exige que o pedido esteja Pronto para entrega.
- **«include» Cancelar pedido -> Verificar estado do pedido**: só se pode cancelar antes de iniciar a reparação.
- **«include» Iniciar reparação -> Verificar estado do pedido**: a reparação só pode começar quando o pedido está no estado Recebido e tem mecânico atribuído.
- **«extend» Atribuir pedido a mecânico -> Registar pedido**: a atribuição é opcional no momento do registo (um pedido pode não ter mecânico responsável), por isso é uma extensão e não um include.
- Não foi usada generalização entre casos de uso: nenhum caso é uma especialização de outro.

## Classes

- **Cliente "1" -- "0..*" Bicicleta (possui)**: cada bicicleta pertence a um cliente; um cliente pode ter várias bicicletas.
- **Bicicleta "1" -- "0..*" PedidoReparacao (refere-se)**: cada pedido refere-se a uma única bicicleta; uma bicicleta pode ter vários pedidos ao longo do tempo. A restrição "só pode ter um pedido em aberto" está na nota da classe e no método `temPedidoEmAberto()`.
- **Mecanico "0..1" -- "0..*" PedidoReparacao (responsável)**: cada pedido pode ter zero ou um mecânico responsável; um mecânico pode ter vários pedidos.
- **Rececionista "1" -- "0..*" PedidoReparacao (regista)**: cada pedido é registado por um rececionista; um rececionista pode registar vários pedidos.
- **PedidoReparacao --> EstadoPedido**: o estado do pedido é uma enumeração com os cinco estados do enunciado.
- `PedidoReparacao` é o nome técnico (sem cedilha) de PedidoReparação; os identificadores são `String` porque códigos e números de série não são quantidades.
- `Cliente.consultarEstado(codigoPedido)` representa a consulta do cliente com o código do pedido.

## Sequência de Entregar bicicleta

O Rececionista pede a entrega com o código do pedido. A aplicação consulta o estado e recusa a entrega se não for `PRONTO_PARA_ENTREGA`; se for, confirma a entrega, o estado passa a `ENTREGUE` e o Rececionista entrega a bicicleta ao Cliente.

## Estados do pedido

- `Recebido --> Em reparação`: iniciar reparação, com a condição de haver mecânico atribuído.
- `Recebido --> Cancelado`: cancelar, só antes de iniciar a reparação.
- `Em reparação --> Pronto para entrega`: concluir reparação.
- `Pronto para entrega --> Entregue`: confirmar entrega, com a condição de o estado ser Pronto para entrega.
- `Entregue` e `Cancelado` são estados finais.

## Atividades

Mostra o processo completo: registo com verificação de pedido em aberto, cancelamento antes de iniciar, início e conclusão da reparação, e entrega com validação do estado. As decisões de recusa correspondem às regras do enunciado.

## Renderizar

Com o Mermaid CLI (`mmdc`) e, como o Chromium do sistema é o `/usr/bin/chromium`, um `puppeteer-config.json` com `executablePath`:

```bash
mmdc -i vetorizado/diagrama_classes.mmd -o diagrama_classes.pdf -f -w 2400
mmdc -i vetorizado/diagrama_classes.mmd -o diagrama_classes.png -w 3000 -s 2 -b white
```
