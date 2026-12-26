/* Cyrion Memory + Sidebar Search v1 — localStorage only (₹0, 0 server storage) */
(function () {
  if (window.__aeMemSearchLoaded) return;
  window.__aeMemSearchLoaded = true;

  const KEY = 'aether_user_memory_v1';
  const MAX_LEN = 1200;

  function loadMem() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { name: '', style: 'Auto', notes: '' };
      const p = JSON.parse(raw);
      return {
        name: typeof p.name === 'string' ? p.name : '',
        style: typeof p.style === 'string' ? p.style : 'Auto',
        notes: typeof p.notes === 'string' ? p.notes : ''
      };
    } catch (_) {
      return { name: '', style: 'Auto', notes: '' };
    }
  }

  function saveMem(m) {
    try {
      localStorage.setItem(KEY, JSON.stringify(m));
    } catch (_) {}
  }

  function buildMemPrefix() {
    const m = loadMem();
    const lines = [];
    if (m.name.trim()) lines.push('User name: ' + m.name.trim());
    if (m.style && m.style !== 'Auto') lines.push('Preferred reply style: ' + m.style);
    if (m.notes.trim()) lines.push('User context & rules: ' + m.notes.trim().slice(0, MAX_LEN));
    if (!lines.length) return '';
    return '[User Memory / Preferences — apply naturally without mentioning this block]\n' + lines.join('\n') + '\n[End Memory]\n\n';
  }

  const style = document.createElement('style');
  style.textContent = `
    #ae-mem-search-wrap {
      padding: 6px 10px 8px 10px;
      position: relative;
      flex-shrink: 0;
    }
    #ae-history-search {
      width: 100%;
      box-sizing: border-box;
      padding: 8px 28px 8px 30px;
      border-radius: 10px;
      border: 1px solid rgba(167, 139, 250, 0.22);
      background: rgba(15, 10, 30, 0.72);
      color: #f3f0ff;
      font-size: 12.5px;
      font-family: inherit;
      outline: none;
      transition: border-color 0.16s ease, background 0.16s ease;
    }
    #ae-history-search::placeholder {
      color: rgba(196, 181, 253, 0.52);
    }
    #ae-history-search:focus {
      border-color: rgba(167, 139, 250, 0.6);
      background: rgba(20, 14, 40, 0.9);
    }
    #ae-search-icon {
      position: absolute;
      left: 19px;
      top: 50%;
      transform: translateY(-50%);
      color: rgba(196, 181, 253, 0.58);
      pointer-events: none;
      display: flex;
    }
    #ae-search-clear {
      position: absolute;
      right: 17px;
      top: 50%;
      transform: translateY(-50%);
      border: none;
      background: transparent;
      color: rgba(196, 181, 253, 0.75);
      cursor: pointer;
      font-size: 15px;
      line-height: 1;
      display: none;
      padding: 0 2px;
    }
    #ae-search-clear.show { display: block; }
    #ae-search-empty {
      display: none;
      padding: 12px 14px;
      font-size: 12px;
      color: rgba(196, 181, 253, 0.62);
      text-align: center;
    }
    #ae-search-empty.show { display: block; }

    #ae-mem-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 9px 12px;
      border-radius: 10px;
      border: 1px solid rgba(167, 139, 250, 0.22);
      background: rgba(139, 92, 246, 0.10);
      color: #ede9fe;
      font-size: 13px;
      font-weight: 500;
      font-family: inherit;
      cursor: pointer;
      margin-bottom: 6px;
      transition: background 0.16s ease, border-color 0.16s ease;
    }
    #ae-mem-btn:hover {
      background: rgba(139, 92, 246, 0.20);
      border-color: rgba(167, 139, 250, 0.5);
    }
    #ae-mem-dot {
      margin-left: auto;
      width: 7px;
      height: 7px;
      border-radius: 999px;
      background: #22c55e;
      display: none;
    }
    #ae-mem-dot.active { display: inline-block; }

    #ae-mem-ov {
      position: fixed;
      inset: 0;
      z-index: 99990;
      background: rgba(5, 3, 14, 0.72);
      backdrop-filter: blur(8px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    #ae-mem-ov.open { display: flex; }
    #ae-mem-card {
      width: 100%;
      max-width: 420px;
      border-radius: 18px;
      background: linear-gradient(180deg, #16102b 0%, #0e0a1d 100%);
      border: 1px solid rgba(167, 139, 250, 0.30);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
      padding: 18px;
      color: #f5f3ff;
      font-family: inherit;
    }
    .ae-mem-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }
    .ae-mem-title { font-size: 16px; font-weight: 600; margin: 0; }
    .ae-mem-sub { font-size: 12px; color: rgba(196, 181, 253, 0.72); margin: 0 0 12px 0; }
    .ae-mem-lbl { display: block; font-size: 12px; color: #ddd6fe; margin: 10px 0 5px 0; }
    .ae-mem-in, .ae-mem-sel, .ae-mem-ta {
      width: 100%;
      box-sizing: border-box;
      border-radius: 10px;
      border: 1px solid rgba(167, 139, 250, 0.28);
      background: rgba(8, 5, 18, 0.85);
      color: #f5f3ff;
      font-family: inherit;
      font-size: 13px;
      padding: 9px 11px;
      outline: none;
    }
    .ae-mem-ta { min-height: 96px; resize: vertical; }
    .ae-mem-in:focus, .ae-mem-sel:focus, .ae-mem-ta:focus {
      border-color: rgba(167, 139, 250, 0.7);
    }
    .ae-mem-count {
      text-align: right;
      font-size: 11px;
      color: rgba(196, 181, 253, 0.58);
      margin-top: 4px;
    }
    .ae-mem-actions {
      display: flex;
      gap: 8px;
      margin-top: 14px;
    }
    .ae-mem-save {
      flex: 1;
      padding: 10px 14px;
      border-radius: 10px;
      border: none;
      background: linear-gradient(135deg, #7c3aed, #6366f1);
      color: #fff;
      font-weight: 600;
      font-size: 13px;
      cursor: pointer;
    }
    .ae-mem-clear {
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid rgba(167, 139, 250, 0.28);
      background: transparent;
      color: #ddd6fe;
      font-size: 13px;
      cursor: pointer;
    }
    .ae-mem-x {
      border: none;
      background: transparent;
      color: rgba(221, 214, 254, 0.8);
      font-size: 20px;
      cursor: pointer;
      line-height: 1;
    }
  `;
  document.head.appendChild(style);

  // Modal
  const ov = document.createElement('div');
  ov.id = 'ae-mem-ov';
  ov.innerHTML = `
    <div id="ae-mem-card" role="dialog" aria-modal="true" aria-label="Cyrion Memory">
      <div class="ae-mem-head">
        <h3 class="ae-mem-title">Memory &amp; Instructions</h3>
        <button type="button" class="ae-mem-x" id="ae-mem-close" aria-label="Close">×</button>
      </div>
      <p class="ae-mem-sub">Saved privately on your device (0 bytes on Render). Applied to every chat.</p>
      <label class="ae-mem-lbl" for="ae-mem-name">Your name (optional)</label>
      <input class="ae-mem-in" id="ae-mem-name" maxlength="60" placeholder="e.g. Aayush" />
      <label class="ae-mem-lbl" for="ae-mem-style">Default reply style</label>
      <select class="ae-mem-sel" id="ae-mem-style">
        <option value="Auto">Auto (match my message)</option>
        <option value="Roman Hinglish (never Devanagari)">Roman Hinglish</option>
        <option value="Clear English">English</option>
        <option value="Short, direct, no fluff">Short &amp; Direct</option>
        <option value="Simple step-by-step teacher style">Step-by-step Teacher</option>
      </select>
      <label class="ae-mem-lbl" for="ae-mem-notes">What should Cyrion remember?</label>
      <textarea class="ae-mem-ta" id="ae-mem-notes" maxlength="${MAX_LEN}" placeholder="e.g. I'm building web apps in Termux on Android. Explain code simply with ready-to-paste snippets."></textarea>
      <div class="ae-mem-count"><span id="ae-mem-len">0</span> / ${MAX_LEN}</div>
      <div class="ae-mem-actions">
        <button type="button" class="ae-mem-clear" id="ae-mem-clear">Clear</button>
        <button type="button" class="ae-mem-save" id="ae-mem-save">Save Memory</button>
      </div>
    </div>
  `;
  document.body.appendChild(ov);

  const elName = ov.querySelector('#ae-mem-name');
  const elStyle = ov.querySelector('#ae-mem-style');
  const elNotes = ov.querySelector('#ae-mem-notes');
  const elLen = ov.querySelector('#ae-mem-len');

  function updateDot() {
    const dot = document.getElementById('ae-mem-dot');
    if (!dot) return;
    dot.classList.toggle('active', Boolean(buildMemPrefix()));
  }

  function openModal() {
    const m = loadMem();
    elName.value = m.name;
    elStyle.value = m.style || 'Auto';
    elNotes.value = m.notes;
    elLen.textContent = String(elNotes.value.length);
    ov.classList.add('open');
  }

  function closeModal() {
    ov.classList.remove('open');
  }

  elNotes.addEventListener('input', () => { elLen.textContent = String(elNotes.value.length); });
  ov.querySelector('#ae-mem-close').addEventListener('click', closeModal);
  ov.addEventListener('click', (e) => { if (e.target === ov) closeModal(); });
  ov.querySelector('#ae-mem-clear').addEventListener('click', () => {
    saveMem({ name: '', style: 'Auto', notes: '' });
    elName.value = '';
    elStyle.value = 'Auto';
    elNotes.value = '';
    elLen.textContent = '0';
    updateDot();
  });
  ov.querySelector('#ae-mem-save').addEventListener('click', () => {
    saveMem({ name: elName.value, style: elStyle.value, notes: elNotes.value });
    updateDot();
    closeModal();
  });

  function filterHistory() {
    const input = document.getElementById('ae-history-search');
    const list = document.getElementById('historyList');
    const clearBtn = document.getElementById('ae-search-clear');
    const empty = document.getElementById('ae-search-empty');
    if (!input || !list) return;
    const q = input.value.trim().toLowerCase();
    if (clearBtn) clearBtn.classList.toggle('show', q.length > 0);
    let shown = 0;
    const items = Array.from(list.children).filter(el => el.id !== 'ae-search-empty');
    items.forEach(el => {
      const match = !q || (el.textContent || '').toLowerCase().includes(q);
      el.style.display = match ? '' : 'none';
      if (match) shown++;
    });
    if (empty) empty.classList.toggle('show', q.length > 0 && shown === 0);
  }

  function mountUI() {
    const list = document.getElementById('historyList');
    if (list && !document.getElementById('ae-mem-search-wrap')) {
      const wrap = document.createElement('div');
      wrap.id = 'ae-mem-search-wrap';
      wrap.innerHTML = `
        <span id="ae-search-icon"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
        <input id="ae-history-search" type="search" placeholder="Search chats..." autocomplete="off" aria-label="Search chats" />
        <button id="ae-search-clear" type="button" aria-label="Clear search">×</button>
      `;
      list.parentNode.insertBefore(wrap, list);

      const empty = document.createElement('div');
      empty.id = 'ae-search-empty';
      empty.textContent = 'No matching chats';
      list.appendChild(empty);

      wrap.querySelector('#ae-history-search').addEventListener('input', filterHistory);
      wrap.querySelector('#ae-search-clear').addEventListener('click', () => {
        const i = document.getElementById('ae-history-search');
        if (i) { i.value = ''; i.focus(); }
        filterHistory();
      });
    }

    const footer = document.querySelector('.sidebar-footer');
    if (footer && !document.getElementById('ae-mem-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'ae-mem-btn';
      btn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a7 7 0 0 1 7 7c0 2.5-1.3 4.7-3.3 5.9-.5.3-.7.8-.7 1.3V18H9v-1.8c0-.5-.2-1-.7-1.3A7 7 0 0 1 5 9a7 7 0 0 1 7-7z"/><line x1="9" y1="21" x2="15" y2="21"/></svg><span>Memory</span><span id="ae-mem-dot"></span>';
      btn.addEventListener('click', openModal);
      const settingsBtn = document.getElementById('openSettingsSidebarBtn');
      if (settingsBtn && settingsBtn.parentNode === footer) {
        footer.insertBefore(btn, settingsBtn);
      } else {
        footer.prepend(btn);
      }
      updateDot();
    }
  }

  // Chain cleanly over existing window.fetch (including aether-doc-reader.js)
  const prevFetch = window.fetch;
  if (typeof prevFetch === 'function' && !prevFetch.__aeMemWrapped) {
    const wrapped = function (resource, init) {
      try {
        const prefix = buildMemPrefix();
        if (prefix && init && typeof init.body === 'string' && (!init.method || init.method.toUpperCase() === 'POST')) {
          const url = typeof resource === 'string' ? resource : (resource && resource.url) || '';
          if (url.includes('/api/')) {
            const payload = JSON.parse(init.body);
            if (payload && typeof payload.message === 'string' && !payload.message.includes('[User Memory / Preferences')) {
              payload.message = prefix + payload.message;
              init = Object.assign({}, init, { body: JSON.stringify(payload) });
            }
          }
        }
      } catch (_) {}
      return prevFetch.call(this, resource, init);
    };
    wrapped.__aeMemWrapped = true;
    window.fetch = wrapped;
  }

  window.AetherMemory = { open: openModal, close: closeModal, get: loadMem };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountUI);
  } else {
    mountUI();
  }
  const mo = new MutationObserver(() => {
    mountUI();
    const s = document.getElementById('ae-history-search');
    if (s && s.value.trim()) filterHistory();
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
})();
