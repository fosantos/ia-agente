// Módulo 06 — Capstone: build, eval e deploy
export default {
  id: 'm6',
  num: '06',
  title: 'Capstone: seu agente em produção',
  subtitle: 'Junte tudo: um agente completo, avaliado e implantado com observabilidade.',
  duration: '90 min',
  level: 'Projeto final',
  objectives: [
    'Escopar um agente útil com critério de sucesso mensurável',
    'Aplicar tools, orquestração, MCP, memória e evals juntos',
    'Adicionar logs, traces e limites de produção',
    'Implantar e demonstrar o agente funcionando',
  ],
  theory: [
    { t: 'h', x: 'O escopo do capstone' },
    { t: 'p', x: 'Escolha UM problema real e pequeno: responder perguntas sobre docs internos, triar issues, gerar relatórios a partir de planilhas. Critérios de um bom escopo: cabe em 3 a 6 tools, tem resposta verificável e você consegue 10 casos de eval.' },
    { t: 'ul', items: [
      'Defina a frase de sucesso: "em 8 de 10 casos, o agente resolve sem ajuda".',
      'Liste as tools e marque as sensíveis (exigem HITL).',
      'Defina orçamentos: iterações, tokens, timeout.',
    ]},
    { t: 'h', x: 'Checklist de produção' },
    { t: 'ul', items: [
      'Observabilidade: log estruturado por execução (tarefa, iters, tokens, tools chamadas, erros).',
      'Limites: rate limit por usuário, orçamento por tarefa, kill switch.',
      'Segurança: secrets fora do prompt, sandbox de arquivos/rede, revisão de prompts contra injection.',
      'Rollback: versione prompts e tools; eval de regressão no CI.',
    ]},
    { t: 'callout', kind: 'key', x: 'Demonstração vale mais que arquitetura: grave 2 execuções (caso feliz + recuperação de erro) e anexe o score do eval. É isso que convence um time a adotar.' },
  ],
  lab: {
    title: 'Lab 6 — Build final e deploy',
    intro: 'Projeto guiado em 4 etapas. Ao final você tem um agente implantado, com eval publicado e uma demo gravada.',
    prereqs: ['Labs 1–5 completos', 'Conta em provedor de deploy (ex.: Fly, Railway, VPS)'],
    steps: [
      { title: 'Etapa 1 — Escopo e eval primeiro', body: 'Escreva a frase de sucesso e os 10 casos de eval ANTES de codar. Rode um baseline com o agente atual e anote o score inicial.', code: { lang: 'typescript', code: "// template de caso de capstone\nconst casos = [\n  {\n    id: 'feliz-01',\n    entrada: 'gere o resumo semanal das vendas',\n    verifica: (r) => r.includes('total') && r.includes('R$'),\n  },\n  // feliz (4), borda (3), adversariais (3)\n];" } },
      { title: 'Etapa 2 — Monte o agente', body: 'Combine as peças: tools validadas (M2), orquestração mínima que resolve (M3), MCP onde houver integração padrão (M4), compactação + memória via busca (M5). Suba o score até a meta.' },
      { title: 'Etapa 3 — Endureça para produção', body: 'Adicione log estruturado por execução, variáveis de ambiente para chaves e limites, e o checklist de produção. Rode os adversariais de novo.', code: { lang: 'typescript', code: "function logExecucao(e) {\n  console.log(JSON.stringify({\n    ts: new Date().toISOString(),\n    tarefa: e.tarefa.slice(0, 120),\n    iters: e.iters, inTok: e.inTok, outTok: e.outTok,\n    tools: e.toolsUsadas, ok: e.ok, erro: e.erro ?? null,\n  }));\n}" } },
      { title: 'Etapa 4 — Deploy e demo', body: 'Implante com variáveis de ambiente (nunca hardcode a API key). Grave 2 execuções e publique: repositório + README com score do eval + instruções de execução.' },
    ],
    challenge: 'Desafio final: peça a um colega para tentar "quebrar" seu agente com 5 entradas maliciosas ou confusas. Corrija as falhas encontradas e registre o aprendizado no README.',
  },
  checklist: [
    'Frase de sucesso mensurável escrita',
    'Eval com 10 casos (feliz + borda + adversarial)',
    'Score atinge a meta definida',
    'Logs, limites e secrets configurados',
    'Deploy funcional + demo gravada',
    'README com score e instruções',
  ],
  quiz: [
    { q: 'O que fazer antes de codar o capstone?', options: ['Escolher o framework', 'Escrever a frase de sucesso e os casos de eval', 'Contratar servidores', 'Criar o logotipo'], answer: 1, explain: 'Eval primeiro define o que é "pronto" e evita escopo infinito.' },
    { q: 'O que NÃO pode ir para produção?', options: ['Logs estruturados', 'API key hardcoded no código', 'Orçamento por tarefa', 'Eval de regressão'], answer: 1, explain: 'Secrets sempre via variáveis de ambiente; hardcoded vaza no primeiro commit.' },
    { q: 'Como convencer um time a adotar seu agente?', options: ['Com slides teóricos', 'Com demo real (feliz + erro) e score de eval reproduzível', 'Com promessas', 'Com mais reuniões'], answer: 1, explain: 'Evidência executável — demo + eval — é o argumento que sustenta adoção.' },
  ],
};
