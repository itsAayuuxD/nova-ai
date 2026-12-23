(() => {
  'use strict';
  if (window.__aetherCouncilLoaded) return;
  window.__aetherCouncilLoaded = true;

  const style = document.createElement('style');
  style.textContent = `
    #ae-council-ov {
      position: fixed; inset: 0; z-index: 9996; display: none;
      background: rgba(0,0,0,0.72); backdrop-filter: blur(10px);
      align-items: center; justify-content: center; padding: 14px;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
    }
    #ae-council-ov.open { display: flex; }
    .ae-co-card {
      width: 100%; max-width: 580px; max-height: 88vh; display: flex; flex-direction: column;
      background: #14151a; border: 1px solid rgba(255,255,255,0.10);
      border-radius: 22px; color: #f3f4f6; overflow: hidden;
      box-shadow: 0 28px 70px rgba(0,0,0,0.76);
    }
    .ae-co-head {
      display: flex; align-items: center; justify-content: space-between;
      padding: 16px 20px; border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    .ae-co-head h3 { margin: 0; font-size: 16px; font-weight: 600; letter-spacing: -0.01em; }
    .ae-co-sub { font-size: 11.5px; color: #94a3b8; margin-top: 2px; }
    .ae-co-x { background: rgba(255,255,255,0.08); border: 0; color: #e5e7eb; border-radius: 999px; width: 30px; height: 30px; cursor: pointer; font-size: 16px; }
    .ae-co-body { padding: 16px 20px; overflow-y: auto; flex: 1; }
    .ae-co-ta {
      width: 100%; box-sizing: border-box; min-height: 76px;
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12);
      border-radius: 14px; padding: 12px 14px; color: #fff; font-size: 14px;
      outline: none; resize: vertical;
    }
    .ae-co-ta:focus { border-color: rgba(255,255,255,0.34); }
    .ae-co-run {
      width: 100%; margin-top: 10px; padding: 11px; border-radius: 999px;
      border: 0; background: #f3f4f6; color: #090a0f; font-size: 14px;
      font-weight: 600; cursor: pointer; transition: opacity .15s ease;
    }
    .ae-co-run:disabled { opacity: 0.45; cursor: not-allowed; }
    .ae-co-status {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
      margin: 14px 0 12px;
    }
    .ae-co-pill {
      padding: 8px 10px; border-radius: 11px;
      background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
      font-size: 11.5px; color: #94a3b8;
    }
    .ae-co-pill b { display: block; color: #e5e7eb; font-size: 12px; margin-bottom: 2px; }
    .ae-co-pill.done { border-color: rgba(52,211,153,0.4); color: #6ee7b7; }
    .ae-co-pill.work { border-color: rgba(255,255,255,0.28); color: #f8fafc; }
    .ae-co-tabs { display: flex; gap: 6px; margin-bottom: 10px; }
    .ae-co-tab {
      flex: 1; padding: 7px 10px; border-radius: 10px; font-size: 12.5px; font-weight: 500;
      background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
      color: #9ca3af; cursor: pointer;
    }
    .ae-co-tab.active { background: rgba(255,255,255,0.12); color: #fff; border-color: rgba(255,255,255,0.2); }
    .ae-co-out {
      min-height: 110px; padding: 14px; border-radius: 14px;
      background: rgba(255,255,255,0.035); border: 1px solid rgba(255,255,255,0.08);
      font-size: 13.5px; line-height: 1.62; color: #e5e7eb; white-space: pre-wrap;
    }
    .ae-co-copy {
      margin-top: 10px; background: rgba(255,255,255,0.08); border: 0;
      color: #e5e7eb; border-radius: 10px; padding: 8px 14px; font-size: 12.5px;
      font-weight: 500; cursor: pointer; float: right;
    }
  `;
  document.head.appendChild(style);

  const ov = document.createElement('div');
  ov.id = 'ae-council-ov';
  ov.innerHTML = `
    <div class="ae-co-card">
      <div class="ae-co-head">
        <div>
          <h3>Aether Council</h3>
          <div class="ae-co-sub">Three independent perspectives, one verdict</div>
        </div>
        <button class="ae-co-x" id="ae-co-x" aria-label="Close">×</button>
      </div>
      <div class="ae-co-body">
        <textarea class="ae-co-ta" id="ae-co-q" placeholder="Ask a hard decision, architecture question, or strategy dilemma..."></textarea>
        <button class="ae-co-run" id="ae-co-run">Convene Council</button>
        <div class="ae-co-status">
          <div class="ae-co-pill" id="ae-st-b"><b>Builder</b><span>Idle</span></div>
          <div class="ae-co-pill" id="ae-st-c"><b>Critic</b><span>Idle</span></div>
          <div class="ae-co-pill" id="ae-st-s"><b>Verdict</b><span>Idle</span></div>
        </div>
        <div class="ae-co-tabs">
          <button class="ae-co-tab active" data-t="verdict">Final Verdict</button>
          <button class="ae-co-tab" data-t="builder">Builder</button>
          <button class="ae-co-tab" data-t="critic">Critic</button>
        </div>
        <div class="ae-co-out" id="ae-co-out">Enter a question above to convene Builder, Critic, and Synthesizer.</div>
        <button class="ae-co-copy" id="ae-co-copy">Copy result</button>
      </div>
    </div>`;
  document.body.appendChild(ov);

  const results = { builder: '', critic: '', verdict: '' };
  let activeTab = 'verdict';

  const setOut = () => {
    document.getElementById('ae-co-out').textContent = results[activeTab] || 'No output yet.';
  };
  const setStatus = (id, state, label) => {
    const el = document.getElementById(id);
    el.className = 'ae-co-pill ' + state;
    el.querySelector('span').textContent = label;
  };

  async function askModel(model, system, prompt) {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        systemInstruction: system,
        contents: [{ role: 'user', parts: [{ text: prompt }] }]
      })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      const data = await res.json();
      return data.reply || data.text || data.response || data.content || JSON.stringify(data);
    }
    const raw = await res.text();
    // Parse SSE or plain text gracefully
    const lines = raw.split('\n').filter(l => l.startsWith('data:'));
    if (lines.length) {
      let acc = '';
      for (const l of lines) {
        const body = l.slice(5).trim();
        if (!body || body === '[DONE]') continue;
        try {
          const j = JSON.parse(body);
          acc += j.text || j.delta || j.chunk || j.reply || j.choices?.[0]?.delta?.content || '';
        } catch { acc += body; }
      }
      if (acc.trim()) return acc.trim();
    }
    return raw.trim();
  }

  document.getElementById('ae-co-x').onclick = () => ov.classList.remove('open');
  ov.onclick = (e) => { if (e.target === ov) ov.classList.remove('open'); };
  ov.querySelectorAll('.ae-co-tab').forEach(t => t.onclick = () => {
    ov.querySelectorAll('.ae-co-tab').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    activeTab = t.dataset.t;
    setOut();
  });
  document.getElementById('ae-co-copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(results[activeTab] || '');
      document.getElementById('ae-co-copy').textContent = 'Copied';
      setTimeout(() => document.getElementById('ae-co-copy').textContent = 'Copy result', 1500);
    } catch {}
  };

  document.getElementById('ae-co-run').onclick = async () => {
    const q = document.getElementById('ae-co-q').value.trim();
    if (!q) return;
    const btn = document.getElementById('ae-co-run');
    btn.disabled = true;
    results.builder = ''; results.critic = ''; results.verdict = '';
    setStatus('ae-st-b', 'work', 'Thinking...');
    setStatus('ae-st-c', 'work', 'Thinking...');
    setStatus('ae-st-s', '', 'Waiting');

    const tB = performance.now();
    const pB = askModel(
      'gemini-3.8-flash',
      'You are Builder on Aether Council. Give a crisp, practical, high-leverage plan or answer in under 140 words. No emojis. Plain clean text.',
      q
    ).then(r => {
      results.builder = r;
      setStatus('ae-st-b', 'done', ((performance.now() - tB) / 1000).toFixed(1) + 's');
      if (activeTab === 'builder') setOut();
      return r;
    }).catch(e => {
      results.builder = 'Builder unavailable: ' + e.message;
      setStatus('ae-st-b', '', 'Failed');
      return results.builder;
    });

    const tC = performance.now();
    const pC = askModel(
      'openai/gpt-oss-120b',
      'You are Critic on Aether Council. Be brutally honest: expose blind spots, risks, costs, and weak assumptions in under 140 words. No emojis. Plain clean text.',
      q
    ).then(r => {
      results.critic = r;
      setStatus('ae-st-c', 'done', ((performance.now() - tC) / 1000).toFixed(1) + 's');
      if (activeTab === 'critic') setOut();
      return r;
    }).catch(e => {
      results.critic = 'Critic unavailable: ' + e.message;
      setStatus('ae-st-c', '', 'Failed');
      return results.critic;
    });

    const [bOut, cOut] = await Promise.all([pB, pC]);

    setStatus('ae-st-s', 'work', 'Synthesizing...');
    const tS = performance.now();
    try {
      results.verdict = await askModel(
        'gemini-3.8-flash',
        'You are the Final Synthesizer on Aether Council. Weigh both Builder and Critic, resolve disagreements, and produce ONE decisive recommendation plus 3 crisp action steps. Under 180 words. No emojis.',
        `Question: ${q}\n\nBuilder:\n${bOut}\n\nCritic:\n${cOut}`
      );
      setStatus('ae-st-s', 'done', ((performance.now() - tS) / 1000).toFixed(1) + 's');
    } catch (e) {
      results.verdict = 'Synthesizer unavailable: ' + e.message;
      setStatus('ae-st-s', '', 'Failed');
    }
    activeTab = 'verdict';
    ov.querySelectorAll('.ae-co-tab').forEach(x => x.classList.toggle('active', x.dataset.t === 'verdict'));
    setOut();
    btn.disabled = false;
  };

  // Quietly inject "Council" inside the ⋯ menu (no new floating button)
  const injectMenuItem = () => {
    const pop = document.getElementById('ae-menu-pop');
    if (!pop || document.getElementById('ae-m-council')) return;
    const item = document.createElement('button');
    item.className = 'ae-menu-item';
    item.id = 'ae-m-council';
    item.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="7" r="3"/><circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/><line x1="10.2" y1="9.4" x2="7.5" y2="14.8"/><line x1="13.8" y1="9.4" x2="16.5" y2="14.8"/><line x1="8.5" y1="17" x2="15.5" y2="17"/></svg>Council`;
    item.onclick = () => {
      pop.classList.remove('open');
      document.getElementById('ae-menu-backdrop')?.classList.remove('open');
      ov.classList.add('open');
    };
    pop.appendChild(item);
  };
  setInterval(injectMenuItem, 800);
  window.AetherCouncil = { open: () => ov.classList.add('open') };
})();
