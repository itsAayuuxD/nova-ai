(() => {
  'use strict';
  if (window.__aetherNoEmojiLoaded) return;
  window.__aetherNoEmojiLoaded = true;

  // Match emojis, pictographs, variation selectors & decorative dingbats
  const EMOJI_RE = /[\p{Extended_Pictographic}\uFE0F\u200D✦✧✨⚡💡🔊🎯🚀🔥💎🌟🎉✅❌⚠️🛠️📌📎🖼️🎨🧠🔒⭐]/gu;

  const cleanText = (s) => s.replace(EMOJI_RE, '').replace(/\s{2,}/g, ' ');

  const scrubElement = (el) => {
    if (!el || el.closest('textarea, input, pre, code')) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      const val = node.nodeValue;
      if (!val || !EMOJI_RE.test(val)) { EMOJI_RE.lastIndex = 0; continue; }
      EMOJI_RE.lastIndex = 0;
      const next = cleanText(val);
      if (next !== val) node.nodeValue = next;
    }
    if (el.placeholder && EMOJI_RE.test(el.placeholder)) {
      EMOJI_RE.lastIndex = 0;
      el.placeholder = cleanText(el.placeholder).trim();
    }
  };

  const SELECTORS = [
    'header', 'nav', 'footer', 'button', 'a', 'label',
    'h1', 'h2', 'h3', 'h4',
    '[role="button"]', '.chip', '.pill', '.badge', '.tab',
    '.menu', '.modal', '.toolbar', '.card-title', '.empty-state',
    'input[placeholder]', 'textarea[placeholder]'
  ].join(',');

  const run = () => {
    try {
      document.querySelectorAll(SELECTORS).forEach(scrubElement);
    } catch {}
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else {
    run();
  }
  // Safe periodic sweep (no MutationObserver loop)
  setInterval(run, 1200);
})();
