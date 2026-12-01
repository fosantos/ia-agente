// Módulo 04 — MCP: conectando o agente ao mundo real
export default {
  id: 'm4',
  num: '04',
  title: 'MCP na prática',
  subtitle: 'Model Context Protocol: tools e dados padronizados que qualquer agente consome.',
  duration: '60 min',
  level: 'Intermediário',
  objectives: [
    'Entender a arquitetura MCP: hosts, clients e servers',
    'Conectar seu agente a um server MCP existente',
    'Criar um server MCP com tools e resources',
    'Decidir o que expõe como tool vs. resource',
  ],
  theory: [
    { t: 'h', x: 'Por que MCP' },
    { t: 'p', x: 'Sem padrão, cada integração é um conector sob medida: N agentes x M sistemas. O MCP (Model Context Protocol) padroniza isso: o sistema expõe um server MCP com tools (ações), resources (dados) e prompts; qualquer host compatível (Claude Code, seu agente, IDEs) consome. Você integra uma vez, reusa em todo lugar.' },
    { t: 'diagram', x: '┌─────────────┐   MCP    ┌─────────────┐\n│ SEU AGENTE  │ ◀══════▶ │ MCP SERVER  │\n│ (MCP client)│  tools /  │  (ex.: FS,  │\n└─────────────┘ resources └─────────────┘\n                                  │\n                    ┌─────────────┼─────────────┐\n                    ▼             ▼             ▼\n                 arquivos      banco de      API externa\n                               dados' },
    { t: 'h', x: 'Tools x resources' },
    { t: 'ul', items: [
      'Tools: ações com efeito ou computação (buscar, criar, calcular). O modelo decide chamar.',
      'Resources: dados endereçáveis por URI (documentos, schemas, configs). O agente lê sob demanda.',
      'Regra: se a informação é grande e nem sempre necessária, exponha como resource; se é uma ação ou filtro, exponha como tool.',
    ]},
    { t: 'callout', kind: 'tip', x: 'Comece consumindo servers prontos (filesystem, sqlite, fetch) antes de escrever o seu. O ecossistema MCP já cobre os casos comuns.' },
  ],
  lab: {
    title: 'Lab 4 — Agente com MCP de ponta a ponta',
    intro: 'Você vai conectar seu harness a um server MCP via SDK, listar as tools dele e expor suas próprias tools como um server MCP mínimo.',
    prereqs: ['Labs 1–2', 'npm i @modelcontextprotocol/sdk'],
    steps: [
      { title: 'Passo 1 — Conecte-se a um server MCP', body: 'Suba um server MCP pronto (ex.: filesystem restrito a um diretório) e conecte seu agente via Client MCP. Liste tools e resources antes de chamar qualquer coisa.', code: { lang: 'typescript', code: "import { Client } from '@modelcontextprotocol/sdk/client/index.js';\nimport { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';\n\nconst transport = new StdioClientTransport({\n  command: 'npx',\n  args: ['-y', '@modelcontextprotocol/server-filesystem', './sandbox'],\n});\nconst mcp = new Client({ name: 'lab4', version: '1.0.0' });\nawait mcp.connect(transport);\n\nconst { tools } = await mcp.listTools();\nconsole.log(tools.map((t) => t.name));\n// converta cada tool MCP -> tool do seu harness (name, description, input_schema)" } },
      { title: 'Passo 2 — Roteie tool_use para o MCP', body: 'No seu loop, quando o modelo chamar uma tool MCP, execute via mcp.callTool e devolva o resultado como tool_result. Mantenha validação e guardrails: MCP não elimina sua camada de segurança.' },
      { title: 'Passo 3 — Publique seu próprio server', body: 'Exponha uma tool sua (ex.: consultarPedidos) como server MCP com o SDK de server. Teste conectando o Claude Code ou seu próprio client a ele.', code: { lang: 'typescript', code: "import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';\nimport { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';\nimport { z } from 'zod';\n\nconst server = new McpServer({ name: 'pedidos', version: '1.0.0' });\nserver.tool('consultar-pedido', { pedidoId: z.string() }, async ({ pedidoId }) => ({\n  content: [{ type: 'text', text: JSON.stringify({ id: pedidoId }) }],\n}));\nawait server.connect(new StdioServerTransport());" } },
    ],
    challenge: 'Desafio: adicione um resource relatorio://mensal ao seu server que retorna um resumo grande. Instrua o agente a ler o resource APENAS se a pergunta exigir detalhes, e confirme que perguntas simples não disparam a leitura.',
  },
  checklist: [
    'Consigo listar tools/resources de um server MCP',
    'Meu loop roteia tool_use para mcp.callTool',
    'Publiquei um server MCP mínimo funcional',
    'Sei decidir entre tool e resource',
  ],
  quiz: [
    { q: 'Quais são as peças da arquitetura MCP?', options: ['Modelo, prompt e resposta', 'Hosts, clients e servers', 'Agentes e subagentes', 'Tokens e embeddings'], answer: 1, explain: 'Hosts hospedam clients MCP que se conectam a servers, os quais expõem tools/resources.' },
    { q: 'Quando expor algo como resource em vez de tool?', options: ['Quando é uma ação destrutiva', 'Quando é dado endereçável lido sob demanda, possivelmente grande', 'Sempre — resources substituem tools', 'Nunca'], answer: 1, explain: 'Resources evitam poluir o contexto com dados grandes até que sejam realmente necessários.' },
    { q: 'MCP elimina a necessidade de guardrails no harness?', options: ['Sim, o protocolo já valida tudo', 'Não — validação, allowlists e aprovação continuam no harness', 'Só em produção', 'Só para tools de leitura'], answer: 1, explain: 'MCP padroniza o transporte; segurança e limites continuam sendo responsabilidade do seu código.' },
  ],
};
