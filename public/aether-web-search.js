(() => {
  'use strict';

  const KEY = 'aether_web_search_v1';
  const isOn = () => localStorage.getItem(KEY) === 'true';
  const setOn = (v) => { localStorage.setItem(KEY, v ? 'true' : 'false'); syncBtn(); };

  function injectStyles() {
    if (document.getElementById('aetherWebStyles')) return;
    const st = document.createElement('style');
    st.id = 'aetherWebStyles';
    st.textContent = `
      #awsBtn {
        position: fixed; left: 14px; bottom: 132px; z-index: 46;
        display: inline-flex; align-items: center; gap: 6px;
        padding: 8px 13px; border-radius: 999px;
        border: 1px solid rgba(148,163,255,.32);
        background: rgba(15,20,36,.88);
        color: #cbd5ff; font-size: 12px; font-weight: 600;
        cursor: pointer; backdrop-filter: blur(10px);
        box-shadow: 0 8px 20px rgba(0,0,0,.38);
        transition: all .18s ease;
      }
      #awsBtn.on {
        background: linear-gradient(135deg, rgba(14,165,233,.32), rgba(99,102,241,.28));
        border-color: #38bdf8;
        color: #e0f2fe;
        box-shadow: 0 0 18px rgba(56,189,248,.35);
      }
      #awsBtn:active { transform: scale(.94); }
    `;
    document.head.appendChild(st);
  }

  function syncBtn() {
    const b = document.getElementById('awsBtn');
    if (!b) return;
    const on = isOn();
    b.classList.toggle('on', on);
    b.textContent = on ? '🌐 Web: ON' : '🌐 Web';
  }

  // Add header x-aether-web: 1 when toggle is ON
  const prevFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    try {
      const url = typeof input === 'string' ? input : (input && input.url) || '';
      const method = ((init && init.method) || 'GET').toUpperCase();
      if (isOn() && method === 'POST' && /\/api\/chat(\?|$)/.test(url)) {
        const headers = Object.assign({}, (init && init.headers) || {}, { 'x-aether-web': '1' });
        let body = init && init.body;
        if (typeof body === 'string') {
          try {
            const p = JSON.parse(body);
            // Google Search grounding requires a Gemini model
            if (p && p.model && /gpt-oss|groq/i.test(p.model)) {
              p.model = 'gemini-3.8-flash';
              body = JSON.stringify(p);
            }
          } catch {}
        }
        init = Object.assign({}, init, { headers, body });
      }
    } catch {}
    return prevFetch(input, init);
  };

  function init() {
    injectStyles();
    if (!document.getElementById('awsBtn')) {
      const b = document.createElement('button');
      b.id = 'awsBtn';
      b.type = 'button';
      b.title = 'Toggle live Google Search grounding';
      b.addEventListener('click', () => setOn(!isOn()));
      document.body.appendChild(b);
    }
    syncBtn();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
