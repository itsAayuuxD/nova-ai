(() => {
  'use strict';
  if (window.__aetherHomeBridgeLoaded) return;
  window.__aetherHomeBridgeLoaded = true;

  const params = new URLSearchParams(location.search);
  const q = params.get('q');
  const open = params.get('open');
  const mode = params.get('mode');
  const sendNow = params.get('send') === '1';

  if (!q && !open && !mode) return;

  // Clean URL bar once captured
  try { history.replaceState({}, '', '/chat.html'); } catch {}

  const fire = () => {
    if (mode && window.AetherModes?.set) window.AetherModes.set(mode);
    if (open === 'council' && window.AetherCouncil?.open) { window.AetherCouncil.open(); return; }
    if (open === 'whatif' && window.AetherWhatIf?.open) { window.AetherWhatIf.open(); return; }
    if (open === 'voice' && window.AetherVoice?.open) { window.AetherVoice.open(); return; }
    if (open === 'scan' && window.AetherScanner?.open) { window.AetherScanner.open(); return; }
    if (q) {
      const box = document.querySelector('textarea, input[type="text"]');
      if (box) {
        box.value = q;
        box.dispatchEvent(new Event('input', { bubbles: true }));
        box.focus();
        if (sendNow) {
          setTimeout(() => {
            const btn = document.querySelector('#sendBtn, .send-btn, button[type="submit"]');
            if (btn && !btn.disabled) btn.click();
          }, 180);
        }
      }
    }
  };

  setTimeout(fire, 380);
})();
