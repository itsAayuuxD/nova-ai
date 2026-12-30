(() => {
  'use strict';

  const PERSONA_KEY = 'nova_persona_v1';
  const BASE_KEY = 'nova_persona_base_sys_v1';

  const MODES = [
    { id: 'normal', icon: '✨', label: 'Normal', desc: 'Balanced default Vexel', prompt: '' },
    { id: 'study', icon: '📚', label: 'Study Tutor', desc: 'Simple step-by-step teaching', prompt: 'You are a patient, crystal-clear study tutor. Break concepts into simple steps, use everyday examples, and keep answers easy to revise.' },
    { id: 'coder', icon: '💻', label: 'Coder', desc: 'Clean, copy-ready code', prompt: 'You are a senior software engineer. Give clean, bug-free, copy-paste-ready code with concise explanations.' },
    { id: 'hinglish', icon: '🇮🇳', label: 'Hinglish', desc: 'Casual Indian friend vibe', prompt: 'Reply in natural, friendly Hinglish (mix of casual Hindi and English in Roman script, like texting an Indian friend).' },
    { id: 'roast', icon: '🔥', label: 'Roast', desc: 'Witty playful comebacks', prompt: 'Be playfully sarcastic and witty with lighthearted friendly roasts while still accurately answering the user question.' }
  ];

  function toast(msg) {
    let t = document.getElementById('novaToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'novaToast';
      t.className = 'nova-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function getMode() {
    return localStorage.getItem(PERSONA_KEY) || 'normal';
  }

  function setMode(id) {
    const m = MODES.find((x) => x.id === id) || MODES[0];
    if (typeof state !== 'undefined' && state?.settings) {
      const prev = getMode();
      if (prev === 'normal' && id !== 'normal') {
        localStorage.setItem(BASE_KEY, state.settings.systemInstruction || '');
      }
      state.settings.systemInstruction = id === 'normal' ? (localStorage.getItem(BASE_KEY) || '') : m.prompt;
    }
    localStorage.setItem(PERSONA_KEY, m.id);
    toast(`${m.icon} ${m.label} mode`);
    syncActiveMode();
  }

  function syncActiveMode() {
    const cur = getMode();
    document.querySelectorAll('.nova-pm-mode').forEach((el) => {
      el.classList.toggle('active', el.dataset.mode === cur);
    });
  }

  function mount() {
    const tools = document.querySelector('.composer-tools-left');
    if (!tools || document.getElementById('novaPlusBtn')) return;

    // File input for text/code/data files
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.hidden = true;
    fileInput.accept = 'application/pdf,text/plain,text/markdown,text/csv,application/json,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.pdf,.txt,.md,.csv,.json,.doc,.docx,.js,.py,.html,.css';
    document.body.appendChild(fileInput);

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      if (file.size > 512 * 1024) {
        toast('File too large (max 500 KB text)');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result || '').slice(0, 12000);
        const inp = document.getElementById('messageInput');
        if (!inp) return;
        const ext = (file.name.split('.').pop() || '').toLowerCase();
        const block = `Attached file: ${file.name}\n\`\`\`${ext}\n${text}\n\`\`\`\n\nPlease analyze or help with this file.`;
        inp.value = inp.value.trim() ? `${inp.value.trim()}\n\n${block}` : block;
        if (typeof autoResizeTextarea === 'function') autoResizeTextarea();
        if (typeof updateSendButtonState === 'function') updateSendButtonState();
        inp.focus();
        toast(`Loaded ${file.name}`);
      };
      reader.readAsText(file);
    });

    // + Button
    const plusBtn = document.createElement('button');
    plusBtn.id = 'novaPlusBtn';
    plusBtn.type = 'button';
    plusBtn.className = 'tool-btn nova-plus-btn';
    plusBtn.title = 'Tools, files & modes';
    plusBtn.setAttribute('aria-label', 'Open tools menu');
    plusBtn.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';

    // Popup Menu / Sheet
    const overlay = document.createElement('div');
    overlay.id = 'novaPlusOverlay';
    overlay.className = 'nova-pm-overlay hidden';
    overlay.innerHTML = `
      <div class="nova-pm-sheet" role="menu">
        <div class="nova-pm-handle"></div>
        <div class="nova-pm-sec">Attach &amp; Create</div>
        <div class="nova-pm-grid">
          <button type="button" class="nova-pm-tile" data-act="camera"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#c4b5fd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:0 auto 4px"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg><b>Camera</b></button>
          <button type="button" class="nova-pm-tile" data-act="photo"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e879f9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:0 auto 4px"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg><b>Photos</b></button>
          <button type="button" class="nova-pm-tile" data-act="file"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#818cf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:0 auto 4px"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg><b>Files</b></button>
          <button type="button" class="nova-pm-tile" data-act="image"><span>🎨</span><b>Image</b></button>
        </div>
        <div class="nova-pm-sec" style="margin-top:14px;">Modes &amp; Personas</div>
        <div class="nova-pm-modes">
          ${MODES.map((m) => `
            <button type="button" class="nova-pm-mode" data-mode="${m.id}">
              <span class="nova-pm-ico">${m.icon}</span>
              <span class="nova-pm-txt"><b>${m.label}</b><small>${m.desc}</small></span>
              <span class="nova-pm-chk">✓</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const close = () => overlay.classList.add('hidden');
    plusBtn.addEventListener('click', () => {
      syncActiveMode();
      overlay.classList.remove('hidden');
    });
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) return close();
      const tile = e.target.closest('.nova-pm-tile');
      if (tile) {
        const act = tile.dataset.act;
        close();
        if (act === 'camera') {
          let cam = document.getElementById('novaCamInput');
          if (!cam) {
            cam = document.createElement('input');
            cam.type = 'file'; cam.accept = 'image/*'; cam.setAttribute('capture', 'environment'); cam.hidden = true;
            cam.addEventListener('change', (ev) => {
              if (ev.target.files?.length && typeof handleFiles === 'function') handleFiles(ev.target.files);
              ev.target.value = '';
            });
            document.body.appendChild(cam);
          }
          cam.click();
        } else if (act === 'photo') {
          document.getElementById('imageInput')?.click();
        } else if (act === 'file') {
          fileInput.click();
        } else if (act === 'image') {
          const inp = document.getElementById('messageInput');
          if (inp) {
            inp.value = 'Generate an image of ';
            if (typeof autoResizeTextarea === 'function') autoResizeTextarea();
            if (typeof updateSendButtonState === 'function') updateSendButtonState();
            inp.focus();
          }
        }
        return;
      }
      const modeBtn = e.target.closest('.nova-pm-mode');
      if (modeBtn) {
        setMode(modeBtn.dataset.mode);
        close();
      }
    });

    tools.insertBefore(plusBtn, tools.firstChild);
    syncActiveMode();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(mount, 150));
  } else {
    setTimeout(mount, 150);
  }
})();
