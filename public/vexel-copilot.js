(function () {
  const s = document.createElement('style');
  s.textContent =
    '#vx-copilot-bar{position:fixed;left:50%;transform:translateX(-50%);bottom:86px;z-index:9990;display:none;align-items:center;gap:6px;max-width:92vw;padding:6px 10px;border-radius:999px;background:rgba(18,16,32,.92);border:1px solid rgba(167,139,250,.38);backdrop-filter:blur(10px);color:#f3f4f6;font:500 12px/1.2 system-ui,-apple-system,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.45);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
    '#vx-copilot-bar button{border:none;border-radius:999px;padding:4px 9px;font-size:11.5px;font-weight:600;cursor:pointer;}' +
    '#vx-cp-go{background:#7c3aed;color:#fff;}' +
    '#vx-cp-x{background:transparent;color:#9ca3af;padding:4px 6px!important;}' +
    '#vx-rate-nudge{position:fixed;left:50%;transform:translateX(-50%);bottom:130px;z-index:9989;display:none;align-items:center;gap:8px;padding:8px 12px;border-radius:14px;background:rgba(18,16,32,.95);border:1px solid rgba(255,255,255,.14);color:#e5e7eb;font:500 12px system-ui,-apple-system,sans-serif;box-shadow:0 10px 28px rgba(0,0,0,.5);}' +
    '#vx-rate-nudge button{border:none;border-radius:8px;padding:5px 9px;font-size:11.5px;font-weight:600;cursor:pointer;}';
  document.head.appendChild(s);

  const bar = document.createElement('div');
  bar.id = 'vx-copilot-bar';
  bar.innerHTML = '<span id="vx-cp-txt" style="max-width:56vw;overflow:hidden;text-overflow:ellipsis;"></span><button id="vx-cp-go" type="button">Use</button><button id="vx-cp-x" type="button">×</button>';
  document.body.appendChild(bar);

  let currentAction = null;
  let hideTimer = null;
  let lastClip = localStorage.getItem('vx_last_clip') || '';

  function showPill(label, btnText, onUse, ms = 8000) {
    clearTimeout(hideTimer);
    bar.querySelector('#vx-cp-txt').textContent = label;
    bar.querySelector('#vx-cp-go').textContent = btnText;
    currentAction = onUse;
    bar.style.display = 'flex';
    hideTimer = setTimeout(() => { bar.style.display = 'none'; }, ms);
  }

  bar.querySelector('#vx-cp-go').onclick = () => {
    bar.style.display = 'none';
    if (currentAction) currentAction();
  };
  bar.querySelector('#vx-cp-x').onclick = () => { bar.style.display = 'none'; };

  function getInput() {
    return document.querySelector('#msg-input, textarea[placeholder], input[type="text"][placeholder*="Ask" i], textarea');
  }

  function fillAndFocus(text) {
    const inp = getInput();
    if (!inp) return;
    inp.value = text;
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.focus();
  }

  // 1) Clipboard Auto-Sense (runs softly on input focus)
  async function checkClipboard() {
    if (!navigator.clipboard || !navigator.clipboard.readText) return;
    try {
      const txt = (await navigator.clipboard.readText() || '').trim();
      if (!txt || txt.length < 10 || txt.length > 600 || txt === lastClip) return;
      lastClip = txt;
      localStorage.setItem('vx_last_clip', txt);
      const looksLikeChat = txt.length < 180 && /\?|hey|bro|yaar|please|can you|kal|aaj/i.test(txt);
      const preview = txt.slice(0, 32) + (txt.length > 32 ? '…' : '');
      showPill(
        looksLikeChat ? 'Reply to: "' + preview + '"' : 'Explain copied: "' + preview + '"',
        looksLikeChat ? 'Draft' : 'Analyze',
        () => fillAndFocus(
          looksLikeChat
            ? 'Give me 3 short natural replies to this message:\n"' + txt + '"'
            : 'Explain this clearly and briefly:\n"' + txt + '"'
        )
      );
    } catch { /* permission not granted — stay silent */ }
  }

  // 2) Ghost Typing Co-Pilot (2.5s pause)
  let typeTimer = null;
  function pickEnding(val) {
    const v = val.toLowerCase();
    if (/code|html|js|python|css|fix|error/.test(v)) return 'with working code & 1-line explanation';
    if (/matrix|physics|chem|bio|math|formula|chapter|board|hsc|exam/.test(v)) return 'step-by-step for exams';
    if (/game|app|website|make a/.test(v)) return 'as a single playable HTML file';
    if (/explain|what is|how/.test(v)) return 'in simple Hinglish with an example';
    return 'in short crisp bullets';
  }

  function bindInput() {
    const inp = getInput();
    if (!inp || inp.__vxCopilot) return;
    inp.__vxCopilot = true;
    inp.addEventListener('focus', () => setTimeout(checkClipboard, 250));
    inp.addEventListener('input', () => {
      clearTimeout(typeTimer);
      const v = (inp.value || '').trim();
      if (v.length < 8 || v.length > 140) return;
      typeTimer = setTimeout(() => {
        if ((inp.value || '').trim() !== v) return;
        const add = pickEnding(v);
        if (v.toLowerCase().includes(add.slice(0, 10).toLowerCase())) return;
        showPill('Finish: + ' + add, 'Add', () => fillAndFocus(v + ' ' + add), 6500);
      }, 2500);
    });
  }

  // 3) Smart Post-Answer Rating Nudge (after 5+ replies, 14-day cooldown)
  function checkRatingNudge() {
    const last = Number(localStorage.getItem('vx_rate_ts') || '0');
    if (Date.now() - last < 14 * 24 * 60 * 60 * 1000) return;
    const count = Number(sessionStorage.getItem('vx_reply_count') || '0') + 1;
    sessionStorage.setItem('vx_reply_count', String(count));
    if (count !== 5) return;

    const n = document.createElement('div');
    n.id = 'vx-rate-nudge';
    n.style.display = 'flex';
    n.innerHTML = '<span>Enjoying Vexel?</span><button id="vx-rn-yes" style="background:#7c3aed;color:#fff;">Love it</button><button id="vx-rn-no" style="background:rgba(255,255,255,.1);color:#d1d5db;">Later</button>';
    document.body.appendChild(n);
    n.querySelector('#vx-rn-yes').onclick = () => {
      localStorage.setItem('vx_rate_ts', String(Date.now()));
      n.remove();
      if (window.VexelMagic) window.VexelMagic.toast('Thanks for supporting Vexel!');
    };
    n.querySelector('#vx-rn-no').onclick = () => {
      localStorage.setItem('vx_rate_ts', String(Date.now()));
      n.remove();
    };
  }

  const origFetch = window.fetch;
  window.fetch = function (...args) {
    const url = String(args[0] || '');
    const p = origFetch.apply(this, args);
    if (url.includes('/api/chat')) {
      p.then(r => { if (r && r.ok) setTimeout(checkRatingNudge, 2000); }).catch(() => {});
    }
    return p;
  };

  setInterval(bindInput, 1000);
})();
