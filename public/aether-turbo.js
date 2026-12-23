(() => {
  'use strict';
  if (window.__aetherTurboLoaded) return;
  window.__aetherTurboLoaded = true;

  // Prevent unhandled async blips from freezing the UI
  window.addEventListener('unhandledrejection', (e) => {
    if (e.reason?.name === 'AbortError') e.preventDefault();
  });

  // 60fps Android GPU performance tuning
  const style = document.createElement('style');
  style.textContent = `
    html, body {
      overscroll-behavior-y: contain;
      -webkit-overflow-scrolling: touch;
    }
    /* Skip off-screen paint work on long conversations */
    .message, .msg, .chat-msg {
      content-visibility: auto;
      contain-intrinsic-size: auto 96px;
    }
    /* Keep mobile GPU cool by capping blur cost */
    @media (max-width: 768px) {
      header, .app-header, .chat-header, .topbar,
      .composer-inner, .input-box, .input-container, form:has(textarea) {
        backdrop-filter: blur(12px) saturate(135%) !important;
        -webkit-backdrop-filter: blur(12px) saturate(135%) !important;
      }
      body::before {
        opacity: 0.75;
      }
    }
    /* Prevent accidental horizontal wobble on phones */
    body { overflow-x: hidden; }
  `;
  document.head.appendChild(style);
})();
