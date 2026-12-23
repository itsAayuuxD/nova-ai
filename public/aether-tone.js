(() => {
  'use strict';
  if (window.__aetherToneLoaded) return;
  window.__aetherToneLoaded = true;

  const RULE = 'Core style rules: Be direct, calm, intelligent, and concise like a sharp senior assistant. Do NOT make cheesy puns, corny jokes, or use emojis unless explicitly asked. If the user writes in Hinglish or asks for Hinglish, ALWAYS reply in Roman Hinglish (Hindi written in English letters, e.g. "Haan bhai, batao kya help chahiye") — NEVER use Devanagari Hindi script unless explicitly asked for Hindi script.';

  const origFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : (input?.url || '');
    const method = (init?.method || 'GET').toUpperCase();
    if (url.includes('/api/chat') && method === 'POST' && typeof init.body === 'string') {
      try {
        const body = JSON.parse(init.body);
        const cur = typeof body.systemInstruction === 'string' ? body.systemInstruction : '';
        if (!cur.includes('Roman Hinglish')) {
          body.systemInstruction = (cur ? cur + '\n\n' : '') + RULE;
          init = { ...init, body: JSON.stringify(body) };
        }
      } catch {}
    }
    return origFetch(input, init);
  };
})();
