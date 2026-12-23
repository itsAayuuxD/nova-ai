(() => {
  'use strict';
  if (window.__aetherModesLoaded) return;
  window.__aetherModesLoaded = true;

  const KEY = 'aether_workspace_v1';
  const MODES = {
    default:  { name: 'Default',  desc: 'Balanced, calm, direct everyday assistant', prompt: '' },
    coding:   { name: 'Coding',   desc: 'Senior engineer: clean code, root causes, zero fluff', prompt: 'Workspace: Coding. Act as a senior software engineer. Prioritize clean, production-ready code, exact fixes, edge cases, and brief explanations. No filler.' },
    study:    { name: 'Study',    desc: 'Clear tutor: step-by-step logic, examples & recall checks', prompt: 'Workspace: Study. Explain clearly step by step using simple examples, structured summaries, and one short self-check question at the end.' },
    research: { name: 'Research', desc: 'Sharp analyst: trade-offs, comparisons & structured facts', prompt: 'Workspace: Research. Compare trade-offs objectively, separate confirmed facts from assumptions, and present dense, structured takeaways.' },
  };

  const getMode = () => {
    try { return MODES[localStorage.getItem(KEY)] ? localStorage.getItem(KEY) : 'default'; }
    catch { return 'default'; }
  };
  const setMode = (id) => {
    if (!MODES[id]) return;
    try { localStorage.setItem(KEY, id); } catch {}
  };

  // Inject active workspace instruction cleanly into /api/chat
  const origFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : (input?.url || '');
    const method = (init?.method || 'GET').toUpperCase();
    const m = getMode();
    if (url.includes('/api/chat') && method === 'POST' && MODES[m].prompt && typeof init.body === 'string') {
      try {
        const body = JSON.parse(init.body);
        const cur = typeof body.systemInstruction === 'string' ? body.systemInstruction : '';
        if (!cur.includes('Workspace:')) {
          body.systemInstruction = (cur ? cur + '\n\n' : '') + MODES[m].prompt;
          init = { ...init, body: JSON.stringify(body) };
        }
      } catch {}
    }
    return origFetch(input, init);
  };

  const style = document.createElement('style');
  style.textContent = `
    #ae-mode-ov {
      position: fixed; inset: 0; z-index: 9996; display: none;
      background: rgba(0,0,0,0.72); backdrop-filter: blur(10px);
      align-items: center; justify-content: center; padding: 14px;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
    }
    #ae-mode-ov.open { display: flex; }
    .ae-md-card {
      width: 100%; max-width: 400px; background: #14151a;
      border: 1px solid rgba(255,255,255,0.10); border-radius: 22px;
      padding: 18px; color: #f3f4f6; box-shadow: 0 28px 70px rgba(0,0,0,0.76);
    }
    .ae-md-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .ae-md-head h3 { margin: 0; font-size: 16px; font-weight: 600; }
    .ae-md-x { background: rgba(255,255,255,0.08); border: 0; color: #fff; border-radius: 999px; width: 30px; height: 30px; cursor: pointer; font-size: 16px; }
    .ae-md-opt {
      width: 100%; text-align: left; padding: 12px 14px; margin-bottom: 8px;
      border-radius: 13px; background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.08); color: #f3f4f6; cursor: pointer;
    }
    .ae-md-opt.active { border-color: rgba(103,232,249,0.55); background: rgba(103,232,249,0.08); }
    .ae-md-opt b { display: block; font-size: 14px; margin-bottom: 2px; }
    .ae-md-opt span { font-size: 12px; color: #94a3b8; }
  `;
  document.head.appendChild(style);

  const ov = document.createElement('div');
  ov.id = 'ae-mode-ov';
  ov.innerHTML = `<div class="ae-md-card"><div class="ae-md-head"><h3>Workspaces</h3><button class="ae-md-x" id="ae-md-x">×</button></div><div id="ae-md-list"></div></div>`;
  document.body.appendChild(ov);
  document.getElementById('ae-md-x').onclick = () => ov.classList.remove('open');
  ov.onclick = (e) => { if (e.target === ov) ov.classList.remove('open'); };

  const render = () => {
    const cur = getMode();
    document.getElementById('ae-md-list').innerHTML = Object.entries(MODES).map(([id, m]) => `
      <button class="ae-md-opt ${cur === id ? 'active' : ''}" data-m="${id}">
        <b>${m.name}</b><span>${m.desc}</span>
      </button>`).join('');
    document.querySelectorAll('#ae-md-list .ae-md-opt').forEach(b => b.onclick = () => {
      setMode(b.dataset.m);
      render();
      ov.classList.remove('open');
    });
  };

  const open = () => { render(); ov.classList.add('open'); };

  const injectMenuItem = () => {
    const pop = document.getElementById('ae-menu-pop');
    if (!pop || document.getElementById('ae-m-modes')) return;
    const item = document.createElement('button');
    item.className = 'ae-menu-item';
    item.id = 'ae-m-modes';
    item.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="8" height="6" rx="1.5"/><rect x="13" y="14" width="8" height="6" rx="1.5"/></svg>Workspaces`;
    item.onclick = () => {
      pop.classList.remove('open');
      document.getElementById('ae-menu-backdrop')?.classList.remove('open');
      open();
    };
    pop.appendChild(item);
  };
  setInterval(injectMenuItem, 800);
  window.AetherModes = { open, get: getMode, set: setMode };
})();
