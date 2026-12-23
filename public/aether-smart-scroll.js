(() => {
  'use strict';
  if (window.__aetherSmartScrollLoaded) return;
  window.__aetherSmartScrollLoaded = true;

  let userPaused = false;
  let lastTouchY = 0;

  const isScrollable = (el) =>
    el && el.nodeType === 1 && el.scrollHeight > el.clientHeight + 40;

  const findContainer = () => {
    const c = document.querySelector('#chatContainer, #messages, .messages, .chat-messages, main');
    return isScrollable(c) ? c : document.scrollingElement;
  };

  const nearBottom = (el) => {
    if (!el) return true;
    return (el.scrollHeight - el.scrollTop - el.clientHeight) < 110;
  };

  // Detect intentional user scroll-up immediately (touch, wheel, scrollbar)
  document.addEventListener('touchstart', (e) => {
    lastTouchY = e.touches?.[0]?.clientY || 0;
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    const y = e.touches?.[0]?.clientY || 0;
    if (y > lastTouchY + 6) userPaused = true; // swiping down = reading older lines
    lastTouchY = y;
  }, { passive: true });

  document.addEventListener('wheel', (e) => {
    if (e.deltaY < 0) userPaused = true;
  }, { passive: true });

  // Resume auto-scroll automatically when user returns to bottom
  const onScroll = (e) => {
    const el = e.target === document ? document.scrollingElement : e.target;
    if (isScrollable(el) && nearBottom(el)) userPaused = false;
  };
  document.addEventListener('scroll', onScroll, { passive: true, capture: true });

  // Gently guard programmatic scrollTop jumps during streaming
  const protoDesc = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop');
  if (protoDesc && protoDesc.set && protoDesc.get) {
    Object.defineProperty(Element.prototype, 'scrollTop', {
      configurable: true,
      get() { return protoDesc.get.call(this); },
      set(val) {
        if (userPaused && isScrollable(this) && val > protoDesc.get.call(this) + 12) {
          return; // Respect user's scroll position while reading
        }
        protoDesc.set.call(this, val);
      }
    });
  }

  // Also respect scrollIntoView calls when user paused
  const origSIV = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function(...args) {
    if (userPaused && !this.closest?.('input, textarea, #ae-menu-pop')) return;
    return origSIV.apply(this, args);
  };

  // When user taps the "Latest" pill or sends a new message, unlock auto-scroll
  document.addEventListener('click', (e) => {
    if (e.target.closest?.('#ae-scroll-pill, button[type="submit"], #sendBtn, .send-btn')) {
      userPaused = false;
    }
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && e.target.closest?.('textarea, input')) {
      userPaused = false;
    }
  }, true);

  // Smooth calm message reveal CSS
  const style = document.createElement('style');
  style.textContent = `
    .message, .msg, .chat-msg {
      scroll-margin-bottom: 110px;
    }
  `;
  document.head.appendChild(style);
})();
