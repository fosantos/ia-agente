// Módulo 03 — Orquestração: loops, subagentes e guardrails
export default {
  id: 'm3',
  num: '03',
  title: 'Orquestração e guardrails',
  subtitle: 'Do loop único a sistemas com subagentes, limites e aprovação humana.',
  duration: '70 min',
  level: 'Intermediário',
  objectives: [
    'Escolher entre loop único, pipeline e subagentes',
    'Implementar delegação para subagentes com contexto isolado',
    'Aplicar guardrails: timeouts, orçamentos e allowlists',
    'Inserir aprovação humana em ações sensíveis',
  ],
  theory: [
    { t: 'h', x: 'Três padrões de orquestração' },
    { t: 'p', x: 'A maioria dos sistemas agênticos usa um destes três padrões. Comece pelo mais simples que resolve o problema:' },
    { t: 'ul', items: [
      'Loop único: um agente com boas tools. Resolve 70% dos casos. Simples de depurar.',
      'Pipeline: agentes especialistas em sequência (pesquisar -> redigir -> revisar). Cada etapa tem contexto limpo.',
      'Orquestrador + subagentes: um coordenador delega tarefas paralelas e consolida. Potente, mas cada delegação multiplica custo.',
    ]},
    { t: 'callout', kind: 'key', x: 'Subagentes isolam contexto: o detalhe da subtarefa não polui a janela do orquestrador. Delegue quando a subtarefa tem muito ruído (logs, listagens grandes) e o resultado cabe em poucas linhas.' },
    { t: 'h', x: 'Guardrails: o agente só é confiável com limites' },
    { t: 'p', x: 'Autonomia sem limites é incidente em produção. Todo agente precisa de, no mínimo:' },
    { t: 'ul', items: [
      'Orçamento: max de iterações, tokens e tempo por tarefa.',
      'Allowlist de ações: tools de escrita/exclusão exigem permissão explícita.',
      'Aprovação humana (HITL): ações irreversíveis pedem confirmação antes de executar.',
      'Sandbox: arquivos, rede e shell restritos a um escopo seguro.',
    ]},
    { t: 'diagram', x: 'tarefa ─▶ ORQUESTRADOR ─┬─▶ subagente pesquisa ─▶ resumo\n                (consolida)   ├─▶ subagente código   ─▶ diff\n                              └─▶ subagente revisão  ─▶ parecer\n\n     ação sensível? ─▶ pausa + pede aprovação humana ─▶ continua/cancela' },
  ],
  lab: {
    title: 'Lab 3 — Orquestrador com subagentes e HITL',
    intro: 'Você vai evoluir o loop único para um orquestrador que delega a dois subagentes e pausa para aprovação humana antes de qualquer escrita.',
    prereqs: ['Lab 2 (tools validadas)', 'Conceito de HITL entendido'],
    steps: [
      { title: 'Passo 1 — Extraia o worker reutilizável', body: 'Transforme seu rodarAgente em uma função worker(tarefa, toolsPermitidas, orçamento) que retorna { resultado, uso }. Orquestrador e subagentes usam o mesmo worker com permissões diferentes.', code: { lang: 'typescript', code: "type Orcamento = { maxIters: number; maxTokens: number; timeoutMs: number };\n\nasync function worker(tarefa, toolsPermitidas, orc) {\n  // mesmo loop do Lab 1, mas:\n  // - só registra as tools de toolsPermitidas\n  // - aborta se tokens acumulados > orc.maxTokens\n  // - aborta se Date.now() - t0 > orc.timeoutMs\n  // retorna { resultado, uso: { inTok, outTok, iters } }\n  throw new Error('implemente a partir do Lab 1');\n}" } },
      { title: 'Passo 2 — Delegação com contexto isolado', body: 'Crie a tool delegarPara(subagente, tarefa) disponível só ao orquestrador. Cada subagente recebe apenas a sua subtarefa e devolve um resumo — logs brutos ficam fora do contexto principal.', code: { lang: 'typescript', code: "const SUBAGENTES = {\n  pesquisa: { tools: ['buscarDocs', 'lerArquivo'], orc: { maxIters: 6, maxTokens: 8000, timeoutMs: 60000 } },\n  revisao: { tools: ['lerArquivo'], orc: { maxIters: 4, maxTokens: 4000, timeoutMs: 30000 } },\n};\n\nasync function delegarPara(nome, tarefa) {\n  const cfg = SUBAGENTES[nome];\n  if (!cfg) return JSON.stringify({ ok: false, erro: 'subagente desconhecido' });\n  const r = await worker(tarefa, cfg.tools, cfg.orc);\n  return JSON.stringify({ ok: true, resumo: r.resultado, uso: r.uso });\n}" } },
      { title: 'Passo 3 — Aprovação humana antes de escrever', body: 'Tools de escrita não executam direto: retornam um pedido de aprovação { precisaAprovacao: true, plano }. O harness pausa, mostra ao humano e só continua com "aprovar". Simule o humano com uma função aprovar(plano) que você controla.', code: { lang: 'typescript', code: "async function executarComGuardrail(tool, input, aprovar) {\n  if (tool.sensivel) {\n    const ok = await aprovar({ tool: tool.name, input });\n    if (!ok) return JSON.stringify({ ok: false, erro: 'ação recusada pelo humano' });\n  }\n  return tool.executar(input);\n}" } },
    ],
    challenge: 'Desafio: rode o orquestrador em "pesquise X e proponha uma mudança" com orçamento estourado de propósito. Verifique se o aborto é limpo (mensagem clara + uso parcial registrado) e não um crash.',
  },
  checklist: [
    'Worker único com orçamento (iters, tokens, timeout)',
    'Subagentes com tools restritas e contexto isolado',
    'Ações sensíveis exigem aprovação humana',
    'Aborto por orçamento retorna diagnóstico, não crash',
  ],
  quiz: [
    { q: 'Quando delegar para um subagente?', options: ['Sempre, quanto mais melhor', 'Quando a subtarefa tem muito ruído e o resultado é compacto', 'Só quando o modelo é pequeno', 'Nunca — subagentes são proibidos'], answer: 1, explain: 'O ganho do subagente é isolar contexto ruidoso do orquestrador.' },
    { q: 'O que é HITL?', options: ['Um novo modelo', 'Human-in-the-loop: humano aprova ações sensíveis', 'Um protocolo de rede', 'Um tipo de tool'], answer: 1, explain: 'Ações irreversíveis pausam e pedem confirmação humana antes de executar.' },
    { q: 'Qual guardrail limita custo explosivo?', options: ['Orçamento de iterações, tokens e tempo por tarefa', 'Usar fonte maior', 'Desligar os logs', 'Aumentar max_tokens ao máximo'], answer: 0, explain: 'Orçamentos por tarefa boundam custo e latência mesmo quando o agente se perde.' },
  ],
};
