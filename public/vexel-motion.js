/* Vexel Cosmic Motion v2 — Loader + smooth rAF scroll parallax (no MutationObserver) */
(function () {
  if (window.__vxMotionV2) return;
  window.__vxMotionV2 = true;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Loading curtain
  const loader = document.createElement('div');
  loader.id = 'vx-loader';
  loader.innerHTML = '<div class="vx-ld-ring"></div><div class="vx-ld-name">Vexel</div><div class="vx-ld-by">by Aayuxd</div>';
  document.body.prepend(loader);
  const done = () => setTimeout(() => loader.classList.add('done'), 380);
  if (document.readyState === 'complete') done();
  else {
    window.addEventListener('load', done, { once: true });
    setTimeout(done, 1400);
  }

  // Smooth scroll parallax on hero orb & headline
  let ticking = false;
  function update() {
    ticking = false;
    const y = Math.min(window.scrollY || 0, 720);
    const stage = document.querySelector('.orb-stage');
    const h1 = document.querySelector('.hero h1');
    if (stage) stage.style.transform = `translate3d(0, ${y * -0.10}px, 0) scale(${Math.max(0.90, 1 - y * 0.00016)})`;
    if (h1) h1.style.transform = `translate3d(0, ${y * -0.05}px, 0)`;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
})();
