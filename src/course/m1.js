// Module 01 — Agentic app fundamentals
export default {
  id: 'm1',
  num: '01',
  title: 'Agentic app fundamentals',
  subtitle: 'What sets an agent apart from a chatbot — and the pieces of every agentic application.',
  duration: '50 min',
  level: 'Foundations',
  objectives: [
    'Tell chatbots, workflows, and autonomous agents apart',
    'Identify the 4 pieces of an agent: model, tools, harness, and environment',
    'Run your first working agent loop in TypeScript',
    'Measure cost and latency of an agentic run',
  ],
  theory: [
    { t: 'h', x: 'Chatbot vs. workflow vs. agent' },
    { t: 'p', x: 'A chatbot answers. A workflow executes fixed steps. An agent decides its next steps on its own to reach a goal, using tools and observing results. The practical difference is who controls the flow: in an agent, it is the model — inside a harness you program.' },
    { t: 'ul', items: [
      'Chatbot: input -> response. No action on the world, no state between turns.',
      'Workflow (chain): deterministic steps, possibly with LLM calls in between. Predictable, not very adaptable.',
      'Agent: perceive -> reason -> act -> observe loop. Adaptable, needs guardrails.',
    ]},
    { t: 'callout', kind: 'key', x: 'Rule of thumb: use a workflow when the path is known; use an agent when the path depends on what is discovered during execution.' },
    { t: 'h', x: 'Anatomy of an agent' },
    { t: 'p', x: 'Every agentic application has the same four pieces. Understanding each one avoids most architecture mistakes:' },
    { t: 'ul', items: [
      'Model: the decision engine (in this course, Muse Spark via the Meta Model API).',
      'Tools: the hands of the agent — typed functions it can call.',
      'Harness: your code — the loop that calls the model, runs tools, and returns results.',
      'Environment: where the agent acts — files, APIs, browser, shell.',
    ]},
    { t: 'diagram', x: 'user goal\n       │\n       ▼\n┌──────────────┐   tool call   ┌──────────────┐\n│    MODEL     │ ─────────────▶ │     TOOLS    │\n│   (reasons)  │                │   (execute)  │\n└──────────────┘ ◀───────────── └──────────────┘\n       │           tool result         │\n       │                               ▼\n       │                        ┌──────────────┐\n       └───────────────────────▶│   HARNESS    │ decides: continue?\n          final answer          │ (your code)  │ yes -> loop / no -> end\n                                └──────────────┘' },
    { t: 'h', x: 'When NOT to build an agent' },
    { t: 'p', x: 'Agents cost more (multiple model calls), are slower and less predictable. Do not use an agent for what a single call or a script can solve. Ask yourself: does the task require exploring, choosing between paths, or recovering from errors? If not, a simple workflow is better.' },
    { t: 'callout', kind: 'warn', x: 'Real cost: a 10-iteration loop with growing context can cost 20 to 50 times a single call. Every lab in this course shows how to measure tokens per run.' },
  ],
  lab: {
    title: 'Lab 1 — Your first agent loop',
    intro: 'You will build the minimal harness: a loop that calls Muse Spark, runs local tools, and returns the results until the model gives the final answer. No frameworks — just the SDK and a while.',
    prereqs: ['Node 20+', 'MODEL_API_KEY (Meta Model API key) set in the environment', 'npm i @anthropic-ai/sdk'],
    steps: [
      { title: 'Step 1 — Define two simple tools', body: 'Tools are functions with a name, description, and JSON input schema. Start with something observable: reading a file and adding numbers. Good descriptions say WHEN to use the tool.' },
      { title: 'Step 2 — Implement the loop', body: 'The harness: (1) calls messages.create with tools, (2) if the model requested tool_use, executes it locally, (3) returns tool_result and repeats. Cap at 8 iterations so it never runs forever. The Meta Model API speaks the Messages format, so the same SDK works — just point it at Meta.', code: { lang: 'typescript', code: "import Anthropic from '@anthropic-ai/sdk';\n\n// Muse Spark via the Meta Model API (Messages-compatible endpoint).\nconst client = new Anthropic({\n  authToken: process.env.MODEL_API_KEY,\n  baseURL: 'https://api.meta.ai', // the SDK appends /v1/messages\n});\nconst MAX_ITERS = 8;\n\nconst tools = [\n  {\n    name: 'add',\n    description: 'Adds two numbers. Use for any one-off arithmetic calculation.',\n    input_schema: {\n      type: 'object',\n      properties: { a: { type: 'number' }, b: { type: 'number' } },\n      required: ['a', 'b'],\n    },\n  },\n];\n\nfunction executeTool(name, input) {\n  if (name === 'add') return (input.a + input.b).toString();\n  throw new Error('unknown tool: ' + name);\n}\n\nexport async function runAgent(question) {\n  const messages = [{ role: 'user', content: question }];\n  for (let i = 0; i < MAX_ITERS; i++) {\n    const resp = await client.messages.create({\n      model: 'muse-spark-1.3',\n      max_tokens: 1024,\n      tools,\n      messages,\n    });\n    const uses = resp.content.filter((b) => b.type === 'tool_use');\n    if (uses.length === 0) {\n      return resp.content.filter((b) => b.type === 'text').map((b) => b.text).join('\\n');\n    }\n    messages.push({ role: 'assistant', content: resp.content });\n    messages.push({\n      role: 'user',\n      content: uses.map((u) => ({\n        type: 'tool_result', tool_use_id: u.id,\n        content: executeTool(u.name, u.input),\n      })),\n    });\n  }\n  throw new Error('hit MAX_ITERS — refine the prompt or the tools');\n}" } },
      { title: 'Step 3 — Instrument cost and latency', body: 'Every production agent needs this from day 1. Sum input/output tokens across iterations (resp.usage) and measure total time. Log per run: iterations, tokens, ms.', code: { lang: 'typescript', code: "let inTok = 0, outTok = 0;\nconst t0 = Date.now();\n// inside the loop, after each create:\n// inTok += resp.usage.input_tokens; outTok += resp.usage.output_tokens;\n// at the end:\n// console.log({ iterations: i + 1, inTok, outTok, ms: Date.now() - t0 });" } },
    ],
    challenge: 'Challenge: add a readFile(path) tool sandboxed to a single directory and ask the agent to "add the two numbers in data.txt". Watch how many iterations it takes.',
  },
  checklist: [
    'I can explain the difference between a workflow and an agent',
    'My loop executes tool_use and returns tool_result correctly',
    'My harness has an iteration limit',
    'I log tokens and latency per run',
  ],
  quiz: [
    { q: 'What characterizes an agent compared to a workflow?', options: ['It uses a bigger model', 'The model decides the next steps during execution', 'It answers in natural language', 'It runs without code'], answer: 1, explain: 'In a workflow the path is fixed; in an agent, the model picks actions (tools) each iteration based on observations.' },
    { q: 'What is the role of the harness?', options: ['Training the model', 'Running the loop: calling the model, running tools, returning results', 'Creating tool schemas automatically', 'Replacing the API'], answer: 1, explain: 'The harness is your code that orchestrates the agent loop and enforces limits and guardrails.' },
    { q: 'Why limit loop iterations?', options: ['Just code style', 'To avoid infinite loops, exploding cost, and hangs', 'Because the API requires exactly 8', 'To improve grammar'], answer: 1, explain: 'Without a limit, a confused agent can iterate forever, burning tokens and time.' },
  ],
};
