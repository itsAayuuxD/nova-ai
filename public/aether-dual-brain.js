(() => {
  'use strict';

  function injectStyles() {
    if (document.getElementById('aetherDualStyles')) return;
    const st = document.createElement('style');
    st.id = 'aetherDualStyles';
    st.textContent = `
      /* Nudge Live Voice button clear of input border */
      #nv2Fab { bottom: 132px !important; right: 14px !important; }

      /* Dual-Brain launcher pill */
      #adbFab {
        position: fixed; right: 14px; bottom: 186px; z-index: 46;
        width: 46px; height: 46px; border-radius: 50%;
        border: 1px solid rgba(167,139,250,.48);
        background: linear-gradient(145deg, rgba(24,18,48,.94), rgba(15,23,42,.92));
        color: #ddd6fe; cursor: pointer;
        box-shadow: 0 10px 26px rgba(0,0,0,.45), 0 0 18px rgba(139,92,246,.22);
        display: flex; align-items: center; justify-content: center;
        font-size: 18px; transition: transform .14s;
      }
      #adbFab:active { transform: scale(.92); }

      /* Fullscreen Dual-Brain Arena */
      #adbOverlay {
        position: fixed; inset: 0; z-index: 99996;
        display: none; flex-direction: column;
        background: radial-gradient(circle at 50% 0%, #131833 0%, #060810 60%);
        color: #f4f7ff; font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
        padding: max(16px, env(safe-area-inset-top)) 14px max(16px, env(safe-area-inset-bottom));
        box-sizing: border-box; gap: 12px;
      }
      #adbOverlay.open { display: flex; }
      .adb-head { display: flex; align-items: center; justify-content: space-between; }
      .adb-head strong { font-size: 15px; letter-spacing: .02em; }
      .adb-close {
        width: 34px; height: 34px; border-radius: 50%;
        border: 1px solid rgba(255,255,255,.16); background: rgba(255,255,255,.08);
        color: #fff; font-size: 18px; cursor: pointer;
      }
      .adb-prompt-row { display: flex; gap: 8px; }
      .adb-prompt-row input {
        flex: 1; padding: 11px 14px; border-radius: 14px;
        border: 1px solid rgba(148,163,255,.28); background: rgba(255,255,255,.06);
        color: #fff; font-size: 14px; outline: none;
      }
      .adb-prompt-row button {
        padding: 0 16px; border-radius: 14px; border: 0;
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        color: #fff; font-weight: 700; font-size: 13px; cursor: pointer;
      }
      .adb-grid {
        flex: 1; display: grid; gap: 10px;
        grid-template-columns: 1fr; overflow-y: auto;
      }
      @media (min-width: 720px) { .adb-grid { grid-template-columns: 1fr 1fr; } }
      .adb-col {
        display: flex; flex-direction: column;
        border-radius: 16px; border: 1px solid rgba(255,255,255,.12);
        background: rgba(15,20,36,.82); overflow: hidden; min-height: 180px;
      }
      .adb-col-hdr {
        display: flex; align-items: center; justify-content: space-between;
        padding: 10px 14px; border-bottom: 1px solid rgba(255,255,255,.08);
        font-size: 12px; font-weight: 700;
      }
      .adb-time { font-size: 11px; color: #38bdf8; font-weight: 600; }
      .adb-body {
        padding: 12px 14px; font-size: 13.5px; line-height: 1.55;
        color: #e2e8f0; white-space: pre-wrap; overflow-y: auto; flex: 1;
      }
    `;
    document.head.appendChild(st);
  }

  function extractText(raw) {
    try {
      const d = JSON.parse(raw);
      return d.reply || d.text || d.response || d.content || '';
    } catch {
      let out = '';
      for (const line of raw.split('\n')) {
        if (!line.startsWith('data:')) continue;
        const p = line.slice(5).trim();
        if (p === '[DONE]') continue;
        try {
          const o = JSON.parse(p);
          out += o.text || o.delta || o.chunk || '';
        } catch {}
      }
      return out || raw;
    }
  }

  async function runOne(model, prompt, bodyEl, timeEl) {
    const t0 = performance.now();
    bodyEl.textContent = 'Thinking...';
    timeEl.textContent = '...';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          systemInstruction: 'Reply clearly and concisely.'
        })
      });
      const raw = await res.text();
      const sec = ((performance.now() - t0) / 1000).toFixed(2);
      if (!res.ok) {
        bodyEl.textContent = `Error (${res.status}): Try again.`;
        timeEl.textContent = `${sec}s`;
        return;
      }
      bodyEl.textContent = extractText(raw).trim() || 'No response.';
      timeEl.textContent = `${sec}s`;
    } catch {
      bodyEl.textContent = 'Connection failed.';
      timeEl.textContent = 'err';
    }
  }

  function ensureOverlay() {
    let ov = document.getElementById('adbOverlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'adbOverlay';
    ov.innerHTML = `
      <div class="adb-head">
        <strong>⚡ Aether Dual-Brain Compare</strong>
        <button type="button" class="adb-close">&times;</button>
      </div>
      <div class="adb-prompt-row">
        <input id="adbInput" type="text" placeholder="Ask both brains at the same time...">
        <button type="button" id="adbGo">Compare</button>
      </div>
      <div class="adb-grid">
        <div class="adb-col">
          <div class="adb-col-hdr"><span>Aether 1.5 Flash</span><span class="adb-time" id="adbT1">Ready</span></div>
          <div class="adb-body" id="adbB1">Ask anything above to compare side-by-side.</div>
        </div>
        <div class="adb-col">
          <div class="adb-col-hdr"><span>Aether Turbo Max</span><span class="adb-time" id="adbT2">Ready</span></div>
          <div class="adb-body" id="adbB2">Ask anything above to compare side-by-side.</div>
        </div>
      </div>
    `;
    document.body.appendChild(ov);
    ov.querySelector('.adb-close').addEventListener('click', () => ov.classList.remove('open'));
    const go = () => {
      const q = ov.querySelector('#adbInput').value.trim();
      if (!q) return;
      runOne('gemini-3.8-flash', q, ov.querySelector('#adbB1'), ov.querySelector('#adbT1'));
      runOne('openai/gpt-oss-120b', q, ov.querySelector('#adbB2'), ov.querySelector('#adbT2'));
    };
    ov.querySelector('#adbGo').addEventListener('click', go);
    ov.querySelector('#adbInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') go();
    });
    return ov;
  }

  function init() {
    injectStyles();
    if (!document.getElementById('adbFab')) {
      const fab = document.createElement('button');
      fab.id = 'adbFab';
      fab.type = 'button';
      fab.title = 'Dual-Brain Compare (Gemini vs Groq)';
      fab.textContent = '⚡';
      fab.addEventListener('click', () => ensureOverlay().classList.add('open'));
      document.body.appendChild(fab);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
