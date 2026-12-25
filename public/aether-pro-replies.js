(() => {
  'use strict';
  if (window.__aetherProRepliesLoaded) return;
  window.__aetherProRepliesLoaded = true;

  const style = document.createElement('style');
  style.textContent = `
    .ae-code-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 7px 12px;
      background: rgba(139, 92, 246, 0.14);
      border: 1px solid rgba(167, 139, 250, 0.24);
      border-bottom: none;
      border-radius: 14px 14px 0 0;
      font-size: 11.5px;
      font-weight: 600;
      color: rgba(233, 213, 255, 0.9);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .ae-code-bar + pre {
      margin-top: 0 !important;
      border-top-left-radius: 0 !important;
      border-top-right-radius: 0 !important;
      border-color: rgba(167, 139, 250, 0.24) !important;
    }
    .ae-code-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .ae-code-btn {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(192, 132, 252, 0.34);
      color: #f5f3ff;
      font-size: 11.5px;
      font-weight: 500;
      text-transform: none;
      letter-spacing: 0;
      padding: 4px 10px;
      border-radius: 999px;
      cursor: pointer;
    }
    .ae-code-btn:active { transform: scale(0.95); }
    .ae-code-btn.live {
      background: linear-gradient(135deg, rgba(168,85,247,0.42), rgba(99,102,241,0.42));
      border-color: rgba(216,180,254,0.6);
    }

    /* Follow-up chips */
    .ae-followups {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      margin-top: 10px;
    }
    .ae-fu-chip {
      background: rgba(139, 92, 246, 0.12);
      border: 1px solid rgba(167, 139, 250, 0.28);
      color: #ede9fe;
      font-size: 12.5px;
      font-weight: 500;
      padding: 6px 12px;
      border-radius: 999px;
      cursor: pointer;
      transition: background 0.15s ease, transform 0.12s ease;
    }
    .ae-fu-chip:hover, .ae-fu-chip:active {
      background: rgba(139, 92, 246, 0.28);
      transform: translateY(-1px);
    }

    /* Clean lightweight math */
    .ae-math-inline {
      font-family: 'Cambria Math', 'Times New Roman', Georgia, serif;
      font-style: italic;
      color: #e9d5ff;
      padding: 0 2px;
    }
    .ae-math-block {
      display: block;
      margin: 10px 0;
      padding: 12px 14px;
      border-radius: 12px;
      background: rgba(139, 92, 246, 0.1);
      border: 1px solid rgba(167, 139, 250, 0.24);
      font-family: 'Cambria Math', 'Times New Roman', Georgia, serif;
      font-size: 16px;
      color: #f5f3ff;
      text-align: center;
      overflow-x: auto;
    }

    /* Sandboxed Live HTML Preview Modal */
    #ae-preview-modal {
      position: fixed;
      inset: 0;
      z-index: 99998;
      background: rgba(5, 4, 14, 0.86);
      backdrop-filter: blur(12px);
      display: none;
      flex-direction: column;
      padding: max(14px, env(safe-area-inset-top)) 12px max(14px, env(safe-area-inset-bottom));
    }
    #ae-preview-modal.open { display: flex; }
    .ae-prev-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 14px;
      background: #120d26;
      border: 1px solid rgba(167, 139, 250, 0.3);
      border-bottom: none;
      border-radius: 16px 16px 0 0;
      color: #f5f3ff;
      font-size: 14px;
      font-weight: 600;
    }
    .ae-prev-frame {
      flex: 1;
      width: 100%;
      border: 1px solid rgba(167, 139, 250, 0.3);
      border-radius: 0 0 16px 16px;
      background: #ffffff;
    }
  `;
  document.head.appendChild(style);

  // Build sandboxed preview modal once
  const modal = document.createElement('div');
  modal.id = 'ae-preview-modal';
  modal.innerHTML = `
    <div class="ae-prev-head">
      <span>Live Sandboxed Preview</span>
      <button type="button" class="ae-code-btn" id="ae-prev-close">Close</button>
    </div>
    <iframe id="ae-prev-iframe" class="ae-prev-frame" sandbox="allow-scripts" title="Live HTML Preview"></iframe>
  `;
  document.body.appendChild(modal);

  document.getElementById('ae-prev-close').onclick = () => {
    modal.classList.remove('open');
    document.getElementById('ae-prev-iframe').srcdoc = '';
  };

  const openPreview = (code) => {
    const doc = /<!doctype|<html/i.test(code)
      ? code
      : `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:12px;font-family:system-ui,sans-serif;">${code}</body></html>`;
    document.getElementById('ae-prev-iframe').srcdoc = doc;
    modal.classList.add('open');
  };

  const sendPrompt = (text) => {
    const input = document.getElementById('messageInput');
    const form = document.getElementById('chatForm');
    if (!input) return;
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    if (form) {
      const btn = form.querySelector('button[type="submit"], #sendBtn, .send-btn');
      if (btn) btn.click();
      else form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    }
  };

  const enhanceCodeBlocks = (root) => {
    root.querySelectorAll('pre').forEach((pre) => {
      if (pre.dataset.aeEnhanced === '1') return;
      const codeEl = pre.querySelector('code');
      if (!codeEl) return;
      pre.dataset.aeEnhanced = '1';

      const cls = (codeEl.className || '');
      const langMatch = cls.match(/language-([a-z0-9_+-]+)/i);
      const lang = langMatch ? langMatch[1].toLowerCase() : 'code';
      const raw = codeEl.textContent || '';
      const isPreviewable = lang === 'html' || lang === 'htm' || lang === 'svg' || /<!doctype html|<html|<body|<svg/i.test(raw);

      const bar = document.createElement('div');
      bar.className = 'ae-code-bar';
      bar.innerHTML = `<span>${lang}</span><div class="ae-code-actions">${isPreviewable ? '<button type="button" class="ae-code-btn live">Preview Live</button>' : ''}<button type="button" class="ae-code-btn copy">Copy</button></div>`;

      bar.querySelector('.copy').onclick = async (e) => {
        const btn = e.currentTarget;
        try {
          await navigator.clipboard.writeText(raw);
        } catch (_) {
          const ta = document.createElement('textarea');
          ta.value = raw; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); } catch (__) {}
          ta.remove();
        }
        btn.textContent = 'Copied';
        setTimeout(() => { btn.textContent = 'Copy'; }, 1400);
      };

      const liveBtn = bar.querySelector('.live');
      if (liveBtn) liveBtn.onclick = () => openPreview(raw);

      pre.parentNode.insertBefore(bar, pre);
    });
  };

  const enhanceFollowUps = (root) => {
    const aiMsgs = root.querySelectorAll('.message.assistant, .msg.assistant, [data-role="assistant"]');
    if (!aiMsgs.length) return;
    const last = aiMsgs[aiMsgs.length - 1];
    if (last.querySelector('.ae-followups')) return;
    const txt = (last.textContent || '').trim();
    if (txt.length < 18) return;

    const hasCode = Boolean(last.querySelector('pre, code'));
    const hasMath = /[\$=\\]|equation|solve|formula|integral|derivative/i.test(txt);

    const chips = hasCode
      ? ['Explain line by line', 'Find bugs', 'Optimize this']
      : hasMath
        ? ['Explain simpler', 'Show step by step', 'Quiz me']
        : ['Explain simpler', 'Give an example', 'Go deeper'];

    const wrap = document.createElement('div');
    wrap.className = 'ae-followups';
    chips.forEach((label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ae-fu-chip';
      b.textContent = label;
      b.onclick = () => sendPrompt(label);
      wrap.appendChild(b);
    });
    const body = last.querySelector('.message-content, .msg-content, .bubble') || last;
    body.appendChild(wrap);
  };

  let timer = null;
  const run = () => {
    const list = document.getElementById('messagesList');
    if (!list) return;
    enhanceCodeBlocks(list);
    enhanceFollowUps(list);
  };

  const observer = new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(run, 420);
  });

  const boot = () => {
    const list = document.getElementById('messagesList');
    if (list) {
      observer.observe(list, { childList: true, subtree: true });
      run();
    } else {
      setTimeout(boot, 500);
    }
  };
  boot();
})();
