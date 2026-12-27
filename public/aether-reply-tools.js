/* Vexel Reply Tools v2 — Clean floating Stop Generating pill only */
(function () {
  if (window.__aeReplyToolsLoaded) return;
  window.__aeReplyToolsLoaded = true;
  let activeController = null;

  const style = document.createElement('style');
  style.textContent = `
    #ae-stop-pill {
      position: fixed; left: 50%; bottom: 108px;
      transform: translateX(-50%) translateY(10px); z-index: 9990;
      display: inline-flex; align-items: center; gap: 7px;
      padding: 8px 16px; border-radius: 999px;
      border: 1px solid rgba(248,113,113,0.45);
      background: rgba(20,10,30,0.94); backdrop-filter: blur(10px);
      color: #fee2e2; font-size: 12.5px; font-weight: 600; font-family: inherit;
      box-shadow: 0 10px 28px rgba(0,0,0,0.55); cursor: pointer;
      opacity: 0; pointer-events: none; transition: opacity 0.18s ease, transform 0.18s ease;
    }
    #ae-stop-pill.show { opacity: 1; pointer-events: auto; transform: translateX(-50%) translateY(0); }
    .ae-tts-btn, #ae-export-btn, #ae-mem-btn, #vx-auth-btn { display: none !important; }
  `;
  document.head.appendChild(style);

  const stopPill = document.createElement('button');
  stopPill.type = 'button'; stopPill.id = 'ae-stop-pill';
  stopPill.innerHTML = '<svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><rect x="1" y="1" width="10" height="10" rx="2"/></svg><span>Stop generating</span>';
  stopPill.addEventListener('click', () => {
    if (activeController) { try { activeController.abort(); } catch (_) {} activeController = null; }
    stopPill.classList.remove('show');
  });
  document.body.appendChild(stopPill);

  const prevFetch = window.fetch;
  if (typeof prevFetch === 'function' && !prevFetch.__aeStopWrapped) {
    const wrapped = function (resource, init) {
      const url = typeof resource === 'string' ? resource : (resource && resource.url) || '';
      const isChatPost = url.includes('/api/') && init && (!init.method || init.method.toUpperCase() === 'POST') && typeof init.body === 'string' && !url.includes('report-bug');
      if (!isChatPost || init.signal) return prevFetch.call(this, resource, init);
      const ctrl = new AbortController();
      activeController = ctrl;
      stopPill.classList.add('show');
      return prevFetch.call(this, resource, Object.assign({}, init, { signal: ctrl.signal })).finally(() => {
        if (activeController === ctrl) { activeController = null; stopPill.classList.remove('show'); }
      });
    };
    wrapped.__aeStopWrapped = true;
    window.fetch = wrapped;
  }
})();
