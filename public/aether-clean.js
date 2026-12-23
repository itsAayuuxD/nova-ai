(() => {
  'use strict';
  if (window.__aetherCleanLoaded) return;
  window.__aetherCleanLoaded = true;

  const PINS_KEY = 'aether_pins_v1';
  const TITLES_KEY = 'aether_titles_v1';
  const chatId = () => location.pathname + location.search + (localStorage.getItem('activeChatId') || '');
  const getMap = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } };
  const setMap = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  const style = document.createElement('style');
  style.textContent = `
    #ae-auto-btn, #ae-studio-btn, #ae-install-pill {
      display: none !important; visibility: hidden !important; pointer-events: none !important;
    }
    #ae-menu-trigger {
      position: fixed; top: 10px; right: 10px; z-index: 9988;
      width: 38px; height: 38px; border-radius: 999px;
      background: transparent; border: 0; color: #e5e7eb;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; transition: background .15s ease;
    }
    #ae-menu-trigger:hover, #ae-menu-trigger:active { background: rgba(255,255,255,0.10); }
    body.ae-zen #ae-menu-trigger { opacity: 0.25; }

    #ae-menu-backdrop {
      position: fixed; inset: 0; z-index: 9989; display: none;
    }
    #ae-menu-backdrop.open { display: block; }

    #ae-menu-pop {
      position: fixed; top: 52px; right: 12px; z-index: 9991;
      width: 248px; padding: 8px; border-radius: 24px;
      background: #1b1c20;
      border: 1px solid rgba(255,255,255,0.08);
      box-shadow: 0 20px 52px rgba(0,0,0,0.68);
      display: none;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
    }
    #ae-menu-pop.open { display: block; animation: aePopIn .16s ease-out; }
    @keyframes aePopIn {
      from { opacity: 0; transform: translateY(-6px) scale(0.97); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .ae-menu-item {
      width: 100%; display: flex; align-items: center; gap: 14px;
      padding: 12px 14px; border: 0; border-radius: 14px;
      background: transparent; color: #f3f4f6;
      font-size: 15px; font-weight: 500; text-align: left;
      cursor: pointer; transition: background .12s ease;
    }
    .ae-menu-item:hover, .ae-menu-item:active { background: rgba(255,255,255,0.08); }
    .ae-menu-item svg { color: #d1d5db; flex-shrink: 0; }
    .ae-menu-item.danger { color: #fca5a5; }
    .ae-menu-item.danger svg { color: #fca5a5; }
    .ae-menu-sep { height: 1px; background: rgba(255,255,255,0.09); margin: 6px 12px; }

    #ae-clean-dialog {
      position: fixed; inset: 0; z-index: 9995; display: none;
      background: rgba(0,0,0,0.68); backdrop-filter: blur(8px);
      align-items: center; justify-content: center; padding: 16px;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
    }
    #ae-clean-dialog.open { display: flex; }
    .ae-dlg-card {
      width: 100%; max-width: 360px; background: #18191e;
      border: 1px solid rgba(255,255,255,0.10); border-radius: 22px;
      padding: 20px; color: #f3f4f6; box-shadow: 0 24px 60px rgba(0,0,0,0.72);
    }
    .ae-dlg-card h4 { margin: 0 0 10px; font-size: 17px; font-weight: 600; }
    .ae-dlg-card p { margin: 0 0 14px; font-size: 13.5px; color: #cbd5e1; line-height: 1.55; }
    .ae-dlg-card input, .ae-dlg-card textarea {
      width: 100%; box-sizing: border-box; background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.14); border-radius: 12px;
      padding: 11px 12px; color: #fff; font-size: 14px; outline: none; margin-bottom: 14px;
    }
    .ae-dlg-row { display: flex; justify-content: flex-end; gap: 8px; }
    .ae-dlg-row button {
      border: 0; border-radius: 999px; padding: 9px 16px;
      font-size: 13.5px; font-weight: 600; cursor: pointer;
    }
    .ae-dlg-row .cancel { background: rgba(255,255,255,0.08); color: #e5e7eb; }
    .ae-dlg-row .ok { background: #e5e7eb; color: #0b0c10; }
    .ae-dlg-row .del { background: #ef4444; color: #fff; }
    #ae-clean-toast {
      position: fixed; bottom: 92px; left: 50%; transform: translateX(-50%);
      z-index: 9999; padding: 9px 16px; border-radius: 999px;
      background: #23252c; border: 1px solid rgba(255,255,255,0.12);
      color: #f3f4f6; font: 500 13px system-ui, sans-serif;
      opacity: 0; pointer-events: none; transition: opacity .18s ease;
    }
    #ae-clean-toast.show { opacity: 1; }
  `;
  document.head.appendChild(style);

  const toast = document.createElement('div');
  toast.id = 'ae-clean-toast';
  document.body.appendChild(toast);
  let tTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(tTimer);
    tTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  };

  const btn = document.createElement('button');
  btn.id = 'ae-menu-trigger';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Conversation options');
  btn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>`;

  const backdrop = document.createElement('div');
  backdrop.id = 'ae-menu-backdrop';

  const pop = document.createElement('div');
  pop.id = 'ae-menu-pop';
  pop.innerHTML = `
    <button class="ae-menu-item" id="ae-m-pin">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1V4H8v2h1z"/></svg>
      <span id="ae-m-pin-txt">Pin</span>
    </button>
    <button class="ae-menu-item" id="ae-m-rename">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>
      Rename
    </button>
    <button class="ae-menu-item" id="ae-m-share">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"/></svg>
      Share conversation
    </button>
    <button class="ae-menu-item" id="ae-m-help">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
      Help
    </button>
    <button class="ae-menu-item" id="ae-m-feedback">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="14.5" x2="12.01" y2="14.5"/></svg>
      Feedback
    </button>
    <button class="ae-menu-item danger" id="ae-m-delete">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
      Delete
    </button>
    <div class="ae-menu-sep"></div>
    <button class="ae-menu-item" id="ae-m-studio">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
      Studio
    </button>
    <button class="ae-menu-item" id="ae-m-auto">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
      Autopilot
    </button>
  `;

  const dialog = document.createElement('div');
  dialog.id = 'ae-clean-dialog';
  dialog.innerHTML = `<div class="ae-dlg-card" id="ae-dlg-card"></div>`;

  document.body.appendChild(btn);
  document.body.appendChild(backdrop);
  document.body.appendChild(pop);
  document.body.appendChild(dialog);

  const closeMenu = () => { pop.classList.remove('open'); backdrop.classList.remove('open'); };
  const closeDlg = () => dialog.classList.remove('open');
  const openDlg = (html) => {
    document.getElementById('ae-dlg-card').innerHTML = html;
    dialog.classList.add('open');
  };
  dialog.onclick = (e) => { if (e.target === dialog) closeDlg(); };

  const syncPinLabel = () => {
    const pinned = !!getMap(PINS_KEY)[chatId()];
    document.getElementById('ae-m-pin-txt').textContent = pinned ? 'Unpin' : 'Pin';
  };

  btn.onclick = () => {
    syncPinLabel();
    const open = !pop.classList.contains('open');
    pop.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
  };
  backdrop.onclick = closeMenu;

  document.getElementById('ae-m-pin').onclick = () => {
    closeMenu();
    const pins = getMap(PINS_KEY);
    const id = chatId();
    pins[id] = !pins[id];
    setMap(PINS_KEY, pins);
    showToast(pins[id] ? 'Conversation pinned' : 'Conversation unpinned');
  };

  document.getElementById('ae-m-rename').onclick = () => {
    closeMenu();
    const titles = getMap(TITLES_KEY);
    const id = chatId();
    const cur = titles[id] || document.title;
    openDlg(`
      <h4>Rename conversation</h4>
      <input id="ae-rn-in" value="${cur.replace(/"/g,'&quot;')}" placeholder="Conversation title" />
      <div class="ae-dlg-row">
        <button class="cancel" id="ae-dlg-no">Cancel</button>
        <button class="ok" id="ae-dlg-yes">Save</button>
      </div>`);
    document.getElementById('ae-dlg-no').onclick = closeDlg;
    document.getElementById('ae-dlg-yes').onclick = () => {
      const val = document.getElementById('ae-rn-in').value.trim();
      if (val) { titles[id] = val; setMap(TITLES_KEY, titles); document.title = val; showToast('Renamed'); }
      closeDlg();
    };
  };

  document.getElementById('ae-m-share').onclick = async () => {
    closeMenu();
    const text = (document.querySelector('main')?.innerText || '').trim().slice(0, 1800) || 'Aether AI by Aayuxd';
    const payload = { title: document.title || 'Aether AI', text, url: location.origin };
    if (navigator.share) {
      try { await navigator.share(payload); return; } catch {}
    }
    try { await navigator.clipboard.writeText(`${payload.title}\n${payload.url}\n\n${text}`); showToast('Conversation copied'); }
    catch { showToast('Share not available'); }
  };

  document.getElementById('ae-m-help').onclick = () => {
    closeMenu();
    openDlg(`
      <h4>Aether AI Help</h4>
      <p>
        <b>Autopilot commands:</b><br>
        call Niki · whatsapp Niki hi · timer 5 min · open spotify · maps thane<br><br>
        <b>Studio:</b><br>
        Switch themes, run live HTML code, enter Focus Mode, or export chats to PDF/Markdown.
      </p>
      <div class="ae-dlg-row"><button class="ok" id="ae-dlg-no">Done</button></div>`);
    document.getElementById('ae-dlg-no').onclick = closeDlg;
  };

  document.getElementById('ae-m-feedback').onclick = () => {
    closeMenu();
    openDlg(`
      <h4>Send feedback</h4>
      <textarea id="ae-fb-in" rows="3" placeholder="What should we improve?"></textarea>
      <div class="ae-dlg-row">
        <button class="cancel" id="ae-dlg-no">Cancel</button>
        <button class="ok" id="ae-dlg-yes">Copy</button>
      </div>`);
    document.getElementById('ae-dlg-no').onclick = closeDlg;
    document.getElementById('ae-dlg-yes').onclick = async () => {
      const val = document.getElementById('ae-fb-in').value.trim();
      if (val) {
        try { await navigator.clipboard.writeText('Aether AI Feedback: ' + val); } catch {}
        showToast('Feedback copied');
      }
      closeDlg();
    };
  };

  document.getElementById('ae-m-delete').onclick = () => {
    closeMenu();
    openDlg(`
      <h4>Delete conversation?</h4>
      <p>This clears the current chat from this device and starts a fresh conversation.</p>
      <div class="ae-dlg-row">
        <button class="cancel" id="ae-dlg-no">Cancel</button>
        <button class="del" id="ae-dlg-yes">Delete</button>
      </div>`);
    document.getElementById('ae-dlg-no').onclick = closeDlg;
    document.getElementById('ae-dlg-yes').onclick = () => {
      closeDlg();
      const newBtn = [...document.querySelectorAll('button')].find(b => /new chat/i.test(b.textContent || b.title || ''));
      if (newBtn) { newBtn.click(); showToast('Conversation cleared'); }
      else { location.reload(); }
    };
  };

  document.getElementById('ae-m-studio').onclick = () => {
    closeMenu();
    const s = document.getElementById('ae-studio-btn');
    if (s) s.click();
  };
  document.getElementById('ae-m-auto').onclick = () => {
    closeMenu();
    if (window.AetherAutopilot?.open) window.AetherAutopilot.open();
  };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeMenu(); closeDlg(); } });
})();
