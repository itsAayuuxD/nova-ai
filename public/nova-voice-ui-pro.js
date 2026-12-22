(() => {
  'use strict';

  function injectProStyles() {
    if (document.getElementById('novaProUiStyles')) return;
    const st = document.createElement('style');
    st.id = 'novaProUiStyles';
    st.textContent = `
      /* ---- Pro UI Refresh (Subtle Glassmorphism & Mobile Polish) ---- */
      header, .topbar, .top-bar {
        backdrop-filter: blur(14px) !important;
        -webkit-backdrop-filter: blur(14px) !important;
      }
      .message, .msg {
        transition: transform .14s ease, opacity .18s ease;
      }
      .message-content, .msg-content {
        line-height: 1.6 !important;
        letter-spacing: 0.005em;
      }
      .message-content pre, .msg-content pre {
        border: 1px solid rgba(129, 140, 248, 0.22) !important;
        border-radius: 14px !important;
      }
      textarea#messageInput, textarea#promptInput {
        line-height: 1.45 !important;
      }
      * {
        -webkit-tap-highlight-color: transparent;
      }
      ::-webkit-scrollbar { width: 5px; height: 5px; }
      ::-webkit-scrollbar-thumb { background: rgba(129, 140, 248, 0.28); border-radius: 99px; }
      ::-webkit-scrollbar-track { background: transparent; }

      /* ---- Live Voice 2.0 Fullscreen OLED Overlay ---- */
      #nv2Overlay {
        position: fixed;
        inset: 0;
        z-index: 99998;
        display: none;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        padding: 28px 22px 36px;
        background: radial-gradient(circle at 50% 42%, #0e1428 0%, #05070d 62%, #020307 100%);
        color: #f4f7ff;
        box-sizing: border-box;
      }
      #nv2Overlay.open { display: flex; }
      .nv2-top {
        width: 100%;
        max-width: 460px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .nv2-brand {
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 0.14em;
        opacity: 0.85;
      }
      .nv2-lang {
        display: inline-flex;
        border-radius: 999px;
        border: 1px solid rgba(255,255,255,.16);
        background: rgba(255,255,255,.06);
        overflow: hidden;
      }
      .nv2-lang button {
        border: 0;
        background: transparent;
        color: #cbd5ff;
        font-size: 11px;
        font-weight: 700;
        padding: 5px 11px;
        cursor: pointer;
      }
      .nv2-lang button.active {
        background: #6366f1;
        color: #fff;
      }
      .nv2-center {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 22px;
        width: 100%;
        max-width: 420px;
        text-align: center;
      }
      .nv2-orb-wrap {
        position: relative;
        width: 176px;
        height: 176px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      }
      .nv2-ring {
        position: absolute;
        inset: -12px;
        border-radius: 50%;
        border: 1px solid rgba(56,189,248,.28);
        animation: nv2Pulse 2.4s ease-out infinite;
      }
      .nv2-orb {
        width: 148px;
        height: 148px;
        border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, #67e8f9, #6366f1 55%, #1e1b4b 100%);
        box-shadow: 0 0 48px rgba(99,102,241,.55), 0 0 96px rgba(34,211,238,.25);
        transition: background .35s ease, box-shadow .35s ease, transform .25s ease;
        animation: nv2Breathe 3.2s ease-in-out infinite;
      }
      #nv2Overlay[data-state="listening"] .nv2-orb {
        background: radial-gradient(circle at 35% 30%, #67e8f9, #0ea5e9 58%, #0f172a 100%);
        box-shadow: 0 0 60px rgba(34,211,238,.65), 0 0 110px rgba(14,165,233,.32);
        animation: nv2Active 1.2s ease-in-out infinite;
      }
      #nv2Overlay[data-state="thinking"] .nv2-orb {
        background: radial-gradient(circle at 35% 30%, #f0abfc, #7c3aed 58%, #1e1b4b 100%);
        box-shadow: 0 0 60px rgba(168,85,247,.68), 0 0 110px rgba(124,58,237,.35);
        animation: nv2Spin 1.8s linear infinite;
      }
      #nv2Overlay[data-state="speaking"] .nv2-orb {
        background: radial-gradient(circle at 35% 30%, #6ee7b7, #10b981 58%, #064e3b 100%);
        box-shadow: 0 0 62px rgba(16,185,129,.65), 0 0 110px rgba(52,211,153,.3);
        animation: nv2Active 0.9s ease-in-out infinite;
      }
      @keyframes nv2Breathe { 0%,100%{transform:scale(1)} 50%{transform:scale(1.05)} }
      @keyframes nv2Active { 0%,100%{transform:scale(1)} 50%{transform:scale(1.11)} }
      @keyframes nv2Pulse { 0%{transform:scale(.92);opacity:.7} 100%{transform:scale(1.22);opacity:0} }
      @keyframes nv2Spin { 0%{filter:hue-rotate(0deg);transform:scale(1.03)} 100%{filter:hue-rotate(35deg);transform:scale(1.03)} }
      .nv2-status {
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #a5b4fc;
      }
      .nv2-caption {
        min-height: 54px;
        font-size: 15px;
        line-height: 1.5;
        color: #e5ebff;
        padding: 0 8px;
        max-height: 150px;
        overflow-y: auto;
      }
      .nv2-controls {
        display: flex;
        align-items: center;
        gap: 18px;
      }
      .nv2-ctrl {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        border: 1px solid rgba(255,255,255,.16);
        background: rgba(255,255,255,.08);
        color: #fff;
        font-size: 20px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .nv2-ctrl.muted { background: rgba(245,158,11,.22); border-color: #f59e0b; }
      .nv2-ctrl.end { background: #ef4444; border-color: #ef4444; }
      #nv2Fab {
        position: fixed;
        right: 14px;
        bottom: 108px;
        z-index: 46;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        border: 1px solid rgba(129,140,248,.48);
        background: linear-gradient(135deg, #6366f1, #06b6d4);
        color: #fff;
        font-size: 17px;
        cursor: pointer;
        box-shadow: 0 8px 24px rgba(79,70,229,.42);
        display: flex;
        align-items: center;
        justify-content: center;
      }
    `;
    document.head.appendChild(st);
  }

  let lang = 'en-IN';
  let active = false;
  let muted = false;
  let recognition = null;
  let history = [];

  function setState(stateName, statusText, captionText) {
    const ov = document.getElementById('nv2Overlay');
    if (!ov) return;
    ov.dataset.state = stateName;
    ov.querySelector('.nv2-status').textContent = statusText;
    if (typeof captionText === 'string') {
      ov.querySelector('.nv2-caption').textContent = captionText;
    }
  }

  function pickVoice() {
    const vs = window.speechSynthesis?.getVoices() || [];
    const rules = [
      (v) => /google/i.test(v.name) && v.lang.toLowerCase().startsWith(lang.slice(0, 2)),
      (v) => /natural|neural|neerja|aria|jenny/i.test(v.name),
      (v) => v.lang.toLowerCase() === lang.toLowerCase(),
      (v) => /^en/i.test(v.lang)
    ];
    for (const r of rules) {
      const m = vs.find(r);
      if (m) return m;
    }
    return vs[0] || null;
  }

  function cleanForVoice(text) {
    return String(text || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/[*_`#>~|]/g, ' ')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 650);
  }

  function stopListening() {
    try { if (recognition) recognition.stop(); } catch { /* noop */ }
  }

  function startListening() {
    if (!active || muted) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setState('idle', 'Not Supported', 'Voice input requires Chrome on Android or Desktop.');
      return;
    }
    stopListening();
    recognition = new SR();
    recognition.lang = lang;
    recognition.interimResults = true;
    recognition.continuous = false;

    let finalText = '';
    setState('listening', 'Listening...', 'Speak naturally...');

    recognition.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += t + ' ';
        else interim += t;
      }
      setState('listening', 'Listening...', (finalText + interim).trim() || 'Speak naturally...');
    };

    recognition.onend = () => {
      const prompt = finalText.trim();
      if (!active) return;
      if (prompt.length >= 2) {
        askNovaVoice(prompt);
      } else if (!muted) {
        setTimeout(startListening, 350);
      }
    };

    recognition.onerror = () => {
      if (active && !muted) setTimeout(startListening, 700);
    };

    try { recognition.start(); } catch { /* noop */ }
  }

  async function askNovaVoice(userText) {
    setState('thinking', 'Thinking...', userText);
    history.push({ role: 'user', content: userText });
    if (history.length > 10) history = history.slice(-10);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'openai/gpt-oss-120b',
          messages: history,
          systemInstruction: lang === 'en-IN'
            ? 'You are NOVA Live Voice by Aayuxd. Reply naturally in 1 to 3 short spoken sentences. Friendly Hinglish or English to match the user. No markdown or bullet symbols.'
            : 'You are NOVA Live Voice by Aayuxd. Reply naturally in 1 to 3 short spoken sentences. No markdown or bullet symbols.'
        })
      });
      const raw = await res.text();
      let reply = '';
      try {
        const data = JSON.parse(raw);
        reply = data.reply || data.text || data.response || data.content || '';
      } catch {
        // Handle SSE streaming lines if returned
        const lines = raw.split('\n');
        for (const line of lines) {
          if (line.startsWith('data:')) {
            const payload = line.slice(5).trim();
            if (payload === '[DONE]') continue;
            try {
              const obj = JSON.parse(payload);
              reply += obj.text || obj.delta || obj.chunk || '';
            } catch { /* ignore */ }
          }
        }
      }
      reply = cleanForVoice(reply) || "Sorry, I didn't catch that clearly. Try again.";
      history.push({ role: 'assistant', content: reply });
      speak(reply);
    } catch {
      speak('Network hiccup. Please try again.');
    }
  }

  function speak(text) {
    if (!active) return;
    if (!window.speechSynthesis) {
      setState('speaking', 'Reply', text);
      setTimeout(startListening, 2200);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    if (v) u.voice = v;
    u.lang = lang;
    u.rate = 1.03;
    setState('speaking', 'Speaking · tap orb to interrupt', text);
    u.onend = () => { if (active && !muted) startListening(); };
    u.onerror = () => { if (active && !muted) startListening(); };
    window.speechSynthesis.speak(u);
  }

  function openVoice() {
    ensureOverlay();
    active = true;
    muted = false;
    document.getElementById('nv2Mute').classList.remove('muted');
    document.getElementById('nv2Overlay').classList.add('open');
    startListening();
  }

  function closeVoice() {
    active = false;
    stopListening();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    const ov = document.getElementById('nv2Overlay');
    if (ov) ov.classList.remove('open');
  }

  function ensureOverlay() {
    if (document.getElementById('nv2Overlay')) return;
    const ov = document.createElement('div');
    ov.id = 'nv2Overlay';
    ov.dataset.state = 'idle';
    ov.innerHTML = `
      <div class="nv2-top">
        <div class="nv2-brand">NOVA LIVE</div>
        <div class="nv2-lang">
          <button type="button" data-lang="en-IN" class="active">IN / Hinglish</button>
          <button type="button" data-lang="en-US">EN</button>
        </div>
      </div>
      <div class="nv2-center">
        <div class="nv2-orb-wrap" id="nv2Orb" title="Tap to interrupt">
          <div class="nv2-ring"></div>
          <div class="nv2-orb"></div>
        </div>
        <div class="nv2-status">Ready</div>
        <div class="nv2-caption">Tap the orb anytime to interrupt</div>
      </div>
      <div class="nv2-controls">
        <button type="button" class="nv2-ctrl" id="nv2Mute" title="Mute">🎙️</button>
        <button type="button" class="nv2-ctrl end" id="nv2End" title="End">✕</button>
      </div>
    `;
    document.body.appendChild(ov);

    ov.querySelectorAll('.nv2-lang button').forEach((b) => {
      b.addEventListener('click', () => {
        ov.querySelectorAll('.nv2-lang button').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        lang = b.dataset.lang;
      });
    });

    ov.querySelector('#nv2Orb').addEventListener('click', () => {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (muted) return;
      startListening();
    });

    ov.querySelector('#nv2Mute').addEventListener('click', (e) => {
      muted = !muted;
      e.currentTarget.classList.toggle('muted', muted);
      e.currentTarget.textContent = muted ? '🔇' : '🎙️';
      if (muted) {
        stopListening();
        setState('idle', 'Muted', 'Tap mic to resume');
      } else {
        startListening();
      }
    });

    ov.querySelector('#nv2End').addEventListener('click', closeVoice);
  }

  function addFab() {
    if (document.getElementById('nv2Fab')) return;
    const fab = document.createElement('button');
    fab.id = 'nv2Fab';
    fab.type = 'button';
    fab.title = 'NOVA Live Voice 2.0';
    fab.textContent = '🎧';
    fab.addEventListener('click', openVoice);
    document.body.appendChild(fab);
  }

  function init() {
    injectProStyles();
    addFab();
  }

  window.novaLive2 = { open: openVoice, close: closeVoice };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
