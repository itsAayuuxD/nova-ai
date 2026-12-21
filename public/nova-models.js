(() => {
  'use strict';

  const MODEL_MAP = {
    'gemini-3.5-flash-lite': { name: 'NOVA 1.0 Lite', desc: 'Ultra-fast, lightweight model for instant everyday answers.' },
    'gemini-3.8-flash': { name: 'NOVA 1.5 Flash', desc: 'High-speed conversational intelligence with low latency.' },
    'gemini-flash-latest': { name: 'NOVA 2.0 Core', desc: 'Balanced all-round intelligence for chat, writing, and tasks.' },
    'gemini-4-hydrogen': { name: 'NOVA 2.0 Pro', desc: 'Dependable pro model for coding, analysis, and vision.' },
    'gemini-4-carbon': { name: 'NOVA 3.0 Ultra', desc: 'Deep reasoning engine for math, logic, and architecture.' },
    'gemini-4-neon': { name: 'NOVA 3.0 Apex', desc: 'Flagship multi-step research and complex problem solving.' },
    'openai/gpt-oss-120b': { name: 'NOVA Turbo Max', desc: 'Ultra-fast Turbo reasoning engine (Groq-accelerated).' },
    'openai/gpt-oss-20b': { name: 'NOVA Turbo Mini', desc: 'Instant lightning-fast replies (Groq-accelerated).' }
  };

  function rebrandAll() {
    const sel = document.getElementById('modelSelect');
    if (sel) {
      Array.from(sel.options).forEach((opt) => {
        const mapped = MODEL_MAP[opt.value];
        if (mapped && opt.textContent !== mapped.name) opt.textContent = mapped.name;
      });
      const desc = document.getElementById('modelDescription');
      const cur = MODEL_MAP[sel.value];
      if (desc && cur && desc.textContent !== cur.desc) desc.textContent = cur.desc;
    }

    const pill = document.getElementById('activeModelLabel');
    if (pill && typeof state !== 'undefined' && state?.settings?.model) {
      const mapped = MODEL_MAP[state.settings.model];
      if (mapped && pill.textContent !== mapped.name) pill.textContent = mapped.name;
    }

    document.querySelectorAll('label[for="modelSelect"]').forEach((lbl) => {
      if (/Gemini/i.test(lbl.textContent)) lbl.textContent = 'NOVA Model';
    });

    if (typeof state !== 'undefined' && Array.isArray(state.models)) {
      state.models.forEach((m) => {
        if (MODEL_MAP[m.id]) {
          m.name = MODEL_MAP[m.id].name;
          m.description = MODEL_MAP[m.id].desc;
        }
      });
    }
  }

  function init() {
    rebrandAll();
    const sel = document.getElementById('modelSelect');
    if (sel) {
      sel.addEventListener('change', () => setTimeout(rebrandAll, 10));
      new MutationObserver(rebrandAll).observe(sel, { childList: true });
    }
    const pill = document.getElementById('activeModelLabel');
    if (pill) {
      new MutationObserver(rebrandAll).observe(pill, { childList: true, characterData: true, subtree: true });
    }
    setTimeout(rebrandAll, 600);
    setTimeout(rebrandAll, 1600);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
