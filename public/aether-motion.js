(() => {
  'use strict';
  if (window.__aetherMotionLoaded) return;
  window.__aetherMotionLoaded = true;

  const style = document.createElement('style');
  style.textContent = `
    /* 1. Razor-thin top progress beam */
    #ae-top-beam {
      position: fixed; top: 0; left: 0; height: 2px; width: 100%;
      z-index: 10000; pointer-events: none; opacity: 0;
      background: linear-gradient(90deg, transparent, #22d3ee, #8b5cf6, #a855f7, transparent);
      background-size: 200% 100%;
      transition: opacity .22s ease;
    }
    #ae-top-beam.active {
      opacity: 1;
      animation: aeBeamSlide 1.2s linear infinite;
    }
    @keyframes aeBeamSlide {
      from { background-position: 200% 0; }
      to { background-position: -200% 0; }
    }

    /* 2. Soft native tap ripple */
    .ae-ripple {
      position: fixed; border-radius: 999px; pointer-events: none;
      z-index: 9999; width: 14px; height: 14px;
      background: radial-gradient(circle, rgba(255,255,255,0.28) 0%, transparent 72%);
      transform: translate(-50%, -50%) scale(1);
      animation: aeRippleOut 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    @keyframes aeRippleOut {
      to { transform: translate(-50%, -50%) scale(6.5); opacity: 0; }
    }

    /* 3. Spring-eased entrance for all Aether overlays */
    #ae-council-ov.open > div,
    #ae-diag-ov.open > div,
    #ae-wi-ov.open > div,
    #ae-scan-ov.open > div,
    #ae-studio-modal.open > div,
    #ae-uni-ov.open > div,
    #ae-clean-dialog.open > div {
      animation: aeSheetSpring 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    @keyframes aeSheetSpring {
      from { opacity: 0; transform: translateY(14px) scale(0.975); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    /* 4. Subtle breathing glow on focused chat input */
    @keyframes aeFocusBreath {
      0%, 100% { box-shadow: 0 12px 36px rgba(0,0,0,0.48), 0 0 0 2px rgba(34,211,238,0.14); }
      50% { box-shadow: 0 14px 42px rgba(0,0,0,0.52), 0 0 0 3px rgba(139,92,246,0.20); }
    }
    .composer-inner:focus-within, .input-box:focus-within, .input-container:focus-within, form:has(textarea):focus-within {
      animation: aeFocusBreath 3.2s ease-in-out infinite !important;
    }

    @media (prefers-reduced-motion: reduce) {
      #ae-top-beam.active, .ae-ripple,
      #ae-council-ov.open > div, #ae-diag-ov.open > div,
      #ae-wi-ov.open > div, #ae-scan-ov.open > div,
      .composer-inner:focus-within, form:has(textarea):focus-within {
        animation: none !important;
      }
    }
  `;
  document.head.appendChild(style);

  const beam = document.createElement('div');
  beam.id = 'ae-top-beam';
  document.body.appendChild(beam);

  // Soft ripple on button / menu taps
  document.addEventListener('pointerdown', (e) => {
    const t = e.target.closest?.('button, .ae-menu-item, .ae-sl-item');
    if (!t) return;
    const r = document.createElement('span');
    r.className = 'ae-ripple';
    r.style.left = e.clientX + 'px';
    r.style.top = e.clientY + 'px';
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 440);
  }, { passive: true });

  // Drive top beam automatically on /api/chat requests
  let inflight = 0;
  const origFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : (input?.url || '');
    const track = url.includes('/api/chat');
    if (track) { inflight += 1; beam.classList.add('active'); }
    try {
      const res = await origFetch(input, init);
      return res;
    } finally {
      if (track) {
        inflight = Math.max(0, inflight - 1);
        if (inflight === 0) setTimeout(() => { if (inflight === 0) beam.classList.remove('active'); }, 220);
      }
    }
  };
})();
