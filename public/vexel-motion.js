/* Vexel Motion v1 — Lightweight scroll parallax, galaxy particles & loader (no MutationObserver) */
(function () {
  if (window.__vxMotionLoaded) return;
  window.__vxMotionLoaded = true;

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  // 1. Page-loading curtain (existing Vexel branding)
  const loader = document.createElement('div');
  loader.id = 'vx-loader';
  loader.innerHTML = '<div class="vx-ld-ring"></div><div class="vx-ld-name">Vexel</div><div class="vx-ld-by">by Aayuxd</div>';
  document.body.prepend(loader);
  const hideLoader = () => setTimeout(() => loader.classList.add('done'), 420);
  if (document.readyState === 'complete') hideLoader();
  else {
    window.addEventListener('load', hideLoader, { once: true });
    setTimeout(hideLoader, 1600);
  }

  // 2. Lightweight floating galaxy particles (mobile-capped for smooth 60fps)
  const canvas = document.createElement('canvas');
  canvas.id = 'vx-particles';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const isMobile = window.innerWidth < 680;
  const COUNT = isMobile ? 36 : 64;
  let w = 0, h = 0;
  const pts = [];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  for (let i = 0; i < COUNT; i++) {
    pts.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.6 + 0.5,
      vx: (Math.random() - 0.5) * 0.16,
      vy: (Math.random() - 0.5) * 0.14 - 0.05,
      a: Math.random() * 0.45 + 0.18,
      hue: Math.random() > 0.35 ? '196,181,253' : '255,255,255'
    });
  }

  let running = true;
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) requestAnimationFrame(tick);
  });

  function tick() {
    if (!running || !ctx) return;
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;
      if (p.y < -10) p.y = h + 10;
      if (p.y > h + 10) p.y = -10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.hue},${p.a})`;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // 3. Smooth scroll parallax on existing hero elements
  let scrollTicking = false;
  function applyParallax() {
    scrollTicking = false;
    const y = Math.min(window.scrollY || 0, 700);
    const orb = document.querySelector('.hero .orb');
    const brand = document.querySelector('.hero .brand');
    const wave = document.querySelector('svg.wave');
    if (orb) orb.style.transform = `translate3d(0, ${y * -0.14}px, 0) scale(${Math.max(0.88, 1 - y * 0.00022)})`;
    if (brand) brand.style.transform = `translate3d(0, ${y * -0.07}px, 0)`;
    if (wave) wave.style.transform = `translate3d(0, ${y * 0.08}px, 0)`;
  }
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(applyParallax);
    }
  }, { passive: true });
})();
