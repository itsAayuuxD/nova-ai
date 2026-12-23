(() => {
  'use strict';
  if (window.__aetherStudioLoaded) return;
  window.__aetherStudioLoaded = true;

  const THEME_KEY = 'aether_theme_accent_v1';
  const THEMES = {
    aurora:  { label: 'Aurora',  cyan: '#22d3ee', violet: '#8b5cf6', grad: 'linear-gradient(135deg,#22d3ee 0%,#6366f1 55%,#a855f7 100%)', glow1: 'rgba(34,211,238,0.12)', glow2: 'rgba(139,92,246,0.13)' },
    emerald: { label: 'Emerald', cyan: '#34d399', violet: '#10b981', grad: 'linear-gradient(135deg,#34d399 0%,#059669 100%)', glow1: 'rgba(52,211,153,0.12)', glow2: 'rgba(16,185,129,0.11)' },
    gold:    { label: 'Gold',    cyan: '#fbbf24', violet: '#f59e0b', grad: 'linear-gradient(135deg,#fde68a 0%,#f59e0b 60%,#d97706 100%)', glow1: 'rgba(251,191,36,0.11)', glow2: 'rgba(217,119,6,0.10)' },
    rose:    { label: 'Rose',    cyan: '#fb7185', violet: '#c084fc', grad: 'linear-gradient(135deg,#fb7185 0%,#e879f9 60%,#a855f7 100%)', glow1: 'rgba(251,113,133,0.11)', glow2: 'rgba(192,132,252,0.12)' },
  };

  const applyTheme = (id) => {
    const t = THEMES[id] || THEMES.aurora;
    const r = document.documentElement.style;
    r.setProperty('--ae-cyan', t.cyan);
    r.setProperty('--ae-violet', t.violet);
    r.setProperty('--ae-grad', t.grad);
    r.setProperty('--ae-border-hi', t.cyan + '66');
    let dyn = document.getElementById('ae-theme-dyn');
    if (!dyn) {
      dyn = document.createElement('style');
      dyn.id = 'ae-theme-dyn';
      document.head.appendChild(dyn);
    }
    dyn.textContent = `
      body::before {
        background:
          radial-gradient(46% 34% at 14% 8%, ${t.glow1}, transparent 70%),
          radial-gradient(44% 34% at 88% 6%, ${t.glow2}, transparent 72%),
          radial-gradient(50% 38% at 50% 100%, ${t.glow1}, transparent 75%) !important;
      }
      #ae-auto-btn, #ae-studio-btn { border-color: ${t.cyan}50 !important; color: ${t.cyan} !important; }
      #ae-studio-modal .ae-st-tab.active { background: ${t.grad} !important; color: #060913 !important; border-color: transparent !important; }
    `;
    try { localStorage.setItem(THEME_KEY, id); } catch {}
  };

  // Restore saved theme instantly
  try { applyTheme(localStorage.getItem(THEME_KEY) || 'aurora'); } catch {}

  const style = document.createElement('style');
  style.textContent = `
    #ae-studio-btn {
      position: fixed; right: 14px; bottom: 136px; z-index: 9980;
      width: 42px; height: 42px; border-radius: 14px;
      background: rgba(15, 22, 42, 0.86); backdrop-filter: blur(14px);
      border: 1px solid rgba(110, 231, 255, 0.28);
      color: #6ee7ff; display: flex; align-items: center; justify-content: center;
      box-shadow: 0 8px 24px rgba(0,0,0,0.38); cursor: pointer;
      transition: transform .15s ease;
    }
    #ae-studio-btn:active { transform: scale(0.92); }
    body.ae-zen #ae-auto-btn, body.ae-zen #ae-studio-btn, body.ae-zen #ae-scroll-pill {
      opacity: 0; pointer-events: none;
    }
    #ae-zen-exit {
      position: fixed; top: 14px; left: 50%; transform: translateX(-50%);
      z-index: 9998; display: none; padding: 7px 14px; border-radius: 999px;
      background: rgba(11,15,28,0.92); backdrop-filter: blur(14px);
      border: 1px solid rgba(255,255,255,0.2); color: #fff;
      font: 600 12px system-ui, sans-serif; cursor: pointer;
    }
    body.ae-zen #ae-zen-exit { display: block; }
    #ae-studio-modal {
      position: fixed; inset: 0; z-index: 9992; display: none;
      background: rgba(3, 5, 12, 0.78); backdrop-filter: blur(12px);
      align-items: center; justify-content: center; padding: 12px;
    }
    #ae-studio-modal.open { display: flex; }
    .ae-st-card {
      width: 100%; max-width: 520px; max-height: 86vh; overflow-y: auto;
      background: #0b1020; border: 1px solid rgba(255,255,255,0.12);
      border-radius: 24px; padding: 18px; color: #eef2ff;
      font-family: system-ui, -apple-system, sans-serif;
      box-shadow: 0 28px 70px rgba(0,0,0,0.7);
    }
    .ae-st-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
    .ae-st-head h3 { margin: 0; font-size: 16px; font-weight: 700; letter-spacing: -0.01em; }
    .ae-st-close { background: rgba(255,255,255,0.08); border: 0; color: #cbd5e1; border-radius: 10px; padding: 6px 11px; cursor: pointer; }
    .ae-st-tabs { display: flex; gap: 6px; margin-bottom: 14px; }
    .ae-st-tab {
      flex: 1; padding: 8px 10px; border-radius: 12px; font-size: 12px; font-weight: 600;
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.10);
      color: #cbd5e1; cursor: pointer;
    }
    .ae-st-panel { display: none; }
    .ae-st-panel.active { display: block; }
    .ae-swatches { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 14px; }
    .ae-swatch {
      padding: 12px; border-radius: 14px; border: 1px solid rgba(255,255,255,0.12);
      background: rgba(255,255,255,0.04); color: #fff; font-weight: 600; font-size: 13px;
      display: flex; align-items: center; gap: 10px; cursor: pointer;
    }
    .ae-swatch i { width: 18px; height: 18px; border-radius: 999px; display: inline-block; }
    .ae-st-act {
      width: 100%; padding: 11px 14px; border-radius: 14px; margin-bottom: 8px;
      border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.05);
      color: #f1f5ff; font-weight: 600; font-size: 13px; text-align: left;
      display: flex; justify-content: space-between; align-items: center; cursor: pointer;
    }
    .ae-st-code {
      width: 100%; height: 120px; background: #060913; color: #dbeafe;
      border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; padding: 10px;
      font: 12px/1.45 ui-monospace, SFMono-Regular, monospace; resize: vertical; box-sizing: border-box;
    }
    .ae-st-frame {
      width: 100%; height: 180px; border-radius: 12px; margin-top: 8px;
      border: 1px solid rgba(255,255,255,0.14); background: #fff;
    }
    .ae-st-row { display: flex; gap: 8px; margin-top: 8px; }
    .ae-st-row button {
      flex: 1; padding: 9px; border-radius: 11px; border: 0; font-weight: 700; font-size: 12px; cursor: pointer;
      background: rgba(255,255,255,0.09); color: #fff;
    }
    .ae-st-row button.primary { background: var(--ae-grad, linear-gradient(135deg,#22d3ee,#8b5cf6)); color: #060913; }
  `;
  document.head.appendChild(style);

  // Trigger + Zen exit
  const btn = document.createElement('button');
  btn.id = 'ae-studio-btn';
  btn.title = 'Aether Studio';
  btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/></svg>`;
  document.body.appendChild(btn);

  const zenExit = document.createElement('button');
  zenExit.id = 'ae-zen-exit';
  zenExit.textContent = 'Exit Focus Mode';
  zenExit.onclick = () => document.body.classList.remove('ae-zen');
  document.body.appendChild(zenExit);

  // Modal
  const modal = document.createElement('div');
  modal.id = 'ae-studio-modal';
  modal.innerHTML = `
    <div class="ae-st-card">
      <div class="ae-st-head">
        <h3>Aether Studio</h3>
        <button class="ae-st-close" id="ae-st-close">Close</button>
      </div>
      <div class="ae-st-tabs">
        <button class="ae-st-tab active" data-tab="look">Look & Tools</button>
        <button class="ae-st-tab" data-tab="canvas">Live Code</button>
      </div>
      <div class="ae-st-panel active" id="ae-p-look">
        <div class="ae-swatches">
          ${Object.entries(THEMES).map(([k,v]) => `<button class="ae-swatch" data-theme="${k}"><i style="background:${v.grad}"></i>${v.label}</button>`).join('')}
        </div>
        <button class="ae-st-act" id="ae-zen-toggle"><span>Zen Focus Mode</span><span>→</span></button>
        <button class="ae-st-act" id="ae-exp-html"><span>Export Chat as Printable HTML / PDF</span><span>↓</span></button>
        <button class="ae-st-act" id="ae-exp-md"><span>Export Chat as Markdown (.md)</span><span>↓</span></button>
      </div>
      <div class="ae-st-panel" id="ae-p-canvas">
        <textarea class="ae-st-code" id="ae-st-code"><style>body{margin:0;height:100vh;display:grid;place-items:center;background:#070b18;color:#fff;font-family:system-ui}h2{background:linear-gradient(90deg,#22d3ee,#a855f7);-webkit-background-clip:text;-webkit-text-fill-color:transparent}</style><h2>Hello from Aether Studio</h2></textarea>
        <div class="ae-st-row">
          <button class="primary" id="ae-st-run">Run Live</button>
          <button id="ae-st-dl">Download .html</button>
        </div>
        <iframe class="ae-st-frame" id="ae-st-frame" sandbox="allow-scripts"></iframe>
      </div>
    </div>`;
  document.body.appendChild(modal);

  const open = () => modal.classList.add('open');
  const close = () => modal.classList.remove('open');
  btn.onclick = open;
  document.getElementById('ae-st-close').onclick = close;
  modal.onclick = (e) => { if (e.target === modal) close(); };

  modal.querySelectorAll('.ae-st-tab').forEach(tab => {
    tab.onclick = () => {
      modal.querySelectorAll('.ae-st-tab').forEach(t => t.classList.remove('active'));
      modal.querySelectorAll('.ae-st-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('ae-p-' + tab.dataset.tab).classList.add('active');
    };
  });

  modal.querySelectorAll('[data-theme]').forEach(sw => {
    sw.onclick = () => applyTheme(sw.dataset.theme);
  });

  document.getElementById('ae-zen-toggle').onclick = () => {
    close();
    document.body.classList.toggle('ae-zen');
  };

  const scrapeChat = () => {
    const nodes = [...document.querySelectorAll('.message, .msg, .chat-msg, [data-role]')];
    if (!nodes.length) return [{ role: 'Aether AI', text: (document.querySelector('main')?.innerText || '').trim() }];
    return nodes.map(n => ({
      role: (n.classList.contains('user') || n.dataset.role === 'user') ? 'You' : 'Aether AI',
      text: (n.innerText || '').trim()
    })).filter(m => m.text);
  };

  const downloadFile = (name, content, type) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  };

  document.getElementById('ae-exp-md').onclick = () => {
    const md = '# Aether AI by Aayuxd — Chat Export\n\n' + scrapeChat().map(m => `### ${m.role}\n${m.text}\n`).join('\n');
    downloadFile(`aether-chat-${Date.now()}.md`, md, 'text/markdown');
  };

  document.getElementById('ae-exp-html').onclick = () => {
    const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>');
    const body = scrapeChat().map(m => `<div class="m ${m.role==='You'?'u':'a'}"><b>${m.role}</b><div>${esc(m.text)}</div></div>`).join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Aether AI Chat Export</title><style>body{font-family:system-ui,sans-serif;max-width:760px;margin:28px auto;padding:0 16px;color:#0f172a}h1{font-size:20px;border-bottom:2px solid #e2e8f0;padding-bottom:8px}.m{margin:14px 0;padding:12px 14px;border-radius:12px;line-height:1.55}.u{background:#eef2ff}.a{background:#f8fafc;border:1px solid #e2e8f0}b{display:block;font-size:12px;color:#475569;margin-bottom:4px}</style></head><body><h1>Aether AI by Aayuxd</h1>${body}</body></html>`;
    downloadFile(`aether-chat-${Date.now()}.html`, html, 'text/html');
  };

  document.getElementById('ae-st-run').onclick = () => {
    document.getElementById('ae-st-frame').srcdoc = document.getElementById('ae-st-code').value;
  };
  document.getElementById('ae-st-dl').onclick = () => {
    downloadFile(`aether-studio-${Date.now()}.html`, document.getElementById('ae-st-code').value, 'text/html');
  };

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 's') { e.preventDefault(); open(); }
  });
})();
