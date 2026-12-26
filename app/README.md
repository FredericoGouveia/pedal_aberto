# Pedal Aberto, aplicação

Aplicação web para acompanhar as reparações de bicicletas da oficina comunitária Pedal Aberto, da receção à entrega. Next.js (App Router) com React e TypeScript, API em route handlers, base de dados SQLite local através de `better-sqlite3` e estilos com Tailwind CSS e componentes Untitled UI React (sobre React Aria), com identidade visual própria definida em `src/styles/theme.css` e `src/styles/identidade.css`.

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

O servidor fica disponível em http://localhost:3000. A aplicação tem os ecrãs dos três perfis de teste: escolha de perfil em `/`, receção em `/rececao`, área do mecânico em `/mecanico` e consulta do cliente em `/cliente`.

`npm run db:reset` cria (ou recria) o ficheiro `dados/pedal_aberto.db` a partir de `dados/esquema.sql` e `dados/dados_iniciais.sql`. O ficheiro da base de dados é local e nunca é commitado.

## Ecrãs

| Rota | Perfil | O que permite |
|---|---|---|
| `/` | — | Escolher o perfil de teste |
| `/rececao` | Rececionista | Registar clientes, bicicletas e pedidos; listar, filtrar por estado, mecânico, bicicleta ou código e ordenar pedidos por data (mais recentes ou mais antigos primeiro); atribuir mecânicos; cancelar pedidos no estado Recebido; confirmar entregas; consultar o histórico de progresso de cada pedido |
| `/mecanico` | Mecânico | Escolher o mecânico; consultar os pedidos atribuídos; iniciar a reparação; registar progresso; concluir a reparação |
| `/cliente` | Cliente | Consultar o estado, as datas e o histórico de progresso de um pedido pelo código |

As listas e os ecrãs têm estados de carregamento (`loading.tsx`), de lista vazia e de erro (`error.tsx` com botão para tentar novamente). Todas as alterações passam pela API em `/api`; as regras de negócio continuam garantidas no servidor e na base de dados.

## Identidade visual e componentes

A identidade «Pedal Aberto» assenta em três cores: Asfalto `#1B262C` (tinta, títulos e superfícies escuras), Sinal `#E4572E` (laranja da marca e das ações) e Papel `#F4EEE2` (fundo). Os títulos usam Archivo e o texto corrido Inter. O logótipo (emblema com bicicleta) está em `src/components/Logotipo.tsx` e a ilustração animada da página inicial em `src/components/IlustracaoBicicleta.tsx`.

Os componentes de base vieram do Untitled UI React e foram adaptados em `src/components/base/` (botões, campos, área de texto, seletor nativo e etiquetas). As mensagens de sucesso das ações desaparecem ao fim de 4 segundos; as de erro mantêm-se visíveis.

## Perfis de teste

Não há autenticação real. A aplicação usa três perfis de teste no ecrã inicial:

- **Rececionista:** regista clientes, bicicletas e pedidos, atribui mecânicos, consulta pedidos, cancela e confirma entregas.
- **Mecânico:** consulta os pedidos que lhe foram atribuídos e atualiza o início, o progresso e a conclusão da reparação.
- **Cliente:** consulta o estado e o progresso da reparação com o código do pedido.

Os dados iniciais de exemplo incluem a rececionista Rita Marques (`FU-0001`), o mecânico Miguel Antunes (`FU-0002`) e o pedido `PA-2026-0001` no estado Em reparação. Todos os dados são fictícios. Para repor o estado inicial basta correr `npm run db:reset`.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Arranca o servidor de desenvolvimento em http://localhost:3000 |
| `npm run build` | Gera a versão de produção |
| `npm run start` | Serve a versão de produção |
| `npm run lint` | Corre o ESLint |
| `npm run test` | Corre os testes Vitest (SQLite em memória) |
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
│   ├── components/         # componentes dos ecrãs e base/ (Untitled UI adaptado)
│   ├── styles/             # theme.css e identidade.css (tema e paleta)
│   ├── utils/              # utilitários de classes (cx)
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

Os testes automáticos ficam em `app/tests/` e usam SQLite em memória (`:memory:`), com o esquema de `dados/esquema.sql` e dados próprios; não tocam em `dados/pedal_aberto.db`. O Vitest está configurado com `passWithNoTests` para a base poder passar antes de os testes serem adicionados.
