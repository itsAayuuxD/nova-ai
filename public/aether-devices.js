(() => {
  'use strict';
  if (window.__aetherDevicesLoaded) return;
  window.__aetherDevicesLoaded = true;

  const isStandalone = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
  const isMobile = /Android|iPhone|iPad|iPod/i.test(ua);
  const DISMISS_KEY = 'aether_install_dismissed_v1';

  // Ensure crisp iOS full-screen meta tags
  const ensureMeta = (name, content) => {
    if (document.querySelector(`meta[name="${name}"]`)) return;
    const m = document.createElement('meta');
    m.name = name; m.content = content;
    document.head.appendChild(m);
  };
  ensureMeta('apple-mobile-web-app-capable', 'yes');
  ensureMeta('mobile-web-app-capable', 'yes');
  ensureMeta('apple-mobile-web-app-status-bar-style', 'black-translucent');
  ensureMeta('apple-mobile-web-app-title', 'Aether AI');

  // Desktop wide-screen reading layout + install UI
  const style = document.createElement('style');
  style.textContent = `
    @media (min-width: 900px) {
      main, #chatContainer, .chat-messages, .messages {
        max-width: 840px !important;
        margin-left: auto !important;
        margin-right: auto !important;
      }
      .composer-inner, .input-box, .input-container, form:has(textarea) {
        max-width: 820px !important;
        margin-left: auto !important;
        margin-right: auto !important;
      }
    }
    #ae-install-pill {
      position: fixed; top: 14px; left: 50%; transform: translateX(-50%);
      z-index: 9978; display: none; align-items: center; gap: 10px;
      padding: 8px 14px; border-radius: 999px;
      background: rgba(11, 16, 30, 0.92); backdrop-filter: blur(18px);
      border: 1px solid rgba(110, 231, 255, 0.34);
      color: #eef6ff; font: 600 12.5px/1 system-ui, sans-serif;
      box-shadow: 0 12px 32px rgba(0,0,0,0.5);
    }
    #ae-install-pill.show { display: flex; }
    #ae-install-pill button.go {
      background: linear-gradient(135deg, #22d3ee, #8b5cf6);
      color: #050814; border: 0; border-radius: 999px;
      padding: 6px 12px; font-weight: 700; font-size: 12px; cursor: pointer;
    }
    #ae-install-pill button.x {
      background: transparent; border: 0; color: #94a3b8;
      font-size: 16px; line-height: 1; cursor: pointer; padding: 0 2px;
    }
    #ae-ios-sheet {
      position: fixed; inset: 0; z-index: 9996; display: none;
      background: rgba(3, 5, 12, 0.76); backdrop-filter: blur(10px);
      align-items: flex-end; justify-content: center; padding: 14px;
    }
    #ae-ios-sheet.open { display: flex; }
    .ae-ios-card {
      width: 100%; max-width: 400px; background: #0c1224;
      border: 1px solid rgba(255,255,255,0.14); border-radius: 22px;
      padding: 20px; color: #eef2ff; font-family: system-ui, -apple-system, sans-serif;
      box-shadow: 0 24px 60px rgba(0,0,0,0.68);
    }
    .ae-ios-card h3 { margin: 0 0 8px; font-size: 17px; display: flex; align-items: center; gap: 10px; }
    .ae-ios-card h3 img { width: 32px; height: 32px; border-radius: 8px; }
    .ae-ios-card ol { margin: 12px 0 16px; padding-left: 20px; color: #cbd5e1; font-size: 13.5px; line-height: 1.65; }
    .ae-ios-card button {
      width: 100%; padding: 11px; border-radius: 12px; border: 0;
      background: linear-gradient(135deg, #22d3ee, #8b5cf6);
      color: #050814; font-weight: 700; font-size: 13.5px; cursor: pointer;
    }
  `;
  document.head.appendChild(style);

  // Desktop keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      const box = document.querySelector('textarea, input[type="text"]');
      if (box) { e.preventDefault(); box.focus(); }
    }
    if (e.key === 'Escape') {
      document.querySelectorAll('#ae-ios-sheet.open, #ae-auto-modal.open, #ae-studio-modal.open')
        .forEach(el => el.classList.remove('open'));
    }
  });

  if (isStandalone) return;

  const pill = document.createElement('div');
  pill.id = 'ae-install-pill';
  const label = isIOS ? 'Install on iPhone' : (!isMobile ? 'Get Desktop App' : 'Install Aether');
  pill.innerHTML = `<span id="ae-inst-txt">${label}</span><button class="go" id="ae-inst-go">Install</button><button class="x" id="ae-inst-x" aria-label="Dismiss">×</button>`;
  document.body.appendChild(pill);

  const iosSheet = document.createElement('div');
  iosSheet.id = 'ae-ios-sheet';
  iosSheet.innerHTML = `
    <div class="ae-ios-card">
      <h3><img src="/aether-192.png?v=2" alt="Aether">Add Aether to iPhone</h3>
      <ol>
        <li>Tap the <b>Share</b> icon at the bottom of Safari.</li>
        <li>Scroll down and tap <b>Add to Home Screen</b>.</li>
        <li>Tap <b>Add</b> — Aether launches full-screen like a native app.</li>
      </ol>
      <button id="ae-ios-done">Got it</button>
    </div>`;
  document.body.appendChild(iosSheet);

  document.getElementById('ae-ios-done').onclick = () => iosSheet.classList.remove('open');
  iosSheet.onclick = (e) => { if (e.target === iosSheet) iosSheet.classList.remove('open'); };
  document.getElementById('ae-inst-x').onclick = () => {
    pill.classList.remove('show');
    try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch {}
  };

  let deferredPrompt = null;
  const showIfAllowed = () => {
    try { if (sessionStorage.getItem(DISMISS_KEY) === '1') return; } catch {}
    pill.classList.add('show');
  };

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    showIfAllowed();
  });

  if (isIOS) setTimeout(showIfAllowed, 1800);

  document.getElementById('ae-inst-go').onclick = async () => {
    if (isIOS) {
      iosSheet.classList.add('open');
      return;
    }
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (outcome === 'accepted') pill.classList.remove('show');
    }
  };

  window.addEventListener('appinstalled', () => pill.classList.remove('show'));
})();
