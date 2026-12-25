/* Aether Reply Tools v1 — Read Aloud + Export Chat (.md) + Stop Generating (₹0) */
(function () {
  if (window.__aeReplyToolsLoaded) return;
  window.__aeReplyToolsLoaded = true;

  let activeController = null;
  let speakingBtn = null;

  const style = document.createElement('style');
  style.textContent = `
    #ae-export-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 9px 12px;
      border-radius: 10px;
      border: 1px solid rgba(167, 139, 250, 0.20);
      background: rgba(139, 92, 246, 0.08);
      color: #ede9fe;
      font-size: 13px;
      font-weight: 500;
      font-family: inherit;
      cursor: pointer;
      margin-bottom: 6px;
      transition: background 0.16s ease, border-color 0.16s ease;
    }
    #ae-export-btn:hover {
      background: rgba(139, 92, 246, 0.18);
      border-color: rgba(167, 139, 250, 0.48);
    }
    #ae-stop-pill {
      position: fixed;
      left: 50%;
      bottom: 108px;
      transform: translateX(-50%) translateY(10px);
      z-index: 9990;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 8px 16px;
      border-radius: 999px;
      border: 1px solid rgba(248, 113, 113, 0.45);
      background: rgba(20, 10, 30, 0.94);
      backdrop-filter: blur(10px);
      color: #fee2e2;
      font-size: 12.5px;
      font-weight: 600;
      font-family: inherit;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
      cursor: pointer;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.18s ease, transform 0.18s ease;
    }
    #ae-stop-pill.show {
      opacity: 1;
      pointer-events: auto;
      transform: translateX(-50%) translateY(0);
    }
    #ae-stop-pill:hover {
      border-color: rgba(248, 113, 113, 0.85);
      background: rgba(45, 12, 24, 0.96);
    }
    .ae-tts-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      margin-top: 6px;
      padding: 4px 9px;
      border-radius: 999px;
      border: 1px solid rgba(167, 139, 250, 0.25);
      background: rgba(139, 92, 246, 0.08);
      color: rgba(221, 214, 254, 0.86);
      font-size: 11px;
      font-family: inherit;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .ae-tts-btn:hover {
      background: rgba(139, 92, 246, 0.20);
      border-color: rgba(167, 139, 250, 0.55);
    }
    .ae-tts-btn.speaking {
      border-color: rgba(52, 211, 153, 0.65);
      background: rgba(16, 185, 129, 0.16);
      color: #d1fae5;
    }
  `;
  document.head.appendChild(style);

  const stopPill = document.createElement('button');
  stopPill.type = 'button';
  stopPill.id = 'ae-stop-pill';
  stopPill.setAttribute('aria-label', 'Stop generating');
  stopPill.innerHTML = '<svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><rect x="1" y="1" width="10" height="10" rx="2"/></svg><span>Stop generating</span>';
  stopPill.addEventListener('click', () => {
    if (activeController) {
      try { activeController.abort(); } catch (_) {}
      activeController = null;
    }
    stopPill.classList.remove('show');
  });
  document.body.appendChild(stopPill);

  function stopSpeech() {
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    if (speakingBtn) {
      speakingBtn.classList.remove('speaking');
      speakingBtn.innerHTML = iconSpeak + '<span>Read</span>';
      speakingBtn = null;
    }
  }

  const iconSpeak = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
  const iconStop = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';

  function isUserMsg(el) {
    const role = (el.getAttribute && (el.getAttribute('data-role') || '')).toLowerCase();
    const cls = String(el.className || '').toLowerCase();
    return role === 'user' || /\buser\b/.test(cls);
  }

  function cleanText(el) {
    const clone = el.cloneNode(true);
    clone.querySelectorAll('.ae-tts-btn, button, script, style').forEach(n => n.remove());
    return (clone.innerText || clone.textContent || '').trim();
  }

  function attachReadButtons() {
    const list = document.getElementById('messagesList');
    if (!list) return;
    Array.from(list.children).forEach(msg => {
      if (msg.nodeType !== 1 || isUserMsg(msg)) return;
      if (msg.querySelector('.ae-tts-btn')) return;
      const text = cleanText(msg);
      if (text.length < 25) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ae-tts-btn';
      btn.innerHTML = iconSpeak + '<span>Read</span>';
      btn.addEventListener('click', () => {
        if (!('speechSynthesis' in window)) return;
        if (speakingBtn === btn) {
          stopSpeech();
          return;
        }
        stopSpeech();
        const t = cleanText(msg);
        if (!t) return;
        const utter = new SpeechSynthesisUtterance(t);
        utter.rate = 1.02;
        utter.onend = () => stopSpeech();
        utter.onerror = () => stopSpeech();
        speakingBtn = btn;
        btn.classList.add('speaking');
        btn.innerHTML = iconStop + '<span>Stop</span>';
        window.speechSynthesis.speak(utter);
      });
      msg.appendChild(btn);
    });
  }

  function exportChatMd() {
    const list = document.getElementById('messagesList');
    if (!list) return;
    const rows = Array.from(list.children).filter(el => el.nodeType === 1);
    if (!rows.length) {
      alert('No messages to export yet.');
      return;
    }
    const date = new Date().toISOString().slice(0, 10);
    let md = '# Aether AI Chat (' + date + ')\n\n';
    rows.forEach(el => {
      const role = isUserMsg(el) ? 'You' : 'Aether AI';
      const body = cleanText(el);
      if (body) md += '## ' + role + '\n\n' + body + '\n\n';
    });
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aether-chat-' + date + '.md';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function mountUI() {
    const footer = document.querySelector('.sidebar-footer');
    if (footer && !document.getElementById('ae-export-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'ae-export-btn';
      btn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg><span>Export Chat (.md)</span>';
      btn.addEventListener('click', exportChatMd);
      const anchor = document.getElementById('ae-mem-btn') || document.getElementById('openSettingsSidebarBtn');
      if (anchor && anchor.parentNode === footer) {
        footer.insertBefore(btn, anchor);
      } else {
        footer.prepend(btn);
      }
    }
    attachReadButtons();
  }

  // Wrap fetch to support Stop Generating cleanly alongside doc-reader & memory wrappers
  const prevFetch = window.fetch;
  if (typeof prevFetch === 'function' && !prevFetch.__aeStopWrapped) {
    const wrapped = function (resource, init) {
      const url = typeof resource === 'string' ? resource : (resource && resource.url) || '';
      const isChatPost = url.includes('/api/') && init && (!init.method || init.method.toUpperCase() === 'POST') && typeof init.body === 'string' && !url.includes('report-bug');
      if (!isChatPost || init.signal) {
        return prevFetch.call(this, resource, init);
      }
      const ctrl = new AbortController();
      activeController = ctrl;
      stopPill.classList.add('show');
      const nextInit = Object.assign({}, init, { signal: ctrl.signal });
      return prevFetch.call(this, resource, nextInit).finally(() => {
        if (activeController === ctrl) {
          activeController = null;
          stopPill.classList.remove('show');
        }
      });
    };
    wrapped.__aeStopWrapped = true;
    window.fetch = wrapped;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountUI);
  } else {
    mountUI();
  }
  const mo = new MutationObserver(mountUI);
  mo.observe(document.documentElement, { childList: true, subtree: true });
})();
