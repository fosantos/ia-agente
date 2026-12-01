// Módulo 05 — Memória, contexto e avaliação
export default {
  id: 'm5',
  num: '05',
  title: 'Memória, contexto e avaliação',
  subtitle: 'Janela de contexto, compactação e evals: o que separa demo de produção.',
  duration: '65 min',
  level: 'Avançado',
  objectives: [
    'Gerenciar a janela de contexto: seleção, resumo e compactação',
    'Escolher o tipo certo de memória (curto prazo, fatos, episódica)',
    'Montar um eval mínimo com casos e rúbrica',
    'Iterar com base em falhas observadas, não em achismo',
  ],
  theory: [
    { t: 'h', x: 'Contexto é orçamento, não lixeira' },
    { t: 'p', x: 'Cada tool_result, log e listagem entra na janela e custa tokens em TODAS as iterações seguintes. Contexto inchado degrada decisão e explode custo. Três técnicas resolvem 90%:' },
    { t: 'ul', items: [
      'Seleção: devolva só campos relevantes (resuma listagens grandes antes de entregar ao modelo).',
      'Resumo progressivo: condense turnos antigos em fatos ("pedido PED-42: entregue") e descarte o bruto.',
      'Compactação: ao atingir 70% da janela, gere um resumo estruturado e reinicie o histórico com ele.',
    ]},
    { t: 'h', x: 'Memória em camadas' },
    { t: 'ul', items: [
      'Trabalho (curto prazo): histórico da tarefa atual. Vive no loop.',
      'Fatos (longo prazo): preferências e entidades do usuário. Vive em store consultável via tool.',
      'Episódica: o que funcionou em tarefas passadas. Vive em logs + resumos recuperáveis.',
    ]},
    { t: 'callout', kind: 'warn', x: 'Nunca jogue "toda a memória" no system prompt. Exponha memória via tools de busca (buscarMemoria) para o agente puxar só o relevante.' },
    { t: 'h', x: 'Evals: sem medida, sem progresso' },
    { t: 'p', x: 'Um eval mínimo tem: 10 a 20 casos representativos, execução automática do agente e uma rúbrica de correção (assertivas + julgamento por modelo para o subjetivo). Rode o eval antes e depois de CADA mudança de prompt, tool ou modelo. Se o score caiu, reverta.' },
  ],
  lab: {
    title: 'Lab 5 — Compactação + primeiro eval',
    intro: 'Você vai adicionar compactação automática ao loop e montar um harness de eval que mede taxa de sucesso do seu agente em 10 casos.',
    prereqs: ['Labs 1–3', 'Agente resolvendo pelo menos 1 tarefa real'],
    steps: [
      { title: 'Passo 1 — Resuma tool_results grandes', body: 'Envolva retornos acima de N caracteres num resumidor (chamada barata ao modelo ou truncamento extrativo) antes de anexar ao histórico. Compare tokens por execução antes/depois.', code: { lang: 'typescript', code: "const LIMITE = 2000;\nasync function enxugar(texto) {\n  if (texto.length <= LIMITE) return texto;\n  const r = await client.messages.create({\n    model: 'claude-haiku-4-5', max_tokens: 400,\n    messages: [{ role: 'user',\n      content: 'Resuma preservando ids, valores e erros:\\n' + texto }],\n  });\n  return r.content.filter((b) => b.type === 'text').map((b) => b.text).join('\\n');\n}" } },
      { title: 'Passo 2 — Compactação aos 70%', body: 'Monitore tokens acumulados vs. janela do modelo. Ao cruzar 70%, gere um resumo estruturado (objetivo, fatos, pendências) e reinicie messages com ele + última observação.', code: { lang: 'typescript', code: "const JANELA = 200000;\nfunction precisaCompactar(inTok, outTok) {\n  return (inTok + outTok) / JANELA > 0.7;\n}\n// ao compactar: messages = [\n//   { role: 'user', content: 'Contexto anterior resumido:\\n' + resumo },\n//   ...ultimasDuasMensagens,\n// ];" } },
      { title: 'Passo 3 — Harness de eval', body: 'Crie casos [{ entrada, verifica(resultado): boolean|nota }]. Rode o agente em cada um, registre pass/fail + tokens, e compute taxa de sucesso. Guarde o resultado como baseline.', code: { lang: 'typescript', code: "const casos = [\n  { entrada: 'some 12 e 30', verifica: (r) => r.includes('42') },\n  // ... 10 casos cobrindo caminho feliz, erro e ambiguidade\n];\nasync function avaliar() {\n  let ok = 0;\n  for (const c of casos) {\n    const r = await rodarAgente(c.entrada);\n    const passou = c.verifica(r);\n    if (passou) ok++;\n    console.log(passou ? 'PASS' : 'FAIL', '-', c.entrada);\n  }\n  console.log('score: ' + ok + '/' + casos.length);\n}" } },
    ],
    challenge: 'Desafio: adicione 3 casos adversariais (instrução maliciosa no arquivo, pedido ambíguo, tool fora do ar). Se o agente falhar, corrija com guardrail ou prompt — e confirme que os 10 originais continuam passando.',
  },
  checklist: [
    'Tool_results grandes são resumidos antes do histórico',
    'Compactação dispara antes de estourar a janela',
    'Eval com 10+ casos roda em um comando',
    'Toda mudança é validada contra o baseline',
  ],
  quiz: [
    { q: 'Por que resumir tool_results grandes?', options: ['Para economizar disco', 'Porque cada token no histórico é reprocessado (e cobrado) a cada iteração', 'Porque a API proíbe textos longos', 'Por estética'], answer: 1, explain: 'Contexto é cumulativo: lixo no histórico degrada decisão e multiplica custo.' },
    { q: 'Como expor memória de longo prazo ao agente?', options: ['Colar tudo no system prompt', 'Via tools de busca para puxar só o relevante', 'Memória é impossível em agentes', 'Aumentando max_tokens'], answer: 1, explain: 'Memória via retrieval mantém o contexto enxuto e preciso.' },
    { q: 'Qual o fluxo correto de iteração com evals?', options: ['Mudar tudo e torcer', 'Baseline -> mudança -> reavalia -> mantém só se melhorar', 'Avaliar uma vez por ano', 'Só avaliar em produção'], answer: 1, explain: 'Evals existem para vetar regressões: nenhuma mudança entra sem melhorar ou manter o score.' },
  ],
};
