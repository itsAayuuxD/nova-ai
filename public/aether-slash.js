(() => {
  'use strict';
  if (window.__aetherSlashLoaded) return;
  window.__aetherSlashLoaded = true;

  const COMMANDS = [
    { cmd: '/council',   desc: 'Open Aether Council (3 minds)',      run: () => window.AetherCouncil?.open() },
    { cmd: '/whatif',    desc: 'Simulate outcomes & risks',          run: () => window.AetherWhatIf?.open() },
    { cmd: '/scan',      desc: 'Open Reality Scanner camera',        run: () => window.AetherScanner?.open() },
    { cmd: '/diagnose',  desc: 'Live system & latency health check', run: () => window.AetherDiag?.open() },
    { cmd: '/autopilot', desc: 'Calls, WhatsApp, timers & apps',     run: () => window.AetherAutopilot?.open() },
    { cmd: '/studio',    desc: 'Themes, live code & exports',        run: () => document.getElementById('ae-studio-btn')?.click() },
    { cmd: '/universe',  desc: 'Visual map of your saved items',     run: () => openUniverse() },
    { cmd: '/feedback',  desc: 'Send feedback to Aayuxd',            run: () => window.AetherFeedback?.open() },
  ];

  const style = document.createElement('style');
  style.textContent = `
    #ae-slash-pop {
      position: fixed; left: 50%; bottom: 86px; transform: translateX(-50%);
      z-index: 9994; width: min(92vw, 420px); max-height: 280px; overflow-y: auto;
      background: #14151a; border: 1px solid rgba(255,255,255,0.12);
      border-radius: 16px; padding: 6px; display: none;
      box-shadow: 0 18px 48px rgba(0,0,0,0.72);
      font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
    }
    #ae-slash-pop.open { display: block; }
    .ae-sl-item {
      width: 100%; display: flex; align-items: center; justify-content: space-between;
      padding: 10px 12px; border: 0; border-radius: 10px;
      background: transparent; color: #f3f4f6; text-align: left; cursor: pointer;
    }
    .ae-sl-item:hover, .ae-sl-item:active { background: rgba(255,255,255,0.08); }
    .ae-sl-item b { font-size: 13.5px; font-weight: 600; color: #e5e7eb; }
    .ae-sl-item span { font-size: 12px; color: #94a3b8; }

    #ae-uni-ov {
      position: fixed; inset: 0; z-index: 9996; display: none;
      background: rgba(5,7,14,0.92); backdrop-filter: blur(10px);
      align-items: center; justify-content: center; padding: 14px;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
    }
    #ae-uni-ov.open { display: flex; }
    .ae-uni-card {
      width: 100%; max-width: 640px; background: #0c0f19;
      border: 1px solid rgba(255,255,255,0.12); border-radius: 22px; overflow: hidden;
      box-shadow: 0 28px 70px rgba(0,0,0,0.8);
    }
    .ae-uni-head {
      display: flex; align-items: center; justify-content: space-between;
      padding: 14px 18px; border-bottom: 1px solid rgba(255,255,255,0.08); color: #f3f4f6;
    }
    .ae-uni-head h3 { margin: 0; font-size: 15.5px; font-weight: 600; }
    .ae-uni-sub { font-size: 11.5px; color: #94a3b8; }
    .ae-uni-x { background: rgba(255,255,255,0.08); border: 0; color: #fff; border-radius: 999px; width: 30px; height: 30px; cursor: pointer; font-size: 16px; }
    #ae-uni-canvas { display: block; width: 100%; height: 380px; background: #070912; }
  `;
  document.head.appendChild(style);

  // Slash popup
  const pop = document.createElement('div');
  pop.id = 'ae-slash-pop';
  document.body.appendChild(pop);

  let activeInput = null;
  const hidePop = () => pop.classList.remove('open');

  const renderPop = (filter) => {
    const q = (filter || '').toLowerCase();
    const hits = COMMANDS.filter(c => c.cmd.includes(q) || c.desc.toLowerCase().includes(q));
    if (!hits.length) { hidePop(); return; }
    pop.innerHTML = hits.map(c => `
      <button class="ae-sl-item" data-cmd="${c.cmd}">
        <b>${c.cmd}</b><span>${c.desc}</span>
      </button>`).join('');
    pop.querySelectorAll('[data-cmd]').forEach(el => {
      el.onclick = () => {
        const found = COMMANDS.find(c => c.cmd === el.dataset.cmd);
        if (activeInput) { activeInput.value = ''; activeInput.dispatchEvent(new Event('input', { bubbles: true })); }
        hidePop();
        found?.run();
      };
    });
    pop.classList.add('open');
  };

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (!t || (t.tagName !== 'TEXTAREA' && t.tagName !== 'INPUT')) return;
    if (t.closest('#ae-council-ov, #ae-wi-ov, #ae-scan-ov, #ae-fb-overlay, #ae-auto-modal')) return;
    const v = t.value.trim();
    if (v.startsWith('/') && !v.includes(' ')) {
      activeInput = t;
      renderPop(v);
    } else {
      hidePop();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { hidePop(); document.getElementById('ae-uni-ov')?.classList.remove('open'); }
    if (e.key === 'Enter' && !e.shiftKey && pop.classList.contains('open')) {
      const first = pop.querySelector('.ae-sl-item');
      if (first) { e.preventDefault(); e.stopPropagation(); first.click(); }
    }
  }, true);

  // Knowledge Universe visual graph
  const uni = document.createElement('div');
  uni.id = 'ae-uni-ov';
  uni.innerHTML = `
    <div class="ae-uni-card">
      <div class="ae-uni-head">
        <div><h3>Knowledge Universe</h3><div class="ae-uni-sub" id="ae-uni-sub">Connected local nodes</div></div>
        <button class="ae-uni-x" id="ae-uni-x">×</button>
      </div>
      <canvas id="ae-uni-canvas"></canvas>
    </div>`;
  document.body.appendChild(uni);
  document.getElementById('ae-uni-x').onclick = () => uni.classList.remove('open');
  uni.onclick = (e) => { if (e.target === uni) uni.classList.remove('open'); };

  function gatherNodes() {
    const nodes = [{ label: 'Aether Core', group: 'core' }];
    try {
      const contacts = JSON.parse(localStorage.getItem('aether_contacts_v1') || '[]');
      contacts.slice(0, 8).forEach(c => nodes.push({ label: c.name, group: 'contact' }));
      const titles = JSON.parse(localStorage.getItem('aether_titles_v1') || '{}');
      Object.values(titles).slice(0, 8).forEach(t => nodes.push({ label: String(t).slice(0, 18), group: 'chat' }));
      const mem = JSON.parse(localStorage.getItem('nova_memories') || localStorage.getItem('aether_memories') || '[]');
      if (Array.isArray(mem)) mem.slice(0, 10).forEach(m => nodes.push({ label: String(m.text || m).slice(0, 18), group: 'memory' }));
    } catch {}
    if (nodes.length === 1) {
      ['Council', 'What-If', 'Scanner', 'Diagnostics', 'Autopilot', 'Studio'].forEach(l => nodes.push({ label: l, group: 'chat' }));
    }
    return nodes;
  }

  function openUniverse() {
    uni.classList.add('open');
    const canvas = document.getElementById('ae-uni-canvas');
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    const W = rect.width, H = rect.height;
    const cx = W / 2, cy = H / 2;
    const nodes = gatherNodes();
    document.getElementById('ae-uni-sub').textContent = `${nodes.length} connected nodes on this device`;

    const palette = { core: '#67e8f9', memory: '#a78bfa', contact: '#34d399', chat: '#93c5fd' };
    const pts = nodes.map((n, i) => {
      if (i === 0) return { ...n, x: cx, y: cy, r: 9 };
      const ang = (i / (nodes.length - 1)) * Math.PI * 2;
      const dist = Math.min(W, H) * (0.28 + (i % 2) * 0.12);
      return { ...n, x: cx + Math.cos(ang) * dist, y: cy + Math.sin(ang) * dist, r: 5.5 };
    });

    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    pts.slice(1).forEach(p => {
      ctx.strokeStyle = 'rgba(148,163,184,0.22)';
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(p.x, p.y); ctx.stroke();
    });
    pts.forEach(p => {
      ctx.fillStyle = palette[p.group] || '#cbd5e1';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e5e7eb';
      ctx.font = p.group === 'core' ? '600 12px system-ui' : '500 11px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(p.label, p.x, p.y + p.r + 14);
    });
  }

  window.AetherUniverse = { open: openUniverse };
})();
