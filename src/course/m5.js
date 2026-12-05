// Module 05 — Memory, context, and evaluation
export default {
  id: 'm5',
  num: '05',
  title: 'Memory, context, and evaluation',
  subtitle: 'Context window, compaction, and evals: what separates demo from production.',
  duration: '65 min',
  level: 'Advanced',
  objectives: [
    'Manage the context window: selection, summarization, and compaction',
    'Pick the right memory type (short-term, facts, episodic)',
    'Build a minimal eval with cases and a rubric',
    'Iterate on observed failures, not guesses',
  ],
  theory: [
    { t: 'h', x: 'Context is a budget, not a trash can' },
    { t: 'p', x: 'Every tool_result, log, and listing enters the window and costs tokens on EVERY following iteration. Bloated context degrades decisions and explodes cost. Three techniques solve 90%:' },
    { t: 'ul', items: [
      'Selection: return only relevant fields (summarize large listings before handing them to the model).',
      'Progressive summary: condense old turns into facts ("order ORD-42: delivered") and drop the raw text.',
      'Compaction: at 70% of the window, generate a structured summary and restart history with it.',
    ]},
    { t: 'h', x: 'Layered memory' },
    { t: 'ul', items: [
      'Working (short-term): history of the current task. Lives in the loop.',
      'Facts (long-term): user preferences and entities. Lives in a store queried via tool.',
      'Episodic: what worked in past tasks. Lives in logs + retrievable summaries.',
    ]},
    { t: 'callout', kind: 'warn', x: 'Never dump "all of memory" into the system prompt. Expose memory via search tools (searchMemory) so the agent pulls only what is relevant.' },
    { t: 'h', x: 'Evals: no measurement, no progress' },
    { t: 'p', x: 'A minimal eval has: 10 to 20 representative cases, automatic agent runs, and a grading rubric (assertions + model judgment for the subjective). Run the eval before and after EVERY prompt, tool, or model change. If the score drops, revert.' },
  ],
  lab: {
    title: 'Lab 5 — Compaction + first eval',
    intro: 'You will add automatic compaction to the loop and build an eval harness measuring your agent success rate over 10 cases.',
    prereqs: ['Labs 1–3', 'Agent solving at least 1 real task'],
    steps: [
      { title: 'Step 1 — Summarize large tool_results', body: 'Wrap returns over N chars in a summarizer (cheap model call or extractive truncation) before appending to history. Compare tokens per run before/after.', code: { lang: 'typescript', code: "const LIMIT = 2000;\nasync function trim(text) {\n  if (text.length <= LIMIT) return text;\n  const r = await client.messages.create({\n    model: 'muse-spark-1.3', max_tokens: 400,\n    messages: [{ role: 'user',\n      content: 'Summarize, preserving ids, values, and errors:\\n' + text }],\n  });\n  return r.content.filter((b) => b.type === 'text').map((b) => b.text).join('\\n');\n}" } },
      { title: 'Step 2 — Compact at 70%', body: 'Track accumulated tokens vs. the model window. Past 70%, generate a structured summary (goal, facts, pending items) and restart messages with it + the latest observation.', code: { lang: 'typescript', code: "const WINDOW = 1000000; // Muse Spark context window (1M tokens)\nfunction needsCompaction(inTok, outTok) {\n  return (inTok + outTok) / WINDOW > 0.7;\n}\n// when compacting: messages = [\n//   { role: 'user', content: 'Summarized previous context:\\n' + summary },\n//   ...lastTwoMessages,\n// ];" } },
      { title: 'Step 3 — Eval harness', body: 'Create cases [{ input, check(result): boolean|score }]. Run the agent on each, log pass/fail + tokens, and compute the success rate. Save the result as your baseline.', code: { lang: 'typescript', code: "const cases = [\n  { input: 'add 12 and 30', check: (r) => r.includes('42') },\n  // ... 10 cases covering happy path, errors, and ambiguity\n];\nasync function evaluate() {\n  let ok = 0;\n  for (const c of cases) {\n    const r = await runAgent(c.input);\n    const passed = c.check(r);\n    if (passed) ok++;\n    console.log(passed ? 'PASS' : 'FAIL', '-', c.input);\n  }\n  console.log('score: ' + ok + '/' + cases.length);\n}" } },
    ],
    challenge: 'Challenge: add 3 adversarial cases (malicious instruction in a file, ambiguous request, tool outage). If the agent fails, fix it with a guardrail or prompt — and confirm the original 10 still pass.',
  },
  checklist: [
    'Large tool_results are summarized before history',
    'Compaction fires before the window overflows',
    'Eval with 10+ cases runs in one command',
    'Every change is validated against the baseline',
  ],
  quiz: [
    { q: 'Why summarize large tool_results?', options: ['To save disk', 'Because every history token is reprocessed (and billed) each iteration', 'Because the API bans long texts', 'For aesthetics'], answer: 1, explain: 'Context is cumulative: history junk degrades decisions and multiplies cost.' },
    { q: 'How should you expose long-term memory to the agent?', options: ['Paste everything into the system prompt', 'Via search tools to pull only what is relevant', 'Memory is impossible in agents', 'By raising max_tokens'], answer: 1, explain: 'Memory via retrieval keeps context lean and precise.' },
    { q: 'What is the correct eval iteration flow?', options: ['Change everything and hope', 'Baseline -> change -> re-evaluate -> keep only if it improves', 'Evaluate once a year', 'Only evaluate in production'], answer: 1, explain: 'Evals exist to veto regressions: no change lands without holding or improving the score.' },
  ],
};
