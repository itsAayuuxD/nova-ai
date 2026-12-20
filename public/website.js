(() => {
  'use strict';

  // 1. Scroll progress beam (GPU transform only)
  const beam = document.getElementById('scrollBeam');
  if (beam) {
    window.addEventListener('scroll', () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      beam.style.transform = `scaleX(${p})`;
    }, { passive: true });
  }

  // 2. Smooth scroll-reveal
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // 3. Spotlight tracking on bento cards
  document.querySelectorAll('.b-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
  });

  // 4. Interactive live-streaming demo tabs
  const DEMOS = {
    chat: {
      q: 'Explain black holes in 2 lines',
      a: 'A black hole is a region where gravity is so intense that even light cannot escape. Think of it as spacetime curving into a one-way cosmic drain.',
      mono: false
    },
    hinglish: {
      q: 'Bro exam tomorrow, motivate me!',
      a: 'Relax kar bhai — phone side mein rakh, top 3 chapters pakad, aur 45-min timer laga. Tu easily fod dega, tension bilkul nahi!',
      mono: false
    },
    code: {
      q: 'Write a clean JS debounce helper',
      a: 'const debounce = (fn, ms = 250) => {\n  let t;\n  return (...args) => {\n    clearTimeout(t);\n    t = setTimeout(() => fn(...args), ms);\n  };\n};',
      mono: true
    },
    math: {
      q: 'Solve x² - 5x + 6 = 0',
      a: 'Factor the quadratic:\n(x - 2)(x - 3) = 0\n\nTherefore: x = 2  or  x = 3 ✓',
      mono: true
    },
    image: {
      q: 'Generate a neon futuristic supercar at night',
      a: '✨ Prompt enhanced by NOVA Image Brain.\nRendering cyberpunk lighting, wet reflections, 4K composition...',
      mono: false
    }
  };

  const userEl = document.getElementById('demoUser');
  const aiEl = document.getElementById('demoAi');
  let timer = null;

  function playDemo(key) {
    const d = DEMOS[key] || DEMOS.chat;
    clearInterval(timer);
    if (!userEl || !aiEl) return;
    userEl.textContent = d.q;
    aiEl.classList.toggle('mono', Boolean(d.mono));
    let i = 0;
    aiEl.innerHTML = '<span class="cursor"></span>';
    timer = setInterval(() => {
      i += 2;
      const chunk = d.a.slice(0, i);
      aiEl.textContent = chunk;
      if (i < d.a.length) {
        const c = document.createElement('span');
        c.className = 'cursor';
        aiEl.appendChild(c);
      } else {
        clearInterval(timer);
      }
    }, 18);
  }

  document.querySelectorAll('.demo-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.demo-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      playDemo(tab.dataset.demo);
    });
  });

  playDemo('chat');

  // 5. Connect ask bar directly to live chat app
  const form = document.getElementById('webAskForm');
  const input = document.getElementById('webAskInput');
  if (form && input) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      window.location.href = q ? `/?q=${encodeURIComponent(q)}` : '/';
    });
  }
})();
