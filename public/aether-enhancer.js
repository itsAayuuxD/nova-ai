(() => {
  'use strict';

  function injectStyles() {
    if (document.getElementById('aetherEnhStyles')) return;
    const st = document.createElement('style');
    st.id = 'aetherEnhStyles';
    st.textContent = `
      #aehFab {
        position: fixed; right: 14px; bottom: 240px; z-index: 46;
        width: 46px; height: 46px; border-radius: 50%;
        border: 1px solid rgba(56,189,248,.48);
        background: linear-gradient(145deg, rgba(12,26,44,.94), rgba(15,23,42,.92));
        color: #7dd3fc; cursor: pointer;
        box-shadow: 0 10px 26px rgba(0,0,0,.45), 0 0 18px rgba(56,189,248,.22);
        display: flex; align-items: center; justify-content: center;
        font-size: 18px; transition: transform .14s, opacity .2s;
      }
      #aehFab:active { transform: scale(.92); }
      #aehFab.busy { opacity: .65; animation: aehPulse 1s ease-in-out infinite; pointer-events: none; }
      @keyframes aehPulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.1)} }
      #aehToast {
        position: fixed; bottom: 92px; left: 50%; transform: translateX(-50%);
        background: #0f172a; color: #bae6fd;
        border: 1px solid rgba(56,189,248,.45);
        padding: 7px 14px; border-radius: 999px;
        font-size: 12px; font-weight: 600; z-index: 99999;
        opacity: 0; pointer-events: none; transition: opacity .2s;
        white-space: nowrap;
      }
      #aehToast.show { opacity: 1; }
    `;
    document.head.appendChild(st);
  }

  function showToast(msg) {
    let t = document.getElementById('aehToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'aehToast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._tm);
    t._tm = setTimeout(() => t.classList.remove('show'), 2200);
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
      return out;
    }
  }

  async function enhancePrompt() {
    const input = document.querySelector('#messageInput, #promptInput, textarea');
    const btn = document.getElementById('aehFab');
    if (!input) return;
    const rawDraft = (input.value || '').trim();
    if (rawDraft.length < 3) {
      showToast('Type a short prompt first');
      input.focus();
      return;
    }

    btn?.classList.add('busy');
    showToast('Polishing prompt...');
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'openai/gpt-oss-20b',
          messages: [{ role: 'user', content: rawDraft }],
          systemInstruction: 'You are a prompt engineer. Rewrite the user message into ONE clear, specific, high-impact prompt that gets a much better AI answer. Output ONLY the rewritten prompt text. No quotes, no intro, no explanation. Preserve the user language (English or Hinglish).'
        })
      });
      const text = extractText(await res.text()).trim().replace(/^["']|["']$/g, '');
      if (res.ok && text) {
        input.value = text;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.focus();
        showToast('✨ Prompt enhanced');
      } else {
        showToast('Could not enhance right now');
      }
    } catch {
      showToast('Connection hiccup');
    } finally {
      btn?.classList.remove('busy');
    }
  }

  function init() {
    injectStyles();
    if (!document.getElementById('aehFab')) {
      const fab = document.createElement('button');
      fab.id = 'aehFab';
      fab.type = 'button';
      fab.title = 'Enhance your prompt (Ctrl+Shift+E)';
      fab.textContent = '✨';
      fab.addEventListener('click', enhancePrompt);
      document.body.appendChild(fab);
    }
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        enhancePrompt();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
