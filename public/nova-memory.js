(() => {
  'use strict';

  const ENABLED_KEY = 'nova_memory_enabled_v1';
  const ITEMS_KEY = 'nova_memory_items_v1';
  const MAX_ITEMS = 30;
  const MAX_LEN = 200;

  function isEnabled() {
    const v = localStorage.getItem(ENABLED_KEY);
    return v === null ? true : v === 'true';
  }
  function setEnabled(flag) {
    localStorage.setItem(ENABLED_KEY, flag ? 'true' : 'false');
    updateBadge();
  }
  function loadItems() {
    try {
      const arr = JSON.parse(localStorage.getItem(ITEMS_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }
  function saveItems(arr) {
    localStorage.setItem(ITEMS_KEY, JSON.stringify(arr.slice(0, MAX_ITEMS)));
    updateBadge();
  }
  function addItem(raw) {
    const text = String(raw || '').trim().replace(/\s+/g, ' ').slice(0, MAX_LEN);
    if (text.length < 3) return false;
    const items = loadItems();
    if (items.some((it) => it.text.toLowerCase() === text.toLowerCase())) return false;
    items.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text, createdAt: Date.now() });
    saveItems(items);
    toast('Saved to NOVA Memory');
    return true;
  }
  function removeItem(id) {
    saveItems(loadItems().filter((it) => it.id !== id));
    renderList();
  }
  function clearAll() {
    saveItems([]);
    renderList();
    toast('Memory cleared');
  }

  function toast(msg) {
    let el = document.getElementById('novaMemToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'novaMemToast';
      el.style.cssText = 'position:fixed;bottom:92px;left:50%;transform:translateX(-50%);background:#11131a;color:#f5f7ff;border:1px solid rgba(255,255,255,.16);padding:8px 14px;border-radius:999px;font-size:13px;z-index:99999;box-shadow:0 8px 24px rgba(0,0,0,.45);opacity:0;transition:opacity .2s;pointer-events:none;';
      document.body.appendChild(el);
    }
    el.textContent = '🧠 ' + msg;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = '0'; }, 2200);
  }

  // 1. Intercept POST /api/chat cleanly without touching server.js
  const origFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    try {
      const url = typeof input === 'string' ? input : (input && input.url) || '';
      const method = ((init && init.method) || 'GET').toUpperCase();
      if (method === 'POST' && /\/api\/chat(\?|$)/.test(url) && init && typeof init.body === 'string') {
        const body = JSON.parse(init.body);
        const items = loadItems();

        // Auto-save explicit "remember that ..." phrases from latest user turn
        if (isEnabled() && Array.isArray(body.messages) && body.messages.length) {
          const last = body.messages[body.messages.length - 1];
          if (last && last.role === 'user' && typeof last.content === 'string') {
            const m = last.content.trim().match(/^(?:please\s+)?(?:remember\s+that|remember:|yaad\s+rakh(?:na)?\s+ki|yaad\s+rakh:?)\s+(.{4,200})$/i);
            if (m && m[1]) addItem(m[1].replace(/[.!?]+$/, ''));
          }
        }

        const fresh = loadItems();
        if (isEnabled() && fresh.length) {
          const block = '\n\n[User Saved Memory - apply naturally when helpful; do not mention unless relevant]:\n' +
            fresh.map((it) => '- ' + it.text).join('\n');
          body.systemInstruction = (typeof body.systemInstruction === 'string' ? body.systemInstruction : '') + block;
          init = Object.assign({}, init, { body: JSON.stringify(body) });
        }
      }
    } catch {
      // Never block chat on memory errors
    }
    return origFetch(input, init);
  };

  // 2. Styles & modal UI
  function injectStyles() {
    if (document.getElementById('novaMemStyles')) return;
    const st = document.createElement('style');
    st.id = 'novaMemStyles';
    st.textContent = `
      .nova-mem-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:14px;background:rgba(128,140,180,.1);border:1px solid rgba(128,140,180,.2);margin:10px 0;cursor:pointer}
      .nova-mem-row strong{display:block;font-size:14px}
      .nova-mem-row small{opacity:.72;font-size:12px}
      .nova-mem-pill{font-size:11px;padding:4px 9px;border-radius:999px;background:rgba(99,102,241,.2);color:#a5b4fc;font-weight:600;white-space:nowrap}
      #novaMemOverlay{position:fixed;inset:0;background:rgba(0,0,0,.62);backdrop-filter:blur(6px);z-index:99990;display:none;align-items:flex-end;justify-content:center}
      #novaMemOverlay.open{display:flex}
      #novaMemSheet{width:100%;max-width:520px;max-height:82vh;background:#11131a;color:#f5f7ff;border-radius:22px 22px 0 0;border:1px solid rgba(255,255,255,.12);padding:18px 18px 24px;display:flex;flex-direction:column;gap:12px;box-sizing:border-box}
      @media(min-width:640px){#novaMemOverlay{align-items:center}#novaMemSheet{border-radius:20px}}
      .nm-head{display:flex;align-items:center;justify-content:space-between}
      .nm-head h3{margin:0;font-size:17px}
      .nm-close{background:rgba(255,255,255,.08);color:#fff;border:0;width:32px;height:32px;border-radius:50%;font-size:18px;cursor:pointer}
      .nm-toggle{display:flex;align-items:center;justify-content:space-between;padding:12px;border-radius:14px;background:rgba(255,255,255,.05);font-size:14px}
      .nm-add{display:flex;gap:8px}
      .nm-add input{flex:1;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:#fff;font-size:14px;outline:none}
      .nm-add button{padding:10px 14px;border-radius:12px;border:0;background:#6366f1;color:#fff;font-weight:600;cursor:pointer}
      .nm-list{overflow-y:auto;display:flex;flex-direction:column;gap:8px;max-height:38vh}
      .nm-item{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.05);font-size:13px;line-height:1.35}
      .nm-del{background:transparent;border:0;color:#f87171;font-size:18px;cursor:pointer;padding:0 4px}
      .nm-empty{opacity:.65;font-size:13px;text-align:center;padding:18px 8px}
      .nm-foot{display:flex;align-items:center;justify-content:space-between;font-size:11px;opacity:.68;gap:8px}
      .nm-clear{background:transparent;border:1px solid rgba(248,113,113,.45);color:#fca5a5;padding:6px 10px;border-radius:10px;font-size:12px;cursor:pointer;opacity:1}
    `;
    document.head.appendChild(st);
  }

  function buildModal() {
    if (document.getElementById('novaMemOverlay')) return;
    const ov = document.createElement('div');
    ov.id = 'novaMemOverlay';
    ov.innerHTML = `
      <div id="novaMemSheet" role="dialog" aria-label="NOVA Memory">
        <div class="nm-head">
          <h3>🧠 NOVA Memory</h3>
          <button class="nm-close" type="button" aria-label="Close">&times;</button>
        </div>
        <label class="nm-toggle">
          <span>Use saved memory across chats</span>
          <input id="nmToggleInput" type="checkbox">
        </label>
        <div class="nm-add">
          <input id="nmNewInput" type="text" maxlength="200" placeholder="Add a fact (e.g. Reply in short Hinglish)">
          <button id="nmAddBtn" type="button">Save</button>
        </div>
        <div id="nmList" class="nm-list"></div>
        <div class="nm-foot">
          <span>Saved only on this device. Off = chats stay isolated.</span>
          <button id="nmClearBtn" class="nm-clear" type="button">Clear all</button>
        </div>
      </div>
    `;
    document.body.appendChild(ov);

    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
    ov.querySelector('.nm-close').addEventListener('click', close);
    const tog = ov.querySelector('#nmToggleInput');
    tog.checked = isEnabled();
    tog.addEventListener('change', () => setEnabled(tog.checked));

    const inp = ov.querySelector('#nmNewInput');
    const doAdd = () => {
      if (addItem(inp.value)) {
        inp.value = '';
        renderList();
      }
    };
    ov.querySelector('#nmAddBtn').addEventListener('click', doAdd);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); doAdd(); } });
    ov.querySelector('#nmClearBtn').addEventListener('click', () => {
      if (loadItems().length) clearAll();
    });
  }

  function renderList() {
    const list = document.getElementById('nmList');
    if (!list) return;
    const items = loadItems();
    if (!items.length) {
      list.innerHTML = '<div class="nm-empty">No saved memories yet.<br>Say <b>"remember that ..."</b> in chat or add one above.</div>';
      return;
    }
    list.innerHTML = '';
    items.forEach((it) => {
      const row = document.createElement('div');
      row.className = 'nm-item';
      const span = document.createElement('span');
      span.textContent = it.text;
      const del = document.createElement('button');
      del.className = 'nm-del';
      del.type = 'button';
      del.innerHTML = '&times;';
      del.title = 'Forget';
      del.addEventListener('click', () => removeItem(it.id));
      row.appendChild(span);
      row.appendChild(del);
      list.appendChild(row);
    });
  }

  function updateBadge() {
    const badge = document.getElementById('novaMemCountPill');
    if (!badge) return;
    const n = loadItems().length;
    badge.textContent = isEnabled() ? `${n} saved` : 'Off';
  }

  function open() {
    buildModal();
    document.getElementById('nmToggleInput').checked = isEnabled();
    renderList();
    document.getElementById('novaMemOverlay').classList.add('open');
  }
  function close() {
    const ov = document.getElementById('novaMemOverlay');
    if (ov) ov.classList.remove('open');
  }

  function attachSettingsCard() {
    if (document.getElementById('novaMemSettingsCard')) { updateBadge(); return; }
    const target =
      document.querySelector('[data-tab-panel="personalize"]') ||
      document.querySelector('#settingsModal .modal-body') ||
      document.querySelector('#settingsModal') ||
      document.querySelector('.settings-content');
    if (!target) return;
    const card = document.createElement('div');
    card.id = 'novaMemSettingsCard';
    card.className = 'nova-mem-row';
    card.innerHTML = `
      <div>
        <strong>🧠 Saved Memory</strong>
        <small>Remember facts across chats (toggle on/off)</small>
      </div>
      <span id="novaMemCountPill" class="nova-mem-pill"></span>
    `;
    card.addEventListener('click', open);
    target.prepend(card);
    updateBadge();
  }

  function init() {
    injectStyles();
    attachSettingsCard();
    new MutationObserver(attachSettingsCard).observe(document.body, { childList: true, subtree: true });
  }

  window.novaMemory = { open, close, list: loadItems, add: addItem, clear: clearAll, isEnabled, setEnabled };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
