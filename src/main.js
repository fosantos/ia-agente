import './styles.css';
import { MODULES, COURSE } from './course/index.js';
import { loadState, saveState, resetState } from './storage.js';

let state = loadState();
let saveWarning = false;

function persist() {
  const ok = saveState(state);
  if (!ok && !saveWarning) {
    saveWarning = true;
    alert('Não foi possível salvar seu progresso neste navegador (armazenamento indisponível). Seu avanço nesta sessão não será persistido.');
  }
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Suporte mínimo a `código` inline no conteúdo.
function inline(s) {
  return esc(s).replace(/`([^`]+)`/g, '<code class="inline">$1</code>');
}

function moduleProgress(m) {
  const checks = state.checklist[m.id] || [];
  const checked = checks.filter(Boolean).length;
  const quiz = state.quiz[m.id] || {};
  const answered = Object.keys(quiz).length;
  const correct = Object.values(quiz).filter((q) => q.correct).length;
  const done = !!state.done[m.id];
  return { checked, total: m.checklist.length, answered, qTotal: m.quiz.length, correct, done };
}

function overallProgress() {
  const done = MODULES.filter((m) => state.done[m.id]).length;
  return { done, total: MODULES.length, pct: Math.round((done / MODULES.length) * 100) };
}

// ---------------- sidebar ----------------
function renderSidebar(route) {
  const ov = overallProgress();
  const items = MODULES.map((m) => {
    const p = moduleProgress(m);
    const active = route === m.id ? 'active' : '';
    const mark = p.done ? '<span class="st done">✓</span>' : `<span class="st">${p.checked}/${p.total}</span>`;
    return `<li><a href="#/${m.id}" class="${active}"><span class="n">${m.num}</span><span class="t">${esc(m.title)}</span>${mark}</a></li>`;
  }).join('');

  return `
    <aside class="sidebar">
      <a class="brand" href="#/">
        <h1>Agentes Hands-On<span class="dot">.</span></h1>
        <p>${esc(COURSE.tagline)}</p>
      </a>
      <div class="progress-wrap">
        <div class="progress-label"><span>Progresso do curso</span><span>${ov.done}/${ov.total} módulos</span></div>
        <div class="progress-bar"><i style="width:${ov.pct}%"></i></div>
      </div>
      <ul class="nav">
        <li><a href="#/" class="${route === 'home' ? 'active' : ''}"><span class="n">··</span><span class="t">Início e roteiro</span></a></li>
        ${items}
        <li><a href="#/conclusao" class="${route === 'conclusao' ? 'active' : ''}"><span class="n">✓</span><span class="t">Conclusão</span></a></li>
      </ul>
      <div class="side-foot">
        <p>Progresso salvo neste navegador.</p>
        <button id="btn-reset" type="button">Recomeçar do zero</button>
      </div>
    </aside>`;
}

// ---------------- home ----------------
function renderHome() {
  const cards = MODULES.map((m) => {
    const p = moduleProgress(m);
    const status = p.done ? '✓ Concluído' : `${p.checked}/${p.total} checklist · ${p.correct}/${p.qTotal} quiz`;
    return `
      <a class="mod-card" href="#/${m.id}">
        <div class="row1"><span class="num">Módulo ${m.num}</span><h4>${esc(m.title)}</h4></div>
        <p>${esc(m.subtitle)}</p>
        <div class="foot"><span>${esc(m.duration)}</span><span>${esc(m.level)}</span><span>${status}</span></div>
      </a>`;
  }).join('');

  return `
    <p class="eyebrow">Treinamento hands-on · estilo Anthropic Academy</p>
    <h2 class="title">${esc(COURSE.title)}</h2>
    <p class="subtitle">${esc(COURSE.tagline)}</p>
    <div class="stack">${COURSE.stack.map((s) => `<span>${esc(s)}</span>`).join('')}</div>
    <p>${esc(COURSE.description)}</p>
    <p><strong>Para quem:</strong> ${esc(COURSE.audience)}</p>
    <h3 class="sec">Como funciona</h3>
    <ul class="obj-list">
      <li><strong>Teoria curta</strong> — só o essencial para o lab fazer sentido.</li>
      <li><strong>Lab guiado</strong> — código TypeScript copiável, passo a passo.</li>
      <li><strong>Checklist</strong> — confirme cada habilidade antes de avançar.</li>
      <li><strong>Quiz</strong> — 3 perguntas por módulo com explicação.</li>
      <li><strong>Capstone</strong> — o módulo 6 é seu projeto final implantado.</li>
    </ul>
    <h3 class="sec">Roteiro dos 6 módulos</h3>
    ${cards}
    <div class="complete-row">
      <a class="btn accent" href="#/m1">Começar pelo módulo 01 →</a>
    </div>`;
}

// ---------------- blocos de teoria ----------------
function renderBlock(b) {
  if (b.t === 'h') return `<h4>${inline(b.x)}</h4>`;
  if (b.t === 'p') return `<p>${inline(b.x)}</p>`;
  if (b.t === 'ul') return `<ul>${b.items.map((i) => `<li>${inline(i)}</li>`).join('')}</ul>`;
  if (b.t === 'diagram') return `<pre class="diagram">${esc(b.x)}</pre>`;
  if (b.t === 'callout') {
    const label = b.kind === 'warn' ? 'Atenção' : b.kind === 'tip' ? 'Dica' : 'Essencial';
    return `<div class="callout ${esc(b.kind)}"><strong>${label}</strong>${inline(b.x)}</div>`;
  }
  if (b.t === 'code') return renderCode(b.code, b.lang);
  return '';
}

function renderCode(code, lang) {
  const id = 'c' + Math.random().toString(36).slice(2, 9);
  return `
    <div class="codeblock">
      <header><span>${esc(lang || '')}</span><button type="button" data-copy="${id}">Copiar</button></header>
      <pre id="${id}">${esc(code)}</pre>
    </div>`;
}

// ---------------- módulo ----------------
function renderModule(m) {
  const idx = MODULES.indexOf(m);
  const prev = MODULES[idx - 1];
  const next = MODULES[idx + 1];
  const p = moduleProgress(m);

  const objectives = `<ul class="obj-list">${m.objectives.map((o) => `<li>${inline(o)}</li>`).join('')}</ul>`;
  const theory = `<div class="theory">${m.theory.map(renderBlock).join('')}</div>`;

  const steps = m.lab.steps.map((s, i) => `
    <div class="step">
      <h5><span class="k">Passo ${i + 1}</span>${inline(s.title)}</h5>
      <p>${inline(s.body)}</p>
      ${s.code ? renderCode(s.code.code, s.code.lang) : ''}
    </div>`).join('');

  const prereqs = m.lab.prereqs && m.lab.prereqs.length
    ? `<p class="prereqs"><strong>Pré-requisitos:</strong> ${m.lab.prereqs.map(inline).join(' · ')}</p>` : '';

  const checks = state.checklist[m.id] || [];
  const checklist = `
    <ul class="check">
      ${m.checklist.map((c, i) => `
        <li class="${checks[i] ? 'checked' : ''}" data-check="${m.id}:${i}">
          <input type="checkbox" ${checks[i] ? 'checked' : ''} aria-label="${esc(c)}" />
          <span>${inline(c)}</span>
        </li>`).join('')}
    </ul>`;

  const quizState = state.quiz[m.id] || {};
  const quiz = m.quiz.map((q, qi) => {
    const ans = quizState[qi];
    return `
      <div class="quiz-q ${ans ? 'done' : ''}" data-quiz="${m.id}:${qi}">
        <p class="q">${qi + 1}. ${inline(q.q)}</p>
        <div class="opts">
          ${q.options.map((op, oi) => {
            let cls = '';
            if (ans) {
              if (oi === q.answer) cls = 'right';
              else if (oi === ans.picked) cls = 'wrong';
            }
            return `<button type="button" class="opt ${cls}" data-opt="${oi}" ${ans ? 'disabled' : ''}>${inline(op)}</button>`;
          }).join('')}
        </div>
        <p class="explain"><strong>${ans ? (ans.correct ? 'Correto. ' : 'Não foi dessa vez. ') : ''}</strong>${inline(q.explain)}</p>
      </div>`;
  }).join('');

  return `
    <p class="eyebrow">Módulo ${m.num} · ${esc(m.level)} · ${esc(m.duration)}</p>
    <h2 class="title">${esc(m.title)}</h2>
    <p class="subtitle">${esc(m.subtitle)}</p>

    <h3 class="sec">Objetivos</h3>
    ${objectives}

    <h3 class="sec">Teoria essencial</h3>
    ${theory}

    <h3 class="sec">${esc(m.lab.title)}</h3>
    <p>${inline(m.lab.intro)}</p>
    ${prereqs}
    ${steps}
    <div class="challenge"><strong>Desafio extra. </strong>${inline(m.lab.challenge)}</div>

    <h3 class="sec">Checklist do módulo <span class="quiz-score">(${p.checked}/${p.total})</span></h3>
    ${checklist}

    <h3 class="sec">Quiz <span class="quiz-score">(${p.correct}/${p.qTotal} corretas)</span></h3>
    ${quiz}

    <div class="complete-row">
      ${p.done
        ? `<span class="done-badge">✓ Módulo concluído</span>`
        : `<button type="button" class="btn accent" data-complete="${m.id}">Marcar módulo como concluído</button>`}
    </div>

    <div class="mod-nav">
      ${prev ? `<a class="btn ghost" href="#/${prev.id}">← ${esc(prev.title)}</a>` : '<span></span>'}
      ${next ? `<a class="btn" href="#/${next.id}">${esc(next.title)} →</a>` : `<a class="btn accent" href="#/conclusao">Ir para conclusão →</a>`}
    </div>`;
}

// ---------------- conclusão ----------------
function renderConclusao() {
  const ov = overallProgress();
  const rows = MODULES.map((m) => {
    const p = moduleProgress(m);
    return `<li><strong>${m.num} — ${esc(m.title)}:</strong> ${p.done ? '✓ concluído' : 'pendente'} · checklist ${p.checked}/${p.total} · quiz ${p.correct}/${p.qTotal}</li>`;
  }).join('');

  return `
    <p class="eyebrow">Fim da trilha</p>
    <h2 class="title">Conclusão</h2>
    <p class="subtitle">Você completou ${ov.done} de ${ov.total} módulos.</p>
    <div class="progress-wrap">
      <div class="progress-bar"><i style="width:${ov.pct}%"></i></div>
    </div>
    <ul class="obj-list">${rows}</ul>
    ${ov.done === ov.total
      ? `<div class="callout key"><strong>Trilha completa</strong>Você concluiu os 6 módulos, do primeiro loop ao capstone. Publique seu projeto final e compartilhe o eval — é isso que comprova um agente de verdade.</div>`
      : `<p>Faltam <strong>${ov.total - ov.done}</strong> módulo(s). Volte pelo menu lateral e marque cada um como concluído.</p>`}
    <h3 class="sec">Próximos passos sugeridos</h3>
    <ul class="obj-list">
      <li>Publique seu capstone com README, eval e demo.</li>
      <li>Adicione seu server MCP ao repositório da equipe.</li>
      <li> Rode o eval do capstone no CI a cada mudança de prompt.</li>
    </ul>
    <div class="complete-row"><a class="btn ghost" href="#/">← Voltar ao início</a></div>`;
}

// ---------------- router ----------------
function currentRoute() {
  const h = window.location.hash.replace(/^#\/?/, '').trim();
  if (!h) return 'home';
  if (h === 'conclusao') return 'conclusao';
  if (MODULES.some((m) => m.id === h)) return h;
  return 'home';
}

function render() {
  const route = currentRoute();
  const app = document.getElementById('app');
  let body;
  if (route === 'home') body = renderHome();
  else if (route === 'conclusao') body = renderConclusao();
  else body = renderModule(MODULES.find((m) => m.id === route));

  app.innerHTML = `<div class="shell">${renderSidebar(route)}<main class="main"><div class="content">${body}</div></main></div>`;
  window.scrollTo(0, 0);
}

// ---------------- eventos ----------------
async function copyText(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  const old = btn.textContent;
  btn.textContent = 'Copiado!';
  setTimeout(() => { btn.textContent = old; }, 1400);
}

document.addEventListener('click', (ev) => {
  const copyBtn = ev.target.closest('[data-copy]');
  if (copyBtn) {
    const pre = document.getElementById(copyBtn.getAttribute('data-copy'));
    if (pre) copyText(pre.textContent, copyBtn);
    return;
  }

  const checkLi = ev.target.closest('[data-check]');
  if (checkLi) {
    const [mid, idx] = checkLi.getAttribute('data-check').split(':');
    const i = Number(idx);
    if (!state.checklist[mid]) state.checklist[mid] = [];
    state.checklist[mid][i] = !state.checklist[mid][i];
    persist();
    render();
    return;
  }

  const optBtn = ev.target.closest('[data-opt]');
  if (optBtn) {
    const box = optBtn.closest('[data-quiz]');
    const [mid, qi] = box.getAttribute('data-quiz').split(':');
    const picked = Number(optBtn.getAttribute('data-opt'));
    const mod = MODULES.find((m) => m.id === mid);
    const correct = picked === mod.quiz[Number(qi)].answer;
    if (!state.quiz[mid]) state.quiz[mid] = {};
    state.quiz[mid][qi] = { picked, correct };
    persist();
    render();
    return;
  }

  const completeBtn = ev.target.closest('[data-complete]');
  if (completeBtn) {
    state.done[completeBtn.getAttribute('data-complete')] = true;
    persist();
    render();
    return;
  }

  if (ev.target.closest('#btn-reset')) {
    if (confirm('Recomeçar o treinamento do zero? Todo o progresso será apagado.')) {
      state = resetState();
      render();
    }
  }
});

window.addEventListener('hashchange', render);
render();
