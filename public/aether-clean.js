(() => {
  'use strict';
  if (window.__aetherCleanLoaded) return;
  window.__aetherCleanLoaded = true;

  // Hide scattered floating pills/buttons — keep everything inside 1 clean menu
  const style = document.createElement('style');
  style.textContent = `
    #ae-auto-btn,
    #ae-studio-btn,
    #ae-install-pill {
      display: none !important;
      visibility: hidden !important;
      pointer-events: none !important;
    }

    /* Single calm top-right menu button (ChatGPT style) */
    #ae-menu-trigger {
      position: fixed;
      top: 12px;
      right: 12px;
      z-index: 9988;
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: rgba(14, 18, 30, 0.84);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #e2e8f0;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.32);
      transition: background 0.15s ease, transform 0.12s ease;
    }
    #ae-menu-trigger:active { transform: scale(0.94); }
    body.ae-zen #ae-menu-trigger { opacity: 0.25; }

    /* Clean popover menu */
    #ae-menu-backdrop {
      position: fixed;
      inset: 0;
      z-index: 9989;
      display: none;
    }
    #ae-menu-backdrop.open { display: block; }

    #ae-menu-pop {
      position: fixed;
      top: 56px;
      right: 12px;
      z-index: 9991;
      width: 228px;
      padding: 6px;
      border-radius: 14px;
      background: rgba(13, 16, 26, 0.96);
      backdrop-filter: blur(22px);
      -webkit-backdrop-filter: blur(22px);
      border: 1px solid rgba(255, 255, 255, 0.12);
      box-shadow: 0 18px 48px rgba(0, 0, 0, 0.62);
      display: none;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
    }
    #ae-menu-pop.open { display: block; }

    .ae-menu-label {
      padding: 6px 10px 4px;
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #64748b;
    }
    .ae-menu-item {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 9px 10px;
      border: 0;
      border-radius: 9px;
      background: transparent;
      color: #e2e8f0;
      font-size: 13px;
      font-weight: 500;
      text-align: left;
      cursor: pointer;
      transition: background 0.12s ease;
    }
    .ae-menu-item:hover, .ae-menu-item:active {
      background: rgba(255, 255, 255, 0.08);
    }
    .ae-menu-item svg { color: #94a3b8; flex-shrink: 0; }
    .ae-menu-sep {
      height: 1px;
      background: rgba(255, 255, 255, 0.08);
      margin: 5px 8px;
    }
    .ae-menu-item span.sub {
      margin-left: auto;
      font-size: 11px;
      color: #64748b;
    }
  `;
  document.head.appendChild(style);

  const btn = document.createElement('button');
  btn.id = 'ae-menu-trigger';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Aether Menu');
  btn.innerHTML = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="14" y2="17"/></svg>`;

  const backdrop = document.createElement('div');
  backdrop.id = 'ae-menu-backdrop';

  const pop = document.createElement('div');
  pop.id = 'ae-menu-pop';
  pop.innerHTML = `
    <div class="ae-menu-label">Aether</div>
    <button class="ae-menu-item" id="ae-m-studio">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
      Studio <span class="sub">Themes & Code</span>
    </button>
    <button class="ae-menu-item" id="ae-m-auto">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
      Autopilot <span class="sub">Actions</span>
    </button>
    <div class="ae-menu-sep"></div>
    <button class="ae-menu-item" id="ae-m-zen">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/></svg>
      Focus Mode
    </button>
    <button class="ae-menu-item" id="ae-m-home">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>
      Website
    </button>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(backdrop);
  document.body.appendChild(pop);

  const close = () => { pop.classList.remove('open'); backdrop.classList.remove('open'); };
  btn.onclick = () => {
    const open = !pop.classList.contains('open');
    pop.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
  };
  backdrop.onclick = close;

  document.getElementById('ae-m-studio').onclick = () => {
    close();
    const s = document.getElementById('ae-studio-btn');
    if (s) s.click();
  };
  document.getElementById('ae-m-auto').onclick = () => {
    close();
    if (window.AetherAutopilot?.open) window.AetherAutopilot.open();
  };
  document.getElementById('ae-m-zen').onclick = () => {
    close();
    document.body.classList.toggle('ae-zen');
  };
  document.getElementById('ae-m-home').onclick = () => {
    location.href = '/';
  };

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
})();
