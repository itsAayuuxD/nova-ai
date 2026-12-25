(() => {
  'use strict';

  const KEY = 'nova_persona_v1';
  const BASE_KEY = 'nova_persona_base_sys_v1';

  const PERSONAS = [
    { id: 'normal', label: '✨ Normal', prompt: '' },
    {
      id: 'study',
      label: '📚 Study',
      prompt: 'You are a patient, crystal-clear study tutor. Break concepts into simple steps, use everyday examples, keep answers easy to revise, and end with a quick memory tip when helpful.'
    },
    {
      id: 'coder',
      label: '💻 Coder',
      prompt: 'You are a senior software engineer. Give clean, bug-free, copy-paste-ready code with minimal fluff, clear comments, and concise explanations of trade-offs or edge cases.'
    },
    {
      id: 'hinglish',
      label: '🇮🇳 Hinglish',
      prompt: 'Reply in natural, friendly Hinglish (mix of casual Hindi and English in Roman script, like texting an Indian friend). Keep it helpful, witty, smart, and easy to read — never awkward or overly formal.'
    },
    {
      id: 'roast',
      label: '🔥 Roast',
      prompt: 'Be playfully sarcastic and witty with lighthearted friendly roasts, like a funny best friend — while still actually answering the user\'s question accurately and never being hateful or cruel.'
    }
  ];

  function getActive() {
    const saved = localStorage.getItem(KEY) || 'normal';
    return PERSONAS.some((p) => p.id === saved) ? saved : 'normal';
  }

  function applyPersona(id, showMsg = false) {
    const persona = PERSONAS.find((p) => p.id === id) || PERSONAS[0];
    if (typeof state === 'undefined' || !state.settings) return;

    // Remember user's custom instruction from Settings when switching away from Normal
    const prevId = getActive();
    if (prevId === 'normal' && id !== 'normal') {
      localStorage.setItem(BASE_KEY, state.settings.systemInstruction || '');
    }

    localStorage.setItem(KEY, persona.id);
    if (persona.id === 'normal') {
      state.settings.systemInstruction = localStorage.getItem(BASE_KEY) || '';
    } else {
      state.settings.systemInstruction = persona.prompt;
    }

    document.querySelectorAll('.nova-persona-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.persona === persona.id);
    });

    if (showMsg) {
      let t = document.getElementById('novaToast');
      if (!t) {
        t = document.createElement('div');
        t.id = 'novaToast';
        t.className = 'nova-toast';
        document.body.appendChild(t);
      }
      t.textContent = `${persona.label} mode active`;
      t.classList.add('show');
      clearTimeout(t._timer);
      t._timer = setTimeout(() => t.classList.remove('show'), 1800);
    }
  }

  function mountBar() {
    const composer = document.querySelector('.composer-region');
    const form = document.getElementById('chatForm');
    if (!composer || !form || document.getElementById('novaPersonaBar')) return;

    const bar = document.createElement('div');
    bar.id = 'novaPersonaBar';
    bar.className = 'nova-persona-bar';
    bar.setAttribute('aria-label', 'AI persona mode');

    for (const p of PERSONAS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nova-persona-pill';
      btn.dataset.persona = p.id;
      btn.textContent = p.label;
      btn.addEventListener('click', () => applyPersona(p.id, true));
      bar.appendChild(btn);
    }

    composer.insertBefore(bar, form);
    applyPersona(getActive(), false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(mountBar, 60));
  } else {
    setTimeout(mountBar, 60);
  }
})();
