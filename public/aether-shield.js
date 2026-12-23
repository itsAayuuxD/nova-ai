(() => {
  'use strict';
  if (window.__aetherShieldLoaded) return;
  window.__aetherShieldLoaded = true;

  // 1. Security: harden external links against reverse-tabnabbing
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[target="_blank"]');
    if (a) {
      const rel = new Set((a.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
      rel.add('noopener'); rel.add('noreferrer');
      a.setAttribute('rel', [...rel].join(' '));
    }
  }, true);

  // 2. Wake Render silently so cold starts don't fail the first chat
  setTimeout(() => {
    fetch('/api/dev-status', { method: 'GET', cache: 'no-store' }).catch(() => {});
  }, 400);

  // 3. Resilient 4-model fallback chain
  const CHAIN = [
    'gemini-3.8-flash',
    'openai/gpt-oss-120b',
    'openai/gpt-oss-20b',
    'gemini-4-carbon'
  ];
  const RETRYABLE = new Set([408, 425, 429, 500, 502, 503, 504]);

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const notify = (msg) => {
    const el = document.getElementById('ae-think-txt');
    if (el) el.textContent = msg;
  };

  const origFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : (input?.url || '');
    const method = (init?.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
    const isChat = url.includes('/api/chat') && method === 'POST';
    if (!isChat) return origFetch(input, init);

    let baseBody = null;
    try {
      if (typeof init.body === 'string') baseBody = JSON.parse(init.body);
    } catch {}

    const startModel = baseBody?.model || CHAIN[0];
    const order = [startModel, ...CHAIN.filter(m => m !== startModel)];
    let lastErr = null;
    let lastRes = null;

    for (let i = 0; i < order.length; i++) {
      const model = order[i];
      const attemptInit = { ...init };
      if (baseBody) {
        attemptInit.body = JSON.stringify({ ...baseBody, model });
      }
      if (i > 0) {
        notify('Switching to backup model…');
        await sleep(550 * i);
      }
      try {
        const res = await origFetch(input, attemptInit);
        if (res.ok || !RETRYABLE.has(res.status)) return res;
        lastRes = res;
      } catch (err) {
        lastErr = err;
        notify('Reconnecting…');
      }
    }
    if (lastRes) return lastRes;
    throw lastErr || new Error('Network unavailable');
  };
})();
