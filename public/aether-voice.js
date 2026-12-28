(() => {
  'use strict';
  if (window.__aetherVoiceLoaded) return;
  window.__aetherVoiceLoaded = true;

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  const style = document.createElement('style');
  style.textContent = `
    #ae-voice-ov {
      position: fixed; inset: 0; z-index: 9996; display: none;
      background:
        radial-gradient(65% 44% at 50% 44%, rgba(124, 58, 237, 0.28), transparent 72%),
        radial-gradient(50% 34% at 50% 50%, rgba(232, 121, 249, 0.14), transparent 70%),
        linear-gradient(180deg, #04030c 0%, #09051d 52%, #03020a 100%);
      flex-direction: column; align-items: center; justify-content: space-between;
      padding: max(26px, env(safe-area-inset-top)) 22px max(34px, env(safe-area-inset-bottom));
      color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif;
    }
    #ae-voice-ov.open { display: flex; }

    .ae-v-top { width: 100%; display: flex; align-items: center; justify-content: space-between; }
    .ae-v-lang { display: flex; background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.10); border-radius: 999px; padding: 3px; }
    .ae-v-lang button { border: 0; background: transparent; color: #9ca3af; font-size: 12px; font-weight: 600; padding: 6px 12px; border-radius: 999px; cursor: pointer; }
    .ae-v-lang button.active { background: rgba(255,255,255,0.92); color: #090614; }
    .ae-v-badge { font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #c4b5fd; opacity: 0.78; }

    .ae-v-head { text-align: center; margin-top: 8px; }
    .ae-v-greet { font-size: 14px; color: #94a3b8; margin-bottom: 4px; }
    #ae-v-state { font-size: 20px; font-weight: 600; letter-spacing: -0.015em; color: #f8fafc; }

    /* Plasma-ribbon orb with dark void core */
    .ae-v-orb-wrap { position: relative; width: 224px; height: 224px; display: grid; place-items: center; cursor: pointer; }
    #ae-v-orb {
      position: relative; width: 178px; height: 178px; border-radius: 999px;
      background: radial-gradient(circle at 50% 50%, #090218 0%, #160530 56%, #2e1065 100%);
      box-shadow:
        0 0 70px rgba(139, 92, 246, 0.55),
        0 0 115px rgba(217, 70, 239, 0.28),
        inset 0 0 38px rgba(196, 181, 253, 0.24);
      transition: transform .2s ease;
    }
    .ae-ribbon {
      position: absolute; inset: -6px; border-radius: 44% 56% 52% 48% / 48% 42% 58% 52%;
      border: 3px solid transparent;
      border-top-color: rgba(245, 243, 255, 0.96);
      border-right-color: rgba(192, 132, 252, 0.85);
      filter: drop-shadow(0 0 14px rgba(168, 85, 247, 0.95));
      animation: aeRibSpin 4.8s linear infinite;
    }
    .ae-ribbon.r2 {
      inset: 4px; border-radius: 56% 44% 46% 54% / 52% 58% 42% 48%;
      border-top-color: rgba(232, 121, 249, 0.9);
      border-left-color: rgba(147, 197, 253, 0.85);
      filter: drop-shadow(0 0 16px rgba(217, 70, 239, 0.85));
      animation: aeRibSpinRev 6.4s linear infinite;
    }
    .ae-ribbon.r3 {
      inset: -14px; border-radius: 50%;
      border: 1.5px solid rgba(196, 181, 253, 0.24);
      border-bottom-color: rgba(255, 255, 255, 0.72);
      animation: aeRibSpin 8.2s linear infinite;
    }
    #ae-v-orb.listening { animation: aeCorePulse 1.6s ease-in-out infinite; }
    #ae-v-orb.listening .ae-ribbon { animation-duration: 2.2s; }
    #ae-v-orb.speaking { animation: aeCoreSpeak 0.85s ease-in-out infinite; }
    #ae-v-orb.speaking .ae-ribbon { border-top-color: #ffffff; animation-duration: 1.4s; }
    #ae-v-orb.thinking .ae-ribbon { opacity: 0.65; animation-duration: 3.4s; }

    @keyframes aeRibSpin { to { transform: rotate(360deg); } }
    @keyframes aeRibSpinRev { to { transform: rotate(-360deg); } }
    @keyframes aeCorePulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.06)} }
    @keyframes aeCoreSpeak { 0%,100%{transform:scale(1)} 50%{transform:scale(1.11)} }

    .ae-v-prompt { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; min-height: 76px; }
    .ae-v-prompt svg { color: #e2e8f0; opacity: 0.9; }
    #ae-v-text { font-size: 14px; color: #a1a1aa; max-width: 320px; line-height: 1.5; }

    /* Minimal 3-button circular bottom bar */
    .ae-v-controls { width: 100%; max-width: 280px; display: flex; align-items: center; justify-content: space-between; }
    .ae-v-circle {
      width: 50px; height: 50px; border-radius: 999px;
      border: 1px solid rgba(255,255,255,0.28);
      background: rgba(255,255,255,0.04); color: #f3f4f6;
      display: grid; place-items: center; cursor: pointer;
      transition: background .15s ease, transform .12s ease;
    }
    .ae-v-circle:active { transform: scale(0.92); background: rgba(255,255,255,0.12); }
    .ae-v-circle.main {
      width: 64px; height: 64px; border-width: 1.8px; border-color: rgba(255,255,255,0.85);
      box-shadow: 0 0 28px rgba(168, 85, 247, 0.35);
    }
  `;
  document.head.appendChild(style);
const _aeF7=document.createElement('style');_aeF7.textContent="\n/* === Final 3D Glowing Animated Orb === */\n.ae-v-orb {\n  width: 222px !important;\n  height: 222px !important;\n  border-radius: 999px !important;\n  background: url('/aether-voice-orb.png?v=9') center / 132% no-repeat !important;\n  mix-blend-mode:normal;opacity:1; !important;\n  border: none !important;\n  box-shadow: 0 0 58px rgba(192,132,252,0.68) !important;\n  animation: aeOrbSpin7 18s linear infinite, aeOrbGlow7 2.4s ease-in-out infinite !important;\n}\n.ae-v-orb-wrap {\n  animation: aeWrapScale7 2.4s ease-in-out infinite !important;\n}\n@keyframes aeOrbSpin7 { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }\n@keyframes aeOrbGlow7 {\n  0%, 100% { filter: brightness(0.98) saturate(1.08); }\n  50% { filter: brightness(1.26) saturate(1.28); }\n}\n@keyframes aeWrapScale7 {\n  0%, 100% { transform: scale(0.95); }\n  50% { transform: scale(1.06); }\n}\n";document.head.appendChild(_aeF7);

const _aeLiveAnim = document.createElement('style');
_aeLiveAnim.textContent = "\n/* === Living 3D Orb Animation (rotate + breathe + glow pulse) === */\n.ae-v-orb {\n  animation: aeOrbSpin 18s linear infinite, aeOrbBreathLive 2.6s ease-in-out infinite !important;\n  will-change: transform, filter !important;\n}\n.ae-v-orb-wrap {\n  animation: aeWrapPulse 2.6s ease-in-out infinite !important;\n}\n@keyframes aeOrbSpin {\n  from { transform: rotate(0deg); }\n  to { transform: rotate(360deg); }\n}\n@keyframes aeOrbBreathLive {\n  0%, 100% { filter: brightness(0.96) saturate(1.05); box-shadow: 0 0 42px rgba(192,132,252,0.52); }\n  50% { filter: brightness(1.24) saturate(1.28); box-shadow: 0 0 78px rgba(217,70,239,0.82); }\n}\n@keyframes aeWrapPulse {\n  0%, 100% { transform: scale(0.95); }\n  50% { transform: scale(1.06); }\n}\n";
document.head.appendChild(_aeLiveAnim);

const _aeImgOrb = document.createElement('style');
_aeImgOrb.textContent = "\n/* === Cinema 3D Plasma Orb Image === */\n.ae-v-orb-wrap {\n  width: 248px !important;\n  height: 248px !important;\n  position: relative !important;\n  display: grid !important;\n  place-items: center !important;\n}\n.ae-v-orb {\n  width: 218px !important;\n  height: 218px !important;\n  border-radius: 999px !important;\n  overflow: hidden !important;\n  background: url('/aether-voice-orb.png') center / 128% no-repeat !important;\n  mix-blend-mode:normal;opacity:1; !important;\n  border: none !important;\n  box-shadow: 0 0 55px rgba(192, 132, 252, 0.55) !important;\n  animation: aeOrbBreath 2.6s ease-in-out infinite !important;\n}\n.ae-ribbon {\n  inset: -6px !important;\n  border: 2px solid transparent !important;\n  border-top-color: rgba(255, 255, 255, 0.85) !important;\n  border-right-color: rgba(217, 70, 239, 0.72) !important;\n  filter: drop-shadow(0 0 12px rgba(192, 132, 252, 0.85)) !important;\n  animation: aeRibSpin 5s linear infinite !important;\n}\n.ae-ribbon.r2 {\n  inset: 2px !important;\n  border-top-color: rgba(253, 230, 138, 0.72) !important;\n  border-left-color: rgba(168, 85, 247, 0.85) !important;\n  animation: aeRibSpin 3.6s linear infinite reverse !important;\n}\n@keyframes aeOrbBreath {\n  0%, 100% { transform: scale(0.96); filter: brightness(0.98); }\n  50% { transform: scale(1.04); filter: brightness(1.16); }\n}\n";
document.head.appendChild(_aeImgOrb);


  const _aeStarStyle = document.createElement('style');
  _aeStarStyle.textContent = "\n/* === Starburst Plasma Orb Upgrade (matches 1000107905.png) === */\n#ae-voice-ov {\n  background:\n    radial-gradient(circle at 50% 44%, rgba(168, 85, 247, 0.42) 0%, rgba(88, 28, 135, 0.22) 32%, rgba(8, 3, 20, 0.96) 66%),\n    linear-gradient(180deg, #160630 0%, #05020d 55%, #020108 100%) !important;\n}\n.ae-v-orb-wrap {\n  width: 248px !important;\n  height: 248px !important;\n  position: relative !important;\n  filter: drop-shadow(0 0 36px rgba(192, 132, 252, 0.72));\n}\n.ae-v-orb {\n  width: 196px !important;\n  height: 196px !important;\n  border-radius: 999px !important;\n  position: relative !important;\n  overflow: hidden !important;\n  background:\n    radial-gradient(circle at 50% 50%, #ffffff 0%, #f5d0fe 9%, #d946ef 26%, #7e22ce 52%, rgba(30, 10, 68, 0.92) 78%, rgba(8, 2, 22, 0.98) 100%) !important;\n  border: 2px solid rgba(253, 230, 138, 0.45) !important;\n  box-shadow:\n    0 0 42px rgba(217, 70, 239, 0.85),\n    0 0 92px rgba(147, 51, 234, 0.6),\n    inset 0 0 38px rgba(255, 255, 255, 0.65),\n    inset -12px -16px 32px rgba(88, 28, 135, 0.85) !important;\n  animation: aeCorePulse 2.4s ease-in-out infinite !important;\n}\n.ae-v-orb::before {\n  content: '' !important;\n  position: absolute !important;\n  inset: -25% !important;\n  background: repeating-conic-gradient(\n    from 0deg,\n    rgba(255,255,255,0.55) 0deg 3deg,\n    transparent 3deg 16deg,\n    rgba(232,121,249,0.5) 16deg 20deg,\n    transparent 20deg 36deg\n  ) !important;\n  mix-blend-mode:normal;opacity:1; !important;\n  filter: blur(2px) !important;\n  animation: aeRibSpin 9s linear infinite !important;\n}\n.ae-v-orb::after {\n  content: '' !important;\n  position: absolute !important;\n  inset: 14px !important;\n  border-radius: 999px !important;\n  border: 2px solid rgba(255, 255, 255, 0.55) !important;\n  background: radial-gradient(circle at 34% 26%, rgba(255,255,255,0.55), transparent 44%) !important;\n  box-shadow: 0 0 22px rgba(255, 255, 255, 0.55) !important;\n}\n.ae-ribbon {\n  inset: -10px !important;\n  border: 3px solid transparent !important;\n  border-top-color: rgba(255, 255, 255, 0.96) !important;\n  border-right-color: rgba(245, 208, 254, 0.92) !important;\n  border-bottom-color: rgba(253, 230, 138, 0.55) !important;\n  filter: drop-shadow(0 0 14px rgba(232, 121, 249, 0.98)) !important;\n  animation: aeRibSpin 3.4s linear infinite !important;\n}\n.ae-ribbon.r2 {\n  inset: -2px !important;\n  border-top-color: rgba(253, 230, 138, 0.85) !important;\n  border-left-color: rgba(217, 70, 239, 0.95) !important;\n  border-right-color: rgba(255, 255, 255, 0.7) !important;\n  animation: aeRibSpin 2.6s linear infinite reverse !important;\n}\n@keyframes aeCorePulse {\n  0%, 100% { transform: scale(0.97); }\n  50% { transform: scale(1.04); }\n}\n";
  document.head.appendChild(_aeStarStyle);


  const ov = document.createElement('div');
  ov.id = 'ae-voice-ov';
  ov.innerHTML = `
    <div class="ae-v-top">
      <div class="ae-v-lang">
        <button data-lang="en-IN" class="active">English</button>
        <button data-lang="hi-IN">Hinglish</button>
      </div>
      <span class="ae-v-badge">Vexel Voice</span>
    </div>
    <div class="ae-v-head">
      <div class="ae-v-greet">Hi</div>
      <div id="ae-v-state">How can I help you?</div>
    </div>
    <div class="ae-v-orb-wrap" id="ae-v-orb-wrap" title="Tap to speak">
      <div id="ae-v-orb">
        <div class="ae-ribbon"></div>
        <div class="ae-ribbon r2"></div>
        <div class="ae-ribbon r3"></div>
      </div>
    </div>
    <div class="ae-v-prompt">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
      <div id="ae-v-text">Speak now</div>
    </div>
    <div class="ae-v-controls">
      <button class="ae-v-circle" id="ae-v-pause" aria-label="Pause">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
      </button>
      <button class="ae-v-circle main" id="ae-v-close" aria-label="Close">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
      <button class="ae-v-circle" id="ae-v-stop" aria-label="Stop Audio">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>
      </button>
    </div>`;
  document.body.appendChild(ov);

  const orb = document.getElementById('ae-v-orb');
  const stateEl = document.getElementById('ae-v-state');
  const textEl = document.getElementById('ae-v-text');

  let active = false, lang = 'en-IN', rec = null, silenceTimer = null, transcript = '', micWarmed = false;

  const setUI = (cls, title, sub) => {
    orb.className = cls || '';
    stateEl.textContent = title;
    if (sub !== undefined) textEl.textContent = sub;
  };
  const stopRec = () => {
    clearTimeout(silenceTimer);
    if (rec) { try { rec.onend = null; rec.onerror = null; rec.onresult = null; rec.abort(); } catch {} rec = null; }
  };
  const stopSpeak = () => { try { window.speechSynthesis?.cancel(); } catch {} };

  async function warmMic() {
    if (micWarmed || !navigator.mediaDevices?.getUserMedia) return true;
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      s.getTracks().forEach(t => t.stop());
      micWarmed = true;
      return true;
    } catch {
      setUI('', 'Mic blocked', 'Allow microphone permission in browser/app settings.');
      return false;
    }
  }

  let _mr = null, _mrStream = null, _mrChunks = [], _mrRAF = null, _mrCtx = null, _mrMaxTimer = null;
  function _stopSmartRec() {
    if (_mrRAF) { cancelAnimationFrame(_mrRAF); _mrRAF = null; }
    if (_mrMaxTimer) { clearTimeout(_mrMaxTimer); _mrMaxTimer = null; }
    if (_mr && _mr.state !== 'inactive') { try { _mr.onstop = null; _mr.stop(); } catch {} }
    _mr = null;
    if (_mrStream) { try { _mrStream.getTracks().forEach(t => t.stop()); } catch {} _mrStream = null; }
    if (_mrCtx) { try { _mrCtx.close(); } catch {} _mrCtx = null; }
  }
  const _origStopRec = stopRec;
  const _smartStop = () => { _stopSmartRec(); _origStopRec(); };

  async function _startBrowserFallback() {
    if (!SR) { setUI('', 'Not supported', 'Open Vexel in Chrome for Live Voice.'); return; }
    transcript = '';
    setTimeout(() => {
      if (!active) return;
      try {
        rec = new SR();
        rec.lang = lang; rec.continuous = false; rec.interimResults = true; rec.maxAlternatives = 1;
        rec.onstart = () => setUI('listening', 'Listening...', 'Speak now');
        rec.onresult = (e) => {
          let interim = '', finalPart = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const t = e.results[i][0].transcript;
            if (e.results[i].isFinal) finalPart += t + ' '; else interim += t;
          }
          if (finalPart) transcript += finalPart;
          const shown = (transcript + interim).trim();
          if (shown) setUI('listening', 'Listening...', shown);
          clearTimeout(silenceTimer);
          silenceTimer = setTimeout(() => { if (shown) { _smartStop(); sendVoice(shown); } }, 1350);
        };
        rec.onerror = (e) => {
          if (e.error === 'not-allowed') setUI('', 'Mic blocked', 'Allow microphone permission in browser settings.');
          else if (e.error === 'no-speech') setUI('', 'How can I help you?', 'No speech heard - tap orb.');
          else setUI('', 'Paused', 'Tap orb to retry');
        };
        rec.onend = () => { const f = transcript.trim(); if (active && f) sendVoice(f); };
        rec.start();
      } catch (err) { setUI('', 'Paused', err.message); }
    }, 120);
  }

  async function startListening() {
    if (!active) return;
    stopSpeak(); _smartStop();
    if (!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia || !window.VexelVoicePro?.transcribeBlob) {
      return _startBrowserFallback();
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micWarmed = true;
      _mrStream = stream;
      _mrChunks = [];
      const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : '';
      _mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      _mr.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) _mrChunks.push(ev.data); };

      // Silence detector using Web Audio API
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      _mrCtx = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      let heardSpeech = false, lastLoud = Date.now();

      const finishAndSend = () => {
        if (!_mr || _mr.state === 'inactive') return;
        const mimeType = _mr.mimeType || 'audio/webm';
        _mr.onstop = async () => {
          const chunks = _mrChunks.slice();
          _stopSmartRec();
          if (!active) return;
          if (!heardSpeech || !chunks.length) {
            setUI('', 'How can I help you?', 'No speech heard - tap orb.');
            return;
          }
          setUI('thinking', 'Listening AI...', 'Transcribing...');
          try {
            const blob = new Blob(chunks, { type: mimeType });
            const res = await window.VexelVoicePro.transcribeBlob(blob);
            if (res && res.text && res.text.trim()) {
              sendVoice(res.text.trim());
            } else {
              _startBrowserFallback();
            }
          } catch (_) {
            _startBrowserFallback();
          }
        };
        try { _mr.stop(); } catch (_) { _stopSmartRec(); }
      };

      const tick = () => {
        if (!active || !_mr || _mr.state === 'inactive') return;
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        if (rms > 0.020) {
          heardSpeech = true;
          lastLoud = Date.now();
          setUI('listening', 'Listening...', 'Hearing you...');
        } else if (heardSpeech && Date.now() - lastLoud > 900) {
          return finishAndSend();
        }
        _mrRAF = requestAnimationFrame(tick);
      };

      _mr.start();
      setUI('listening', 'Listening...', 'Speak now');
      _mrMaxTimer = setTimeout(finishAndSend, 15000);
      _mrRAF = requestAnimationFrame(tick);
    } catch (_) {
      _stopSmartRec();
      setUI('', 'Mic blocked', 'Allow microphone permission in browser settings.');
    }
  }

  async function sendVoice(userText) {
    setUI('thinking', 'Thinking...', userText);
    if (window.VexelVoicePro && window.VexelVoicePro.streamReply) {
      let lastText = userText;
      const ok = await window.VexelVoicePro.streamReply(userText, lang, {
        onText: (t) => { lastText = t; setUI('thinking', 'Speaking...', t); },
        onSpeakStart: () => setUI('speaking', 'Speaking...', lastText),
        onAllDone: () => { if (active) setUI('', 'How can I help you?', lastText); }
      });
      if (ok) return;
    }
    const sys = lang === 'hi-IN'
      ? 'Live voice mode. Reply naturally in 1 to 2 very short spoken sentences in Roman Hinglish (English letters only). No markdown, no emojis.'
      : 'Live voice mode. Reply naturally in 1 to 2 very short spoken sentences. No markdown, no emojis.';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'openai/gpt-oss-120b', systemInstruction: sys, message: userText })
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const raw = await res.text();
      let reply = '';
      const lines = raw.split('\n').filter(l => l.startsWith('data:'));
      if (lines.length) {
        for (const l of lines) {
          const b = l.slice(5).trim();
          if (!b || b === '[DONE]') continue;
          try { const j = JSON.parse(b); reply += j.text || j.delta || j.chunk || j.reply || j.choices?.[0]?.delta?.content || ''; } catch { reply += b; }
        }
      } else {
        try { const j = JSON.parse(raw); reply = j.reply || j.text || j.response || ''; } catch { reply = raw; }
      }
      speak(reply.replace(/[*_`#]/g, '').trim() || 'Could not catch that.');
    } catch (e) { setUI('', 'Connection issue', e.message + ' — tap orb to retry.'); }
  }

  function speak(text) {
    setUI('speaking', 'Speaking...', text);
    if (!window.speechSynthesis) { setUI('', 'Tap orb to speak', text); return; }
    stopSpeak();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang; u.rate = 1.03;
    u.onend = () => { if (active) startListening(); };
    u.onerror = () => { if (active) setUI('', 'Tap orb to speak', text); };
    window.speechSynthesis.speak(u);
  }

  const open = () => { active = true; ov.classList.add('open'); startListening(); };
  const close = () => { active = false; (typeof _smartStop === "function" ? _smartStop() : stopRec()); stopSpeak(); ov.classList.remove('open'); };

  document.getElementById('ae-v-close').onclick = close;
  document.getElementById('ae-v-pause').onclick = () => { (typeof _smartStop === "function" ? _smartStop() : stopRec()); stopSpeak(); setUI('', 'Paused', 'Tap orb to continue.'); };
  document.getElementById('ae-v-stop').onclick = () => { stopSpeak(); (typeof _smartStop === "function" ? _smartStop() : stopRec()); setUI('', 'Stopped', 'Tap orb to speak again.'); };
  document.getElementById('ae-v-orb-wrap').onclick = startListening;

  ov.querySelectorAll('.ae-v-lang button').forEach(b => b.onclick = () => {
    ov.querySelectorAll('.ae-v-lang button').forEach(x => x.classList.remove('active'));
    b.classList.add('active'); lang = b.dataset.lang; startListening();
  });

  const injectMenuItem = () => {
    const pop = document.getElementById('ae-menu-pop');
    if (!pop || document.getElementById('ae-m-voice')) return;
    const item = document.createElement('button');
    item.className = 'ae-menu-item'; item.id = 'ae-m-voice';
    item.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/></svg>Live Voice`;
    item.onclick = () => {
      pop.classList.remove('open');
      document.getElementById('ae-menu-backdrop')?.classList.remove('open');
      open();
    };
    pop.appendChild(item);
  };
  setInterval(injectMenuItem, 800);
  
  const injectComposerBtn = () => {
    if (document.getElementById('ae-composer-voice-btn')) return;
    const bar = document.querySelector('#chatForm .composer-toolbar, .composer-toolbar');
    if (!bar) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'ae-composer-voice-btn';
    b.title = 'Live Voice';
    b.setAttribute('aria-label', 'Live Voice');
    b.style.cssText = 'width:36px;height:36px;border-radius:999px;border:1px solid rgba(192,132,252,0.45);background:radial-gradient(circle at 30% 25%,rgba(192,132,252,0.38),rgba(88,28,135,0.65));color:#f5f3ff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;margin-left:auto;margin-right:8px;box-shadow:0 0 14px rgba(168,85,247,0.42);flex-shrink:0;';
    b.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="6" y1="10" x2="6" y2="14"/><line x1="10" y1="6" x2="10" y2="18"/><line x1="14" y1="9" x2="14" y2="15"/><line x1="18" y1="7" x2="18" y2="17"/></svg>';
    b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); open(); };
    const send = bar.querySelector('button[type="submit"], #sendBtn, .send-btn');
    if (send && send.parentNode === bar) {
      bar.insertBefore(b, send);
    } else {
      bar.appendChild(b);
    }
  };
  setInterval(injectComposerBtn, 700);
  injectComposerBtn();
  
/* === v8: Real <img> 3D Plasma Orb (guaranteed render on Android) === */
const _injectRealOrbImg = () => {
  const orb = document.querySelector('#ae-voice-ov .ae-v-orb');
  if (!orb || document.getElementById('ae-real-orb-img')) return;
  orb.style.overflow = 'hidden';
  orb.style.background = 'transparent';
  orb.style.border = 'none';
  const img = document.createElement('img');
  img.id = 'ae-real-orb-img';
  img.src = '/aether-voice-orb.png?v=9';
  img.alt = '';
  img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:999px;transform:scale(1.24);mix-blend-mode:normal;opacity:1;pointer-events:none;z-index:5;animation:aeOrbSpin8 16s linear infinite, aeOrbGlow8 2.4s ease-in-out infinite;';
  orb.appendChild(img);
};
const _s8 = document.createElement('style');
_s8.textContent = '@keyframes aeOrbSpin8{from{transform:scale(1.24) rotate(0deg)}to{transform:scale(1.24) rotate(360deg)}}@keyframes aeOrbGlow8{0%,100%{filter:brightness(1.0) saturate(1.1)}50%{filter:brightness(1.3) saturate(1.3)}}#ae-voice-ov .ae-v-orb{background:transparent!important;overflow:hidden!important;}#ae-voice-ov .ae-v-orb::before,#ae-voice-ov .ae-v-orb::after{display:none!important;}';
document.head.appendChild(_s8);
setInterval(_injectRealOrbImg, 400);
_injectRealOrbImg();

  window.AetherVoice = { open, close };
})();

/* === v10 CLEAN ORB: single top-layer spinning <img> === */
(() => {
  const s = document.createElement('style');
  s.textContent = `
    #ae-voice-ov .ae-v-orb { display: none !important; }
    #ae-voice-ov .ae-v-orb-wrap { position: relative !important; width: 248px !important; height: 248px !important; display: grid !important; place-items: center !important; }
    #ae-v10-orb {
      position: relative !important;
      z-index: 10 !important;
      width: 214px !important;
      height: 214px !important;
      border-radius: 999px !important;
      object-fit: cover !important;
      display: block !important;
      opacity: 1 !important;
      box-shadow: 0 0 46px rgba(217,70,239,0.72), 0 0 90px rgba(139,92,246,0.45) !important;
      animation: aeV10Spin 16s linear infinite, aeV10Glow 2.4s ease-in-out infinite !important;
    }
    #ae-voice-ov .ae-ribbon { z-index: 12 !important; pointer-events: none !important; }
    @keyframes aeV10Spin { from { transform: rotate(0deg) scale(1); } 50% { transform: rotate(180deg) scale(1.06); } to { transform: rotate(360deg) scale(1); } }
    @keyframes aeV10Glow { 0%,100% { filter: brightness(1.02) saturate(1.1); } 50% { filter: brightness(1.28) saturate(1.3); } }
  `;
  document.head.appendChild(s);
  const put = () => {
    const wrap = document.querySelector('#ae-voice-ov .ae-v-orb-wrap');
    if (!wrap || document.getElementById('ae-v10-orb')) return;
    const im = document.createElement('img');
    im.id = 'ae-v10-orb';
    im.src = '/aether-voice-orb.png?v=10';
    im.alt = 'Vexel Voice Orb';
    wrap.appendChild(im);
  };
  setInterval(put, 250);
  put();
})();

/* === v11: Remove top empty ring + crop black border off 3D orb === */
(() => {
  const s = document.createElement('style');
  s.textContent = `
    #ae-voice-ov .ae-ribbon,
    #ae-voice-ov .ae-ribbon.r2,
    #ae-voice-ov .ae-ribbon.r3,
    #ae-voice-ov .ae-v-orb {
      display: none !important;
    }
    #ae-voice-ov .ae-v-orb-wrap {
      width: 232px !important;
      height: 232px !important;
      border-radius: 999px !important;
      overflow: hidden !important;
      position: relative !important;
      display: grid !important;
      place-items: center !important;
      box-shadow: 0 0 58px rgba(217, 70, 239, 0.65), 0 0 110px rgba(139, 92, 246, 0.35) !important;
      animation: aeV11Pulse 2.6s ease-in-out infinite !important;
    }
    #ae-v10-orb {
      position: absolute !important;
      inset: 0 !important;
      width: 100% !important;
      height: 100% !important;
      object-fit: cover !important;
      border-radius: 999px !important;
      border: none !important;
      box-shadow: none !important;
      opacity: 1 !important;
      mix-blend-mode: normal !important;
      animation: aeV11Spin 16s linear infinite !important;
    }
    @keyframes aeV11Spin {
      from { transform: scale(1.48) rotate(0deg); }
      to { transform: scale(1.48) rotate(360deg); }
    }
    @keyframes aeV11Pulse {
      0%, 100% { transform: scale(0.95); filter: brightness(1.0); }
      50% { transform: scale(1.05); filter: brightness(1.22); }
    }
  `;
  document.head.appendChild(s);
})();

/* === v12: Real 3D independent counter-rotating orbital rings over the sphere === */
(() => {
  const s = document.createElement('style');
  s.textContent = `
    #ae-voice-ov .ae-v-orb-wrap { perspective: 700px !important; }
    .ae-orbit-ring {
      position: absolute !important;
      inset: -10px !important;
      border-radius: 999px !important;
      border: 2px solid transparent !important;
      border-top-color: rgba(255, 255, 255, 0.92) !important;
      border-right-color: rgba(217, 70, 239, 0.85) !important;
      filter: drop-shadow(0 0 10px rgba(217, 70, 239, 0.9)) !important;
      pointer-events: none !important;
      z-index: 20 !important;
      animation: aeOrbitA 3.6s linear infinite !important;
    }
    .ae-orbit-ring.r2 {
      inset: -4px !important;
      border-top-color: rgba(253, 230, 138, 0.88) !important;
      border-left-color: rgba(168, 85, 247, 0.88) !important;
      border-right-color: transparent !important;
      filter: drop-shadow(0 0 10px rgba(253, 230, 138, 0.65)) !important;
      animation: aeOrbitB 2.7s linear infinite !important;
    }
    @keyframes aeOrbitA {
      from { transform: rotateX(64deg) rotateY(18deg) rotateZ(0deg); }
      to   { transform: rotateX(64deg) rotateY(18deg) rotateZ(360deg); }
    }
    @keyframes aeOrbitB {
      from { transform: rotateX(68deg) rotateY(-26deg) rotateZ(360deg); }
      to   { transform: rotateX(68deg) rotateY(-26deg) rotateZ(0deg); }
    }
  `;
  document.head.appendChild(s);

  const addRings = () => {
    const wrap = document.querySelector('#ae-voice-ov .ae-v-orb-wrap');
    if (!wrap || wrap.querySelector('.ae-orbit-ring')) return;
    // Allow 3D rings to orbit cleanly around the sphere edge
    wrap.style.overflow = 'visible';
    const orb = document.getElementById('ae-v10-orb');
    if (orb) {
      orb.style.clipPath = 'circle(34% at 50% 50%)';
    }
    const r1 = document.createElement('div');
    r1.className = 'ae-orbit-ring';
    const r2 = document.createElement('div');
    r2.className = 'ae-orbit-ring r2';
    wrap.appendChild(r1);
    wrap.appendChild(r2);
  };
  setInterval(addRings, 350);
  addRings();
})();

/* === v13: Reactive 4-State 3D Gyroscope Vexel Voice Orb (60fps GPU) === */
(() => {
  if (window.__aeV13Loaded) return;
  window.__aeV13Loaded = true;

  const s = document.createElement('style');
  s.textContent = `
    #ae-voice-ov .ae-v-orb-wrap {
      --ae-amp: 0;
      perspective: 720px !important;
      overflow: visible !important;
      position: relative !important;
      width: 244px !important;
      height: 244px !important;
      display: grid !important;
      place-items: center !important;
      transform: translate3d(0,0,0) scale(calc(1 + var(--ae-amp) * 0.12)) !important;
      will-change: transform, filter !important;
      transition: filter 0.25s ease !important;
    }

    #ae-v10-orb {
      position: relative !important;
      z-index: 10 !important;
      width: 212px !important;
      height: 212px !important;
      border-radius: 999px !important;
      object-fit: cover !important;
      clip-path: circle(34% at 50% 50%) !important;
      will-change: transform, filter !important;
      transform: translate3d(0,0,0) scale(1.48) !important;
      filter: brightness(calc(1.0 + var(--ae-amp) * 0.42)) saturate(calc(1.08 + var(--ae-amp) * 0.35)) !important;
      animation: ae13Spin 18s linear infinite !important;
    }

    /* 3D Gyroscope orbital rings */
    .ae-orbit-ring {
      position: absolute !important;
      inset: -12px !important;
      border-radius: 999px !important;
      border: 2.2px solid transparent !important;
      border-top-color: rgba(255,255,255,0.92) !important;
      border-right-color: rgba(217,70,239,0.88) !important;
      filter: drop-shadow(0 0 calc(8px + var(--ae-amp) * 14px) rgba(217,70,239,0.92)) !important;
      pointer-events: none !important;
      z-index: 20 !important;
      will-change: transform !important;
      animation: ae13OrbitA 6.5s linear infinite !important;
    }
    .ae-orbit-ring.r2 {
      inset: -5px !important;
      border-top-color: rgba(253,230,138,0.88) !important;
      border-left-color: rgba(168,85,247,0.88) !important;
      border-right-color: transparent !important;
      filter: drop-shadow(0 0 calc(8px + var(--ae-amp) * 14px) rgba(253,230,138,0.72)) !important;
      animation: ae13OrbitB 8s linear infinite !important;
    }

    /* Ambient state halo wave */
    .ae-v13-halo {
      position: absolute !important;
      inset: 8px !important;
      border-radius: 999px !important;
      border: 1.5px solid rgba(192,132,252,0.45) !important;
      pointer-events: none !important;
      z-index: 5 !important;
      opacity: 0;
      will-change: transform, opacity !important;
    }

    /* State 1: Idle / Paused */
    #ae-voice-ov[data-ae-state="idle"] .ae-v-orb-wrap {
      filter: drop-shadow(0 0 28px rgba(139,92,246,0.48)) !important;
    }
    #ae-voice-ov[data-ae-state="idle"] #ae-v10-orb {
      animation: ae13Spin 26s linear infinite !important;
    }
    #ae-voice-ov[data-ae-state="idle"] .ae-orbit-ring { animation-duration: 7.5s !important; }
    #ae-voice-ov[data-ae-state="idle"] .ae-orbit-ring.r2 { animation-duration: 9.5s !important; }

    /* State 2: Listening (electric cyan + violet, inward ripple) */
    #ae-voice-ov[data-ae-state="listening"] .ae-v-orb-wrap {
      filter: drop-shadow(0 0 42px rgba(56,189,248,0.62)) drop-shadow(0 0 26px rgba(168,85,247,0.65)) !important;
    }
    #ae-voice-ov[data-ae-state="listening"] .ae-orbit-ring {
      border-right-color: rgba(56,189,248,0.95) !important;
      border-top-color: rgba(240,249,255,0.96) !important;
      animation-duration: 2.8s !important;
    }
    #ae-voice-ov[data-ae-state="listening"] .ae-orbit-ring.r2 {
      border-left-color: rgba(192,132,252,0.96) !important;
      animation-duration: 3.4s !important;
    }
    #ae-voice-ov[data-ae-state="listening"] .ae-v13-halo {
      border-color: rgba(56,189,248,0.58) !important;
      animation: ae13Inward 1.8s ease-out infinite !important;
    }

    /* State 3: Thinking (high-speed counter-rotating gyroscope) */
    #ae-voice-ov[data-ae-state="thinking"] .ae-orbit-ring {
      animation-duration: 1.15s !important;
      border-top-color: #ffffff !important;
      border-right-color: rgba(192,132,252,0.98) !important;
    }
    #ae-voice-ov[data-ae-state="thinking"] .ae-orbit-ring.r2 {
      animation-duration: 1.4s !important;
      border-top-color: rgba(253,230,138,0.96) !important;
    }
    #ae-voice-ov[data-ae-state="thinking"] #ae-v10-orb {
      animation: ae13Spin 5.5s linear infinite !important;
    }

    /* State 4: Speaking (warm gold + magenta outward pulse) */
    #ae-voice-ov[data-ae-state="speaking"] .ae-v-orb-wrap {
      filter: drop-shadow(0 0 48px rgba(217,70,239,0.78)) drop-shadow(0 0 32px rgba(253,230,138,0.5)) !important;
    }
    #ae-voice-ov[data-ae-state="speaking"] .ae-orbit-ring {
      border-top-color: rgba(254,240,138,0.98) !important;
      border-right-color: rgba(232,121,249,0.96) !important;
      animation-duration: 2.2s !important;
    }
    #ae-voice-ov[data-ae-state="speaking"] .ae-v13-halo {
      border-color: rgba(253,230,138,0.62) !important;
      animation: ae13Outward 1.4s ease-out infinite !important;
    }

    /* Touch shockwave ripple */
    .ae-v13-ripple {
      position: absolute !important;
      border-radius: 999px !important;
      border: 2px solid rgba(232,121,249,0.88) !important;
      pointer-events: none !important;
      z-index: 30 !important;
      left: 50%; top: 50%;
      width: 40px; height: 40px;
      margin-left: -20px; margin-top: -20px;
      animation: ae13Ripple 0.6s ease-out forwards !important;
    }

    @keyframes ae13Spin {
      from { transform: translate3d(0,0,0) scale(1.48) rotate(0deg); }
      to   { transform: translate3d(0,0,0) scale(1.48) rotate(360deg); }
    }
    @keyframes ae13OrbitA {
      from { transform: translate3d(0,0,0) rotateX(64deg) rotateY(18deg) rotateZ(0deg); }
      to   { transform: translate3d(0,0,0) rotateX(64deg) rotateY(18deg) rotateZ(360deg); }
    }
    @keyframes ae13OrbitB {
      from { transform: translate3d(0,0,0) rotateX(68deg) rotateY(-26deg) rotateZ(360deg); }
      to   { transform: translate3d(0,0,0) rotateX(68deg) rotateY(-26deg) rotateZ(0deg); }
    }
    @keyframes ae13Inward {
      0% { transform: translate3d(0,0,0) scale(1.28); opacity: 0; }
      35% { opacity: 0.72; }
      100% { transform: translate3d(0,0,0) scale(0.76); opacity: 0; }
    }
    @keyframes ae13Outward {
      0% { transform: translate3d(0,0,0) scale(0.84); opacity: 0.82; }
      100% { transform: translate3d(0,0,0) scale(1.38); opacity: 0; }
    }
    @keyframes ae13Ripple {
      from { transform: translate3d(0,0,0) scale(1); opacity: 0.9; }
      to   { transform: translate3d(0,0,0) scale(5.8); opacity: 0; }
    }
  `;
  document.head.appendChild(s);

  let rafId = null;
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let micStream = null;
  let smoothAmp = 0;

  const stopAudio = () => {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    analyser = null;
    freqData = null;
  };

  const startMicAnalyser = async () => {
    if (analyser || !navigator.mediaDevices?.getUserMedia) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioCtx = audioCtx || new AC();
      if (audioCtx.state === 'suspended') await audioCtx.resume();
      const src = audioCtx.createMediaStreamSource(micStream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.72;
      src.connect(analyser);
      freqData = new Uint8Array(analyser.frequencyBinCount);
    } catch (_) {
      // Fallback smoothly to organic reactive wave if mic is busy with SpeechRecognition
      analyser = null;
    }
  };

  const detectState = () => {
    const ov = document.getElementById('ae-voice-ov');
    const stEl = document.getElementById('ae-v-state');
    if (!ov || !ov.classList.contains('open')) return 'closed';
    const txt = (stEl?.textContent || '').toLowerCase();
    if (txt.includes('pause') || txt.includes('stop') || txt.includes('tap orb')) return 'idle';
    if (txt.includes('think') || txt.includes('process') || txt.includes('draft')) return 'thinking';
    if (window.speechSynthesis?.speaking || txt.includes('speak')) return 'speaking';
    if (txt.includes('listen') || txt.includes('speak now')) return 'listening';
    return 'idle';
  };

  const fireRipple = (host) => {
    if (!host) return;
    const prev = getComputedStyle(host).position;
    if (prev === 'static') host.style.position = 'relative';
    const rip = document.createElement('span');
    rip.className = 'ae-v13-ripple';
    host.appendChild(rip);
    setTimeout(() => rip.remove(), 620);
  };

  const tick = (now) => {
    const ov = document.getElementById('ae-voice-ov');
    const wrap = ov?.querySelector('.ae-v-orb-wrap');
    if (!ov || !ov.classList.contains('open') || !wrap) {
      stopAudio();
      return;
    }

    const st = detectState();
    if (ov.getAttribute('data-ae-state') !== st) {
      ov.setAttribute('data-ae-state', st);
      if (st === 'listening') startMicAnalyser();
      else if (st === 'idle' && micStream) {
        micStream.getTracks().forEach((t) => t.stop());
        micStream = null;
        analyser = null;
      }
    }

    let targetAmp = 0.08 + 0.06 * Math.sin(now * 0.0022);
    if (st === 'listening') {
      if (analyser && freqData) {
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < freqData.length; i++) sum += freqData[i];
        const live = Math.min(1, (sum / freqData.length) / 85);
        targetAmp = Math.max(0.14, live);
      } else {
        targetAmp = 0.22 + 0.14 * Math.sin(now * 0.006);
      }
    } else if (st === 'thinking') {
      targetAmp = 0.34 + 0.18 * Math.sin(now * 0.011);
    } else if (st === 'speaking') {
      targetAmp = 0.32 + 0.34 * Math.abs(Math.sin(now * 0.0085)) + 0.14 * Math.sin(now * 0.017);
    }

    smoothAmp += (targetAmp - smoothAmp) * 0.18;
    wrap.style.setProperty('--ae-amp', smoothAmp.toFixed(3));
    rafId = requestAnimationFrame(tick);
  };

  const wire = () => {
    const ov = document.getElementById('ae-voice-ov');
    const wrap = ov?.querySelector('.ae-v-orb-wrap');
    if (!ov || !wrap) return;

    if (!wrap.querySelector('.ae-v13-halo')) {
      const h = document.createElement('div');
      h.className = 'ae-v13-halo';
      wrap.appendChild(h);
    }
    if (!wrap.__aeRippleWired) {
      wrap.__aeRippleWired = true;
      wrap.addEventListener('pointerdown', () => fireRipple(wrap));
      ['ae-v-pause', 'ae-v-close', 'ae-v-stop'].forEach((id) => {
        const b = document.getElementById(id);
        if (b && !b.__aeRippleWired) {
          b.__aeRippleWired = true;
          b.addEventListener('pointerdown', () => fireRipple(b));
        }
      });
    }

    if (ov.classList.contains('open') && !rafId) {
      rafId = requestAnimationFrame(tick);
    }
  };

  setInterval(wire, 300);
  wire();
})();

/* === v14: Lock orb + halo + 3D rings to exact same center pixel === */
(() => {
  const s = document.createElement('style');
  s.textContent = `
    #ae-voice-ov .ae-v-orb-wrap {
      position: relative !important;
      width: 244px !important;
      height: 244px !important;
      display: block !important;
      overflow: visible !important;
      perspective: 720px !important;
    }
    #ae-v10-orb {
      position: absolute !important;
      inset: 0 !important;
      margin: auto !important;
      width: 224px !important;
      height: 224px !important;
      border-radius: 999px !important;
      object-fit: cover !important;
      clip-path: circle(34% at 50% 50%) !important;
      z-index: 10 !important;
    }
    #ae-voice-ov .ae-v13-halo {
      position: absolute !important;
      inset: 12px !important;
      margin: auto !important;
      z-index: 5 !important;
    }
    #ae-voice-ov .ae-orbit-ring {
      position: absolute !important;
      inset: -6px !important;
      margin: auto !important;
      z-index: 20 !important;
    }
    #ae-voice-ov .ae-orbit-ring.r2 {
      position: absolute !important;
      inset: 2px !important;
      margin: auto !important;
      z-index: 21 !important;
    }
  `;
  document.head.appendChild(s);
})();

/* === v15: Razor-flush sphere fit inside 3D rings === */
(() => {
  const s = document.createElement('style');
  s.textContent = `
    #ae-v10-orb {
      width: 214px !important;
      height: 214px !important;
      clip-path: circle(33.5% at 50% 50%) !important;
      transform: translate3d(0,0,0) scale(1.42) !important;
    }
    #ae-voice-ov .ae-v13-halo {
      inset: 30px !important;
    }
    #ae-voice-ov .ae-orbit-ring {
      inset: 10px !important;
    }
    #ae-voice-ov .ae-orbit-ring.r2 {
      inset: 14px !important;
    }
    @keyframes ae13Spin {
      from { transform: translate3d(0,0,0) scale(1.42) rotate(0deg); }
      to   { transform: translate3d(0,0,0) scale(1.42) rotate(360deg); }
    }
  `;
  document.head.appendChild(s);
})();

/* === v16: Remove flat violet halo ring + wrapper shadow behind sphere === */
(() => {
  const s = document.createElement('style');
  s.textContent = `
    #ae-voice-ov .ae-v13-halo {
      display: none !important;
    }
    #ae-voice-ov .ae-v-orb-wrap {
      background: transparent !important;
      box-shadow: none !important;
      border: none !important;
      overflow: visible !important;
      filter: drop-shadow(0 0 34px rgba(192, 132, 252, 0.55)) !important;
    }
    #ae-voice-ov .ae-orbit-ring {
      inset: 22px !important;
    }
    #ae-voice-ov .ae-orbit-ring.r2 {
      inset: 26px !important;
    }
  `;
  document.head.appendChild(s);
})();

/* === v17: Final clean crop (zero dark crescent) + wide 3D orbit rings === */
(() => {
  const s = document.createElement('style');
  s.textContent = `
    #ae-v10-orb {
      width: 224px !important;
      height: 224px !important;
      object-fit: cover !important;
      clip-path: circle(31.6% at 50% 50%) !important;
      transform: translate3d(0,0,0) scale(1.48) !important;
    }
    #ae-voice-ov .ae-orbit-ring {
      inset: 2px !important;
    }
    #ae-voice-ov .ae-orbit-ring.r2 {
      inset: 8px !important;
    }
    @keyframes ae13Spin {
      from { transform: translate3d(0,0,0) scale(1.48) rotate(0deg); }
      to   { transform: translate3d(0,0,0) scale(1.48) rotate(360deg); }
    }
  `;
  document.head.appendChild(s);
})();

/* === v18: Hide dark pseudo-element arc behind sphere === */
(() => {
  const s = document.createElement('style');
  s.textContent = `
    #ae-voice-ov .ae-v-orb-wrap::before,
    #ae-voice-ov .ae-v-orb-wrap::after {
      display: none !important;
      content: none !important;
    }
    #ae-v10-orb {
      top: 0 !important;
      bottom: 0 !important;
      left: 0 !important;
      right: 0 !important;
      margin: auto !important;
      clip-path: circle(31.2% at 50% 50%) !important;
      transform: translate3d(0,0,0) scale(1.48) !important;
    }
    @keyframes ae13Spin {
      from { transform: translate3d(0,0,0) scale(1.48) rotate(0deg); }
      to   { transform: translate3d(0,0,0) scale(1.48) rotate(360deg); }
    }
  `;
  document.head.appendChild(s);
})();

/* === v19 FINAL: Hide #ae-v-orb (the dark top crescent!) === */
(() => {
  const s = document.createElement('style');
  s.textContent = `
    #ae-v-orb,
    #ae-v-orb::before,
    #ae-v-orb::after {
      display: none !important;
      visibility: hidden !important;
      opacity: 0 !important;
    }
    #ae-v-orb-wrap {
      background: transparent !important;
      box-shadow: none !important;
      border: none !important;
      filter: drop-shadow(0 0 32px rgba(192,132,252,0.55)) !important;
    }
    #ae-v10-orb {
      position: absolute !important;
      inset: 0 !important;
      margin: auto !important;
      width: 220px !important;
      height: 220px !important;
      object-fit: cover !important;
      clip-path: circle(33% at 50% 50%) !important;
      transform: translate3d(0,0,0) scale(1.48) !important;
      z-index: 10 !important;
    }
    #ae-voice-ov .ae-orbit-ring {
      inset: 4px !important;
      z-index: 20 !important;
    }
    #ae-voice-ov .ae-orbit-ring.r2 {
      inset: 10px !important;
      z-index: 21 !important;
    }
  `;
  document.head.appendChild(s);
})();
