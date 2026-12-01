import './styles.css';
import { MODULES, COURSE } from './course/index.js';
import { loadState, saveState, resetState } from './storage.js';

let state = loadState();
let saveWarning = false;

function persist() {
  const ok = saveState(state);
  if (!ok && !saveWarning) {
    saveWarning = true;
    alert('Could not save your progress in this browser (storage unavailable). Your progress in this session will not be persisted.');
  }
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Minimal `code` inline support in content.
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
        <h1>Hands-On Agents<span class="dot">.</span></h1>
        <p>${esc(COURSE.tagline)}</p>
      </a>
      <div class="progress-wrap">
        <div class="progress-label"><span>Course progress</span><span>${ov.done}/${ov.total} modules</span></div>
        <div class="progress-bar"><i style="width:${ov.pct}%"></i></div>
      </div>
      <ul class="nav">
        <li><a href="#/" class="${route === 'home' ? 'active' : ''}"><span class="n">··</span><span class="t">Home and roadmap</span></a></li>
        ${items}
        <li><a href="#/conclusion" class="${route === 'conclusion' ? 'active' : ''}"><span class="n">✓</span><span class="t">Conclusion</span></a></li>
      </ul>
      <div class="side-foot">
        <p>Progress saved in this browser.</p>
        <button id="btn-reset" type="button">Restart from scratch</button>
      </div>
    </aside>`;
}

// ---------------- home ----------------
function renderHome() {
  const cards = MODULES.map((m) => {
    const p = moduleProgress(m);
    const status = p.done ? '✓ Completed' : `${p.checked}/${p.total} checklist · ${p.correct}/${p.qTotal} quiz`;
    return `
      <a class="mod-card" href="#/${m.id}">
        <div class="row1"><span class="num">Module ${m.num}</span><h4>${esc(m.title)}</h4></div>
        <p>${esc(m.subtitle)}</p>
        <div class="foot"><span>${esc(m.duration)}</span><span>${esc(m.level)}</span><span>${status}</span></div>
      </a>`;
  }).join('');

  return `
    <p class="eyebrow">Hands-on training · Anthropic Academy style</p>
    <h2 class="title">${esc(COURSE.title)}</h2>
    <p class="subtitle">${esc(COURSE.tagline)}</p>
    <div class="stack">${COURSE.stack.map((s) => `<span>${esc(s)}</span>`).join('')}</div>
    <p>${esc(COURSE.description)}</p>
    <p><strong>Who it is for:</strong> ${esc(COURSE.audience)}</p>
    <h3 class="sec">How it works</h3>
    <ul class="obj-list">
      <li><strong>Short theory</strong> — just enough for the lab to make sense.</li>
      <li><strong>Guided lab</strong> — copyable TypeScript code, step by step.</li>
      <li><strong>Checklist</strong> — confirm each skill before moving on.</li>
      <li><strong>Quiz</strong> — 3 questions per module with explanations.</li>
      <li><strong>Capstone</strong> — module 6 is your deployed final project.</li>
    </ul>
    <h3 class="sec">Roadmap: 6 modules</h3>
    ${cards}
    <div class="complete-row">
      <a class="btn accent" href="#/m1">Start with module 01 →</a>
    </div>`;
}

// ---------------- theory blocks ----------------
function renderBlock(b) {
  if (b.t === 'h') return `<h4>${inline(b.x)}</h4>`;
  if (b.t === 'p') return `<p>${inline(b.x)}</p>`;
  if (b.t === 'ul') return `<ul>${b.items.map((i) => `<li>${inline(i)}</li>`).join('')}</ul>`;
  if (b.t === 'diagram') return `<pre class="diagram">${esc(b.x)}</pre>`;
  if (b.t === 'callout') {
    const label = b.kind === 'warn' ? 'Warning' : b.kind === 'tip' ? 'Tip' : 'Key point';
    return `<div class="callout ${esc(b.kind)}"><strong>${label}</strong>${inline(b.x)}</div>`;
  }
  if (b.t === 'code') return renderCode(b.code, b.lang);
  return '';
}

function renderCode(code, lang) {
  const id = 'c' + Math.random().toString(36).slice(2, 9);
  return `
    <div class="codeblock">
      <header><span>${esc(lang || '')}</span><button type="button" data-copy="${id}">Copy</button></header>
      <pre id="${id}">${esc(code)}</pre>
    </div>`;
}

// ---------------- module ----------------
function renderModule(m) {
  const idx = MODULES.indexOf(m);
  const prev = MODULES[idx - 1];
  const next = MODULES[idx + 1];
  const p = moduleProgress(m);

  const objectives = `<ul class="obj-list">${m.objectives.map((o) => `<li>${inline(o)}</li>`).join('')}</ul>`;
  const theory = `<div class="theory">${m.theory.map(renderBlock).join('')}</div>`;

  const steps = m.lab.steps.map((s, i) => `
    <div class="step">
      <h5><span class="k">Step ${i + 1}</span>${inline(s.title)}</h5>
      <p>${inline(s.body)}</p>
      ${s.code ? renderCode(s.code.code, s.code.lang) : ''}
    </div>`).join('');

  const prereqs = m.lab.prereqs && m.lab.prereqs.length
    ? `<p class="prereqs"><strong>Prerequisites:</strong> ${m.lab.prereqs.map(inline).join(' · ')}</p>` : '';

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
        <p class="explain"><strong>${ans ? (ans.correct ? 'Correct. ' : 'Not this time. ') : ''}</strong>${inline(q.explain)}</p>
      </div>`;
  }).join('');

  return `
    <p class="eyebrow">Module ${m.num} · ${esc(m.level)} · ${esc(m.duration)}</p>
    <h2 class="title">${esc(m.title)}</h2>
    <p class="subtitle">${esc(m.subtitle)}</p>

    <h3 class="sec">Objectives</h3>
    ${objectives}

    <h3 class="sec">Essential theory</h3>
    ${theory}

    <h3 class="sec">${esc(m.lab.title)}</h3>
    <p>${inline(m.lab.intro)}</p>
    ${prereqs}
    ${steps}
    <div class="challenge"><strong>Extra challenge. </strong>${inline(m.lab.challenge)}</div>

    <h3 class="sec">Module checklist <span class="quiz-score">(${p.checked}/${p.total})</span></h3>
    ${checklist}

    <h3 class="sec">Quiz <span class="quiz-score">(${p.correct}/${p.qTotal} correct)</span></h3>
    ${quiz}

    <div class="complete-row">
      ${p.done
        ? `<span class="done-badge">✓ Module completed</span>`
        : `<button type="button" class="btn accent" data-complete="${m.id}">Mark module as completed</button>`}
    </div>

    <div class="mod-nav">
      ${prev ? `<a class="btn ghost" href="#/${prev.id}">← ${esc(prev.title)}</a>` : '<span></span>'}
      ${next ? `<a class="btn" href="#/${next.id}">${esc(next.title)} →</a>` : `<a class="btn accent" href="#/conclusion">Go to conclusion →</a>`}
    </div>`;
}

// ---------------- conclusion ----------------
function renderConclusion() {
  const ov = overallProgress();
  const rows = MODULES.map((m) => {
    const p = moduleProgress(m);
    return `<li><strong>${m.num} — ${esc(m.title)}:</strong> ${p.done ? '✓ completed' : 'pending'} · checklist ${p.checked}/${p.total} · quiz ${p.correct}/${p.qTotal}</li>`;
  }).join('');

  return `
    <p class="eyebrow">End of the track</p>
    <h2 class="title">Conclusion</h2>
    <p class="subtitle">You completed ${ov.done} of ${ov.total} modules.</p>
    <div class="progress-wrap">
      <div class="progress-bar"><i style="width:${ov.pct}%"></i></div>
    </div>
    <ul class="obj-list">${rows}</ul>
    ${ov.done === ov.total
      ? `<div class="callout key"><strong>Track complete</strong>You finished all 6 modules, from the first loop to the capstone. Publish your final project and share the eval — that is what proves a real agent.</div>`
      : `<p><strong>${ov.total - ov.done}</strong> module(s) left. Go back through the side menu and mark each one as completed.</p>`}
    <h3 class="sec">Suggested next steps</h3>
    <ul class="obj-list">
      <li>Publish your capstone with README, eval, and demo.</li>
      <li>Add your MCP server to the team repository.</li>
      <li>Run the capstone eval in CI on every prompt change.</li>
    </ul>
    <div class="complete-row"><a class="btn ghost" href="#/">← Back to start</a></div>`;
}

// ---------------- router ----------------
function currentRoute() {
  const h = window.location.hash.replace(/^#\/?/, '').trim();
  if (!h) return 'home';
  if (h === 'conclusion') return 'conclusion';
  if (MODULES.some((m) => m.id === h)) return h;
  return 'home';
}

function render() {
  const route = currentRoute();
  const app = document.getElementById('app');
  let body;
  if (route === 'home') body = renderHome();
  else if (route === 'conclusion') body = renderConclusion();
  else body = renderModule(MODULES.find((m) => m.id === route));

  app.innerHTML = `<div class="shell">${renderSidebar(route)}<main class="main"><div class="content">${body}</div></main></div>`;
  window.scrollTo(0, 0);
}

// ---------------- events ----------------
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
  btn.textContent = 'Copied!';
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
    if (confirm('Restart training from scratch? All progress will be erased.')) {
      state = resetState();
      render();
    }
  }
});

window.addEventListener('hashchange', render);
render();
