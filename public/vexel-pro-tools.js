/* Vexel Pro Tools: Ask Vexel selection pill + Build Studio live preview */
(function () {
  if (window.__vxProTools) return;
  window.__vxProTools = true;

  // 1. Minimal styles matching Vexel obsidian theme
  var st = document.createElement('style');
  st.textContent = `
    #vxSelPill{position:fixed;z-index:9998;display:none;align-items:center;gap:2px;background:#111327;border:1px solid #2e3268;border-radius:999px;padding:4px;box-shadow:0 10px 28px rgba(0,0,0,.6);transform:translate(-50%,-100%);}
    #vxSelPill.show{display:flex;}
    #vxSelPill button{border:none;background:transparent;color:#f3f4f6;font-size:12.5px;font-weight:700;padding:7px 12px;border-radius:999px;cursor:pointer;white-space:nowrap;}
    #vxSelPill button:active{background:#2563eb;}
    #vxSelPill .vx-sep{width:1px;height:16px;background:#2e3268;}
    .vx-preview-btn{display:inline-flex;align-items:center;gap:4px;border:1px solid #2e3268;background:#151836;color:#7dd3fc;font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:999px;cursor:pointer;margin-left:6px;}
    .vx-preview-btn:active{background:#2563eb;color:#fff;}
    #vxStudioModal{position:fixed;inset:0;z-index:10020;display:none;flex-direction:column;background:#060612;color:#f3f4f6;}
    #vxStudioModal.open{display:flex;}
    .vx-st-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;background:#0d0e1f;border-bottom:1px solid #23254a;}
    .vx-st-title{font-weight:800;font-size:14px;color:#fff;white-space:nowrap;}
    .vx-st-tabs{display:flex;gap:4px;}
    .vx-st-btn{border:1px solid #262952;background:#141630;color:#cbd5e1;font-size:12px;font-weight:700;padding:6px 10px;border-radius:10px;cursor:pointer;}
    .vx-st-btn.active{background:#fff;color:#060612;border-color:#fff;}
    #vxStudioFrame{flex:1;width:100%;border:0;background:#fff;}
    #vxStudioCode{flex:1;width:100%;display:none;overflow:auto;margin:0;padding:14px;background:#0b0c1a;color:#e2e8f0;font-family:ui-monospace,monospace;font-size:12px;line-height:1.5;white-space:pre-wrap;word-break:break-word;}
  `;
  document.head.appendChild(st);

  // 2. Ask Vexel floating selection pill
  var pill = document.createElement('div');
  pill.id = 'vxSelPill';
  pill.innerHTML = '<button type="button" id="vxAskSelBtn">Ask Vexel</button><span class="vx-sep"></span><button type="button" id="vxCopySelBtn">Copy</button>';
  document.body.appendChild(pill);
  var lastSel = '';

  function hidePill() { pill.classList.remove('show'); }

  function updatePill() {
    var sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return hidePill();
    var text = sel.toString().trim();
    if (text.length < 2) return hidePill();
    var node = sel.anchorNode;
    var el = node && node.nodeType === 1 ? node : node && node.parentElement;
    if (!el || !el.closest('#messagesList')) return hidePill();
    var rect = sel.getRangeAt(0).getBoundingClientRect();
    if (!rect || (!rect.width && !rect.height)) return hidePill();
    lastSel = text;
    var top = Math.max(58, rect.top - 10);
    var left = Math.min(window.innerWidth - 95, Math.max(95, rect.left + rect.width / 2));
    pill.style.top = top + 'px';
    pill.style.left = left + 'px';
    pill.classList.add('show');
  }

  var selTimer;
  document.addEventListener('selectionchange', function () {
    clearTimeout(selTimer);
    selTimer = setTimeout(updatePill, 180);
  });

  pill.querySelector('#vxAskSelBtn').addEventListener('click', function () {
    if (!lastSel) return;
    var input = document.querySelector('#messageInput, #promptInput, #chatInput, textarea');
    if (input) {
      var quote = lastSel.length > 260 ? lastSel.slice(0, 260) + '…' : lastSel;
      input.value = 'About this: "' + quote + '"\n\n';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
    }
    try { window.getSelection().removeAllRanges(); } catch (e) {}
    hidePill();
  });

  pill.querySelector('#vxCopySelBtn').addEventListener('click', function () {
    if (!lastSel) return;
    try { navigator.clipboard.writeText(lastSel); } catch (e) {}
    try { window.getSelection().removeAllRanges(); } catch (e) {}
    hidePill();
  });

  // 3. Build Studio live HTML preview modal
  var modal = document.createElement('div');
  modal.id = 'vxStudioModal';
  modal.innerHTML =
    '<div class="vx-st-bar">' +
      '<span class="vx-st-title">Build Studio</span>' +
      '<div class="vx-st-tabs">' +
        '<button type="button" class="vx-st-btn active" id="vxStPreviewTab">Preview</button>' +
        '<button type="button" class="vx-st-btn" id="vxStCodeTab">Code</button>' +
        '<button type="button" class="vx-st-btn" id="vxStDlBtn">Save</button>' +
        '<button type="button" class="vx-st-btn" id="vxStClose">&times;</button>' +
      '</div>' +
    '</div>' +
    '<iframe id="vxStudioFrame" sandbox="allow-scripts allow-forms allow-modals"></iframe>' +
    '<pre id="vxStudioCode"></pre>';
  document.body.appendChild(modal);

  var currentCode = '';
  var frame = modal.querySelector('#vxStudioFrame');
  var codePre = modal.querySelector('#vxStudioCode');
  var tabP = modal.querySelector('#vxStPreviewTab');
  var tabC = modal.querySelector('#vxStCodeTab');

  function openStudio(code) {
    currentCode = code;
    frame.srcdoc = code;
    codePre.textContent = code;
    frame.style.display = 'block';
    codePre.style.display = 'none';
    tabP.classList.add('active');
    tabC.classList.remove('active');
    modal.classList.add('open');
  }

  tabP.addEventListener('click', function () {
    frame.style.display = 'block';
    codePre.style.display = 'none';
    tabP.classList.add('active');
    tabC.classList.remove('active');
  });
  tabC.addEventListener('click', function () {
    frame.style.display = 'none';
    codePre.style.display = 'block';
    tabC.classList.add('active');
    tabP.classList.remove('active');
  });
  modal.querySelector('#vxStDlBtn').addEventListener('click', function () {
    var blob = new Blob([currentCode], { type: 'text/html' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'vexel-build.html';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  modal.querySelector('#vxStClose').addEventListener('click', function () {
    modal.classList.remove('open');
    frame.srcdoc = '';
  });

  function isPreviewableHtml(code) {
    return /<!doctype\s+html|<html[\s>]|<body[\s>]|(<div[\s>].*<\/div>)|(<style[\s>].*<\/style>)/i.test(code);
  }

  function decorateCodeBlocks() {
    var blocks = document.querySelectorAll('#messagesList pre');
    blocks.forEach(function (pre) {
      if (pre.dataset.vxStudioDone) return;
      var codeEl = pre.querySelector('code');
      var code = codeEl ? codeEl.textContent : pre.textContent;
      if (!code || code.length < 30 || !isPreviewableHtml(code)) return;
      pre.dataset.vxStudioDone = '1';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vx-preview-btn';
      btn.textContent = '▶ Preview';
      btn.addEventListener('click', function () { openStudio(codeEl ? codeEl.textContent : pre.textContent); });
      var hdr = pre.previousElementSibling;
      if (hdr && /header|head|bar|meta|top/i.test(hdr.className || '')) {
        hdr.appendChild(btn);
      } else {
        pre.style.position = 'relative';
        btn.style.position = 'absolute';
        btn.style.top = '8px';
        btn.style.right = '8px';
        btn.style.zIndex = '2';
        pre.appendChild(btn);
      }
    });
  }

  // Lightweight periodic scan (no heavy MutationObserver overhead)
  function decorateRealityCheck() {
    var bars = document.querySelectorAll('#messagesList .message-row.model .message-actions');
    bars.forEach(function (bar) {
      if (bar.querySelector('.vx-check-btn')) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'msg-action-btn vx-check-btn';
      btn.textContent = '✓ Check';
      btn.title = 'Reality Check this answer';
      btn.addEventListener('click', function () {
        var row = bar.closest('.message-row.model');
        var bubble = row ? row.querySelector('.message-bubble') : null;
        var snippet = bubble ? (bubble.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 180) : '';
        var input = document.querySelector('#messageInput, #promptInput, #chatInput, textarea');
        if (!input) return;
        input.value = 'Reality check your previous answer' + (snippet ? ' ("' + snippet + (snippet.length >= 180 ? '…' : '') + '")' : '') + ': point out any factual errors, weak assumptions, missing steps, or bugs in the code, and give a short corrected version.';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.focus();
      });
      bar.appendChild(btn);
    });
  }

  function scanAll() { decorateCodeBlocks(); decorateRealityCheck(); }
  setInterval(scanAll, 2000);
  scanAll();

  // 4. ASMR soft tapping sounds + haptic feedback (Web Audio API, zero files)
  if (!window.__vxTapSfx) {
    window.__vxTapSfx = true;
    var actx = null;
    function getAC() {
      if (!actx) {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) actx = new Ctx();
      }
      if (actx && actx.state === 'suspended') {
        try { actx.resume(); } catch (e) {}
      }
      return actx;
    }
    function sfxEnabled() {
      try { return localStorage.getItem('vx_tap_sfx') !== 'off'; } catch (e) { return true; }
    }
    function playTap(freq, dur, vol) {
      if (!sfxEnabled()) return;
      try {
        var c = getAC();
        if (!c) return;
        var now = c.currentTime;
        var osc = c.createOscillator();
        var gain = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.42, now + dur);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + dur + 0.01);
      } catch (e) {}
    }
    function haptic(ms) {
      if (!sfxEnabled()) return;
      try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
    }

    document.addEventListener('pointerdown', function (e) {
      var btn = e.target && e.target.closest('button, a, .history-item, .ah-row, .ahl-del');
      if (!btn) return;
      if (btn.id === 'sendBtn' || btn.classList.contains('send-btn')) {
        playTap(520, 0.055, 0.075);
        haptic(14);
      } else {
        playTap(340, 0.032, 0.05);
        haptic(7);
      }
    }, true);

    // Subtle floating mute/unmute button (small & out of the way)
    var sbBtn = document.createElement('button');
    sbBtn.type = 'button';
    sbBtn.id = 'vxSfxToggle';
    sbBtn.title = 'Toggle ASMR tap sounds & haptics';
    sbBtn.style.cssText = 'position:fixed;left:12px;bottom:142px;z-index:900;width:36px;height:36px;border-radius:999px;border:1px solid #262952;background:rgba(13,14,31,0.9);color:#e2e8f0;font-size:15px;display:flex;align-items:center;justify-content:center;cursor:pointer;';
    var ICON_ON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>';
    var ICON_OFF = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>';
    function syncIcon() { sbBtn.innerHTML = sfxEnabled() ? ICON_ON : ICON_OFF; }
    syncIcon();
    sbBtn.addEventListener('click', function () {
      try { localStorage.setItem('vx_tap_sfx', sfxEnabled() ? 'off' : 'on'); } catch (e) {}
      syncIcon();
      if (sfxEnabled()) { playTap(460, 0.045, 0.07); haptic(10); }
    });
    document.body.appendChild(sbBtn);
  }

  // 5. Soft ASMR pop when a new reply row arrives (respects vx_tap_sfx mute toggle)
  if (!window.__vxReplyPop) {
    window.__vxReplyPop = true;
    var lastModelCount = document.querySelectorAll('#messagesList .message-row.model').length;
    setInterval(function () {
      var count = document.querySelectorAll('#messagesList .message-row.model').length;
      if (count > lastModelCount) {
        lastModelCount = count;
        try {
          if (localStorage.getItem('vx_tap_sfx') !== 'off') {
            var Ctx = window.AudioContext || window.webkitAudioContext;
            if (Ctx) {
              var c = window.__vxPopCtx || (window.__vxPopCtx = new Ctx());
              if (c.state === 'suspended') c.resume();
              var now = c.currentTime;
              var osc = c.createOscillator();
              var g = c.createGain();
              osc.type = 'sine';
              osc.frequency.setValueAtTime(290, now);
              osc.frequency.exponentialRampToValueAtTime(165, now + 0.085);
              g.gain.setValueAtTime(0.03, now);
              g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
              osc.connect(g);
              g.connect(c.destination);
              osc.start(now);
              osc.stop(now + 0.095);
            }
            if (navigator.vibrate) navigator.vibrate(5);
          }
        } catch (e) {}
      } else if (count < lastModelCount) {
        lastModelCount = count;
      }
    }, 350);
  }

  // 6. Clean Gemini-style icon-only action bar
  var _I = {
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    listen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    regen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M3 22v-6h6"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
  };
  function vxIconifyActions() {
    document.querySelectorAll('#messagesList .message-row.model .msg-action-btn').forEach(function (btn) {
      if (btn.dataset.vxIconDone) return;
      var txt = (btn.textContent || btn.getAttribute('aria-label') || btn.title || '').toLowerCase();
      var svg = null;
      if (txt.includes('copy')) { svg = _I.copy; btn.title = 'Copy'; }
      else if (txt.includes('listen') || txt.includes('speak') || txt.includes('read')) { svg = _I.listen; btn.title = 'Listen'; btn.classList.add('vx-icon-right'); }
      else if (txt.includes('regen') || txt.includes('retry')) { svg = _I.regen; btn.title = 'Regenerate'; }
      else if (txt.includes('check') || btn.classList.contains('vx-check-btn')) { svg = _I.check; btn.title = 'Reality Check'; }
      if (svg) {
        btn.innerHTML = svg;
        btn.dataset.vxIconDone = '1';
      }
    });
  }
  setInterval(vxIconifyActions, 1000);
  vxIconifyActions();

  // 7. Render textbook LaTeX math (KaTeX) inside AI replies
  function vxRenderMath() {
    if (typeof window.renderMathInElement !== 'function') return;
    document.querySelectorAll('#messagesList .message-row.model .message-bubble').forEach(function (el) {
      var len = (el.textContent || '').length;
      if (el.dataset.vxMathLen === String(len)) return;
      if (!/[\\$]/.test(el.textContent || '')) return;
      try {
        window.renderMathInElement(el, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '\\[', right: '\\]', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\(', right: '\\)', display: false }
          ],
          throwOnError: false,
          ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code']
        });
        el.dataset.vxMathLen = String((el.textContent || '').length);
      } catch (e) {}
    });
  }
  setInterval(vxRenderMath, 1000);
})();
