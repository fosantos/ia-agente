// Module 04 — MCP: connecting the agent to the real world
export default {
  id: 'm4',
  num: '04',
  title: 'MCP in practice',
  subtitle: 'Model Context Protocol: standardized tools and data any agent can consume.',
  duration: '60 min',
  level: 'Intermediate',
  objectives: [
    'Understand MCP architecture: hosts, clients, and servers',
    'Connect your agent to an existing MCP server',
    'Build an MCP server with tools and resources',
    'Decide what to expose as a tool vs. a resource',
  ],
  theory: [
    { t: 'h', x: 'Why MCP' },
    { t: 'p', x: 'Without a standard, every integration is a bespoke connector: N agents x M systems. MCP (Model Context Protocol) standardizes this: the system exposes an MCP server with tools (actions), resources (data), and prompts; any compatible host (Claude Code, your agent, IDEs) consumes it. You integrate once, reuse everywhere.' },
    { t: 'diagram', x: '┌─────────────┐   MCP    ┌─────────────┐\n│  YOUR AGENT │ ◀══════▶ │ MCP SERVER  │\n│ (MCP client)│  tools /  │  (e.g. FS,  │\n└─────────────┘ resources └─────────────┘\n                                  │\n                    ┌─────────────┼─────────────┐\n                    ▼             ▼             ▼\n                   files       database     external API' },
    { t: 'h', x: 'Tools vs. resources' },
    { t: 'ul', items: [
      'Tools: actions with effects or computation (search, create, compute). The model decides to call them.',
      'Resources: data addressable by URI (documents, schemas, configs). The agent reads them on demand.',
      'Rule: if the information is large and not always needed, expose it as a resource; if it is an action or a filter, expose it as a tool.',
    ]},
    { t: 'callout', kind: 'tip', x: 'Start by consuming ready-made servers (filesystem, sqlite, fetch) before writing your own. The MCP ecosystem already covers the common cases.' },
  ],
  lab: {
    title: 'Lab 4 — End-to-end agent with MCP',
    intro: 'You will connect your harness to an MCP server via the SDK, list its tools, and expose your own tools as a minimal MCP server.',
    prereqs: ['Labs 1–2', 'npm i @modelcontextprotocol/sdk'],
    steps: [
      { title: 'Step 1 — Connect to an MCP server', body: 'Start a ready-made MCP server (e.g., filesystem restricted to one directory) and connect your agent via an MCP Client. List tools and resources before calling anything.', code: { lang: 'typescript', code: "import { Client } from '@modelcontextprotocol/sdk/client/index.js';\nimport { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';\n\nconst transport = new StdioClientTransport({\n  command: 'npx',\n  args: ['-y', '@modelcontextprotocol/server-filesystem', './sandbox'],\n});\nconst mcp = new Client({ name: 'lab4', version: '1.0.0' });\nawait mcp.connect(transport);\n\nconst { tools } = await mcp.listTools();\nconsole.log(tools.map((t) => t.name));\n// convert each MCP tool -> a tool for your harness (name, description, input_schema)" } },
      { title: 'Step 2 — Route tool_use to MCP', body: 'In your loop, when the model calls an MCP tool, run it via mcp.callTool and return the result as a tool_result. Keep validation and guardrails: MCP does not replace your security layer.' },
      { title: 'Step 3 — Publish your own server', body: 'Expose one of your tools (e.g., lookupOrders) as an MCP server with the server SDK. Test it by connecting Claude Code or your own client to it.', code: { lang: 'typescript', code: "import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';\nimport { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';\nimport { z } from 'zod';\n\nconst server = new McpServer({ name: 'orders', version: '1.0.0' });\nserver.tool('lookup-order', { orderId: z.string() }, async ({ orderId }) => ({\n  content: [{ type: 'text', text: JSON.stringify({ id: orderId }) }],\n}));\nawait server.connect(new StdioServerTransport());" } },
    ],
    challenge: 'Challenge: add a report://monthly resource to your server that returns a large summary. Instruct the agent to read the resource ONLY if the question needs detail, and confirm that simple questions do not trigger the read.',
  },
  checklist: [
    'I can list tools/resources of an MCP server',
    'My loop routes tool_use to mcp.callTool',
    'I published a minimal working MCP server',
    'I know when to choose a tool vs. a resource',
  ],
  quiz: [
    { q: 'What are the pieces of the MCP architecture?', options: ['Model, prompt, and response', 'Hosts, clients, and servers', 'Agents and subagents', 'Tokens and embeddings'], answer: 1, explain: 'Hosts run MCP clients that connect to servers, which expose tools/resources.' },
    { q: 'When should you expose something as a resource instead of a tool?', options: ['When it is a destructive action', 'When it is addressable data read on demand, possibly large', 'Always — resources replace tools', 'Never'], answer: 1, explain: 'Resources keep large data out of context until it is actually needed.' },
    { q: 'Does MCP remove the need for harness guardrails?', options: ['Yes, the protocol already validates everything', 'No — validation, allowlists, and approval stay in the harness', 'Only in production', 'Only for read tools'], answer: 1, explain: 'MCP standardizes transport; safety and limits are still your own code responsibility.' },
  ],
};
