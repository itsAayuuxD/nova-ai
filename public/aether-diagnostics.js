(() => {
  'use strict';
  if (window.__aetherDiagLoaded) return;
  window.__aetherDiagLoaded = true;

  const SUPABASE_URL = 'https://odzinebcfpadshocloew.supabase.co';

  const style = document.createElement('style');
  style.textContent = `
    #ae-diag-ov {
      position: fixed; inset: 0; z-index: 9996; display: none;
      background: rgba(0,0,0,0.72); backdrop-filter: blur(10px);
      align-items: center; justify-content: center; padding: 14px;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
    }
    #ae-diag-ov.open { display: flex; }
    .ae-dg-card {
      width: 100%; max-width: 480px; max-height: 86vh; display: flex; flex-direction: column;
      background: #14151a; border: 1px solid rgba(255,255,255,0.10);
      border-radius: 22px; color: #f3f4f6; overflow: hidden;
      box-shadow: 0 28px 70px rgba(0,0,0,0.76);
    }
    .ae-dg-head {
      display: flex; align-items: center; justify-content: space-between;
      padding: 16px 20px; border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    .ae-dg-head h3 { margin: 0; font-size: 16px; font-weight: 600; }
    .ae-dg-sub { font-size: 11.5px; color: #94a3b8; margin-top: 2px; }
    .ae-dg-x { background: rgba(255,255,255,0.08); border: 0; color: #e5e7eb; border-radius: 999px; width: 30px; height: 30px; cursor: pointer; font-size: 16px; }
    .ae-dg-body { padding: 14px 20px 18px; overflow-y: auto; flex: 1; }
    .ae-dg-row {
      display: flex; align-items: center; justify-content: space-between;
      padding: 11px 12px; border-radius: 12px; margin-bottom: 7px;
      background: rgba(255,255,255,0.035); border: 1px solid rgba(255,255,255,0.07);
      font-size: 13.5px;
    }
    .ae-dg-row .meta { font-size: 11.5px; color: #94a3b8; margin-top: 2px; }
    .ae-dg-badge {
      padding: 4px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 600;
      font-variant-numeric: tabular-nums;
      background: rgba(255,255,255,0.08); color: #cbd5e1;
    }
    .ae-dg-badge.ok { background: rgba(16,185,129,0.16); color: #6ee7b7; }
    .ae-dg-badge.warn { background: rgba(245,158,11,0.16); color: #fcd34d; }
    .ae-dg-badge.bad { background: rgba(239,68,68,0.16); color: #fca5a5; }
    .ae-dg-actions { display: flex; gap: 8px; margin-top: 12px; }
    .ae-dg-actions button {
      flex: 1; padding: 10px 12px; border-radius: 999px; border: 0;
      font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .ae-dg-actions .prim { background: #f3f4f6; color: #090a0f; }
    .ae-dg-actions .sec { background: rgba(255,255,255,0.09); color: #e5e7eb; }
  `;
  document.head.appendChild(style);

  const ov = document.createElement('div');
  ov.id = 'ae-diag-ov';
  ov.innerHTML = `
    <div class="ae-dg-card">
      <div class="ae-dg-head">
        <div>
          <h3>Self-Diagnostic</h3>
          <div class="ae-dg-sub">Live system, network &amp; service checks</div>
        </div>
        <button class="ae-dg-x" id="ae-dg-x">×</button>
      </div>
      <div class="ae-dg-body">
        <div id="ae-dg-list"></div>
        <div class="ae-dg-actions">
          <button class="prim" id="ae-dg-rerun">Run Check</button>
          <button class="sec" id="ae-dg-ai">Test AI (1 msg)</button>
          <button class="sec" id="ae-dg-copy">Copy</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(ov);

  let lastReport = [];
  const renderRows = (rows) => {
    lastReport = rows;
    document.getElementById('ae-dg-list').innerHTML = rows.map(r => `
      <div class="ae-dg-row">
        <div><div>${r.name}</div><div class="meta">${r.detail || ''}</div></div>
        <span class="ae-dg-badge ${r.state}">${r.badge}</span>
      </div>`).join('');
  };

  async function timedFetch(url, opts = {}) {
    const t0 = performance.now();
    const res = await fetch(url, { cache: 'no-store', ...opts });
    return { res, ms: Math.round(performance.now() - t0) };
  }

  function storageKB() {
    let bytes = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        bytes += (k.length + (localStorage.getItem(k) || '').length) * 2;
      }
    } catch {}
    return (bytes / 1024).toFixed(1) + ' KB';
  }

  async function runChecks() {
    const rows = [
      { name: 'Render Server', detail: location.origin, badge: 'Checking', state: '' },
      { name: 'Supabase Cloud', detail: 'Auth & backup endpoint', badge: 'Checking', state: '' },
      { name: 'Network', detail: navigator.connection?.effectiveType ? `Type: ${navigator.connection.effectiveType}` : 'Browser connectivity', badge: navigator.onLine ? 'Online' : 'Offline', state: navigator.onLine ? 'ok' : 'bad' },
      { name: 'Local Storage', detail: `${localStorage.length} saved keys`, badge: storageKB(), state: 'ok' },
      { name: 'Voice Input', detail: 'Web Speech API', badge: (window.SpeechRecognition || window.webkitSpeechRecognition) ? 'Ready' : 'No', state: (window.SpeechRecognition || window.webkitSpeechRecognition) ? 'ok' : 'warn' },
      { name: 'Camera Access', detail: 'Needed for Reality Scanner', badge: navigator.mediaDevices?.getUserMedia ? 'Ready' : 'No', state: navigator.mediaDevices?.getUserMedia ? 'ok' : 'warn' },
      { name: 'App Mode', detail: 'Standalone / APK install check', badge: (matchMedia('(display-mode: standalone)').matches || navigator.standalone) ? 'Installed' : 'Browser', state: 'ok' },
    ];
    renderRows(rows);

    try {
      const { res, ms } = await timedFetch('/api/dev-status');
      rows[0].badge = `${ms} ms`;
      rows[0].state = res.ok && ms < 2500 ? 'ok' : (res.ok ? 'warn' : 'bad');
      rows[0].detail = res.ok ? `HTTP ${res.status} healthy` : `HTTP ${res.status}`;
    } catch {
      rows[0].badge = 'Down'; rows[0].state = 'bad'; rows[0].detail = 'Unreachable';
    }
    renderRows(rows);

    try {
      const { res, ms } = await timedFetch(SUPABASE_URL + '/rest/v1/', { method: 'HEAD' });
      rows[1].badge = `${ms} ms`;
      rows[1].state = (res.status < 500) ? 'ok' : 'bad';
      rows[1].detail = `HTTP ${res.status} reachable`;
    } catch {
      rows[1].badge = 'Down'; rows[1].state = 'bad'; rows[1].detail = 'Blocked or offline';
    }
    renderRows(rows);
  }

  document.getElementById('ae-dg-x').onclick = () => ov.classList.remove('open');
  ov.onclick = (e) => { if (e.target === ov) ov.classList.remove('open'); };
  document.getElementById('ae-dg-rerun').onclick = runChecks;

  document.getElementById('ae-dg-ai').onclick = async () => {
    const row = { name: 'AI Chat Route', detail: 'Sending ping to /api/chat', badge: 'Testing', state: '' };
    const next = [row, ...lastReport.filter(r => r.name !== 'AI Chat Route')];
    renderRows(next);
    try {
      const { res, ms } = await timedFetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'gemini-3.8-flash', contents: [{ role: 'user', parts: [{ text: 'Reply with OK only.' }] }] })
      });
      row.badge = res.ok ? `${ms} ms` : `HTTP ${res.status}`;
      row.state = res.ok ? 'ok' : 'bad';
      row.detail = res.ok ? 'AI responded cleanly' : 'Fallback or key issue';
    } catch (e) {
      row.badge = 'Failed'; row.state = 'bad'; row.detail = e.message;
    }
    renderRows(next);
  };

  document.getElementById('ae-dg-copy').onclick = async () => {
    const txt = `Aether AI Diagnostic (${new Date().toISOString()})\n` +
      lastReport.map(r => `- ${r.name}: ${r.badge} (${r.detail})`).join('\n');
    try {
      await navigator.clipboard.writeText(txt);
      document.getElementById('ae-dg-copy').textContent = 'Copied';
      setTimeout(() => document.getElementById('ae-dg-copy').textContent = 'Copy', 1400);
    } catch {}
  };

  const injectMenuItem = () => {
    const pop = document.getElementById('ae-menu-pop');
    if (!pop || document.getElementById('ae-m-diag')) return;
    const item = document.createElement('button');
    item.className = 'ae-menu-item';
    item.id = 'ae-m-diag';
    item.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>Diagnostics`;
    item.onclick = () => {
      pop.classList.remove('open');
      document.getElementById('ae-menu-backdrop')?.classList.remove('open');
      ov.classList.add('open');
      runChecks();
    };
    pop.appendChild(item);
  };
  setInterval(injectMenuItem, 800);
  window.AetherDiag = { open: () => { ov.classList.add('open'); runChecks(); } };
})();
