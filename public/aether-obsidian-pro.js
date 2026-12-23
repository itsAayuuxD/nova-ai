(() => {
  'use strict';
  if (window.__aetherObsidianLoaded) return;
  window.__aetherObsidianLoaded = true;

  // Tactile Android haptic tick on button taps
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button, .btn');
    if (btn && navigator.vibrate) {
      try { navigator.vibrate(8); } catch {}
    }
  }, { passive: true });

  // Smart scroll-to-bottom glass pill
  const pill = document.createElement('button');
  pill.id = 'ae-scroll-pill';
  pill.type = 'button';
  pill.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg> Latest`;
  document.body.appendChild(pill);

  const getScroller = () =>
    document.querySelector('#chatContainer, #messages, .messages, .chat-messages, main') || document.scrollingElement;

  const updatePill = () => {
    const el = getScroller();
    if (!el) return;
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
    pill.classList.toggle('show', dist > 260);
  };

  pill.onclick = () => {
    const el = getScroller();
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  };

  // Attach scroll listener safely without MutationObserver
  setInterval(() => {
    const el = getScroller();
    if (el && !el.__aeScrollBound) {
      el.__aeScrollBound = true;
      el.addEventListener('scroll', updatePill, { passive: true });
    }
  }, 1500);
})();
