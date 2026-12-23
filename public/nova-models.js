(() => {
  'use strict';

  const KEEP_MODELS = {
    'gemini-3.8-flash': { name: 'Aether 1.5 Flash', desc: 'Fast, smart all-round default model.' },
    'openai/gpt-oss-120b': { name: 'Aether Turbo Max', desc: 'Ultra-fast 120B engine for code & instant replies.' },
    'gemini-4-carbon': { name: 'Aether 3.0 Ultra', desc: 'Deep thinking for complex math, logic & architecture.' },
    'openai/gpt-oss-20b': { name: 'Aether Turbo Mini', desc: 'Lightning-fast lightweight everyday chat.' }
  };
  const DEFAULT_MODEL = 'gemini-3.8-flash';
  const FALLBACK_CHAIN = [
    'gemini-3.8-flash',
    'openai/gpt-oss-120b',
    'openai/gpt-oss-20b',
    'gemini-4-carbon'
  ];

  function toast(msg) {
    let el = document.getElementById('novaFallbackToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'novaFallbackToast';
      el.style.cssText = 'position:fixed;bottom:92px;left:50%;transform:translateX(-50%);background:#11131a;color:#e0e7ff;border:1px solid rgba(129,140,248,.45);padding:7px 14px;border-radius:999px;font-size:12px;font-weight:600;z-index:99999;box-shadow:0 8px 24px rgba(0,0,0,.45);opacity:0;transition:opacity .2s;pointer-events:none;white-space:nowrap;';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = '0'; }, 2600);
  }

  async function isDailyLimit429(res) {
    if (res.status !== 429) return false;
    try {
      const clone = await res.clone().json();
      return Boolean(clone && /daily.*limit/i.test(String(clone.error || '')));
    } catch {
      return false;
    }
  }

  // Multi-model resilient Auto-Fallback Chain on POST /api/chat
  const origFetch = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    const method = ((init && init.method) || 'GET').toUpperCase();
    const isChat = method === 'POST' && /\/api\/chat(\?|$)/.test(url) && init && typeof init.body === 'string';

    if (!isChat) return origFetch(input, init);

    let parsed = null;
    try { parsed = JSON.parse(init.body); } catch { /* leave untouched */ }

    const firstRes = await origFetch(input, init);
    if (firstRes.ok || !parsed) return firstRes;
    if (await isDailyLimit429(firstRes)) return firstRes;

    const tried = new Set([parsed.model]);
    let lastRes = firstRes;

    for (const candidate of FALLBACK_CHAIN) {
      if (tried.has(candidate)) continue;
      tried.add(candidate);
      try {
        const retryBody = Object.assign({}, parsed, { model: candidate });
        const retryRes = await origFetch(input, Object.assign({}, init, { body: JSON.stringify(retryBody) }));
        if (retryRes.ok) {
          const label = KEEP_MODELS[candidate]?.name || candidate;
          toast(`⚡ Auto-switched to ${label}`);
          return retryRes;
        }
        if (await isDailyLimit429(retryRes)) return retryRes;
        lastRes = retryRes;
      } catch {
        // Try next model in chain
      }
    }
    return lastRes;
  };

  function applyLineup() {
    const sel = document.getElementById('modelSelect');
    if (sel) {
      Array.from(sel.options).forEach((opt) => {
        const meta = KEEP_MODELS[opt.value];
        if (meta) {
          if (opt.textContent !== meta.name) opt.textContent = meta.name;
          opt.hidden = false;
          opt.disabled = false;
        } else {
          opt.hidden = true;
          opt.disabled = true;
        }
      });

      if (!KEEP_MODELS[sel.value] && sel.querySelector(`option[value="${DEFAULT_MODEL}"]`)) {
        sel.value = DEFAULT_MODEL;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }

      const desc = document.getElementById('modelDescription');
      const cur = KEEP_MODELS[sel.value];
      if (desc && cur && desc.textContent !== cur.desc) desc.textContent = cur.desc;
    }

    const pill = document.getElementById('activeModelLabel');
    if (pill && typeof state !== 'undefined' && state?.settings?.model) {
      if (!KEEP_MODELS[state.settings.model]) state.settings.model = DEFAULT_MODEL;
      const meta = KEEP_MODELS[state.settings.model];
      if (meta && pill.textContent !== meta.name) pill.textContent = meta.name;
    }

    document.querySelectorAll('label[for="modelSelect"]').forEach((lbl) => {
      if (/Gemini|NOVA/i.test(lbl.textContent)) lbl.textContent = 'Aether Model';
    });

    if (typeof state !== 'undefined' && Array.isArray(state.models)) {
      state.models.forEach((m) => {
        if (KEEP_MODELS[m.id]) {
          m.name = KEEP_MODELS[m.id].name;
          m.description = KEEP_MODELS[m.id].desc;
        }
      });
    }
  }

  function init() {
    setTimeout(() => {
      applyLineup();
      setInterval(applyLineup, 2000);
    }, 1800);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
