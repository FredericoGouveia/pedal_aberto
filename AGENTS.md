# AGENTS.md

Regras técnicas do repositório do trabalho prático de ADS (Pedal Aberto, gestão de reparações de bicicletas). Aplicam-se a qualquer pessoa ou agente que trabalhe aqui.

Instruções diretas do líder no chat prevalecem sobre este ficheiro. Ler também `README.md` e `diagramas/README.md` antes de alterar regras de domínio ou modelos.

## 1. Nomenclatura de pastas e ficheiros

- Pastas e ficheiros em minúsculas, sem espaços, sem acentos e sem caracteres especiais.
- Separador único: `_` (snake_case). Exemplos: `diagrama_classes`, `pedal_aberto.pdf`, `casos_uso.md`.
- Exceções: ficheiros convencionais `README.md`, `AGENTS.md`, `.github/CODEOWNERS` e `.gitkeep`; os componentes copiados do Untitled UI em `app/src/components/base/` mantêm os nomes da biblioteca (`button.tsx`, `select-native.tsx`, etc.).
- Proibido em nomes: espaços, `-`, acentos (`ç`, `ã`, `é`, ...), parênteses e símbolos.
- Código-fonte segue a convenção da linguagem ou ferramenta. Componentes React em `PascalCase.tsx`; módulos TypeScript em `snake_case.ts`; pastas de código em `snake_case`. Ficheiros de rota do Next.js ficam com os nomes fixos da ferramenta (`page.tsx`, `layout.tsx`, `route.ts`, `loading.tsx`, `error.tsx`).
- Um nome descreve o conteúdo, não a data nem a pessoa: `requisitos.md`, não `requisitos_v2_final.md`.

## 2. Estrutura do repositório

```text
.
├── AGENTS.md
├── README.md
├── .github/CODEOWNERS
├── .gitignore
├── app/                    # aplicação Next.js (TypeScript, App Router)
│   ├── dados/
│   │   ├── esquema.sql          # tabelas, chaves e restrições
│   │   ├── dados_iniciais.sql   # dados fictícios versionados
│   │   └── pedal_aberto.db      # base de dados de execução, ignorada
│   ├── src/
│   │   ├── app/            # layout, páginas e route handlers
│   │   ├── components/     # componentes React (base/ com componentes Untitled UI adaptados)
│   │   ├── styles/         # theme.css e identidade.css (tema e identidade visual)
│   │   ├── utils/          # utilitários de classes (cx) e de componentes
│   │   └── lib/            # domínio, persistência e validação
│   ├── tests/              # testes Vitest
│   ├── public/
│   ├── README.md
│   └── package.json
├── diagramas/
│   ├── diagrama_casos_uso/
│   ├── diagrama_classes/
│   ├── diagrama_sequencia/
│   └── diagrama_estados/
└── relatorio/              # fontes Markdown, evidências e PDF final
```

- Os documentos locais do grupo (notas, docx e PDFs de apoio) ficam fora do Git, listados no `.gitignore`.
- A aplicação vive dentro de `app/`; o projeto Next.js tem a raiz em `app/`.
- Os dados fictícios versionados ficam em `app/dados/dados_iniciais.sql` e o esquema em `app/dados/esquema.sql`. O ficheiro de execução `app/dados/pedal_aberto.db` é uma base de dados SQLite local, criada por `npm run db:reset`, e nunca é commitado.
- O relatório final fica em `relatorio/relatorio.pdf`; as fontes e evidências ficam em `relatorio/`.

## 3. Regras do GitHub

- A branch `main` é a versão estável e está protegida.
- Ninguém faz push direto para `main`. Tudo entra por Pull Request, incluindo alterações pequenas.
- Uma branch por tarefa, criada a partir de `main`, com o nome `<nome>/<assunto>` em minúsculas e snake_case: `joao/ecras`, `goncalo/levantamento`.
- Cada PR precisa de pelo menos 1 aprovação do líder (`@FredericoGouveia`, definido em `.github/CODEOWNERS`). Sem essa aprovação não há merge.
- O líder revê e aprova. Só o líder faz merge; os restantes membros não fazem merge dos próprios PRs.
- Se o PR receber novos commits depois de aprovado, a aprovação é anulada e o líder tem de rever outra vez.
- PRs pequenos e focados numa tarefa. A descrição diz o que mudou, como testar e que comandos foram executados.
- Responder aos comentários da revisão e resolver as conversas antes do merge.
- Proibido force push e apagar `main`.
- Commits em português, curtos, no imperativo: `adiciona regras de codigo`, `corrige validacao de entrega`.
- Nunca commitar segredos, credenciais, `.env`, `node_modules`, builds nem ficheiros temporários.
- Antes de pedir revisão, atualizar a branch com `main` e resolver conflitos.
- Depois do merge, apagar a branch da tarefa.

## 4. Diagramas

- Todos os diagramas são escritos em Mermaid (`.mmd`). Nada de imagens feitas à mão nem capturas de ecrã.
- Usar sempre os nomes técnicos dos diagramas tal como são dados na UC: Diagrama de Casos de Uso, Diagrama de Classes, Diagrama de Sequência e Diagrama de Estados. Não criar outros tipos de diagrama sem o líder pedir.
- Cada diagrama tem a sua própria pasta dentro de `diagramas/`, com o nome `diagrama_<tipo>`:
  - `diagramas/diagrama_casos_uso/`
  - `diagramas/diagrama_classes/`
  - `diagramas/diagrama_sequencia/`
  - `diagramas/diagrama_estados/`
- Dentro de cada pasta, os ficheiros têm o nome da pasta:
  - `vetorizado/<nome>.mmd`: fonte Mermaid editável (o vetor).
  - `<nome>.pdf`: versão PDF para o relatório.
  - `<nome>.png`: versão PNG para previews e documentos.
- Exemplo em `diagramas/diagrama_classes/`:

```text
diagrama_classes/
├── vetorizado/
│   └── diagrama_classes.mmd
├── diagrama_classes.pdf
└── diagrama_classes.png
```

- Sempre que o `.mmd` muda, regenerar o PDF e o PNG na mesma alteração. Os três ficheiros têm de estar sempre sincronizados.
- Renderizar com o Mermaid CLI (`mmdc`) 12 ou superior (o `usecase-beta` do diagrama de casos de uso só existe a partir do Mermaid 12):

```bash
cd diagramas/diagrama_classes
npx @mermaid-js/mermaid-cli@12 -i vetorizado/diagrama_classes.mmd -o diagrama_classes.pdf --size 2400
npx @mermaid-js/mermaid-cli@12 -i vetorizado/diagrama_classes.mmd -o diagrama_classes.png --size 2400 -s 2 -b white
```

- Se o `mmdc` não estiver instalado: `npm install -g @mermaid-js/mermaid-cli@12` (ou usar `npx @mermaid-js/mermaid-cli@12`). O CLI 12 usa `--size`, não `-w`.
- Se o Chromium do sistema não for encontrado, criar um `puppeteer-config.json` com `executablePath` a apontar para o Chromium e passar `-p puppeteer-config.json`.
- Validar a sintaxe e abrir o PDF e o PNG antes de pedir revisão; um diagrama que não renderiza não entra.
- Usar a notação da UC: no diagrama de casos de uso, `usecase-beta` com `actor`, `systemBoundary`, `..> : include` e `..> : extend` (elipses e atores UML); nos restantes, visibilidade `+` e `-`, multiplicidades entre aspas, tipos em português (`Texto`, `Data`, `Booleano`), guardas entre `[ ]` e efeitos depois de `/` nos estados e na sequência.
- O nome dos ficheiros identifica o diagrama, não a versão nem a data.
- Alterações às regras de negócio têm de atualizar os diagramas afetados e o `diagramas/README.md`; modelos e aplicação têm de dizer o mesmo.

## 5. Aplicação e stack

- Stack: Next.js com App Router, React, TypeScript em modo `strict`, Node.js e npm. Base de dados relacional SQLite, acedida com `better-sqlite3`; o ficheiro local é `app/dados/pedal_aberto.db`. Sem servidor de base de dados externo e sem ORM.
- Gestor de pacotes: `npm`. Não usar `pnpm`, `yarn` ou `bun` sem indicação do líder. Commitar `package-lock.json`; nunca `node_modules`.
- Dependências base aprovadas: `next`, `react`, `react-dom`, `typescript`, `eslint`, `vitest` e `better-sqlite3`. Aprovadas para os ecrãs: `tailwindcss`, `@tailwindcss/postcss`, `tailwindcss-animate`, `tailwindcss-react-aria-components`, `@untitledui/icons`, `react-aria-components` e `tailwind-merge`. Qualquer outra precisa de aprovação do líder.
- Estilos com Tailwind CSS 4 (configurado em `app/postcss.config.mjs`), tema em `app/src/styles/theme.css` e identidade visual (asfalto, sinal, papel; Archivo nos títulos e Inter no texto) em `app/src/styles/identidade.css`. Componentes de base adaptados do Untitled UI React em `app/src/components/base/`. Sem CSS Modules.
- Autenticação real está fora do âmbito. A aplicação usa seleção de perfil de teste no ecrã inicial: Rececionista, Mecânico ou Cliente. Não inventar passwords, cookies de sessão nem integrações externas.
- O âmbito da primeira versão é o âmbito da versão entregue: implementar por inteiro o que entra no âmbito, com base de dados, validações e testes. Não deixar partes para uma segunda versão nem stubs.
- Alteração 11 (reabrir pedido cancelado): fica na análise e nos modelos; não faz parte da aplicação entregue, salvo indicação do líder.
- Pagamentos e notificações estão fora do âmbito. Não acrescentar funcionalidades que não estejam nos requisitos.

Comandos da aplicação, executados dentro de `app/`:

```bash
npm install
npm run db:reset  # cria/recria app/dados/pedal_aberto.db com esquema e dados iniciais
npm run dev       # http://localhost:3000
npm run lint
npm run test      # Vitest, uma execução
npm run build
```

- Todos os scripts têm de existir em `app/package.json`; a base é criada pelo líder com estes comandos.
- Antes de abrir PR: `npm run lint`, `npm run test` e `npm run build` têm de passar. Se o PR alterar o esquema ou os dados iniciais, `npm run db:reset` também tem de funcionar numa base limpa.

## 6. Estilo de código

### Nomes e variáveis

- Código em português de Portugal, sem acentos nem cedilha em identificadores: `descricaoAvaria`, `numeroSerie`, `dataEntrada`, `pedidoReparacao`.
- Variáveis, parâmetros e funções: `camelCase`. Exemplos: `codigoPedido`, `estadoAtual`, `registarPedido`, `iniciarReparacao`.
- Constantes de módulo: `UPPER_SNAKE_CASE`. Exemplos: `ESTADOS_ABERTOS`, `PRAZO_ENTREGA`.
- Classes, tipos, interfaces, enumerações e componentes: `PascalCase`. Exemplos: `PedidoReparacao`, `EstadoPedido`, `RegistoPedidos`, `PedidoCard`.
- Booleanos com prefixo `tem`, `pode`, `esta` ou `deve`: `temPedidoEmAberto`, `podeEntregar`, `estaEmAberto`.
- Arrays e coleções no plural: `pedidos`, `bicicletas`, `mecanicos`. Mapas indexados no singular com sufixo: `pedidoPorCodigo`, `clientePorId`.
- Proibidas abreviaturas (`ped`, `mec`, `desc`, `num`, `cli`) e nomes genéricos (`data` isolado, `item`, `obj`, `tmp`, `aux`, `coisa`). Usar o nome do domínio.
- IDs e códigos são `string`, nunca `number`. Datas em ISO 8601 (`YYYY-MM-DD` ou ISO completo), nunca timestamps numéricos em JSON.
- Nomes de classes do domínio iguais aos do diagrama de classes, sem acentos: `PedidoReparacao`, `Mecanico`, `Rececionista`, `Cliente`, `Bicicleta`.
- Valores internos dos estados: `RECEBIDO`, `EM_REPARACAO`, `PRONTO_PARA_ENTREGA`, `ENTREGUE`, `CANCELADO`. Rótulos para o utilizador em PT-PT com acentos: `Recebido`, `Em reparação`, `Pronto para entrega`, `Entregue`, `Cancelado`.

### TypeScript e funções

- `strict: true`. Nunca `any` (exceção: o utilitário `src/utils/is_react_component.ts` copiado do Untitled UI, onde `any` é necessário para estreitar tipos de componentes); usar `unknown` e validar antes de usar. Sem `@ts-ignore` nem `@ts-expect-error` sem justificação aprovada pelo líder.
- `const` por omissão; `let` só quando a variável é reatribuída; nunca `var`. Não mutar parâmetros nem objetos recebidos.
- Igualdade com `===` e `!==`. Usar `async`/`await`; não encadear `.then()` em lógica nova. Tratar erros, não os ignorar em `catch` vazios.
- Funções de domínio puras e sem dependências de React/Next. A pasta `src/lib/` não importa componentes nem usa `"use client"`.
- Exportar tipos explícitos nas funções públicas e nos props dos componentes. Um componente por ficheiro.
- Comentários só para explicar decisões não óbvias; sem código comentado, sem `console.log` esquecido e sem TODOs sem contexto.

### React, Next.js e CSS

- Server Components por omissão. `"use client"` só em componentes que precisam de estado, efeitos ou eventos; não pôr `"use client"` em layouts ou páginas que só compõem dados.
- Não usar `useEffect` para buscar dados quando o Server Component ou o route handler o pode fazer.
- Componentes não contêm regras de negócio: recebem dados e chamam a API; as regras vivem em `src/lib/`.
- Handlers de eventos: `ao...`, por exemplo `aoSubmeter`, `aoConfirmarEntrega`, `aoCancelarPedido`.
- Importações com o alias `@/` (por exemplo `@/lib/dominio/pedido_reparacao`). Ordem: bibliotecas externas, depois `@/...`, depois CSS. Sem caminhos relativos com `../../`.
- Formulários com `<label>` associado a cada campo, `name` explícito, botões com `type` correto e `disabled` durante o envio. Mensagens de erro e sucesso com `role="status"` ou `aria-live="polite"`.
- CSS: classes Tailwind no JSX; cores, espaçamentos e raios vêm dos tokens de `src/styles/theme.css` e `src/styles/identidade.css`; sem estilos inline salvo valores dinâmicos. Compor classes com `cx` (`@/utils/cx`).
- Textos de interface em PT-PT, claros e curtos. Não mostrar valores internos (`EM_REPARACAO`) ao utilizador; mostrar o rótulo (`Em reparação`).

## 7. Domínio, dados e API

### Regras de negócio obrigatórias

- Uma bicicleta só pode ter um pedido em aberto. Está em aberto todo o pedido que não esteja `ENTREGUE` nem `CANCELADO`.
- `Registar pedido` cria um pedido `RECEBIDO` com código único; data de entrada na criação.
- `Iniciar reparação` exige estado `RECEBIDO` e um mecânico atribuído; passa a `EM_REPARACAO` e registra a data de início.
- `Atualizar progresso` exige estado `EM_REPARACAO` e descrição não vazia; acrescenta um registo ao histórico, sem mudar de estado.
- `Concluir reparação` exige estado `EM_REPARACAO`; passa a `PRONTO_PARA_ENTREGA` e registra a data de conclusão.
- `Entregar bicicleta` exige estado `PRONTO_PARA_ENTREGA`; passa a `ENTREGUE` e registra a data de entrega. Nos restantes estados recusa e o estado mantém-se.
- `Cancelar pedido` só é permitido em `RECEBIDO`; passa a `CANCELADO` e registra a data de cancelamento.
- `Atribuir pedido a mecânico` só é permitido em pedido em aberto; o mecânico só inicia, atualiza ou conclui pedidos que lhe foram atribuídos.
- O código do pedido tem o formato `PA-AAAA-NNNN` (exemplo: `PA-2026-0001`), é único e nunca é reutilizado.
- As regras são validadas no domínio/servidor. A interface pode mostrar a mesma validação para conforto, mas nunca é a única barreira.

### Dados

- Base de dados relacional SQLite, acedida com `better-sqlite3`. O ficheiro de execução é `app/dados/pedal_aberto.db`; é criado por `npm run db:reset` e nunca é commitado.
- `app/dados/esquema.sql` define as tabelas `funcionarios`, `clientes`, `bicicletas`, `pedidos` e `registos_progresso`, chaves estrangeiras, `NOT NULL`, `CHECK` para estados e papéis, e índices. Ativar `PRAGMA foreign_keys = ON` em cada ligação.
- Integridade obrigatória no esquema: índice único parcial que impede mais de um pedido em aberto por bicicleta (`CREATE UNIQUE INDEX ... ON pedidos (bicicleta_id) WHERE estado NOT IN ('ENTREGUE', 'CANCELADO')`), `codigo` único, IDs `TEXT` e datas em texto ISO 8601.
- `app/dados/dados_iniciais.sql` contém dados fictícios versionados: funcionários, clientes, bicicletas e pedidos de exemplo. Sem dados pessoais reais.
- Toda a operação que muda estado corre numa transação: ler o estado atual, validar a regra e atualizar. A interface nunca é a única barreira de validação.
- Registos de progresso são imutáveis: um `INSERT` por atualização; nunca `UPDATE` nem `DELETE`.
- Os campos seguem o diagrama de classes (`codigo`, `dataEntrada`, `descricaoAvaria`, `estado`, datas opcionais, etc.). Alterar o esquema exige atualizar modelos, relatório, dados iniciais e testes.
- JSON é aceite no corpo e nas respostas da API, nunca como armazenamento de dados.

### API

- Route handlers em `app/src/app/api/**/route.ts`, em JSON. Nomes de recursos em português e no plural: `/api/pedidos`, `/api/clientes`, `/api/bicicletas`, `/api/mecanicos`.
- Validar corpo e parâmetros no servidor. Estados: `200` para leitura ou operação aceite, `201` para criação, `400` para entrada inválida, `404` para pedido ou recurso inexistente, `409` para conflito com regra de negócio (pedido em aberto, entrega prematura, estado inválido).
- Erros em JSON: `{ "erro": "mensagem clara em PT-PT" }`. Sem stack traces nem detalhes internos.
- Código de pedido inválido ou inexistente devolve `404` na consulta; a entrega recusada devolve `409` e não altera o estado.
- Não confiar em IDs ou estados enviados pelo cliente; ler o estado atual do registo antes de validar qualquer transição.

## 8. Testes e verificação

- Testes automatizados com Vitest, em `app/tests/`, executados com `npm test`. Testes determinísticos, sem rede e sem partilhar estado entre si; cada teste cria ou reinicia os seus dados.
- Seis cenários obrigatórios: registo válido; registo duplicado para a mesma bicicleta com pedido em aberto; início de reparação; conclusão de reparação; entrega válida; recusa de entrega prematura. Cobrir também cancelamento, código inválido e operação em estado errado.
- Os testes de domínio, repositório e API usam SQLite em memória (`:memory:`), com `app/dados/esquema.sql` aplicado no início de cada teste e dados de teste próprios; não usam `pedal_aberto.db` real.
- Testes manuais e evidências (condição inicial, ação, resultado esperado, resultado observado e capturas) ficam em `relatorio/testes.md` e `relatorio/evidencias/`.
- A aplicação tem de ser executável seguindo apenas `app/README.md`: pré-requisitos, `npm install`, `npm run db:reset`, `npm run dev`, perfis de teste, dados fictícios e como repor os dados.
- Qualquer alteração de comportamento atualiza testes, README, requisitos e diagramas afetados.

## 9. Segurança

- Todos os dados são fictícios. Proibido usar dados pessoais reais, credenciais reais ou serviços externos.
- Nunca commitar `.env`, chaves, tokens ou passwords. Não há segredos no código.
- Não usar `dangerouslySetInnerHTML`; deixar o React escapar o texto. Nunca concatenar valores em SQL: usar consultas preparadas (`prepare` e parâmetros).
- Não registar payloads completos nem dados pessoais em logs; mensagens de erro não expõem caminhos internos nem stack traces.
- Não acrescentar dependências sem aprovação do líder. Não executar `npm install` global sem necessidade.
