/* Vexel Install Banner v1 — Official PWA beforeinstallprompt toast (zero MutationObserver) */
(function () {
  if (window.__vxInstallBanner) return;
  window.__vxInstallBanner = true;

  const isStandalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
    || window.navigator.standalone === true;
  if (isStandalone) return;
  try { if (localStorage.getItem('vx_install_dismissed') === '1') return; } catch (_) {}

  let deferred = null;

  const style = document.createElement('style');
  style.textContent = `
    #vx-install-bar {
      position: fixed;
      left: 50%;
      bottom: 16px;
      transform: translateX(-50%) translateY(120px);
      z-index: 9990;
      width: calc(100% - 28px);
      max-width: 420px;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 11px 12px 11px 14px;
      border-radius: 18px;
      background: rgba(18, 11, 40, 0.94);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(196, 181, 253, 0.35);
      box-shadow: 0 18px 46px rgba(0, 0, 0, 0.65), 0 0 24px rgba(139, 92, 246, 0.25);
      color: #f5f3ff;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease;
      opacity: 0;
      pointer-events: none;
    }
    #vx-install-bar.show {
      transform: translateX(-50%) translateY(0);
      opacity: 1;
      pointer-events: auto;
    }
    #vx-inst-ico {
      width: 38px;
      height: 38px;
      border-radius: 11px;
      flex-shrink: 0;
      object-fit: cover;
    }
    .vx-inst-txt { flex: 1; min-width: 0; }
    .vx-inst-t { font-size: 13.5px; font-weight: 700; line-height: 1.2; }
    .vx-inst-s { font-size: 11.5px; color: rgba(221, 214, 254, 0.72); margin-top: 2px; }
    #vx-inst-go {
      padding: 8px 14px;
      border-radius: 999px;
      border: none;
      background: linear-gradient(135deg, #7c3aed, #6366f1);
      color: #fff;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    #vx-inst-x {
      border: none;
      background: transparent;
      color: rgba(221, 214, 254, 0.7);
      font-size: 18px;
      cursor: pointer;
      padding: 2px 4px;
      line-height: 1;
    }
  `;
  document.head.appendChild(style);

  const bar = document.createElement('div');
  bar.id = 'vx-install-bar';
  bar.innerHTML = '<img id="vx-inst-ico" src="/aether-192.png" alt="Vexel" /><div class="vx-inst-txt"><div class="vx-inst-t">Install Vexel</div><div class="vx-inst-s">Add to home screen — fast &amp; free</div></div><button type="button" id="vx-inst-go">Install</button><button type="button" id="vx-inst-x" aria-label="Dismiss">×</button>';
  document.body.appendChild(bar);

  bar.querySelector('#vx-inst-x').addEventListener('click', () => {
    bar.classList.remove('show');
    try { localStorage.setItem('vx_install_dismissed', '1'); } catch (_) {}
  });

  bar.querySelector('#vx-inst-go').addEventListener('click', async () => {
    if (!deferred) return;
    bar.classList.remove('show');
    try {
      deferred.prompt();
      await deferred.userChoice;
    } catch (_) {}
    deferred = null;
  });

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    setTimeout(() => bar.classList.add('show'), 1400);
  });

  window.addEventListener('appinstalled', () => {
    bar.classList.remove('show');
    deferred = null;
  });
})();
