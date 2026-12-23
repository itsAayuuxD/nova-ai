(() => {
  'use strict';
  function ripple(x, y) {
    const r = document.createElement('span');
    r.className = 'aether-ripple';
    r.style.left = x + 'px';
    r.style.top = y + 'px';
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 500);
    if (navigator.vibrate) navigator.vibrate(12);
  }
  document.addEventListener('pointerdown', (e) => {
    const t = e.target.closest('img[src*="aether-logo"], .brand-name, .splash-emblem, #nv2Fab, .np-chip');
    if (!t) return;
    t.classList.add('aether-tap-logo');
    ripple(e.clientX, e.clientY);
  }, { passive: true });
})();
