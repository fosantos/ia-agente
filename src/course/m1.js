// Módulo 01 — Fundamentos de apps agênticas
export default {
  id: 'm1',
  num: '01',
  title: 'Fundamentos de apps agênticas',
  subtitle: 'O que diferencia um chatbot de um agente — e as peças de toda aplicação agêntica.',
  duration: '50 min',
  level: 'Fundamentos',
  objectives: [
    'Diferenciar chatbots, workflows e agentes autônomos',
    'Identificar as 4 peças de um agente: modelo, tools, harness e ambiente',
    'Rodar seu primeiro loop agente funcional em TypeScript',
    'Medir custo e latência de uma execução agêntica',
  ],
  theory: [
    { t: 'h', x: 'Chatbot x workflow x agente' },
    { t: 'p', x: 'Um chatbot responde. Um workflow executa passos fixos. Um agente decide os próximos passos sozinho para atingir um objetivo, usando ferramentas e observando resultados. A diferença prática está em quem controla o fluxo: no agente, é o modelo — dentro de um harness que você programa.' },
    { t: 'ul', items: [
      'Chatbot: entrada -> resposta. Sem ação no mundo, sem estado entre turnos.',
      'Workflow (cadeia): passos determinísticos, talvez com chamadas LLM no meio. Previsível, pouco adaptável.',
      'Agente: loop perceber -> raciocinar -> agir -> observar. Adaptável, precisa de guardrails.',
    ]},
    { t: 'callout', kind: 'key', x: 'Regra prática: use workflow quando o caminho é conhecido; use agente quando o caminho depende do que for descoberto durante a execução.' },
    { t: 'h', x: 'Anatomia de um agente' },
    { t: 'p', x: 'Toda aplicação agêntica tem as mesmas quatro peças. Entender cada uma evita a maioria dos erros de arquitetura:' },
    { t: 'ul', items: [
      'Modelo: o motor de decisão (neste curso, Claude via API ou Agent SDK).',
      'Tools: as mãos do agente — funções tipadas que ele pode chamar.',
      'Harness: o seu código — o loop que chama o modelo, executa tools e devolve resultados.',
      'Ambiente: onde o agente atua — arquivos, APIs, navegador, shell.',
    ]},
    { t: 'diagram', x: 'objetivo do usuário\n       │\n       ▼\n┌──────────────┐   tool call   ┌──────────────┐\n│    MODELO    │ ─────────────▶ │     TOOLS    │\n│  (raciocina) │                │  (executam)  │\n└──────────────┘ ◀───────────── └──────────────┘\n       │           resultado da tool     │\n       │                               ▼\n       │                        ┌──────────────┐\n       └───────────────────────▶│   HARNESS    │ decide: continuar?\n          resposta final        │ (seu código) │ sim -> loop / não -> fim\n                                └──────────────┘' },
    { t: 'h', x: 'Quando NÃO criar um agente' },
    { t: 'p', x: 'Agentes custam mais (várias chamadas de modelo), são mais lentos e menos previsíveis. Não use um agente para o que uma chamada única ou um script resolve. Pergunte-se: a tarefa exige explorar, decidir entre caminhos ou recuperar-se de erros? Se não, um workflow simples é melhor.' },
    { t: 'callout', kind: 'warn', x: 'Custo real: um loop de 10 iterações com contexto crescente pode custar 20 a 50 vezes uma chamada única. Todo lab deste curso mostra como medir tokens por execução.' },
  ],
  lab: {
    title: 'Lab 1 — Seu primeiro loop agente',
    intro: 'Você vai construir o harness mínimo: um loop que chama o Claude, executa tools locais e devolve os resultados até o modelo dar a resposta final. Sem frameworks — só o SDK e um while.',
    prereqs: ['Node 20+', 'Chave ANTHROPIC_API_KEY no ambiente', 'npm i @anthropic-ai/sdk'],
    steps: [
      { title: 'Passo 1 — Defina duas tools simples', body: 'Tools são funções com nome, descrição e schema JSON de entrada. Comece com algo observável: ler um arquivo e somar números. Descrições boas dizem QUANDO usar a tool.' },
      { title: 'Passo 2 — Implemente o loop', body: 'O harness: (1) chama messages.create com tools, (2) se o modelo pediu tool_use, executa localmente, (3) devolve tool_result e repete. Limite em 8 iterações para não rodar infinito.', code: { lang: 'typescript', code: "import Anthropic from '@anthropic-ai/sdk';\n\nconst client = new Anthropic();\nconst MAX_ITERS = 8;\n\nconst tools = [\n  {\n    name: 'somar',\n    description: 'Soma dois números. Use para qualquer cálculo aritmético pontual.',\n    input_schema: {\n      type: 'object',\n      properties: { a: { type: 'number' }, b: { type: 'number' } },\n      required: ['a', 'b'],\n    },\n  },\n];\n\nfunction executarTool(name, input) {\n  if (name === 'somar') return (input.a + input.b).toString();\n  throw new Error('tool desconhecida: ' + name);\n}\n\nexport async function rodarAgente(pergunta) {\n  const messages = [{ role: 'user', content: pergunta }];\n  for (let i = 0; i < MAX_ITERS; i++) {\n    const resp = await client.messages.create({\n      model: 'claude-sonnet-4-5',\n      max_tokens: 1024,\n      tools,\n      messages,\n    });\n    const uses = resp.content.filter((b) => b.type === 'tool_use');\n    if (uses.length === 0) {\n      return resp.content.filter((b) => b.type === 'text').map((b) => b.text).join('\\n');\n    }\n    messages.push({ role: 'assistant', content: resp.content });\n    messages.push({\n      role: 'user',\n      content: uses.map((u) => ({\n        type: 'tool_result', tool_use_id: u.id,\n        content: executarTool(u.name, u.input),\n      })),\n    });\n  }\n  throw new Error('estourou MAX_ITERS — refine o prompt ou as tools');\n}" } },
      { title: 'Passo 3 — Instrumente custo e latência', body: 'Todo agente em produção precisa disso desde o dia 1. Some input/output tokens de cada iteração (resp.usage) e meça o tempo total. Registre por execução: iterações, tokens, ms.', code: { lang: 'typescript', code: "let inTok = 0, outTok = 0;\nconst t0 = Date.now();\n// dentro do loop, após cada create:\n// inTok += resp.usage.input_tokens; outTok += resp.usage.output_tokens;\n// ao final:\n// console.log({ iteracoes: i + 1, inTok, outTok, ms: Date.now() - t0 });" } },
    ],
    challenge: 'Desafio: adicione uma tool lerArquivo(path) limitada a um diretório sandbox e peça ao agente "some os dois números do arquivo dados.txt". Observe quantas iterações ele usa.',
  },
  checklist: [
    'Consigo explicar a diferença entre workflow e agente',
    'Meu loop executa tool_use e devolve tool_result corretamente',
    'Meu harness tem limite de iterações',
    'Registro tokens e latência por execução',
  ],
  quiz: [
    { q: 'O que caracteriza um agente em relação a um workflow?', options: ['Usa um modelo maior', 'O modelo decide os próximos passos durante a execução', 'Responde em linguagem natural', 'Roda sem código'], answer: 1, explain: 'No workflow o caminho é fixo; no agente, o modelo escolhe ações (tools) a cada iteração com base nas observações.' },
    { q: 'Qual é o papel do harness?', options: ['Treinar o modelo', 'Executar o loop: chamar o modelo, rodar tools, devolver resultados', 'Criar o schema das tools automaticamente', 'Substituir a API'], answer: 1, explain: 'O harness é o seu código que orquestra o loop agente e aplica limites e guardrails.' },
    { q: 'Por que limitar iterações do loop?', options: ['Só por estilo de código', 'Para evitar loops infinitos, custo explosivo e travamentos', 'Porque a API exige exatamente 8', 'Para melhorar a gramática'], answer: 1, explain: 'Sem limite, um agente confuso pode iterar indefinidamente, queimando tokens e tempo.' },
  ],
};
