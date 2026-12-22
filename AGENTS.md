# AGENTS.md

Regras técnicas do repositório do trabalho prático de ADS (Pedal Aberto, gestão de reparações de bicicletas). Aplicam-se a qualquer pessoa ou agente que trabalhe aqui.

## 1. Nomenclatura de pastas e ficheiros

- Pastas e ficheiros em minúsculas, sem espaços, sem acentos e sem caracteres especiais.
- Separador único: `_` (snake_case). Exemplos: `diagrama_classes`, `pedal_aberto.pdf`, `casos_uso.md`.
- Exceções: ficheiros convencionais `README.md`, `AGENTS.md`, `.github/CODEOWNERS` e `.gitkeep`.
- Proibido em nomes: espaços, `-`, acentos (`ç`, `ã`, `é`, ...), parênteses e símbolos.
- Código-fonte segue a convenção da linguagem ou ferramenta (por exemplo, componentes React em PascalCase dentro de `app/`). Pastas, documentação, assets e diagramas seguem sempre a regra acima.
- Um nome descreve o conteúdo, não a data nem a pessoa: `requisitos.md`, não `requisitos_v2_final.md`.

## 2. Estrutura do repositório

```text
.
├── AGENTS.md
├── README.md
├── .github/CODEOWNERS
├── .gitignore
├── notas.md
├── pedal_aberto.docx
├── pedal_aberto.pdf
├── trabalho_pratico_ads_pedal_aberto.pdf
├── diagramas/
│   ├── diagrama_casos_uso/
│   ├── diagrama_classes/
│   ├── diagrama_sequencia/
│   ├── diagrama_estados/
│   └── diagrama_atividades/
├── app/              # aplicação Next.js (a criar)
└── relatorio/        # relatório (a criar)
```

## 3. Regras do GitHub

- A branch `main` é a versão estável e está protegida.
- Ninguém faz push direto para `main`. Tudo entra por Pull Request, incluindo alterações pequenas.
- Uma branch por tarefa, criada a partir de `main`, com o nome `<nome>/<assunto>` em minúsculas e snake_case: `joao/casos_uso`, `goncalo/requisitos`.
- Cada PR precisa de pelo menos 1 aprovação do líder (`@FredericoGouveia`, definido em `.github/CODEOWNERS`). Sem essa aprovação não há merge.
- O líder revê e aprova. Só o líder faz merge; os restantes membros não fazem merge dos próprios PRs.
- Se o PR receber novos commits depois de aprovado, a aprovação é anulada e o líder tem de rever outra vez.
- PRs pequenos e focados numa tarefa. A descrição diz o que mudou e como testar.
- Responder aos comentários da revisão e resolver as conversas antes do merge.
- Proibido force push e apagar `main`.
- Commits em português, curtos, no imperativo: `adiciona diagrama de classes`, `corrige validacao de entrega`.
- Nunca commitar segredos, credenciais, `.env`, `node_modules`, builds nem ficheiros temporários.
- Depois do merge, apagar a branch da tarefa.

## 4. Diagramas

- Todos os diagramas são escritos em Mermaid (`.mmd`). Nada de imagens feitas à mão nem capturas de ecrã.
- Cada diagrama tem a sua própria pasta dentro de `diagramas/`, com o nome `diagrama_<tipo>`:
  - `diagramas/diagrama_casos_uso/`
  - `diagramas/diagrama_classes/`
  - `diagramas/diagrama_sequencia/`
  - `diagramas/diagrama_estados/`
  - `diagramas/diagrama_atividades/`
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
- Renderizar com o Mermaid CLI (`mmdc`):

```bash
cd diagramas/diagrama_classes
mmdc -i vetorizado/diagrama_classes.mmd -o diagrama_classes.pdf -f -w 2400
mmdc -i vetorizado/diagrama_classes.mmd -o diagrama_classes.png -w 3000 -s 2 -b white
```

- Se o `mmdc` não estiver instalado: `npm install -g @mermaid-js/mermaid-cli` (ou usar `npx @mermaid-js/mermaid-cli`).
- Se o Chromium do sistema não for encontrado, criar um `puppeteer-config.json` com `executablePath` a apontar para o Chromium e passar `-p puppeteer-config.json`.
- Validar a sintaxe e abrir o PDF e o PNG antes de pedir revisão; um diagrama que não renderiza não entra.
- O nome dos ficheiros identifica o diagrama, não a versão nem a data.
