# Hands-On Agents — Agentic Applications Training

Hands-on 6-module track for building agentic applications with **TypeScript and Muse Spark** (via the Meta Model API), in an academy style: short theory + labs with copyable code + checklist + quiz + capstone project.

**No server, no build, no dependencies**: the training is a single self-contained `index.html`. Open it with a double click.

## Use

Open [index.html](index.html) directly in the browser (double click works — `file://`).

## Publish to GitHub Pages

No Actions, no build:

1. Push the repository to GitHub (`main` branch).
2. Under **Settings → Pages → Build and deployment**, select **Deploy from a branch** + the `/ (root)` folder.
3. Visit `https://YOUR-USER.github.io/YOUR-REPO/`.

## Modules

| # | Module | Duration |
|---|--------|----------|
| 01 | Agentic app fundamentals | 50 min |
| 02 | Well-designed tools | 60 min |
| 03 | Orchestration and guardrails | 70 min |
| 04 | MCP in practice | 60 min |
| 05 | Memory, context, and evaluation | 65 min |
| 06 | Capstone: your agent in production | 90 min |

## Edit the content

The editable content lives in `src/` and `index.html` is generated from it:

- `src/course/m1.js`…`m6.js` — theory, labs, checklist, and quiz for each module
- `src/main.js` — router, rendering, and interactions
- `src/styles.css` — visuals · `src/storage.js` — progress in localStorage

After editing, regenerate with any installed Node (zero dependencies):

```bash
node build.js
```

Student progress (checklist, quiz, completed modules) is stored in the browser `localStorage`.
