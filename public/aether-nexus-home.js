(() => {
  'use strict';
  if (window.__aetherNexusLoaded) return;
  window.__aetherNexusLoaded = true;

  const style = document.createElement('style');
  style.textContent = `
    #ae-nexus-home {
      position: fixed;
      inset: 56px 0 110px 0;
      z-index: 40;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
      text-align: center;
      pointer-events: none;
      background:
        radial-gradient(58% 48% at 50% 42%, rgba(56, 189, 248, 0.14), transparent 72%),
        radial-gradient(46% 38% at 56% 38%, rgba(139, 92, 246, 0.16), transparent 70%);
      transition: opacity 0.28s ease, transform 0.28s ease;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif;
    }
    #ae-nexus-home.hidden {
      opacity: 0;
      transform: translateY(-8px) scale(0.98);
      pointer-events: none !important;
    }
    #ae-nexus-home > * { pointer-events: auto; }
    #ae-nexus-home.hidden > * { pointer-events: none; }

    /* Fluid layered intelligence orb (GPU-only) */
    .ae-nx-orb {
      position: relative;
      width: 126px;
      height: 126px;
      border-radius: 999px;
      margin-bottom: 24px;
      cursor: pointer;
      background: radial-gradient(circle at 38% 32%, #0d1633 0%, #050916 74%);
      box-shadow:
        0 0 56px rgba(56, 189, 248, 0.28),
        0 0 90px rgba(139, 92, 246, 0.22),
        inset 0 0 28px rgba(103, 232, 249, 0.26);
      overflow: hidden;
    }
    .ae-nx-orb::before, .ae-nx-orb::after {
      content: "";
      position: absolute;
      inset: -18%;
      border-radius: 42% 58% 52% 48% / 48% 42% 58% 52%;
      filter: blur(8px);
      mix-blend-mode: screen;
    }
    .ae-nx-orb::before {
      background: conic-gradient(from 0deg, transparent 10%, rgba(34,211,238,0.85) 32%, transparent 55%, rgba(129,140,248,0.75) 78%, transparent);
      animation: aeNxSpin 7.5s linear infinite;
    }
    .ae-nx-orb::after {
      background: conic-gradient(from 180deg, transparent 15%, rgba(168,85,247,0.82) 38%, transparent 62%, rgba(56,189,248,0.72) 86%, transparent);
      animation: aeNxSpinRev 10.5s linear infinite;
    }
    .ae-nx-ring {
      position: absolute;
      inset: 7px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: inset 0 0 18px rgba(167, 139, 250, 0.28);
      pointer-events: none;
    }
    @keyframes aeNxSpin { to { transform: rotate(360deg); } }
    @keyframes aeNxSpinRev { to { transform: rotate(-360deg); } }

    .ae-nx-title {
      margin: 0 0 8px;
      font-size: clamp(24px, 6vw, 34px);
      font-weight: 700;
      letter-spacing: -0.025em;
      background: linear-gradient(180deg, #ffffff 0%, #c7d2fe 58%, #93c5fd 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .ae-nx-sub {
      margin: 0 0 22px;
      font-size: 13.5px;
      color: #94a3b8;
      max-width: 300px;
      line-height: 1.45;
    }
    .ae-nx-pills {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 8px;
      max-width: 380px;
    }
    .ae-nx-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 8px 14px;
      border-radius: 999px;
      background: rgba(13, 19, 38, 0.78);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(148, 163, 184, 0.22);
      color: #e2e8f0;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
      transition: border-color 0.16s ease, background 0.16s ease, transform 0.12s ease;
    }
    .ae-nx-pill:hover, .ae-nx-pill:active {
      border-color: rgba(103, 232, 249, 0.55);
      background: rgba(30, 41, 74, 0.72);
      transform: scale(0.96);
    }
    .ae-nx-pill svg { color: #93c5fd; flex-shrink: 0; }
  `;
  document.head.appendChild(style);

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const home = document.createElement('section');
  home.id = 'ae-nexus-home';
  home.innerHTML = `
    <div class="ae-nx-orb" id="ae-nx-orb" title="Start Live Voice">
      <div class="ae-nx-ring"></div>
    </div>
    <h1 class="ae-nx-title">${greet}, Aayuxd</h1>
    <p class="ae-nx-sub">What would you like to build, analyze, or explore?</p>
    <div class="ae-nx-pills">
      <button class="ae-nx-pill" data-act="coding">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
        Coding
      </button>
      <button class="ae-nx-pill" data-act="study">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
        Study
      </button>
      <button class="ae-nx-pill" data-act="research">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        Research
      </button>
      <button class="ae-nx-pill" data-act="council">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="7" r="3"/><circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/></svg>
        Council
      </button>
      <button class="ae-nx-pill" data-act="voice">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>
        Live Voice
      </button>
    </div>
  `;
  document.body.appendChild(home);

  document.getElementById('ae-nx-orb').onclick = () => window.AetherVoice?.open();

  home.querySelectorAll('.ae-nx-pill').forEach(p => p.onclick = () => {
    const act = p.dataset.act;
    const input = document.querySelector('textarea, input[type="text"]');
    if (act === 'council') return window.AetherCouncil?.open();
    if (act === 'voice') return window.AetherVoice?.open();
    if (window.AetherModes?.set) window.AetherModes.set(act);
    if (input) {
      input.placeholder = `Ask Aether in ${act[0].toUpperCase() + act.slice(1)} mode...`;
      input.focus();
    }
  });

  // Hide automatically when any real chat message appears
  const syncVisibility = () => {
    const hasMsg = document.querySelectorAll('.message, .msg, .chat-msg, [data-role="user"], [data-role="assistant"]').length > 0;
    home.classList.toggle('hidden', hasMsg);
  };
  syncVisibility();
  setInterval(syncVisibility, 450);
})();
