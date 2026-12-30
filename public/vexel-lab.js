/* Vexel Lab v3 - Error Memory + Quality Gate (0ms, zero background loops, 100% Free) */
(function () {
  if (window.__vxLabV4) return;
  window.__vxLabV2 = true;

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

  function runQualityGate(code) {
    const passed = [];
    const warns = [];
    const lines = code.split('\n').length;

    const pairs = [['(', ')'], ['{', '}'], ['[', ']']];
    pairs.forEach(([o, c]) => {
      const oc = (code.split(o).length - 1);
      const cc = (code.split(c).length - 1);
      if (oc === cc) passed.push(`Balanced ${o} ${c} (${oc})`);
      else warns.push(`Unbalanced ${o} ${c}: ${oc} opened, ${cc} closed`);
    });

    ['div', 'script', 'style', 'button', 'section', 'main'].forEach((tag) => {
      const o = (code.match(new RegExp(`<${tag}(\\s|>)`, 'gi')) || []).length;
      const c = (code.match(new RegExp(`</${tag}>`, 'gi')) || []).length;
      if (o > 0 || c > 0) {
        if (o === c) passed.push(`Closed <${tag}> tags (${o})`);
        else warns.push(`Mismatched <${tag}>: ${o} open, ${c} close`);
      }
    });

    if (/TODO|FIXME|YOUR_API_KEY/i.test(code)) warns.push('Found placeholder text (TODO / FIXME / YOUR_API_KEY)');
    else passed.push('No TODO or placeholder API keys');

    if (/href\s*=\s*["']#["']/i.test(code)) warns.push('Found empty link href="#"');
    const logs = (code.match(/console\.log\(/g) || []).length;
    if (logs > 0) warns.push(`Found ${logs} console.log() call(s)`);

    return { lines, passed, warns };
  }

  function injectCSS() {
    if (document.getElementById('vx-lab-css')) return;
    const s = document.createElement('style');
    s.id = 'vx-lab-css';
    s.textContent = `
      #vx-lab-ov { position: fixed; inset: 0; z-index: 99992; background: radial-gradient(circle at 80% 0%, rgba(139,92,246,.28), transparent 45%), #070511; color: #f5f3ff; font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif; display: flex; flex-direction: column; }
      .vl-bar { display: flex; align-items: center; gap: 10px; padding: 14px 16px 10px; }
      .vl-x { width: 34px; height: 34px; border-radius: 50%; border: 1px solid rgba(167,139,250,.3); background: rgba(255,255,255,.05); color: #fff; font-size: 18px; cursor: pointer; }
      .vl-h { margin: 0; font-size: 18px; font-weight: 700; flex: 1; }
      .vl-tabs { display: flex; gap: 6px; padding: 0 16px 12px; border-bottom: 1px solid rgba(167,139,250,.18); }
      .vl-tab { flex: 1; padding: 8px; border-radius: 99px; border: 1px solid rgba(167,139,250,.22); background: rgba(255,255,255,.04); color: #d4d4d8; font-size: 12.5px; font-weight: 600; cursor: pointer; }
      .vl-tab.on { background: linear-gradient(90deg, #6d28d9, #a855f7); color: #fff; border-color: rgba(216,180,254,.68); }
      .vl-body { flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 14px 16px 28px; }
      .vl-card { background: rgba(20,14,42,.88); border: 1px solid rgba(167,139,250,.28); border-radius: 16px; padding: 14px; margin-bottom: 12px; }
      .vl-inp, .vl-ta { width: 100%; box-sizing: border-box; background: #0c091a; border: 1px solid rgba(167,139,250,.32); border-radius: 12px; padding: 10px 12px; color: #fff; font-size: 13.5px; font-family: inherit; outline: none; margin-bottom: 8px; }
      .vl-ta { min-height: 76px; resize: vertical; }
      .vl-btn { width: 100%; padding: 11px; border: none; border-radius: 99px; background: linear-gradient(90deg, #6366f1, #8b5cf6, #ec4899); color: #fff; font-size: 13.5px; font-weight: 700; cursor: pointer; }
      .vl-err { font-family: monospace; font-size: 12.5px; color: #fca5a5; background: rgba(239,68,68,.1); padding: 8px 10px; border-radius: 10px; margin-bottom: 8px; word-break: break-word; }
      .vl-fix { font-size: 13px; color: #d1fae5; line-height: 1.45; margin-bottom: 8px; white-space: pre-wrap; }
      .vl-ok { font-size: 13px; color: #6ee7b7; padding: 4px 0; }
      .vl-warn { font-size: 13px; color: #fcd34d; padding: 4px 0; }
      .vl-row { display: flex; gap: 8px; }
      .vl-sm { padding: 6px 12px; border-radius: 99px; border: 1px solid rgba(167,139,250,.3); background: rgba(255,255,255,.05); color: #e9d5ff; font-size: 12px; font-weight: 600; cursor: pointer; }
      .vl-sm.del { color: #fca5a5; border-color: rgba(248,113,113,.3); }
    `;
    document.head.appendChild(s);
  }

  function close() { const el = document.getElementById('vx-lab-ov'); if (el) el.remove(); }

  function open(startTab) {
    injectCSS();
    close();
    const ov = document.createElement('div');
    ov.id = 'vx-lab-ov';
    document.body.appendChild(ov);
    let tab = startTab || 'errors';
    let q = '';
    let codeDraft = '';
    let report = null;

    function render() {
      let body = '';
      if (tab === 'errors') {
        const all = load();
        const shown = findMatches(q, all);
        body = `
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
        `;
      } else if (tab === 'manual') {
        const errs = load();
        const savedNotes = (() => { try { return JSON.parse(localStorage.getItem('vx_vault_notes') || '[]'); } catch { return []; } })();
        body = `
          <div class="vl-card">
            <div style="font-weight:700;font-size:13.5px;margin-bottom:8px">Generate Project Manual (.md)</div>
            <input class="vl-inp" id="vl-m-name" placeholder="Project name (e.g. Vexel)" value="Vexel" />
            <input class="vl-inp" id="vl-m-desc" placeholder="One-line summary" value="Fast, free AI assistant built by Aayuxd." />
            <textarea class="vl-ta" id="vl-m-feat" placeholder="Key features (one per line)">Chat & Hinglish support
Code assistance
Image generation
Live voice mode
Offline Vault notes</textarea>
            <button class="vl-btn" id="vl-m-gen">Generate Manual</button>
            <div class="vl-row" style="margin-top:8px">
              <button class="vl-sm" id="vl-m-copy" style="flex:1">Copy .md</button>
              <button class="vl-sm" id="vl-m-dl" style="flex:1">Download .md</button>
            </div>
          </div>
          <div class="vl-card">
            <div style="font-size:11.5px;color:#c4b5fd;font-weight:700;margin-bottom:6px">AUTO-INCLUDED FROM DEVICE</div>
            <div style="font-size:12.5px;color:#d4d4d8">• ${errs.length} saved Error Memory fix(es)<br>• ${savedNotes.length} offline Vault note(s)</div>
          </div>
          <div class="vl-card" id="vl-m-out-card" style="display:none">
            <pre id="vl-m-out" style="margin:0;white-space:pre-wrap;font-family:monospace;font-size:12px;color:#e9d5ff"></pre>
          </div>
        `;
      } else {
        body = `
          <div class="vl-card">
            <div style="font-weight:700;font-size:13.5px;margin-bottom:8px">Paste Code / HTML to Check</div>
            <textarea class="vl-ta" id="vl-code" style="min-height:130px;font-family:monospace;font-size:12.5px" placeholder="Paste JavaScript or HTML here...">${codeDraft.replace(/</g, '&lt;')}</textarea>
            <button class="vl-btn" id="vl-run">Run Quality Gate</button>
          </div>
          ${report ? `
            <div class="vl-card">
              <div style="font-weight:700;font-size:14px;margin-bottom:8px">${report.warns.length === 0 ? '✓ Passed all checks' : `⚠ ${report.warns.length} item(s) need attention`} <span style="font-size:11.5px;color:#a1a1aa;font-weight:500">(${report.lines} lines)</span></div>
              ${report.warns.map((w) => `<div class="vl-warn">• ${w.replace(/</g, '&lt;')}</div>`).join('')}
              ${report.passed.map((p) => `<div class="vl-ok">✓ ${p.replace(/</g, '&lt;')}</div>`).join('')}
            </div>
          ` : ''}
        `;
      }

      ov.innerHTML = `
        <div class="vl-bar">
          <button class="vl-x" id="vl-back" aria-label="Back">←</button>
          <h3 class="vl-h">Vexel Lab</h3>
        </div>
        <div class="vl-tabs">
          <button class="vl-tab ${tab === 'errors' ? 'on' : ''}" data-vt="errors">Error Memory</button>
          <button class="vl-tab ${tab === 'gate' ? 'on' : ''}" data-vt="gate">Quality Gate</button>
          <button class="vl-tab ${tab === 'manual' ? 'on' : ''}" data-vt="manual">Manual</button>
        </div>
        <div class="vl-body">${body}</div>
      `;

      ov.querySelector('#vl-back').onclick = close;
      ov.querySelectorAll('[data-vt]').forEach((b) => { b.onclick = () => { tab = b.dataset.vt; render(); }; });

      if (tab === 'errors') {
        const qi = ov.querySelector('#vl-q');
        qi.oninput = (e) => { q = e.target.value; render(); };
        ov.querySelector('#vl-save').onclick = () => {
          const err = ov.querySelector('#vl-err-in').value.trim();
          const fix = ov.querySelector('#vl-fix-in').value.trim();
          if (!err || !fix) return;
          const arr = load(); arr.unshift({ id: Date.now(), err, fix }); save(arr); q = ''; render();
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
      
      } else if (tab === 'manual') {
        let lastMd = '';
        const buildMd = () => {
          const name = (ov.querySelector('#vl-m-name').value || 'Project').trim();
          const desc = (ov.querySelector('#vl-m-desc').value || '').trim();
          const feats = (ov.querySelector('#vl-m-feat').value || '').split('\n').map((x) => x.trim()).filter(Boolean);
          const errs = load();
          const notes = (() => { try { return JSON.parse(localStorage.getItem('vx_vault_notes') || '[]'); } catch { return []; } })();
          lastMd = [
            '# ' + name + ' — Project Manual',
            '',
            desc,
            '',
            '## Features',
            ...feats.map((f) => '- ' + f),
            '',
            '## Common Fixes (from Error Memory)',
            ...(errs.length ? errs.map((e) => '- **' + e.err + '**: ' + e.fix) : ['- No saved errors yet.']),
            '',
            '## Saved Notes (from Vault)',
            ...(notes.length ? notes.map((n) => '- ' + n) : ['- No Vault notes yet.'])
          ].join('\n');
          return lastMd;
        };
        ov.querySelector('#vl-m-gen').onclick = () => {
          const md = buildMd();
          ov.querySelector('#vl-m-out').textContent = md;
          ov.querySelector('#vl-m-out-card').style.display = 'block';
        };
        ov.querySelector('#vl-m-copy').onclick = async () => {
          const md = lastMd || buildMd();
          try { await navigator.clipboard.writeText(md); ov.querySelector('#vl-m-copy').textContent = 'Copied ✓'; setTimeout(() => ov.querySelector('#vl-m-copy').textContent = 'Copy .md', 1200); } catch {}
        };
        ov.querySelector('#vl-m-dl').onclick = () => {
          const md = lastMd || buildMd();
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }));
          a.download = 'project-manual.md';
          a.click();
        };

      } else {
        ov.querySelector('#vl-run').onclick = () => {
          codeDraft = ov.querySelector('#vl-code').value;
          report = codeDraft.trim() ? runQualityGate(codeDraft) : null;
          render();
        };
      }
    }
    render();
  }

  window.VexelLab = { open, close };

  /* __vxThinkPill - Lightweight live status indicator while Vexel responds */
  window.__vxThinkPill = true;
  (function () {
    const STEPS = [
      'Understanding your prompt...',
      'Drafting response...',
      'Organizing key points...',
      'Almost ready...'
    ];
    let el = null;
    let iv = null;
    let stopTo = null;

    function hide() {
      if (iv) { clearInterval(iv); iv = null; }
      if (stopTo) { clearTimeout(stopTo); stopTo = null; }
      if (el) { el.remove(); el = null; }
    }

    function show() {
      hide();
      const vp = document.getElementById('chatViewport');
      if (!vp) return;
      el = document.createElement('div');
      el.id = 'vx-think-pill';
      el.style.cssText = 'display:inline-flex;align-items:center;gap:8px;margin:8px 16px;padding:7px 14px;border-radius:99px;background:rgba(28,18,58,.92);border:1px solid rgba(167,139,250,.38);color:#e9d5ff;font-size:12.5px;font-weight:600;font-family:"Plus Jakarta Sans",system-ui,sans-serif;box-shadow:0 4px 16px rgba(109,40,217,.28);';
      let i = 0;
      el.innerHTML = '<span style="width:8px;height:8px;border-radius:50%;background:#a855f7;box-shadow:0 0 10px #c084fc"></span><span id="vx-think-txt">' + STEPS[0] + '</span>';
      vp.appendChild(el);
      iv = setInterval(() => {
        i = (i + 1) % STEPS.length;
        const t = document.getElementById('vx-think-txt');
        if (t) t.textContent = STEPS[i];
      }, 2200);
      stopTo = setTimeout(hide, 12000);
    }

    // Wrap fetch only for /api/chat to show while waiting and hide immediately on response
    const origFetch = window.fetch;
    if (origFetch && !window.__vxThinkFetch) {
      window.__vxThinkFetch = true;
      window.fetch = function (input, init) {
        const url = typeof input === 'string' ? input : (input && input.url) || '';
        const isChat = url.includes('/api/chat');
        if (isChat) show();
        return origFetch.apply(this, arguments).then((res) => {
          if (isChat) hide();
          return res;
        }).catch((err) => {
          if (isChat) hide();
          throw err;
        });
      };
    }
  })();

})();
