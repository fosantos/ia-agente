# Agentes Hands-On — Treinamento de Aplicações Agênticas

Trilha prática em 6 módulos para criar aplicações agênticas com **TypeScript e Claude Agent SDK**, no estilo Anthropic Academy: teoria curta + labs com código copiável + checklist + quiz + projeto capstone.

**Sem servidor, sem build, sem dependências**: o treinamento é um único `index.html` autocontido. Abra com duplo clique.

## Usar

Abra [index.html](index.html) direto no navegador (duplo clique funciona — `file://`).

## Publicar no GitHub Pages

Sem Actions, sem build:

1. Suba o repositório para o GitHub (branch `main`).
2. Em **Settings → Pages → Build and deployment**, selecione **Deploy from a branch** + pasta `/ (root)`.
3. Acesse `https://SEU-USUARIO.github.io/SEU-REPO/`.

## Módulos

| # | Módulo | Duração |
|---|--------|---------|
| 01 | Fundamentos de apps agênticas | 50 min |
| 02 | Tools bem projetadas | 60 min |
| 03 | Orquestração e guardrails | 70 min |
| 04 | MCP na prática | 60 min |
| 05 | Memória, contexto e avaliação | 65 min |
| 06 | Capstone: seu agente em produção | 90 min |

## Editar o conteúdo

O conteúdo editável vive em `src/` e o `index.html` é gerado a partir dele:

- `src/course/m1.js`…`m6.js` — teoria, labs, checklist e quiz de cada módulo
- `src/main.js` — roteador, renderização e interações
- `src/styles.css` — visual · `src/storage.js` — progresso em localStorage

Após editar, regenere com qualquer Node instalado (zero dependências):

```bash
node build.js
```

O progresso do aluno (checklist, quiz, módulos concluídos) fica em `localStorage` do navegador.
