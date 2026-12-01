// Builds a single self-contained index.html from src/.
// Zero dependencies: just `node build.js`. The result opens via file:// with no server.
import { readFileSync, writeFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const stripImports = (src) => src.split('\n').filter((l) => !l.startsWith('import ')).join('\n');

const css = read('./src/styles.css');
const storage = stripImports(read('./src/storage.js')).replace(/^export /gm, '');
const mods = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6']
  .map((n) => stripImports(read(`./src/course/${n}.js`).replace('export default', `const ${n} =`)))
  .join('\n');
const index = stripImports(read('./src/course/index.js')).replace(/^export /gm, '');
const main = stripImports(read('./src/main.js'));

const bundle = [storage, mods, index, main].join('\n');

if (bundle.includes('</script')) throw new Error('bundle contains </script> — would break the HTML');
if (/^\s*import[\s(]/m.test(bundle)) throw new Error('bundle contains an unresolved import');

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Hands-on training: build agentic applications with TypeScript and the Claude Agent SDK. 6 modules, labs, quizzes, and a capstone project." />
    <title>Hands-On Agents — Build Agentic Applications</title>
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23c15f3c'/%3E%3Cpath d='M9 21.5 16 8l7 13.5' stroke='%23fff' stroke-width='2.6' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ccircle cx='16' cy='23.5' r='1.8' fill='%23fff'/%3E%3C/svg%3E" />
    <style>
${css}
    </style>
  </head>
  <body>
    <div id="app"></div>
    <script>
${bundle}
    </script>
  </body>
</html>
`;

writeFileSync(new URL('./index.html', import.meta.url), html);
console.log('index.html generated:', html.length, 'bytes');
