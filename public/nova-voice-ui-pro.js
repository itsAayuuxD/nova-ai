(() => {
  'use strict';

  const SVG_MIC = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><line x1="12" y1="18" x2="12" y2="21"/></svg>`;
  const SVG_MIC_OFF = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="3" x2="21" y2="21"/><path d="M9 9v2a3 3 0 0 0 5.12 2.12M15 9.34V6a3 3 0 0 0-5.94-.6"/><path d="M17 16.95A7 7 0 0 1 5 12v-1m14 0v1a7 7 0 0 1-.11 1.23"/><line x1="12" y1="19" x2="12" y2="22"/></svg>`;
  const SVG_X = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>`;
  const SVG_WAVE = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="10" x2="4" y2="14"/><line x1="8" y1="6" x2="8" y2="18"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="16" y1="7" x2="16" y2="17"/><line x1="20" y1="10" x2="20" y2="14"/></svg>`;

  function injectProStyles() {
    if (document.getElementById('novaProUiStyles')) return;
    const st = document.createElement('style');
    st.id = 'novaProUiStyles';
    st.textContent = `
      
      /* aether-boot-perf */
      .splash, #splash, #splashScreen, [class*="splash"] { will-change: transform, opacity; transform: translateZ(0); }
      body.aether-booting header, body.aether-booting .topbar, body.aether-booting .top-bar, body.aether-booting #npUsagePill, body.aether-booting #nv2Fab {
        backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
      }

      header, .topbar, .top-bar { backdrop-filter: blur(16px) !important; -webkit-backdrop-filter: blur(16px) !important; }
      .message-content, .msg-content { line-height: 1.62 !important; }
      .message-content pre, .msg-content pre { border: 1px solid rgba(148,163,255,.2) !important; border-radius: 14px !important; }
      * { -webkit-tap-highlight-color: transparent; }
      ::-webkit-scrollbar { width: 5px; height: 5px; }
      ::-webkit-scrollbar-thumb { background: rgba(148,163,255,.25); border-radius: 99px; }

      /* ---- Live Voice 2.5 Fullscreen Aurora Studio ---- */
      #nv2Overlay {
        position: fixed; inset: 0; z-index: 99998;
        display: none; flex-direction: column; align-items: center; justify-content: space-between;
        padding: max(28px, env(safe-area-inset-top)) 24px max(38px, env(safe-area-inset-bottom));
        background: radial-gradient(ellipse 80% 55% at 50% 44%, #0c1226 0%, #05070e 58%, #020307 100%);
        color: #f8fafc; box-sizing: border-box;
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif;
        overflow: hidden;
      }
      #nv2Overlay.open { display: flex; }

      /* Ambient background glow reacting to state */
      .nv2-ambient {
        position: absolute; width: 460px; height: 460px; border-radius: 50%;
        top: 50%; left: 50%; transform: translate(-50%, -56%);
        filter: blur(95px); opacity: .28; pointer-events: none;
        background: #38bdf8; transition: background .7s ease, opacity .5s ease;
      }
      #nv2Overlay[data-state="thinking"] .nv2-ambient { background: #a855f7; opacity: .34; }
      #nv2Overlay[data-state="speaking"] .nv2-ambient { background: #10b981; opacity: .32; }
      #nv2Overlay[data-state="idle"] .nv2-ambient { background: #6366f1; opacity: .18; }

      .nv2-top {
        position: relative; z-index: 2;
        width: 100%; max-width: 440px;
        display: flex; align-items: center; justify-content: space-between;
      }
      .nv2-brand {
        display: inline-flex; align-items: center; gap: 8px;
        font-size: 12px; font-weight: 600; letter-spacing: .12em; color: rgba(248,250,252,.78);
      }
      .nv2-dot {
        width: 7px; height: 7px; border-radius: 50%; background: #38bdf8;
        box-shadow: 0 0 10px #38bdf8; transition: background .4s, box-shadow .4s;
      }
      #nv2Overlay[data-state="thinking"] .nv2-dot { background: #c084fc; box-shadow: 0 0 10px #c084fc; }
      #nv2Overlay[data-state="speaking"] .nv2-dot { background: #34d399; box-shadow: 0 0 10px #34d399; }

      .nv2-lang {
        display: inline-flex; padding: 3px; border-radius: 999px;
        background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.1);
        backdrop-filter: blur(12px);
      }
      .nv2-lang button {
        border: 0; background: transparent; color: rgba(226,232,240,.66);
        font-size: 11px; font-weight: 600; padding: 5px 12px; border-radius: 999px;
        cursor: pointer; transition: background .2s, color .2s;
      }
      .nv2-lang button.active { background: rgba(255,255,255,.14); color: #fff; }

      .nv2-center {
        position: relative; z-index: 2;
        display: flex; flex-direction: column; align-items: center; gap: 28px;
        width: 100%; max-width: 420px; text-align: center;
      }

      /* Multi-layer liquid-glass Aurora Sphere */
      .nv2-orb-wrap {
        position: relative; width: 224px; height: 224px;
        display: flex; align-items: center; justify-content: center; cursor: pointer;
        user-select: none; transition: transform .18s ease;
      }
      .nv2-orb-wrap:active { transform: scale(.96); }
      .nv2-orb-shell {
        position: relative; width: 184px; height: 184px; border-radius: 50%;
        overflow: hidden; background: rgba(8,12,24,.92);
        border: 1px solid rgba(255,255,255,.14);
        box-shadow:
          inset 0 0 36px rgba(255,255,255,.08),
          0 24px 64px rgba(0,0,0,.62),
          0 0 70px rgba(56,189,248,.22);
        transition: box-shadow .5s ease, transform .15s ease;
      }
      #nv2Overlay[data-state="thinking"] .nv2-orb-shell {
        box-shadow: inset 0 0 42px rgba(255,255,255,.12), 0 24px 64px rgba(0,0,0,.62), 0 0 78px rgba(168,85,247,.32);
      }
      #nv2Overlay[data-state="speaking"] .nv2-orb-shell {
        box-shadow: inset 0 0 42px rgba(255,255,255,.12), 0 24px 64px rgba(0,0,0,.62), 0 0 78px rgba(16,185,129,.3);
      }
      .nv2-blob {
        position: absolute; border-radius: 50%; filter: blur(22px);
        mix-blend-mode: screen; opacity: .88;
        transition: background .7s ease;
      }
      .nv2-b1 {
        width: 145px; height: 145px; top: -18px; left: -12px;
        background: radial-gradient(circle, #38bdf8, #2563eb 70%, transparent);
        animation: nv2Drift1 6.2s ease-in-out infinite;
      }
      .nv2-b2 {
        width: 150px; height: 150px; bottom: -26px; right: -16px;
        background: radial-gradient(circle, #818cf8, #06b6d4 72%, transparent);
        animation: nv2Drift2 7.4s ease-in-out infinite;
      }
      .nv2-b3 {
        width: 120px; height: 120px; top: 38px; left: 32px;
        background: radial-gradient(circle, #e0f2fe, #38bdf8 65%, transparent);
        opacity: .6; animation: nv2Drift3 5.1s ease-in-out infinite;
      }
      #nv2Overlay[data-state="thinking"] .nv2-b1 { background: radial-gradient(circle, #e879f9, #7c3aed 70%, transparent); animation-duration: 2.8s; }
      #nv2Overlay[data-state="thinking"] .nv2-b2 { background: radial-gradient(circle, #818cf8, #db2777 72%, transparent); animation-duration: 3.1s; }
      #nv2Overlay[data-state="thinking"] .nv2-b3 { background: radial-gradient(circle, #f5d0fe, #a855f7 65%, transparent); animation-duration: 2.4s; }
      #nv2Overlay[data-state="speaking"] .nv2-b1 { background: radial-gradient(circle, #34d399, #0891b2 70%, transparent); animation-duration: 3.2s; }
      #nv2Overlay[data-state="speaking"] .nv2-b2 { background: radial-gradient(circle, #2dd4bf, #10b981 72%, transparent); animation-duration: 3.6s; }
      #nv2Overlay[data-state="speaking"] .nv2-b3 { background: radial-gradient(circle, #d1fae5, #34d399 65%, transparent); animation-duration: 2.7s; }

      /* Crisp glass lens specular highlight */
      .nv2-gloss {
        position: absolute; inset: 0; border-radius: 50%; pointer-events: none;
        background: radial-gradient(ellipse 68% 42% at 50% 14%, rgba(255,255,255,.32), rgba(255,255,255,.04) 55%, transparent 72%);
      }
      /* Canvas equalizer bars centered inside the orb */
      #nv2Canvas {
        position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;
      }

      @keyframes nv2Drift1 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(42px,34px) scale(1.16)} }
      @keyframes nv2Drift2 { 0%,100%{transform:translate(0,0) scale(1.06)} 50%{transform:translate(-38px,-32px) scale(.94)} }
      @keyframes nv2Drift3 { 0%,100%{transform:translate(-8px,6px) scale(.96)} 50%{transform:translate(16px,-14px) scale(1.18)} }

      .nv2-status {
        font-size: 12px; font-weight: 500; letter-spacing: .04em;
        color: rgba(203,213,225,.72);
      }
      .nv2-caption {
        min-height: 54px; max-height: 140px; overflow-y: auto;
        font-size: 17px; font-weight: 400; line-height: 1.5;
        color: rgba(248,250,252,.94); padding: 0 10px;
      }

      .nv2-controls {
        position: relative; z-index: 2;
        display: flex; align-items: center; gap: 24px;
      }
      .nv2-ctrl {
        width: 60px; height: 60px; border-radius: 50%;
        border: 1px solid rgba(255,255,255,.14);
        background: rgba(255,255,255,.07);
        backdrop-filter: blur(14px);
        color: #f8fafc; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        transition: transform .15s, background .2s, border-color .2s;
      }
      .nv2-ctrl:active { transform: scale(.93); }
      .nv2-ctrl.muted { background: rgba(245,158,11,.18); border-color: rgba(245,158,11,.55); color: #fde68a; }
      .nv2-ctrl.end { background: rgba(239,68,68,.92); border-color: rgba(248,113,113,.6); color: #fff; }

      /* Sleek floating launcher button (minimal waveform SVG, zero emoji) */
      #nv2Fab {
        position: fixed; right: 14px; bottom: 108px; z-index: 46;
        width: 46px; height: 46px; border-radius: 50%;
        border: 1px solid rgba(255,255,255,.18);
        background: linear-gradient(145deg, rgba(17,24,39,.92), rgba(30,41,59,.88));
        backdrop-filter: blur(12px);
        color: #e0f2fe; cursor: pointer;
        box-shadow: 0 10px 28px rgba(0,0,0,.45), 0 0 20px rgba(56,189,248,.18);
        display: flex; align-items: center; justify-content: center;
        transition: transform .15s, border-color .2s;
      }
      #nv2Fab:active { transform: scale(.92); }
    `;
    document.head.appendChild(st);
  }

  let lang = 'en-IN';
  let active = false;
  let muted = false;
  let recognition = null;
  let history = [];
  let rafId = null;
  let audioCtx = null;
  let analyser = null;
  let micStream = null;

  function setState(stateName, statusText, captionText) {
    const ov = document.getElementById('nv2Overlay');
    if (!ov) return;
    ov.dataset.state = stateName;
    ov.querySelector('.nv2-status').textContent = statusText;
    if (typeof captionText === 'string') ov.querySelector('.nv2-caption').textContent = captionText;
  }

  function startWaveform() {
    const canvas = document.getElementById('nv2Canvas');
    const shell = document.querySelector('.nv2-orb-shell');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = (canvas.width = 184 * 2);
    const H = (canvas.height = 184 * 2);
    const freq = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;
    let t = 0;

    const draw = () => {
      if (!active) return;
      rafId = requestAnimationFrame(draw);
      t += 0.08;
      ctx.clearRect(0, 0, W, H);
      const ov = document.getElementById('nv2Overlay');
      const st = ov?.dataset.state || 'idle';

      let energy = 0.14;
      if (analyser && freq && st === 'listening') {
        analyser.getByteFrequencyData(freq);
        let sum = 0;
        for (let i = 2; i < 24; i++) sum += freq[i];
        energy = Math.min(1, sum / (22 * 140));
      } else if (st === 'speaking') {
        energy = 0.45 + Math.sin(t * 2.1) * 0.25 + Math.cos(t * 3.7) * 0.14;
      } else if (st === 'thinking') {
        energy = 0.28 + Math.sin(t * 1.6) * 0.14;
      } else if (st === 'listening') {
        energy = 0.2 + Math.sin(t * 1.3) * 0.08;
      }

      if (shell) {
        shell.style.transform = `scale(${(1 + energy * 0.09).toFixed(3)})`;
      }

      // 5 minimalist Siri-style floating sound bars inside the glass sphere
      const bars = 5;
      const gap = 22;
      const startX = W / 2 - ((bars - 1) * gap) / 2;
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let i = 0; i < bars; i++) {
        const shape = 1 - Math.abs(i - 2) * 0.24;
        const wave = Math.abs(Math.sin(t * 1.6 + i * 0.9));
        const bh = Math.max(12, (22 + energy * 96 * wave) * shape);
        const bw = 9;
        const x = startX + i * gap - bw / 2;
        const y = H / 2 - bh / 2;
        ctx.beginPath();
        ctx.roundRect(x, y, bw, bh, 5);
        ctx.fill();
      }
    };
    draw();
  }

  async function initMicAnalyser() {
    try {
      if (micStream) return;
      if (!navigator.mediaDevices?.getUserMedia) return;
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      const src = audioCtx.createMediaStreamSource(micStream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      src.connect(analyser);
    } catch {
      // Fallback to smooth animated sine bars if mic analyser blocked
    }
  }

  function stopMicAnalyser() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (micStream) { micStream.getTracks().forEach((tr) => tr.stop()); micStream = null; }
    if (audioCtx) { try { audioCtx.close(); } catch {} audioCtx = null; }
    analyser = null;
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
    try { if (recognition) recognition.stop(); } catch {}
  }

  function startListening() {
    if (!active || muted) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setState('idle', 'Browser not supported', 'Use Chrome on Android or Desktop for Live Voice.');
      return;
    }
    stopListening();
    recognition = new SR();
    recognition.lang = lang;
    recognition.interimResults = true;
    recognition.continuous = false;

    let finalText = '';
    setState('listening', 'Listening', 'Go ahead, I’m listening');

    recognition.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const txt = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += txt + ' ';
        else interim += txt;
      }
      setState('listening', 'Listening', (finalText + interim).trim() || 'Go ahead, I’m listening');
    };

    recognition.onend = () => {
      const prompt = finalText.trim();
      if (!active) return;
      if (prompt.length >= 2) askNovaVoice(prompt);
      else if (!muted) setTimeout(startListening, 350);
    };

    recognition.onerror = () => {
      if (active && !muted) setTimeout(startListening, 700);
    };

    try { recognition.start(); } catch {}
  }

  async function askNovaVoice(userText) {
    setState('thinking', 'Thinking', userText);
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
            ? 'You are Aether Live Voice by Aayuxd. Reply naturally in 1 to 3 short spoken sentences. Match the user in warm English or Hinglish. No markdown.'
            : 'You are Aether Live Voice by Aayuxd. Reply naturally in 1 to 3 short spoken sentences. No markdown.'
        })
      });
      const raw = await res.text();
      let reply = '';
      try {
        const data = JSON.parse(raw);
        reply = data.reply || data.text || data.response || data.content || '';
      } catch {
        for (const line of raw.split('\n')) {
          if (line.startsWith('data:')) {
            const p = line.slice(5).trim();
            if (p === '[DONE]') continue;
            try { const o = JSON.parse(p); reply += o.text || o.delta || o.chunk || ''; } catch {}
          }
        }
      }
      reply = cleanForVoice(reply) || "Didn't catch that clearly — say it once more.";
      history.push({ role: 'assistant', content: reply });
      speak(reply);
    } catch {
      speak('Quick connection hiccup. Try again.');
    }
  }

  function speak(text) {
    if (!active) return;
    if (!window.speechSynthesis) {
      setState('speaking', 'Speaking', text);
      setTimeout(startListening, 2200);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    if (v) u.voice = v;
    u.lang = lang;
    u.rate = 1.02;
    setState('speaking', 'Tap orb to interrupt', text);
    u.onend = () => { if (active && !muted) startListening(); };
    u.onerror = () => { if (active && !muted) startListening(); };
    window.speechSynthesis.speak(u);
  }

  async function openVoice() {
    ensureOverlay();
    active = true;
    muted = false;
    const muteBtn = document.getElementById('nv2Mute');
    muteBtn.classList.remove('muted');
    muteBtn.innerHTML = SVG_MIC;
    document.getElementById('nv2Overlay').classList.add('open');
    await initMicAnalyser();
    startWaveform();
    startListening();
  }

  function closeVoice() {
    active = false;
    stopListening();
    stopMicAnalyser();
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
      <div class="nv2-ambient"></div>
      <div class="nv2-top">
        <div class="nv2-brand"><span class="nv2-dot"></span><span>AETHER LIVE</span></div>
        <div class="nv2-lang">
          <button type="button" data-lang="en-IN" class="active">Hinglish</button>
          <button type="button" data-lang="en-US">English</button>
        </div>
      </div>
      <div class="nv2-center">
        <div class="nv2-orb-wrap" id="nv2Orb" title="Tap to interrupt">
          <div class="nv2-orb-shell">
            <div class="nv2-blob nv2-b1"></div>
            <div class="nv2-blob nv2-b2"></div>
            <div class="nv2-blob nv2-b3"></div>
            <div class="nv2-gloss"></div>
            <canvas id="nv2Canvas"></canvas>
          </div>
        </div>
        <div class="nv2-status">Listening</div>
        <div class="nv2-caption">Go ahead, I’m listening</div>
      </div>
      <div class="nv2-controls">
        <button type="button" class="nv2-ctrl" id="nv2Mute" aria-label="Mute">${SVG_MIC}</button>
        <button type="button" class="nv2-ctrl end" id="nv2End" aria-label="End">${SVG_X}</button>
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
      if (!muted) startListening();
    });

    ov.querySelector('#nv2Mute').addEventListener('click', (e) => {
      muted = !muted;
      e.currentTarget.classList.toggle('muted', muted);
      e.currentTarget.innerHTML = muted ? SVG_MIC_OFF : SVG_MIC;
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
    fab.title = 'Aether Live Voice';
    fab.innerHTML = SVG_WAVE;
    fab.addEventListener('click', openVoice);
    document.body.appendChild(fab);
  }

  function init() {
    document.body.classList.add('aether-booting');
    setTimeout(() => document.body.classList.remove('aether-booting'), 2400);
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
