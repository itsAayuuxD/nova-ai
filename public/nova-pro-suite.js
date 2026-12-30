(() => {
  'use strict';

  const CHAT_LIMIT = 30;
  const IMG_LIMIT = 5;
  const USAGE_KEY = 'nova_local_usage_v1';

  // ---- 1. Lightweight Local Usage Counter ----
  function todayKey() {
    return new Date().toISOString().slice(0, 10);
  }
  function getUsage() {
    try {
      const u = JSON.parse(localStorage.getItem(USAGE_KEY) || '{}');
      if (u.day !== todayKey()) return { day: todayKey(), chat: 0, img: 0 };
      return { day: u.day, chat: Number(u.chat) || 0, img: Number(u.img) || 0 };
    } catch {
      return { day: todayKey(), chat: 0, img: 0 };
    }
  }
  function bumpUsage(kind) {
    const u = getUsage();
    u[kind] = (u[kind] || 0) + 1;
    localStorage.setItem(USAGE_KEY, JSON.stringify(u));
    renderUsagePill();
  }

  const baseFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    try {
      const url = typeof input === 'string' ? input : (input && input.url) || '';
      const method = ((init && init.method) || 'GET').toUpperCase();
      if (method === 'POST' && /\/api\/chat(\?|$)/.test(url)) bumpUsage('chat');
      if (/\/api\/image(\?|$)/.test(url)) bumpUsage('img');
    } catch {
      // Never block requests
    }
    return baseFetch(input, init);
  };

  // ---- 2. Styles (Glassmorphism, Safe on Light & Dark) ----
  function injectStyles() {
    if (document.getElementById('novaProStyles')) return;
    const st = document.createElement('style');
    st.id = 'novaProStyles';
    st.textContent = `
      .np-btn{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;border:1px solid rgba(128,140,180,.28);background:rgba(128,140,180,.1);color:inherit;font-size:12px;cursor:pointer;margin-left:6px;opacity:.88;transition:transform .12s,border-color .15s,opacity .15s}
      .np-btn:hover{opacity:1;border-color:#6366f1;transform:translateY(-1px)}
      .np-btn.active{background:rgba(99,102,241,.22);border-color:#818cf8;color:#c7d2fe;opacity:1}
      .np-preview-btn{position:relative;display:inline-flex;align-items:center;gap:5px;margin:8px 0 4px;padding:6px 12px;border-radius:10px;border:1px solid rgba(99,102,241,.48);background:linear-gradient(135deg,rgba(99,102,241,.24),rgba(34,211,238,.16));color:#e0e7ff;font-size:12px;font-weight:600;cursor:pointer;transition:.15s}
      .np-preview-btn:hover{border-color:#818cf8;transform:translateY(-1px)}
      #npArtifactOverlay{position:fixed;inset:0;background:rgba(5,7,14,.84);backdrop-filter:blur(10px);z-index: 40;display:none;flex-direction:column}
      #npArtifactOverlay.open{display:flex}
      .np-art-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px;background:#0e121f;border-bottom:1px solid rgba(255,255,255,.1);color:#f3f6ff;flex-wrap:wrap}
      .np-art-title{font-weight:700;font-size:14px;display:flex;align-items:center;gap:8px}
      .np-art-controls{display:flex;gap:6px;flex-wrap:wrap}
      .np-art-controls button{padding:6px 11px;border-radius:9px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:#f3f6ff;font-size:12px;font-weight:600;cursor:pointer}
      .np-art-controls .primary{background:#6366f1;border-color:#6366f1}
      .np-art-stage{flex:1;display:flex;align-items:center;justify-content:center;padding:14px;overflow:auto}
      .np-art-frame{width:100%;height:100%;background:#fff;border:0;border-radius:14px;box-shadow:0 18px 48px rgba(0,0,0,.5);transition:width .2s ease}
      .np-art-frame.mobile{width:390px;max-width:100%}
      .np-chips{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0 2px}
      .np-chip{padding:6px 12px;border-radius:999px;border:1px solid rgba(128,140,180,.28);background:rgba(128,140,180,.08);color:inherit;font-size:12px;cursor:pointer;transition:.15s;opacity:.9}
      .np-chip:hover{opacity:1;border-color:#6366f1;background:rgba(99,102,241,.16)}
      #npUsagePill{position:fixed;bottom:4px;left:50%;transform:translateX(-50%);z-index:45;padding:2px 9px;border-radius:999px;font-size:10px;font-weight:600;background:rgba(15,19,32,.68);color:#cbd5ff;border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(6px);pointer-events:none;opacity:.78;white-space:nowrap}
      #npUsagePill.warn{border-color:rgba(251,191,36,.55);color:#fde68a}
    
      .np-art-card{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:14px;background:linear-gradient(135deg,rgba(99,102,241,.16),rgba(34,211,238,.08));border:1px solid rgba(129,140,248,.38);margin:10px 0 6px;flex-wrap:wrap}
      .np-art-card-info strong{display:block;font-size:13px;color:#eef2ff}
      .np-art-card-info small{font-size:11px;opacity:.72}
      .np-art-card-btns{display:flex;gap:6px}
      .np-art-card-btns button{padding:6px 11px;border-radius:9px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;font-size:12px;font-weight:600;cursor:pointer}
      .np-art-card-btns .play{background:#6366f1;border-color:#6366f1}
      pre.np-collapsed{display:none !important}

      .np-inline-wrap{border-radius:16px;overflow:hidden;border:1px solid rgba(129,140,248,.42);background:#070a14;margin:10px 0 6px;box-shadow:0 12px 32px rgba(0,0,0,.38)}
      .np-inline-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;background:rgba(99,102,241,.16);border-bottom:1px solid rgba(255,255,255,.1);font-size:12px;color:#eef2ff}
      .np-inline-bar strong{font-size:12px}
      .np-inline-btns{display:flex;gap:6px}
      .np-inline-btns button{padding:4px 9px;border-radius:8px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;font-size:11px;font-weight:600;cursor:pointer}
      .np-inline-btns .full{background:#6366f1;border-color:#6366f1}
      .np-inline-frame{width:100%;height:420px;border:0;display:block;background:#05050a}
      pre.np-collapsed{display:none !important}
`;
    document.head.appendChild(st);
  }

  function renderUsagePill() {
    let pill = document.getElementById('npUsagePill');
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'npUsagePill';
      document.body.appendChild(pill);
    }
    const u = getUsage();
    const cLeft = Math.max(0, CHAT_LIMIT - u.chat);
    const iLeft = Math.max(0, IMG_LIMIT - u.img);
    pill.textContent = `${cLeft} chats · ${iLeft} img left`;
    pill.classList.toggle('warn', cLeft <= 5 || iLeft <= 1);
  }

  // ---- 3. Natural Read-Aloud Engine ----
  let speakingBtn = null;
  function pickBestVoice() {
    if (!window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const preferred = [
      (v) => /google/i.test(v.name) && /en-IN|en-US|en-GB/i.test(v.lang),
      (v) => /natural|neural|aria|jenny|neerja|samantha/i.test(v.name),
      (v) => /en-IN/i.test(v.lang),
      (v) => /^en/i.test(v.lang)
    ];
    for (const rule of preferred) {
      const found = voices.find(rule);
      if (found) return found;
    }
    return voices[0] || null;
  }

  function cleanTextForSpeech(el) {
    const clone = el.cloneNode(true);
    clone.querySelectorAll('pre, code, button, .np-chips, .nsk-pdf-banner, .nsk-quiz').forEach((n) => n.remove());
    return (clone.textContent || '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/[*_`#>~|]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 3500);
  }

  function stopSpeech() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (speakingBtn) {
      speakingBtn.classList.remove('active');
      speakingBtn.textContent = '🔊 Listen';
      speakingBtn = null;
    }
  }

  function toggleSpeech(btn, contentEl) {
    if (!window.speechSynthesis) return alert('Voice playback is not supported in this browser.');
    if (speakingBtn === btn) {
      stopSpeech();
      return;
    }
    stopSpeech();
    const text = cleanTextForSpeech(contentEl);
    if (!text) return;
    const utter = new SpeechSynthesisUtterance(text);
    const voice = pickBestVoice();
    if (voice) utter.voice = voice;
    utter.rate = 1.02;
    utter.pitch = 1.0;
    utter.onend = stopSpeech;
    utter.onerror = stopSpeech;
    speakingBtn = btn;
    btn.classList.add('active');
    btn.textContent = '⏹ Stop';
    window.speechSynthesis.speak(utter);
  }

  // ---- 4. Live Artifact Preview Modal ----
  let currentArtifactHtml = '';
  function ensureArtifactModal() {
    let ov = document.getElementById('npArtifactOverlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'npArtifactOverlay';
    ov.innerHTML = `
      <div class="np-art-bar">
        <div class="np-art-title">✨ Aether Live Preview</div>
        <div class="np-art-controls">
          <button type="button" id="npArtMob">Mobile</button>
          <button type="button" id="npArtDesk">Full</button>
          <button type="button" id="npArtCopy">Copy</button>
          <button type="button" id="npArtDl" class="primary">Download .html</button>
          <button type="button" id="npArtClose">&times; Close</button>
        </div>
      </div>
      <div class="np-art-stage">
        <iframe id="npArtFrame" class="np-art-frame" sandbox="allow-scripts"></iframe>
      </div>
    `;
    document.body.appendChild(ov);
    const frame = ov.querySelector('#npArtFrame');
    ov.querySelector('#npArtMob').addEventListener('click', () => frame.classList.add('mobile'));
    ov.querySelector('#npArtDesk').addEventListener('click', () => frame.classList.remove('mobile'));
    ov.querySelector('#npArtCopy').addEventListener('click', () => {
      navigator.clipboard?.writeText(currentArtifactHtml).catch(() => {});
    });
    ov.querySelector('#npArtDl').addEventListener('click', () => {
      const blob = new Blob([currentArtifactHtml], { type: 'text/html' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'nova-artifact.html';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    ov.querySelector('#npArtClose').addEventListener('click', () => {
      ov.classList.remove('open');
      frame.srcdoc = '';
    });
    return ov;
  }

  function openArtifact(code, isSvg) {
    currentArtifactHtml = isSvg
      ? `<!doctype html><html><body style="margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#0b1020">${code}</body></html>`
      : (code.toLowerCase().includes('<html') ? code : `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>${code}</body></html>`);
    const ov = ensureArtifactModal();
    const frame = ov.querySelector('#npArtFrame');
    frame.classList.remove('mobile');
    frame.srcdoc = currentArtifactHtml;
    ov.classList.add('open');
  }

  // ---- 5. Quick Follow-Up Sender ----
  function sendQuickPrompt(text) {
    const input = document.querySelector('#messageInput, #promptInput, textarea');
    const sendBtn = document.querySelector('#sendBtn, button[type="submit"]');
    if (!input) return;
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    if (sendBtn && !sendBtn.disabled) sendBtn.click();
  }

  // ---- 6. Safe Interval Scanner (Zero Freeze Loops!) ----
  function scan() {
    // A. Auto-embed live playable HTML / SVG right inside the chat
    document.querySelectorAll('pre code').forEach((codeEl) => {
      if (codeEl.dataset.npArt) return;
      const cls = (codeEl.className || '').toLowerCase();
      const raw = (codeEl.textContent || '').trim();
      if (raw.length < 40) return;
      const isHtml = cls.includes('html') || /^<!doctype\s+html/i.test(raw);
      const isSvg = cls.includes('svg') || raw.startsWith('<svg');
      if (!isHtml && !isSvg) return;
      // Wait until streaming closes the tag so game doesn't flicker mid-code
      const complete = isSvg ? /<\/svg>/i.test(raw) : (/<\/html>/i.test(raw) || /<\/script>/i.test(raw));
      if (!complete) return;
      codeEl.dataset.npArt = '1';
      const pre = codeEl.closest('pre');
      if (!pre || !pre.parentElement) return;
      const docHtml = isSvg
        ? `<!doctype html><html><body style="margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#0b1020">${raw}</body></html>`
        : (raw.toLowerCase().includes('<html') ? raw : `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>${raw}</body></html>`);
      const wrap = document.createElement('div');
      wrap.className = 'np-inline-wrap';
      wrap.innerHTML = `<div class="np-inline-bar"><strong>${isSvg ? '🎨 Live SVG' : '🎮 Live App'}</strong><div class="np-inline-btns"><button type="button" class="full">⛶ Fullscreen</button><button type="button" class="toggle">{ } Code</button></div></div><iframe class="np-inline-frame" sandbox="allow-scripts"></iframe>`;
      wrap.querySelector('.np-inline-frame').srcdoc = docHtml;
      wrap.querySelector('.full').addEventListener('click', () => openArtifact(raw, isSvg));
      pre.classList.add('np-collapsed');
      const tog = wrap.querySelector('.toggle');
      tog.addEventListener('click', () => {
        const hidden = pre.classList.toggle('np-collapsed');
        tog.textContent = hidden ? '{ } Code' : 'Hide';
      });
      pre.parentElement.insertBefore(wrap, pre);
    });

    // B. Listen button + Smart Follow-up Chips on assistant replies
    const msgs = Array.from(document.querySelectorAll('.message.assistant, .msg.assistant, [data-role="assistant"]'));
    document.querySelectorAll('.np-chips').forEach((c) => {
      if (!msgs.length || !msgs[msgs.length - 1].contains(c)) c.remove();
    });

    msgs.forEach((msg, idx) => {
      const content = msg.querySelector('.message-content, .msg-content, .markdown-body') || msg;
      if (!content.textContent || content.textContent.trim().length < 25) return;

      if (!msg.dataset.npVoice) {
        msg.dataset.npVoice = '1';
        const bar = msg.querySelector('.message-actions, .msg-actions, .copy-btn')?.parentElement || msg;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'np-btn';
        btn.textContent = '🔊 Listen';
        btn.addEventListener('click', () => toggleSpeech(btn, content));
        bar.appendChild(btn);
      }

      if (idx === msgs.length - 1 && !msg.querySelector('.np-chips')) {
        const chips = document.createElement('div');
        chips.className = 'np-chips';
        [
          { label: '✨ Explain simpler', act: () => sendQuickPrompt('Explain that more simply in short bullet points.') },
          { label: '📝 Quiz me', act: () => sendQuickPrompt('Make a 5-question interactive MCQ quiz based on your last answer.') },
          { label: '📄 Save PDF', act: () => window.novaStudyKit ? window.novaStudyKit.exportHtmlAsPdf('Vexel Notes', content.innerHTML) : window.print() }
        ].forEach((c) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'np-chip';
          b.textContent = c.label;
          b.addEventListener('click', c.act);
          chips.appendChild(b);
        });
        msg.appendChild(chips);
      }
    });
  }

  function init() {
    injectStyles();
    renderUsagePill();
    scan();
    setTimeout(() => { scan(); setInterval(scan, 1800); }, 2200);
  }

  window.novaPro = { openArtifact, stopSpeech, getUsage };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* __vxPillLowZ */
(function(){const fix=()=>{document.querySelectorAll('div,span,button').forEach(el=>{if(el.children.length===0 && /\d+\s+chats\s*·\s*\d+\s+img left/i.test(el.textContent||'')){el.style.zIndex='20';}});};fix();setInterval(fix,2000);})();
