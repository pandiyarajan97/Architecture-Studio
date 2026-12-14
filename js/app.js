import { DSA_CATALOG, SYSTEM_DESIGN_TRACKS } from './sysdesign/curriculum.js';
import { renderCapAndCapacityLab, renderArchitectureSimulator } from './visualizers/archVisualizer.js';
import { renderDsaLab } from './visualizers/dsaVisualizer.js';

const STORAGE_KEY = 'velora_sysdesign_progress_v1';

const state = {
  view: 'curriculum',
  trackId: SYSTEM_DESIGN_TRACKS[0].id,
  dsaId: DSA_CATALOG[0].id,
  completed: new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')),
};

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(state.completed)));
  const total = SYSTEM_DESIGN_TRACKS.length + DSA_CATALOG.length;
  const pct = Math.round((state.completed.size / total) * 100);
  document.getElementById('progress-pct').textContent = `${pct}%`;
  document.getElementById('progress-fill').style.width = `${pct}%`;
}

function renderSidebar() {
  const list = document.getElementById('sidebar-list');
  if (state.view === 'curriculum') {
    list.innerHTML = `<div class="nav-label" style="margin-top:8px">Tracks (Scratch &rarr; Expert)</div>` +
      SYSTEM_DESIGN_TRACKS.map((t) => {
        const key = `track:${t.id}`;
        return `<button class="list-item ${state.trackId === t.id ? 'active' : ''}" data-track="${t.id}">
          <span>${t.level}<br/><strong style="color:var(--text)">${t.title}</strong></span>
          ${state.completed.has(key) ? '<span class="done-dot"></span>' : ''}
        </button>`;
      }).join('');
    list.querySelectorAll('[data-track]').forEach((btn) => {
      btn.addEventListener('click', () => { state.trackId = btn.dataset.track; render(); });
    });
  } else if (state.view === 'dsa') {
    list.innerHTML = `<div class="nav-label" style="margin-top:8px">DSA Modules (14)</div>` +
      DSA_CATALOG.map((d) => {
        const key = `dsa:${d.id}`;
        return `<button class="list-item ${state.dsaId === d.id ? 'active' : ''}" data-dsa="${d.id}">
          <span>${d.title}</span>
          ${state.completed.has(key) ? '<span class="done-dot"></span>' : ''}
        </button>`;
      }).join('');
    list.querySelectorAll('[data-dsa]').forEach((btn) => {
      btn.addEventListener('click', () => { state.dsaId = btn.dataset.dsa; render(); });
    });
  } else {
    list.innerHTML = `<div class="muted" style="padding:8px 4px">Interactive sandbox active. Adjust controls in the main panel.</div>`;
  }
}

function renderCurriculum(container) {
  const track = SYSTEM_DESIGN_TRACKS.find((t) => t.id === state.trackId) ?? SYSTEM_DESIGN_TRACKS[0];
  document.getElementById('topbar-eyebrow').textContent = track.level;
  document.getElementById('topbar-title').textContent = track.title;

  container.innerHTML = `
    <div class="card">
      <p style="margin-top:0">${track.summary}</p>
      <div>${track.dsaConnections.map((c) => `<span class="tag">${c}</span>`).join('')}</div>
    </div>
    <div class="grid-2">
      ${track.concepts.map((c) => `
        <div class="card">
          <h3>${c.name}</h3>
          <p>${c.detail}</p>
          <div class="tradeoff-box"><strong>Architectural Trade-off:</strong> ${c.tradeoff}</div>
        </div>
      `).join('')}
    </div>
    <div class="card">
      <h3>Architect Checkpoint Quiz</h3>
      <p>${track.quiz.question}</p>
      <div id="quiz-options">
        ${track.quiz.options.map((opt, idx) => `<button class="quiz-option" data-opt="${idx}">${opt}</button>`).join('')}
      </div>
      <p id="quiz-feedback" class="muted" style="margin-top:10px"></p>
    </div>
  `;

  container.querySelectorAll('.quiz-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.opt);
      container.querySelectorAll('.quiz-option').forEach((b) => b.classList.remove('correct', 'wrong'));
      const fb = container.querySelector('#quiz-feedback');
      if (idx === track.quiz.answer) {
        btn.classList.add('correct');
        fb.textContent = `Correct! ${track.quiz.explanation}`;
        state.completed.add(`track:${track.id}`);
        saveProgress();
        renderSidebar();
      } else {
        btn.classList.add('wrong');
        fb.textContent = 'Not quite — review the trade-offs above and try again.';
      }
    });
  });
}

function render() {
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === state.view));
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  const activeEl = document.getElementById(`view-${state.view}`);
  activeEl.classList.add('active');

  if (state.view === 'curriculum') {
    renderCurriculum(activeEl);
  } else if (state.view === 'dsa') {
    const item = DSA_CATALOG.find((d) => d.id === state.dsaId) ?? DSA_CATALOG[0];
    document.getElementById('topbar-eyebrow').textContent = `DSA LAB · ${item.category}`;
    document.getElementById('topbar-title').textContent = item.title;
    renderDsaLab(activeEl, state.dsaId);
  } else if (state.view === 'arch') {
    document.getElementById('topbar-eyebrow').textContent = 'INTERACTIVE SYSTEM SIMULATOR';
    document.getElementById('topbar-title').textContent = 'End-to-End Request Lifecycle & Caching';
    renderArchitectureSimulator(activeEl);
  } else if (state.view === 'cap') {
    document.getElementById('topbar-eyebrow').textContent = 'DISTRIBUTED MATH & PLANNING';
    document.getElementById('topbar-title').textContent = 'CAP Theorem, Quorums & Capacity Estimator';
    renderCapAndCapacityLab(activeEl);
  }

  renderSidebar();
  saveProgress();
}

document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => { state.view = btn.dataset.view; render(); });
});

document.getElementById('btn-mark-complete').addEventListener('click', () => {
  if (state.view === 'curriculum') state.completed.add(`track:${state.trackId}`);
  else if (state.view === 'dsa') state.completed.add(`dsa:${state.dsaId}`);
  render();
});

document.getElementById('btn-reset-progress').addEventListener('click', () => {
  state.completed.clear();
  render();
});

render();
