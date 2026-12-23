(() => {
  'use strict';

  const SHOWN_KEY = 'aether_nudge_last_v1';
  const DISMISS_KEY = 'aether_nudge_dismissed_v1';
  const COOLDOWN_MS = 3 * 60 * 60 * 1000; // max 1 nudge every 3 hours

  function injectStyles() {
    if (document.getElementById('aetherNudgeStyles')) return;
    const st = document.createElement('style');
    st.id = 'aetherNudgeStyles';
    st.textContent = `
      #aetherNudge {
        position: fixed;
        top: 66px;
        left: 50%;
        transform: translate(-50%, -18px);
        width: min(92vw, 410px);
        z-index: 99980;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 11px 14px;
        border-radius: 16px;
        background: rgba(14, 18, 34, 0.92);
        border: 1px solid rgba(129, 140, 248, 0.36);
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        color: #f1f5ff;
        opacity: 0;
        pointer-events: none;
        transition: transform .28s cubic-bezier(.22,1,.36,1), opacity .25s ease;
        font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
      }
      #aetherNudge.show {
        opacity: 1;
        pointer-events: auto;
        transform: translate(-50%, 0);
      }
      .an-text { flex: 1; min-width: 0; }
      .an-title { font-size: 13px; font-weight: 600; color: #f8fafc; line-height: 1.3; }
      .an-sub { font-size: 11.5px; color: rgba(203,213,225,.78); margin-top: 2px; line-height: 1.3; }
      .an-cta {
        padding: 6px 11px;
        border-radius: 999px;
        border: 0;
        background: #6366f1;
        color: #fff;
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
      }
      .an-x {
        background: transparent;
        border: 0;
        color: rgba(203,213,225,.65);
        font-size: 17px;
        line-height: 1;
        padding: 2px 4px;
        cursor: pointer;
      }
    `;
    document.head.appendChild(st);
  }

  function sendPrompt(text) {
    const input = document.querySelector('#messageInput, #promptInput, textarea');
    const sendBtn = document.querySelector('#sendBtn, button[type="submit"]');
    if (!input) return;
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    if (sendBtn && !sendBtn.disabled) sendBtn.click();
  }

  function getDismissed() {
    try { return JSON.parse(localStorage.getItem(DISMISS_KEY) || '[]'); } catch { return []; }
  }
  function markDismissed(id) {
    const arr = getDismissed();
    if (!arr.includes(id)) {
      arr.push(id);
      localStorage.setItem(DISMISS_KEY, JSON.stringify(arr));
    }
  }

  function pickNudge() {
    const dismissed = new Set(getDismissed());
    const hr = new Date().getHours();
    const greeting = hr < 12 ? 'Good morning' : (hr < 17 ? 'Good afternoon' : 'Good evening');

    const candidates = [
      {
        id: 'daily_plan_' + new Date().toISOString().slice(0, 10),
        title: `${greeting} — quick plan?`,
        sub: 'Ask Aether for a 3-step focus list or quick idea.',
        cta: 'Start',
        action: () => sendPrompt('Give me a sharp 3-step focus plan for today.')
      },
      {
        id: 'try_live_voice',
        title: 'Try Aether Live Voice',
        sub: 'Talk hands-free in English or Hinglish.',
        cta: 'Open',
        action: () => window.novaLive2?.open?.()
      },
      {
        id: 'try_quiz_pdf',
        title: 'Want a quick interactive quiz?',
        sub: 'Tap to test yourself with hints & instant score.',
        cta: 'Quiz me',
        action: () => sendPrompt('Create a fun 5-question general knowledge interactive MCQ quiz.')
      },
      {
        id: 'enable_browser_alerts',
        title: 'Enable Aether alerts?',
        sub: 'Get notified when long replies finish.',
        cta: 'Allow',
        action: () => {
          if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission().then((p) => {
              if (p === 'granted') {
                new Notification('Aether AI', { body: 'Notifications enabled! Ready whenever you are.' });
              }
            });
          }
        }
      }
    ];

    return candidates.find((c) => !dismissed.has(c.id)) || null;
  }

  let hideTimer = null;
  function showNudge(nudge, force = false) {
    if (!nudge) return;
    if (!force) {
      const last = Number(localStorage.getItem(SHOWN_KEY) || 0);
      if (Date.now() - last < COOLDOWN_MS) return;
    }
    injectStyles();
    let el = document.getElementById('aetherNudge');
    if (!el) {
      el = document.createElement('div');
      el.id = 'aetherNudge';
      document.body.appendChild(el);
    }
    el.innerHTML = `
      <div class="an-text">
        <div class="an-title"></div>
        <div class="an-sub"></div>
      </div>
      <button type="button" class="an-cta"></button>
      <button type="button" class="an-x" aria-label="Dismiss">&times;</button>
    `;
    el.querySelector('.an-title').textContent = nudge.title;
    el.querySelector('.an-sub').textContent = nudge.sub;
    const cta = el.querySelector('.an-cta');
    cta.textContent = nudge.cta;

    const dismiss = () => {
      clearTimeout(hideTimer);
      el.classList.remove('show');
      markDismissed(nudge.id);
    };

    cta.addEventListener('click', () => {
      dismiss();
      nudge.action?.();
    });
    el.querySelector('.an-x').addEventListener('click', dismiss);

    localStorage.setItem(SHOWN_KEY, String(Date.now()));
    requestAnimationFrame(() => el.classList.add('show'));
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => el.classList.remove('show'), 8500);
  }

  function init() {
    // Wait until splash animation is completely done (zero boot lag)
    setTimeout(() => {
      const n = pickNudge();
      if (n) showNudge(n);
    }, 4500);
  }

  window.aetherNudges = {
    show: showNudge,
    reset: () => {
      localStorage.removeItem(SHOWN_KEY);
      localStorage.removeItem(DISMISS_KEY);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
