(() => {
  'use strict';

  // Smooth scroll-reveal (GPU only, zero lag)
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.14 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('in'));
  }

  // Prompt bar connects directly to live NOVA AI chat
  const form = document.getElementById('novaWebPromptForm');
  const input = document.getElementById('novaWebPromptInput');
  if (form && input) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      window.location.href = q ? `/?q=${encodeURIComponent(q)}` : '/';
    });
  }
})();
