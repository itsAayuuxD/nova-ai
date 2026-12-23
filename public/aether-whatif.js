(() => {
  'use strict';
  if (window.__aetherWhatIfLoaded) return;
  window.__aetherWhatIfLoaded = true;

  const style = document.createElement('style');
  style.textContent = `
    #ae-wi-ov {
      position: fixed; inset: 0; z-index: 9996; display: none;
      background: rgba(0,0,0,0.72); backdrop-filter: blur(10px);
      align-items: center; justify-content: center; padding: 14px;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
    }
    #ae-wi-ov.open { display: flex; }
    .ae-wi-card {
      width: 100%; max-width: 540px; max-height: 88vh; display: flex; flex-direction: column;
      background: #14151a; border: 1px solid rgba(255,255,255,0.10);
      border-radius: 22px; color: #f3f4f6; overflow: hidden;
      box-shadow: 0 28px 70px rgba(0,0,0,0.76);
    }
    .ae-wi-head {
      display: flex; align-items: center; justify-content: space-between;
      padding: 16px 20px; border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    .ae-wi-head h3 { margin: 0; font-size: 16px; font-weight: 600; }
    .ae-wi-sub { font-size: 11.5px; color: #94a3b8; margin-top: 2px; }
    .ae-wi-x { background: rgba(255,255,255,0.08); border: 0; color: #e5e7eb; border-radius: 999px; width: 30px; height: 30px; cursor: pointer; font-size: 16px; }
    .ae-wi-body { padding: 16px 20px; overflow-y: auto; flex: 1; }
    .ae-wi-ta {
      width: 100%; box-sizing: border-box; min-height: 70px;
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12);
      border-radius: 14px; padding: 12px 14px; color: #fff; font-size: 14px; outline: none; resize: vertical;
    }
    .ae-wi-run {
      width: 100%; margin-top: 10px; padding: 11px; border-radius: 999px;
      border: 0; background: #f3f4f6; color: #090a0f; font-size: 14px; font-weight: 600; cursor: pointer;
    }
    .ae-wi-run:disabled { opacity: 0.45; cursor: not-allowed; }
    .ae-wi-grid { display: grid; gap: 9px; margin-top: 14px; }
    .ae-wi-box {
      padding: 12px 14px; border-radius: 13px;
      background: rgba(255,255,255,0.035); border: 1px solid rgba(255,255,255,0.08);
      border-left: 3px solid #64748b; font-size: 13.5px; line-height: 1.55; color: #e2e8f0;
    }
    .ae-wi-box b { display: block; font-size: 11.5px; letter-spacing: 0.04em; text-transform: uppercase; margin-bottom: 4px; color: #cbd5e1; }
    .ae-wi-box.best { border-left-color: #34d399; }
    .ae-wi-box.likely { border-left-color: #60a5fa; }
    .ae-wi-box.risk { border-left-color: #f87171; }
    .ae-wi-box.move { border-left-color: #e5e7eb; background: rgba(255,255,255,0.06); }
  `;
  document.head.appendChild(style);

  const ov = document.createElement('div');
  ov.id = 'ae-wi-ov';
  ov.innerHTML = `
    <div class="ae-wi-card">
      <div class="ae-wi-head">
        <div>
          <h3>What-If Engine</h3>
          <div class="ae-wi-sub">Simulate outcomes &amp; risks before you decide</div>
        </div>
        <button class="ae-wi-x" id="ae-wi-x">×</button>
      </div>
      <div class="ae-wi-body">
        <textarea class="ae-wi-ta" id="ae-wi-q" placeholder="What if I buy a custom domain for Aether AI?"></textarea>
        <button class="ae-wi-run" id="ae-wi-run">Simulate Outcomes</button>
        <div class="ae-wi-grid" id="ae-wi-out"></div>
      </div>
    </div>`;
  document.body.appendChild(ov);

  const esc = s => String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  document.getElementById('ae-wi-x').onclick = () => ov.classList.remove('open');
  ov.onclick = (e) => { if (e.target === ov) ov.classList.remove('open'); };

  async function askText(prompt) {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gemini-3.8-flash',
        systemInstruction: 'Return ONLY valid JSON with keys: best, likely, risk, move. Each value is 1-2 crisp sentences. No markdown fences, no emojis.',
        contents: [{ role: 'user', parts: [{ text: prompt }] }]
      })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      const d = await res.json();
      return d.reply || d.text || d.response || d.content || '';
    }
    const raw = await res.text();
    const lines = raw.split('\n').filter(l => l.startsWith('data:'));
    if (lines.length) {
      let acc = '';
      for (const l of lines) {
        const b = l.slice(5).trim();
        if (!b || b === '[DONE]') continue;
        try {
          const j = JSON.parse(b);
          acc += j.text || j.delta || j.chunk || j.reply || j.choices?.[0]?.delta?.content || '';
        } catch { acc += b; }
      }
      if (acc.trim()) return acc.trim();
    }
    return raw.trim();
  }

  document.getElementById('ae-wi-run').onclick = async () => {
    const q = document.getElementById('ae-wi-q').value.trim();
    if (!q) return;
    const btn = document.getElementById('ae-wi-run');
    const out = document.getElementById('ae-wi-out');
    btn.disabled = true;
    out.innerHTML = `<div class="ae-wi-box">Simulating scenarios...</div>`;
    try {
      const txt = await askText('Scenario: ' + q);
      const match = txt.match(/\{[\s\S]*\}/);
      const data = JSON.parse(match ? match[0] : txt);
      out.innerHTML = `
        <div class="ae-wi-box best"><b>Best Case</b>${esc(data.best)}</div>
        <div class="ae-wi-box likely"><b>Most Likely</b>${esc(data.likely)}</div>
        <div class="ae-wi-box risk"><b>Risk / Downside</b>${esc(data.risk)}</div>
        <div class="ae-wi-box move"><b>Recommended Move</b>${esc(data.move)}</div>
      `;
    } catch (e) {
      out.innerHTML = `<div class="ae-wi-box risk"><b>Could not parse</b>${esc(e.message)}</div>`;
    }
    btn.disabled = false;
  };

  const injectMenuItem = () => {
    const pop = document.getElementById('ae-menu-pop');
    if (!pop || document.getElementById('ae-m-whatif')) return;
    const item = document.createElement('button');
    item.className = 'ae-menu-item';
    item.id = 'ae-m-whatif';
    item.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 18H15.5M8 16.2L16 7.8"/></svg>What-If`;
    item.onclick = () => {
      pop.classList.remove('open');
      document.getElementById('ae-menu-backdrop')?.classList.remove('open');
      ov.classList.add('open');
    };
    pop.appendChild(item);
  };
  setInterval(injectMenuItem, 800);
  window.AetherWhatIf = { open: () => ov.classList.add('open') };
})();
