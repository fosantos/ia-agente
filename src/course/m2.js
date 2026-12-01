// Module 02 — Well-designed tools
export default {
  id: 'm2',
  num: '02',
  title: 'Well-designed tools',
  subtitle: 'Schemas, descriptions, and errors: an agent is only as good as its tools.',
  duration: '60 min',
  level: 'Essential',
  objectives: [
    'Write JSON schemas the model gets right the first time',
    'Describe tools so the model picks the right one',
    'Handle tool errors without breaking the loop',
    'Validate inputs with zod before executing',
  ],
  theory: [
    { t: 'h', x: 'The model only sees name, description, and schema' },
    { t: 'p', x: 'The agent never sees your implementation — only the tool signature. If two tools look alike in their descriptions, it will confuse them. Name + description + schema are your API for the model: invest in them like you would in a public API.' },
    { t: 'ul', items: [
      'Verbose, unique names: getOrderById, not fetch or get.',
      'Description with WHEN to use and WHEN NOT to use, plus 1 example.',
      'Small schemas: few required fields, enums instead of free-form strings.',
      'One tool does one thing. Do-everything tools produce wrong calls.',
    ]},
    { t: 'h', x: 'Errors are observations, not fatal exceptions' },
    { t: 'p', x: 'When a tool fails, the agent needs a message that lets it retry better — not a stack trace. Return errors as structured text (what failed, why, what to try) and let the loop continue. Only halt the harness on unrecoverable failures.' },
    { t: 'callout', kind: 'tip', x: 'Pattern that works: { ok: false, error: "order 42 does not exist", hint: "list orders with listOrders before fetching by id" }. The hint field guides the next model action.' },
    { t: 'h', x: 'Validate at the edge' },
    { t: 'p', x: 'The model can invent an argument outside the schema. Validate the input with zod (or manual validation) before running any side effect. Invalid input becomes an error tool_result, not a harness exception.' },
  ],
  lab: {
    title: 'Lab 2 — Tool kit with validation',
    intro: 'You will turn fragile tools into reliable ones: lean schemas, zod validation, and errors that teach the agent to self-correct.',
    prereqs: ['Working Lab 1', 'npm i zod'],
    steps: [
      { title: 'Step 1 — Rewrite ambiguous descriptions', body: 'Take two similar tools (e.g., getCustomer and getOrder) and rewrite their descriptions with "use when / do-not-use when". Run the agent on an ambiguous question and compare its choice before and after.' },
      { title: 'Step 2 — Validate with zod at the edge', body: 'Define the zod schema once and derive the tool input_schema from it. Every input goes through parse before executing.', code: { lang: 'typescript', code: "import { z } from 'zod';\n\nconst GetOrder = z.object({\n  orderId: z.string().regex(/^ORD-\\d+$/, 'expected format: ORD-123'),\n});\n\nconst tools = [{\n  name: 'getOrderById',\n  description: 'Fetches an order by id. Use when the user mentions ORD-xxx. Do not use for listing orders.',\n  input_schema: {\n    type: 'object',\n    properties: { orderId: { type: 'string', description: 'Id in ORD-123 format' } },\n    required: ['orderId'],\n  },\n}];\n\nfunction getOrderById(input) {\n  const parsed = GetOrder.safeParse(input);\n  if (!parsed.success) {\n    return JSON.stringify({ ok: false, error: 'invalid orderId', hint: 'use the ORD-123 format' });\n  }\n  // ... real lookup\n  return JSON.stringify({ ok: true, order: { id: parsed.data.orderId } });\n}" } },
      { title: 'Step 3 — Errors that teach', body: 'Swap throws for structured { ok, error, hint } returns. Test by triggering 3 failures: malformed id, missing id, simulated timeout. The agent should recover on its own in at least 2.' },
    ],
    challenge: 'Challenge: create a dangerous tool (e.g., deleteRecord) that requires confirmation. Implement the two-step pattern: the tool returns "confirm with token X" and only executes when called again with the token. Test whether the agent follows the protocol.',
  },
  checklist: [
    'Each tool has a unique name and a use-when / do-not-use-when description',
    'Schemas use enums and few required fields',
    'Inputs are validated before side effects',
    'Failures become tool_results with hints, not fatal exceptions',
  ],
  quiz: [
    { q: 'What does the model see of a tool?', options: ['The full source code', 'Name, description, and input schema', 'The database', 'The server logs'], answer: 1, explain: 'The model decides from the signature alone. The implementation is invisible to it.' },
    { q: 'A tool failed (e.g., record not found). What should the harness do?', options: ['Throw and stop everything', 'Return the error as a tool_result with a hint and continue the loop', 'Swallow the error and fake success', 'Restart the process'], answer: 1, explain: 'Domain errors are observations: the agent needs them to correct course.' },
    { q: 'Why validate tool input with zod?', options: ['Because the API requires it', 'Because the model can send arguments outside the schema', 'To make the code slower', 'To train the model'], answer: 1, explain: 'Schemas guide but do not guarantee: edge validation guards against hallucinated arguments.' },
  ],
};
