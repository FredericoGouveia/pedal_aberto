# Pedal Aberto, aplicação

Aplicação web para acompanhar as reparações de bicicletas da oficina comunitária Pedal Aberto, da receção à entrega. Next.js (App Router) com React e TypeScript, API em route handlers e base de dados SQLite local através de `better-sqlite3`.

## Pré-requisitos

- Node.js 22.12 ou superior (testado com Node 26) e npm.
- Ligação à Internet apenas para `npm install`.

## Instalação e execução

Na pasta `app/`:

```bash
npm install
npm run db:reset
npm run dev
```

Abrir http://localhost:3000.

`npm run db:reset` cria (ou recria) o ficheiro `dados/pedal_aberto.db` a partir de `dados/esquema.sql` e `dados/dados_iniciais.sql`. O ficheiro da base de dados é local e nunca é commitado.

## Perfis de teste

Não há autenticação real. O ecrã inicial permite escolher um dos três perfis:

- **Rececionista:** lista os pedidos registados em `/recepcao`. Os dados iniciais incluem a rececionista Rita Marques (`FU-0001`).
- **Mecânico:** permite escolher entre Miguel Antunes (`FU-0002`) e Sara Pinto (`FU-0003`) e lista os pedidos atribuídos em `/mecanico`.
- **Cliente:** consulta o estado e o progresso da reparação pelo código do pedido em `/cliente`.

Códigos de exemplo dos dados iniciais:

| Código | Estado |
|---|---|
| `PA-2026-0001` | Entregue |
| `PA-2026-0002` | Em reparação |
| `PA-2026-0003` | Pronto para entrega |
| `PA-2026-0004` | Recebido |
| `PA-2026-0005` | Cancelado |

Todos os dados são fictícios. Para repor o estado inicial basta correr `npm run db:reset`.

Este é o ecrã inicial da aplicação: a receção lista pedidos, o mecânico lista os pedidos atribuídos e o cliente consulta pelo código. O registo de clientes, bicicletas e pedidos e as operações de atribuição, início, progresso, conclusão, entrega e cancelamento estão disponíveis na API abaixo.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Arranca o servidor de desenvolvimento em http://localhost:3000 |
| `npm run build` | Gera a versão de produção |
| `npm run start` | Serve a versão de produção |
| `npm run lint` | Corre o ESLint |
| `npm run test` | Corre os testes Vitest com SQLite em memória |
| `npm run db:reset` | Apaga e recria `dados/pedal_aberto.db` com o esquema e os dados iniciais |

## API

Respostas em JSON. Erros no formato `{ "erro": "mensagem" }` com os estados `400` (entrada inválida), `404` (recurso inexistente), `409` (conflito com uma regra de negócio) e `500` (erro interno).

| Método e caminho | Descrição |
|---|---|
| `GET /api/pedidos` | Lista pedidos; filtros opcionais `estado`, `mecanicoId` e `bicicletaId` |
| `POST /api/pedidos` | Regista um pedido: `bicicletaId`, `rececionistaId`, `descricaoAvaria` |
| `GET /api/pedidos/[codigo]` | Detalhe do pedido com bicicleta, cliente, mecânico e histórico de progresso |
| `POST /api/pedidos/[codigo]/atribuir` | Atribui um mecânico: `mecanicoId` |
| `POST /api/pedidos/[codigo]/iniciar` | Inicia a reparação: `mecanicoId` |
| `POST /api/pedidos/[codigo]/progresso` | Acrescenta um registo de progresso: `mecanicoId`, `descricao` |
| `POST /api/pedidos/[codigo]/concluir` | Conclui a reparação: `mecanicoId` |
| `POST /api/pedidos/[codigo]/entregar` | Confirma a entrega da bicicleta |
| `POST /api/pedidos/[codigo]/cancelar` | Cancela um pedido no estado Recebido |
| `GET /api/clientes` | Lista clientes |
| `POST /api/clientes` | Regista um cliente: `nome`, `telefone`, `email`, `morada` (opcional) |
| `GET /api/bicicletas` | Lista bicicletas; filtro opcional `clienteId` |
| `POST /api/bicicletas` | Regista uma bicicleta: `clienteId`, `marca`, `modelo`, `numeroSerie`, `observacoes` (opcional) |
| `GET /api/funcionarios` | Lista funcionários; filtro opcional `papel` (`RECECIONISTA` ou `MECANICO`) |
| `GET /api/mecanicos` | Lista os mecânicos |

Regras garantidas no servidor e na base de dados:

- Uma bicicleta só pode ter um pedido em aberto (índice único parcial em SQLite).
- O código do pedido tem o formato `PA-AAAA-NNNN`, é único e nunca é reutilizado.
- A entrega só é aceite no estado Pronto para entrega.
- O cancelamento só é aceite no estado Recebido.
- Só o mecânico atribuído pode iniciar, atualizar o progresso e concluir o pedido.
- Os registos de progresso são imutáveis (triggers de SQLite impedem `UPDATE` e `DELETE`).

A reabertura de um pedido cancelado (alteração 11 do enunciado) fica na análise e nos modelos, fora do âmbito da aplicação entregue.

## Estrutura

```text
app/
├── dados/
│   ├── esquema.sql
│   ├── dados_iniciais.sql
│   └── pedal_aberto.db      # criado por npm run db:reset, ignorado no Git
├── scripts/db_reset.mjs
├── src/
│   ├── app/                 # layout, páginas e route handlers da API
│   ├── components/
│   └── lib/
│       ├── dominio/         # tipos, estados, códigos e regras de negócio
│       ├── persistencia/    # SQLite e repositórios
│       ├── servicos/        # operações transacionais
│       ├── validacao/       # leitura e validação de entrada
│       └── http/            # respostas e tratamento de erros da API
└── tests/                   # Vitest: domínio, repositórios e API
```

## Testes

```bash
npm run test
```

Os testes usam bases SQLite em memória (`:memory:`) com o esquema de `dados/esquema.sql` e dados próprios; não tocam em `dados/pedal_aberto.db`. Cobrem os seis cenários obrigatórios do enunciado (registo válido, registo duplicado, início, conclusão, entrega válida e recusa de entrega prematura) e ainda cancelamento, código inválido, operações em estado errado e validação de entrada.
