/* Vexel Lab v1 - Error Memory (lightweight, zero background loops, 100% Free) */
(function () {
  if (window.__vxLabV1) return;
  window.__vxLabV1 = true;

  const KEY = 'vx_err_mem_v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
  const save = (arr) => localStorage.setItem(KEY, JSON.stringify(arr));

  function tokenize(str) {
    return (str || '').toLowerCase().replace(/[^a-z0-9_.\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2);
  }

  function findMatches(query, items) {
    const qTokens = new Set(tokenize(query));
    if (!qTokens.size) return items;
    return items
      .map((it) => {
        const hay = tokenize(it.err + ' ' + it.fix);
        let score = 0;
        hay.forEach((w) => { if (qTokens.has(w)) score++; });
        return { it, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.it);
  }

  function injectCSS() {
    if (document.getElementById('vx-lab-css')) return;
    const s = document.createElement('style');
    s.id = 'vx-lab-css';
    s.textContent = `
      #vx-lab-ov { position: fixed; inset: 0; z-index: 99992; background: radial-gradient(circle at 80% 0%, rgba(139,92,246,.28), transparent 45%), #070511; color: #f5f3ff; font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif; display: flex; flex-direction: column; }
      .vl-bar { display: flex; align-items: center; gap: 10px; padding: 14px 16px 10px; border-bottom: 1px solid rgba(167,139,250,.18); }
      .vl-x { width: 34px; height: 34px; border-radius: 50%; border: 1px solid rgba(167,139,250,.3); background: rgba(255,255,255,.05); color: #fff; font-size: 18px; cursor: pointer; }
      .vl-h { margin: 0; font-size: 18px; font-weight: 700; flex: 1; }
      .vl-body { flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 14px 16px 28px; }
      .vl-card { background: rgba(20,14,42,.88); border: 1px solid rgba(167,139,250,.28); border-radius: 16px; padding: 14px; margin-bottom: 12px; }
      .vl-inp, .vl-ta { width: 100%; box-sizing: border-box; background: #0c091a; border: 1px solid rgba(167,139,250,.32); border-radius: 12px; padding: 10px 12px; color: #fff; font-size: 13.5px; font-family: inherit; outline: none; margin-bottom: 8px; }
      .vl-ta { min-height: 68px; resize: vertical; }
      .vl-btn { width: 100%; padding: 11px; border: none; border-radius: 99px; background: linear-gradient(90deg, #6366f1, #8b5cf6, #ec4899); color: #fff; font-size: 13.5px; font-weight: 700; cursor: pointer; }
      .vl-err { font-family: monospace; font-size: 12.5px; color: #fca5a5; background: rgba(239,68,68,.1); padding: 8px 10px; border-radius: 10px; margin-bottom: 8px; word-break: break-word; }
      .vl-fix { font-size: 13px; color: #d1fae5; line-height: 1.45; margin-bottom: 8px; white-space: pre-wrap; }
      .vl-row { display: flex; gap: 8px; }
      .vl-sm { padding: 6px 12px; border-radius: 99px; border: 1px solid rgba(167,139,250,.3); background: rgba(255,255,255,.05); color: #e9d5ff; font-size: 12px; font-weight: 600; cursor: pointer; }
      .vl-sm.del { color: #fca5a5; border-color: rgba(248,113,113,.3); }
    `;
    document.head.appendChild(s);
  }

  function close() { const el = document.getElementById('vx-lab-ov'); if (el) el.remove(); }

  function open() {
    injectCSS();
    close();
    const ov = document.createElement('div');
    ov.id = 'vx-lab-ov';
    document.body.appendChild(ov);
    let q = '';

    function render() {
      const all = load();
      const shown = findMatches(q, all);
      ov.innerHTML = `
        <div class="vl-bar">
          <button class="vl-x" id="vl-back" aria-label="Back">←</button>
          <h3 class="vl-h">Error Memory</h3>
          <span style="font-size:12px;color:#c4b5fd">${all.length} saved</span>
        </div>
        <div class="vl-body">
          <div class="vl-card">
            <input class="vl-inp" id="vl-q" placeholder="Paste an error to check if you solved it before..." value="${q.replace(/"/g, '&quot;')}" style="margin-bottom:0" />
          </div>
          <div class="vl-card">
            <div style="font-weight:700;font-size:13.5px;margin-bottom:8px">Save New Error + Verified Fix</div>
            <input class="vl-inp" id="vl-err-in" placeholder="Error message (e.g. Cannot read properties of null)" />
            <textarea class="vl-ta" id="vl-fix-in" placeholder="The exact fix that worked..."></textarea>
            <button class="vl-btn" id="vl-save">Save to Error Memory</button>
          </div>
          ${shown.length === 0 ? `<div style="text-align:center;color:#a1a1aa;font-size:13px;padding:18px 0">${all.length ? 'No matching errors found.' : 'No errors saved yet. Save your first fix above!'}</div>` : shown.map((it) => `
            <div class="vl-card">
              <div style="font-size:11px;font-weight:700;color:#6ee7b7;margin-bottom:6px">${q ? '✓ MATCHED FIX' : 'SAVED FIX'}</div>
              <div class="vl-err">${it.err.replace(/</g, '&lt;')}</div>
              <div class="vl-fix">${it.fix.replace(/</g, '&lt;')}</div>
              <div class="vl-row">
                <button class="vl-sm" data-copy="${it.id}">Copy fix</button>
                <button class="vl-sm del" data-del="${it.id}">Delete</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
      ov.querySelector('#vl-back').onclick = close;
      const qi = ov.querySelector('#vl-q');
      qi.oninput = (e) => { q = e.target.value; render(); };
      qi.focus();
      qi.setSelectionRange(q.length, q.length);

      ov.querySelector('#vl-save').onclick = () => {
        const err = ov.querySelector('#vl-err-in').value.trim();
        const fix = ov.querySelector('#vl-fix-in').value.trim();
        if (!err || !fix) return;
        const arr = load();
        arr.unshift({ id: Date.now(), err, fix });
        save(arr);
        q = '';
        render();
      };
      ov.querySelectorAll('[data-copy]').forEach((b) => {
        b.onclick = async () => {
          const found = load().find((x) => String(x.id) === b.dataset.copy);
          if (found) { try { await navigator.clipboard.writeText(found.fix); b.textContent = 'Copied ✓'; setTimeout(() => b.textContent = 'Copy fix', 1200); } catch {} }
        };
      });
      ov.querySelectorAll('[data-del]').forEach((b) => {
        b.onclick = () => { save(load().filter((x) => String(x.id) !== b.dataset.del)); render(); };
      });
    }
    render();
  }

  window.VexelLab = { open, close };
})();
