// Module 03 — Orchestration: loops, subagents, and guardrails
export default {
  id: 'm3',
  num: '03',
  title: 'Orchestration and guardrails',
  subtitle: 'From a single loop to systems with subagents, limits, and human approval.',
  duration: '70 min',
  level: 'Intermediate',
  objectives: [
    'Choose between a single loop, a pipeline, and subagents',
    'Implement delegation to subagents with isolated context',
    'Apply guardrails: timeouts, budgets, and allowlists',
    'Insert human approval into sensitive actions',
  ],
  theory: [
    { t: 'h', x: 'Three orchestration patterns' },
    { t: 'p', x: 'Most agentic systems use one of these three patterns. Start with the simplest one that solves the problem:' },
    { t: 'ul', items: [
      'Single loop: one agent with good tools. Solves 70% of cases. Easy to debug.',
      'Pipeline: specialist agents in sequence (research -> draft -> review). Each stage gets a clean context.',
      'Orchestrator + subagents: a coordinator delegates parallel tasks and consolidates. Powerful, but each delegation multiplies cost.',
    ]},
    { t: 'callout', kind: 'key', x: 'Subagents isolate context: subtask detail does not pollute the orchestrator window. Delegate when a subtask has lots of noise (logs, large listings) and the result fits in a few lines.' },
    { t: 'h', x: 'Guardrails: an agent is only trustworthy with limits' },
    { t: 'p', x: 'Autonomy without limits is a production incident. Every agent needs, at minimum:' },
    { t: 'ul', items: [
      'Budget: max iterations, tokens, and time per task.',
      'Action allowlist: write/delete tools require explicit permission.',
      'Human approval (HITL): irreversible actions ask for confirmation before running.',
      'Sandbox: files, network, and shell restricted to a safe scope.',
    ]},
    { t: 'diagram', x: 'task ─▶ ORCHESTRATOR ─┬─▶ research subagent ─▶ summary\n              (consolidates)  ├─▶ code subagent     ─▶ diff\n                              └─▶ review subagent   ─▶ verdict\n\n     sensitive action? ─▶ pause + ask a human for approval ─▶ continue/cancel' },
  ],
  lab: {
    title: 'Lab 3 — Orchestrator with subagents and HITL',
    intro: 'You will grow the single loop into an orchestrator that delegates to two subagents and pauses for human approval before any write.',
    prereqs: ['Lab 2 (validated tools)', 'HITL concept understood'],
    steps: [
      { title: 'Step 1 — Extract the reusable worker', body: 'Turn your runAgent into a worker(task, allowedTools, budget) function returning { result, usage }. Orchestrator and subagents share the same worker with different permissions.', code: { lang: 'typescript', code: "type Budget = { maxIters: number; maxTokens: number; timeoutMs: number };\n\nasync function worker(task, allowedTools, budget) {\n  // same loop as Lab 1, but:\n  // - only registers the allowedTools tools\n  // - aborts if accumulated tokens > budget.maxTokens\n  // - aborts if Date.now() - t0 > budget.timeoutMs\n  // returns { result, usage: { inTok, outTok, iters } }\n  throw new Error('implement from Lab 1');\n}" } },
      { title: 'Step 2 — Delegation with isolated context', body: 'Create the delegateTo(subagent, task) tool, available only to the orchestrator. Each subagent receives only its subtask and returns a summary — raw logs stay out of the main context.', code: { lang: 'typescript', code: "const SUBAGENTS = {\n  research: { tools: ['searchDocs', 'readFile'], budget: { maxIters: 6, maxTokens: 8000, timeoutMs: 60000 } },\n  review: { tools: ['readFile'], budget: { maxIters: 4, maxTokens: 4000, timeoutMs: 30000 } },\n};\n\nasync function delegateTo(name, task) {\n  const cfg = SUBAGENTS[name];\n  if (!cfg) return JSON.stringify({ ok: false, error: 'unknown subagent' });\n  const r = await worker(task, cfg.tools, cfg.budget);\n  return JSON.stringify({ ok: true, summary: r.result, usage: r.usage });\n}" } },
      { title: 'Step 3 — Human approval before writing', body: 'Write tools do not execute directly: they return an approval request { needsApproval: true, plan }. The harness pauses, shows it to the human, and only continues on "approve". Simulate the human with an approve(plan) function you control.', code: { lang: 'typescript', code: "async function executeWithGuardrail(tool, input, approve) {\n  if (tool.sensitive) {\n    const ok = await approve({ tool: tool.name, input });\n    if (!ok) return JSON.stringify({ ok: false, error: 'action rejected by human' });\n  }\n  return tool.execute(input);\n}" } },
    ],
    challenge: 'Challenge: run the orchestrator on "research X and propose a change" with a deliberately blown budget. Check that the abort is clean (clear message + partial usage logged), not a crash.',
  },
  checklist: [
    'Single worker with budget (iters, tokens, timeout)',
    'Subagents with restricted tools and isolated context',
    'Sensitive actions require human approval',
    'Budget abort returns a diagnosis, not a crash',
  ],
  quiz: [
    { q: 'When should you delegate to a subagent?', options: ['Always — the more the better', 'When the subtask is noisy and the result is compact', 'Only when the model is small', 'Never — subagents are forbidden'], answer: 1, explain: 'The subagent win is isolating noisy context from the orchestrator.' },
    { q: 'What is HITL?', options: ['A new model', 'Human-in-the-loop: a human approves sensitive actions', 'A network protocol', 'A kind of tool'], answer: 1, explain: 'Irreversible actions pause and ask a human to confirm before running.' },
    { q: 'Which guardrail caps exploding cost?', options: ['Per-task budgets for iterations, tokens, and time', 'Using a bigger font', 'Turning off the logs', 'Raising max_tokens to the max'], answer: 0, explain: 'Per-task budgets bound cost and latency even when the agent gets lost.' },
  ],
};
