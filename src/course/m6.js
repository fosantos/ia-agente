// Module 06 — Capstone: build, eval, and deploy
export default {
  id: 'm6',
  num: '06',
  title: 'Capstone: your agent in production',
  subtitle: 'Put it together: a complete agent, evaluated and deployed with observability.',
  duration: '90 min',
  level: 'Final project',
  objectives: [
    'Scope a useful agent with a measurable success criterion',
    'Apply tools, orchestration, MCP, memory, and evals together',
    'Add production logs, traces, and limits',
    'Deploy and demo the working agent',
  ],
  theory: [
    { t: 'h', x: 'Capstone scope' },
    { t: 'p', x: 'Pick ONE real, small problem: answering questions over internal docs, triaging issues, generating reports from spreadsheets. Good-scope criteria: fits in 3 to 6 tools, has a verifiable answer, and you can write 10 eval cases.' },
    { t: 'ul', items: [
      'Define the success sentence: "in 8 of 10 cases, the agent solves it unaided."',
      'List the tools and flag the sensitive ones (require HITL).',
      'Set budgets: iterations, tokens, timeout.',
    ]},
    { t: 'h', x: 'Production checklist' },
    { t: 'ul', items: [
      'Observability: structured log per run (task, iters, tokens, tools called, errors).',
      'Limits: per-user rate limit, per-task budget, kill switch.',
      'Security: secrets out of prompts, file/network sandbox, prompt review against injection.',
      'Rollback: version prompts and tools; regression eval in CI.',
    ]},
    { t: 'callout', kind: 'key', x: 'Demo beats architecture: record 2 runs (happy path + error recovery) and attach the eval score. That is what convinces a team to adopt.' },
  ],
  lab: {
    title: 'Lab 6 — Final build and deploy',
    intro: 'Guided 4-stage project. At the end you have a deployed agent, with a published eval and a recorded demo.',
    prereqs: ['Labs 1–5 complete', 'Deploy provider account (e.g., Fly, Railway, VPS)'],
    steps: [
      { title: 'Stage 1 — Scope and eval first', body: 'Write the success sentence and the 10 eval cases BEFORE coding. Run a baseline with your current agent and note the starting score.', code: { lang: 'typescript', code: "// capstone case template\nconst cases = [\n  {\n    id: 'happy-01',\n    input: 'generate the weekly sales summary',\n    check: (r) => r.includes('total') && r.includes('$'),\n  },\n  // happy (4), edge (3), adversarial (3)\n];" } },
      { title: 'Stage 2 — Assemble the agent', body: 'Combine the pieces: validated tools (M2), the minimal orchestration that solves it (M3), MCP where a standard integration fits (M4), compaction + search-based memory (M5). Raise the score to target.' },
      { title: 'Stage 3 — Harden for production', body: 'Add structured per-run logging, environment variables for keys and limits, and the production checklist. Re-run the adversarial cases.', code: { lang: 'typescript', code: "function logRun(e) {\n  console.log(JSON.stringify({\n    ts: new Date().toISOString(),\n    task: e.task.slice(0, 120),\n    iters: e.iters, inTok: e.inTok, outTok: e.outTok,\n    tools: e.toolsUsed, ok: e.ok, error: e.error ?? null,\n  }));\n}" } },
      { title: 'Stage 4 — Deploy and demo', body: 'Deploy with environment variables (never hardcode the API key). Record 2 runs and publish: repository + README with eval score + run instructions.' },
    ],
    challenge: 'Final challenge: ask a colleague to try to "break" your agent with 5 malicious or confusing inputs. Fix what you find and log the lessons in the README.',
  },
  checklist: [
    'Measurable success sentence written',
    'Eval with 10 cases (happy + edge + adversarial)',
    'Score meets the target',
    'Logs, limits, and secrets configured',
    'Working deploy + recorded demo',
    'README with score and instructions',
  ],
  quiz: [
    { q: 'What should you do before coding the capstone?', options: ['Pick the framework', 'Write the success sentence and the eval cases', 'Rent servers', 'Design the logo'], answer: 1, explain: 'Eval first defines what "done" means and prevents infinite scope.' },
    { q: 'What must NOT ship to production?', options: ['Structured logs', 'API key hardcoded in code', 'Per-task budget', 'Regression eval'], answer: 1, explain: 'Secrets always go in environment variables; hardcoded ones leak on the first commit.' },
    { q: 'How do you convince a team to adopt your agent?', options: ['With theory slides', 'With a real demo (happy + error) and a reproducible eval score', 'With promises', 'With more meetings'], answer: 1, explain: 'Runnable evidence — demo + eval — is the argument that sustains adoption.' },
  ],
};
