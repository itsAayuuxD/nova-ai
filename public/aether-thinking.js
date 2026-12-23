(() => {
  'use strict';
  if (window.__aetherThinkingLoaded) return;
  window.__aetherThinkingLoaded = true;

  const style = document.createElement('style');
  style.textContent = `
    #ae-think-pill {
      position: fixed;
      left: 50%;
      bottom: 84px;
      transform: translateX(-50%) translateY(10px);
      z-index: 9976;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 14px;
      border-radius: 999px;
      background: rgba(16, 18, 26, 0.94);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border: 1px solid rgba(255, 255, 255, 0.12);
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.5);
      font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s ease, transform 0.2s ease;
    }
    #ae-think-pill.show {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
    .ae-think-ring {
      width: 14px;
      height: 14px;
      border-radius: 999px;
      border: 2px solid rgba(255, 255, 255, 0.16);
      border-top-color: #67e8f9;
      animation: aeSpin 0.75s linear infinite;
      flex-shrink: 0;
    }
    @keyframes aeSpin { to { transform: rotate(360deg); } }
    #ae-think-txt {
      font-size: 12.5px;
      font-weight: 500;
      background: linear-gradient(90deg, #94a3b8 0%, #f8fafc 50%, #94a3b8 100%);
      background-size: 200% 100%;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      animation: aeShimmer 1.6s linear infinite;
      white-space: nowrap;
    }
    @keyframes aeShimmer {
      from { background-position: 100% 0; }
      to { background-position: -100% 0; }
    }
    #ae-think-time {
      font-size: 11px;
      color: #64748b;
      font-variant-numeric: tabular-nums;
      min-width: 28px;
      text-align: right;
    }
  `;
  document.head.appendChild(style);

  const pill = document.createElement('div');
  pill.id = 'ae-think-pill';
  pill.innerHTML = `<div class="ae-think-ring"></div><span id="ae-think-txt">Thinking…</span><span id="ae-think-time">0.0s</span>`;
  document.body.appendChild(pill);

  let tickTimer = null;
  let stageTimer = null;
  let activeCount = 0;

  const startThinking = (hasWeb) => {
    activeCount += 1;
    const stages = hasWeb
      ? ['Understanding your request…', 'Searching the web…', 'Reading sources…', 'Drafting response…']
      : ['Understanding your request…', 'Reasoning with Aether…', 'Drafting response…'];
    const txt = document.getElementById('ae-think-txt');
    const timeEl = document.getElementById('ae-think-time');
    let i = 0;
    const t0 = performance.now();
    txt.textContent = stages[0];
    timeEl.textContent = '0.0s';
    pill.classList.add('show');

    clearInterval(tickTimer);
    clearInterval(stageTimer);
    tickTimer = setInterval(() => {
      timeEl.textContent = ((performance.now() - t0) / 1000).toFixed(1) + 's';
    }, 100);
    stageTimer = setInterval(() => {
      if (i < stages.length - 1) {
        i += 1;
        txt.textContent = stages[i];
      }
    }, 1400);
  };

  const stopThinking = () => {
    activeCount = Math.max(0, activeCount - 1);
    if (activeCount === 0) {
      clearInterval(tickTimer);
      clearInterval(stageTimer);
      pill.classList.remove('show');
    }
  };

  // Cleanly wrap fetch for /api/chat without breaking streaming
  const origFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : (input?.url || '');
    const isChat = url.includes('/api/chat');
    if (!isChat) return origFetch(input, init);

    let hasWeb = false;
    try {
      const h = init?.headers;
      if (h instanceof Headers) hasWeb = h.get('x-aether-web') === '1';
      else if (h && typeof h === 'object') hasWeb = String(h['x-aether-web'] || h['X-Aether-Web'] || '') === '1';
    } catch {}

    startThinking(hasWeb);
    try {
      const res = await origFetch(input, init);
      // Keep showing briefly until response finishes streaming
      if (res.body && res.clone) {
        const clone = res.clone();
        clone.body?.getReader && (async () => {
          try {
            const reader = clone.body.getReader();
            while (true) {
              const { done } = await reader.read();
              if (done) break;
            }
          } finally { stopThinking(); }
        })();
      } else {
        stopThinking();
      }
      return res;
    } catch (err) {
      stopThinking();
      throw err;
    }
  };
})();
