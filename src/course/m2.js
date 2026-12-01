// Módulo 02 — Tools bem projetadas
export default {
  id: 'm2',
  num: '02',
  title: 'Tools bem projetadas',
  subtitle: 'Schemas, descrições e erros: a qualidade do agente é a qualidade das suas tools.',
  duration: '60 min',
  level: 'Essencial',
  objectives: [
    'Escrever schemas JSON que o modelo acerta de primeira',
    'Descrever tools para o modelo escolher certo entre elas',
    'Tratar erros de tool sem quebrar o loop',
    'Validar entradas com zod antes de executar',
  ],
  theory: [
    { t: 'h', x: 'O modelo só vê nome, descrição e schema' },
    { t: 'p', x: 'O agente nunca vê sua implementação — apenas a assinatura da tool. Se duas tools parecem iguais na descrição, ele vai confundir. Nome + descrição + schema são a sua API para o modelo: invista neles como você investiria numa API pública.' },
    { t: 'ul', items: [
      'Nomes verbosos e únicos: buscarPedidoPorId, não buscar ou get.',
      'Descrição com QUANDO usar e QUANDO NÃO usar, com 1 exemplo.',
      'Schemas pequenos: poucos campos obrigatórios, enums em vez de strings livres.',
      'Uma tool faz uma coisa. Tools "faz-tudo" geram chamadas erradas.',
    ]},
    { t: 'h', x: 'Erros são observações, não exceções fatais' },
    { t: 'p', x: 'Quando uma tool falha, o agente precisa de uma mensagem que permita tentar de novo melhor — não de um stack trace. Retorne erros como texto estruturado (o que falhou, por quê, o que tentar) e deixe o loop continuar. Só interrompa o harness em falhas irrecuperáveis.' },
    { t: 'callout', kind: 'tip', x: 'Padrão que funciona: { ok: false, erro: "pedido 42 não existe", dica: "liste pedidos com listarPedidos antes de buscar por id" }. O campo dica guia a próxima ação do modelo.' },
    { t: 'h', x: 'Valide na borda' },
    { t: 'p', x: 'O modelo pode inventar um argumento fora do schema. Valide a entrada com zod (ou validação manual) antes de executar qualquer efeito colateral. Entrada inválida vira tool_result de erro, não exceção no harness.' },
  ],
  lab: {
    title: 'Lab 2 — Kit de tools com validação',
    intro: 'Você vai transformar tools frágeis em tools confiáveis: schemas enxutos, validação com zod e erros que ensinam o agente a se corrigir.',
    prereqs: ['Lab 1 funcionando', 'npm i zod'],
    steps: [
      { title: 'Passo 1 — Reescreva descrições ambíguas', body: 'Pegue duas tools parecidas (ex.: buscarCliente e buscarPedido) e reescreva as descrições com "use quando / não use quando". Rode o agente com uma pergunta ambígua e compare a escolha antes e depois.' },
      { title: 'Passo 2 — Valide com zod na borda', body: 'Defina o schema zod uma vez e derive o input_schema da tool a partir dele. Toda entrada passa pelo parse antes de executar.', code: { lang: 'typescript', code: "import { z } from 'zod';\n\nconst BuscarPedido = z.object({\n  pedidoId: z.string().regex(/^PED-\\d+$/, 'formato esperado: PED-123'),\n});\n\nconst tools = [{\n  name: 'buscarPedidoPorId',\n  description: 'Busca um pedido pelo id. Use quando o usuário citar PED-xxx. Não use para listar pedidos.',\n  input_schema: {\n    type: 'object',\n    properties: { pedidoId: { type: 'string', description: 'Id no formato PED-123' } },\n    required: ['pedidoId'],\n  },\n}];\n\nfunction buscarPedidoPorId(input) {\n  const parsed = BuscarPedido.safeParse(input);\n  if (!parsed.success) {\n    return JSON.stringify({ ok: false, erro: 'pedidoId inválido', dica: 'use o formato PED-123' });\n  }\n  // ... busca real\n  return JSON.stringify({ ok: true, pedido: { id: parsed.data.pedidoId } });\n}" } },
      { title: 'Passo 3 — Erros que ensinam', body: 'Troque throws por retornos estruturados { ok, erro, dica }. Teste provocando 3 falhas: id malformado, id inexistente, timeout simulado. O agente deve se recuperar sozinho em pelo menos 2.' },
    ],
    challenge: 'Desafio: crie uma tool perigosa (ex.: excluirRegistro) que exige confirmação. Implemente o padrão de dois passos: a tool retorna "confirme com o token X" e só executa quando chamada de novo com o token. Teste se o agente segue o protocolo.',
  },
  checklist: [
    'Cada tool tem nome único e descrição com quando usar / não usar',
    'Schemas usam enums e poucos campos obrigatórios',
    'Entradas são validadas antes de efeitos colaterais',
    'Falhas viram tool_result com dica, não exceção fatal',
  ],
  quiz: [
    { q: 'O que o modelo vê de uma tool?', options: ['O código-fonte completo', 'Nome, descrição e schema de entrada', 'O banco de dados', 'Os logs do servidor'], answer: 1, explain: 'A decisão do modelo usa só a assinatura. Implementação é invisível para ele.' },
    { q: 'Uma tool falhou (ex.: registro inexistente). O que o harness deve fazer?', options: ['Lançar exceção e parar tudo', 'Devolver o erro como tool_result com dica e continuar o loop', 'Silenciar o erro e fingir sucesso', 'Reiniciar o processo'], answer: 1, explain: 'Erros de domínio são observações: o agente precisa deles para corrigir a rota.' },
    { q: 'Por que validar a entrada da tool com zod?', options: ['Porque a API exige', 'Porque o modelo pode enviar argumentos fora do schema', 'Para deixar o código mais lento', 'Para treinar o modelo'], answer: 1, explain: 'Schemas guiam, mas não garantem: validação na borda protege contra alucinação de argumentos.' },
  ],
};
