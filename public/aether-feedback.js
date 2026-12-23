(() => {
  'use strict';
  if (window.__aetherFeedbackLoaded) return;
  window.__aetherFeedbackLoaded = true;
  const TO_EMAIL = 'itsaayuxd9@gmail.com';

  const style = document.createElement('style');
  style.textContent = `
    #ae-fb-overlay {
      position: fixed; inset: 0; z-index: 9997; display: none;
      background: rgba(0,0,0,0.62); backdrop-filter: blur(6px);
      align-items: flex-end; justify-content: center;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
    }
    #ae-fb-overlay.open { display: flex; }
    .ae-fb-sheet {
      width: 100%; max-width: 480px; background: #141519;
      border-top-left-radius: 26px; border-top-right-radius: 26px;
      border: 1px solid rgba(255,255,255,0.09); border-bottom: 0;
      color: #f3f4f6; padding: 14px 20px 26px;
      box-shadow: 0 -16px 50px rgba(0,0,0,0.7);
      animation: aeFbUp .2s ease-out;
    }
    @keyframes aeFbUp { from { transform: translateY(32px); opacity: .6; } to { transform: none; opacity: 1; } }
    .ae-fb-head { display: flex; align-items: center; gap: 14px; padding-bottom: 14px; border-bottom: 1px solid rgba(255,255,255,0.08); }
    .ae-fb-x { background: transparent; border: 0; color: #e5e7eb; font-size: 22px; line-height: 1; cursor: pointer; padding: 4px; }
    .ae-fb-head h3 { margin: 0; font-size: 18px; font-weight: 500; }
    .ae-fb-body { padding-top: 18px; }
    .ae-fb-badge { display: inline-block; padding: 6px 12px; border-radius: 8px; background: #22242c; font-size: 13px; color: #e5e7eb; margin-bottom: 18px; }
    .ae-fb-steps { display: flex; align-items: flex-start; justify-content: space-between; text-align: center; gap: 8px; margin-bottom: 22px; }
    .ae-fb-step { flex: 1; font-size: 12.5px; color: #d1d5db; }
    .ae-fb-step svg { display: block; margin: 0 auto 8px; color: #d1d5db; }
    .ae-fb-line { width: 22px; height: 1px; background: rgba(255,255,255,0.22); margin-top: 11px; flex-shrink: 0; }
    .ae-fb-legal { font-size: 13px; color: #cbd5e1; line-height: 1.55; margin: 0 0 14px; }
    .ae-fb-legal a { color: #a8c7fa; text-decoration: underline; }
    .ae-fb-check { display: flex; align-items: center; gap: 10px; font-size: 13px; color: #cbd5e1; margin-bottom: 20px; cursor: pointer; }
    .ae-fb-cta { width: 100%; border: 0; border-radius: 999px; padding: 13px; background: #a8c7fa; color: #062e6f; font-size: 15px; font-weight: 600; cursor: pointer; }
    .ae-fb-warn { display: inline-block; font-size: 13px; color: #cbd5e1; text-decoration: underline; margin-bottom: 14px; }
    .ae-fb-ta {
      width: 100%; min-height: 120px; box-sizing: border-box;
      background: transparent; border: 0; border-top: 1px solid rgba(255,255,255,0.12);
      padding: 14px 2px; color: #f8fafc; font-size: 15px; outline: none; resize: none;
    }
    .ae-fb-foot { display: flex; align-items: center; justify-content: space-between; margin-top: 8px; }
    .ae-fb-mic {
      display: flex; align-items: center; gap: 8px;
      padding: 9px 14px; border-radius: 999px;
      background: transparent; border: 1px solid rgba(255,255,255,0.24);
      color: #f3f4f6; font-size: 13.5px; cursor: pointer;
    }
    .ae-fb-mic.rec { border-color: #ef4444; color: #fca5a5; }
    .ae-fb-send {
      width: 40px; height: 40px; border-radius: 999px; border: 0;
      background: #a8c7fa; color: #062e6f;
      display: flex; align-items: center; justify-content: center; cursor: pointer;
    }
  `;
  document.head.appendChild(style);

  const ov = document.createElement('div');
  ov.id = 'ae-fb-overlay';
  ov.innerHTML = `<div class="ae-fb-sheet" id="ae-fb-sheet"></div>`;
  document.body.appendChild(ov);
  const sheet = document.getElementById('ae-fb-sheet');
  const close = () => ov.classList.remove('open');
  ov.onclick = (e) => { if (e.target === ov) close(); };

  let includeSys = true;

  const showStep1 = () => {
    sheet.innerHTML = `
      <div class="ae-fb-head">
        <button class="ae-fb-x" id="ae-fb-x">×</button>
        <h3>Send feedback to Aether AI</h3>
      </div>
      <div class="ae-fb-body">
        <div class="ae-fb-badge">Welcome</div>
        <div class="ae-fb-steps">
          <div class="ae-fb-step">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            Describe your issue
          </div>
          <div class="ae-fb-line"></div>
          <div class="ae-fb-step">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="6" y="2" width="12" height="20" rx="2"/><line x1="9" y1="10" x2="15" y2="10"/></svg>
            Optional system info
          </div>
          <div class="ae-fb-line"></div>
          <div class="ae-fb-step">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            Send to Aayuxd
          </div>
        </div>
        <p class="ae-fb-legal">
          Feedback is emailed to <b>${TO_EMAIL}</b>, subject to our <a href="/privacy.html" target="_blank">Privacy Policy</a> and <a href="/terms.html" target="_blank">Terms of Service</a>. Go to <a href="/legal.html" target="_blank">Legal Help</a> to report illegal content.
        </p>
        <label class="ae-fb-check"><input type="checkbox" id="ae-fb-sys" ${includeSys ? 'checked' : ''}> Include basic device &amp; page info</label>
        <button class="ae-fb-cta" id="ae-fb-start">Get started</button>
      </div>`;
    document.getElementById('ae-fb-x').onclick = close;
    document.getElementById('ae-fb-sys').onchange = (e) => includeSys = e.target.checked;
    document.getElementById('ae-fb-start').onclick = showStep2;
  };

  const showStep2 = () => {
    sheet.innerHTML = `
      <div class="ae-fb-head">
        <button class="ae-fb-x" id="ae-fb-x">×</button>
        <h3>Send feedback to Aether AI</h3>
      </div>
      <div class="ae-fb-body">
        <div style="font-size:15.5px;margin-bottom:8px;">Could you describe your issue?</div>
        <div class="ae-fb-warn">Please don't include sensitive information (passwords, IDs, or private data).</div>
        <textarea class="ae-fb-ta" id="ae-fb-text" placeholder="Tell us how we can improve Aether AI"></textarea>
        <div class="ae-fb-foot">
          <button class="ae-fb-mic" id="ae-fb-mic" type="button">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/></svg>
            Speak your issue
          </button>
          <button class="ae-fb-send" id="ae-fb-send" title="Send feedback">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </div>
      </div>`;
    document.getElementById('ae-fb-x').onclick = close;
    const ta = document.getElementById('ae-fb-text');
    const mic = document.getElementById('ae-fb-mic');
    mic.onclick = () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { alert('Voice input is not supported in this browser.'); return; }
      const r = new SR();
      r.lang = 'en-IN';
      mic.classList.add('rec');
      r.onresult = (e) => { ta.value += (ta.value ? ' ' : '') + e.results[0][0].transcript; };
      r.onend = () => mic.classList.remove('rec');
      r.onerror = () => mic.classList.remove('rec');
      r.start();
    };
    document.getElementById('ae-fb-send').onclick = async () => {
      const msg = ta.value.trim();
      if (!msg) { ta.focus(); return; }
      const sys = includeSys
        ? `\n\n---\nPage: ${location.href}\nScreen: ${innerWidth}x${innerHeight}\nDevice: ${navigator.userAgent}`
        : '';
      const full = msg + sys;
      try { await navigator.clipboard.writeText(full); } catch {}
      location.href = `mailto:${TO_EMAIL}?subject=${encodeURIComponent('Aether AI Feedback')}&body=${encodeURIComponent(full)}`;
      close();
    };
  };

  window.AetherFeedback = { open: () => { showStep1(); ov.classList.add('open'); } };

  // Wire into the ⋯ menu Feedback item automatically
  document.addEventListener('click', (e) => {
    const fb = e.target.closest('#ae-m-feedback');
    if (fb) {
      e.preventDefault();
      e.stopPropagation();
      document.getElementById('ae-menu-pop')?.classList.remove('open');
      document.getElementById('ae-menu-backdrop')?.classList.remove('open');
      window.AetherFeedback.open();
    }
  }, true);
})();
