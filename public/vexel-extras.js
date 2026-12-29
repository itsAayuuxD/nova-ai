(function () {
  const s = document.createElement('style');
  s.textContent =
    '.vx-err-hl{background:rgba(239,68,68,.16);border-left:2px solid #f87171;padding:1px 5px;border-radius:4px;color:#fecaca;}' +
    '.vx-url-hl{color:#93c5fd;text-decoration:underline;text-underline-offset:2px;}' +
    '#vx-voice-timer{position:fixed;left:50%;transform:translateX(-50%);top:76px;z-index:10055;display:none;align-items:center;gap:10px;padding:8px 14px;border-radius:999px;background:rgba(16,16,30,.92);border:1px solid rgba(167,139,250,.4);color:#fff;font:600 13px ui-monospace,monospace;backdrop-filter:blur(10px);}' +
    '#vx-voice-timer button{border:none;background:transparent;color:#9ca3af;font-size:16px;cursor:pointer;padding:0 2px;}';
  document.head.appendChild(s);

  // 1) Share-to-Unlock (+10 bonus chats, 1x/day)
  function shareUnlock() {
    const today = new Date().toISOString().slice(0, 10);
    const msg = encodeURIComponent('Try Vexel by Aayuxd — free AI chat, Voice Live, images & exam study packs: https://nova-ai-6c4s.onrender.com');
    window.open('https://wa.me/?text=' + msg, '_blank', 'noopener');
    if (localStorage.getItem('vx_share_day') !== today) {
      localStorage.setItem('vx_share_day', today);
      const bonus = Number(localStorage.getItem('vx_bonus_chats') || '0') + 10;
      localStorage.setItem('vx_bonus_chats', String(bonus));
      if (window.VexelMagic) window.VexelMagic.toast('+10 bonus chats unlocked!');
    } else if (window.VexelMagic) {
      window.VexelMagic.toast('Thanks for sharing Vexel!');
    }
  }

  function injectShareRow() {
    const panel = document.getElementById('vx-hub-panel');
    if (!panel || panel.querySelector('#vx-share-unlock')) return;
    const row = document.createElement('div');
    row.id = 'vx-share-unlock';
    row.className = 'vx-row';
    row.style.cursor = 'pointer';
    row.innerHTML = '<span>Share Vexel on WhatsApp<span class="vx-sub">Unlock +10 bonus chats today</span></span><span style="color:#34d399;font-size:12px;font-weight:700;">+10</span>';
    row.onclick = shareUnlock;
    panel.appendChild(row);
  }

  // 2) Voice-to-Visual SVG Timer Ring
  const tv = document.createElement('div');
  tv.id = 'vx-voice-timer';
  tv.innerHTML = '<svg width="26" height="26" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="3"/><circle id="vx-vt-arc" cx="18" cy="18" r="15" fill="none" stroke="#a78bfa" stroke-width="3" stroke-linecap="round" stroke-dasharray="94.2" stroke-dashoffset="0" transform="rotate(-90 18 18)"/></svg><span id="vx-vt-txt">00:00</span><button id="vx-vt-x" type="button">×</button>';
  document.body.appendChild(tv);
  let tInt = null;

  function stopTimer() {
    if (tInt) { clearInterval(tInt); tInt = null; }
    tv.style.display = 'none';
  }
  tv.querySelector('#vx-vt-x').onclick = stopTimer;

  function startTimer(sec) {
    stopTimer();
    const total = Math.max(5, Math.min(Number(sec) || 60, 3600));
    let left = total;
    const arc = tv.querySelector('#vx-vt-arc');
    const txt = tv.querySelector('#vx-vt-txt');
    const paint = () => {
      const m = String(Math.floor(left / 60)).padStart(2, '0');
      const r = String(left % 60).padStart(2, '0');
      txt.textContent = m + ':' + r;
      arc.setAttribute('stroke-dashoffset', String((94.2 * (1 - left / total)).toFixed(1)));
    };
    paint();
    tv.style.display = 'flex';
    tInt = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        stopTimer();
        if (window.VexelMagic) window.VexelMagic.toast('Timer done!');
        return;
      }
      paint();
    }, 1000);
  }

  // 3) Lightweight Error-Log & URL X-Ray
  const errRe = /(TypeError|ReferenceError|SyntaxError|RangeError|Uncaught Error|ERR_[A-Z_]+):/g;
  function xrayScan() {
    const nodes = document.querySelectorAll('.msg, .message, .bubble, pre code, p');
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (el.__vxXray || el.children.length > 0) continue;
      const t = el.textContent || '';
      if (!errRe.test(t)) { el.__vxXray = true; continue; }
      errRe.lastIndex = 0;
      const esc = t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      el.innerHTML = esc.replace(errRe, '<span class="vx-err-hl">$1:</span>');
      el.__vxXray = true;
    }
  }

  window.VexelExtras = { shareUnlock, startTimer, stopTimer };
  setInterval(() => {
    injectShareRow();
    xrayScan();
    const ov = document.getElementById('ae-voice-ov');
    if (tInt && ov && getComputedStyle(ov).display === 'none') stopTimer();
  }, 1200);
})();
