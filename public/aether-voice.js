(() => {
  'use strict';
  if (window.__aetherVoiceLoaded) return;
  window.__aetherVoiceLoaded = true;

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  const style = document.createElement('style');
  style.textContent = `
    #ae-voice-ov {
      position: fixed; inset: 0; z-index: 9996; display: none;
      background: radial-gradient(circle at 50% 42%, #131c36 0%, #05070e 68%);
      flex-direction: column; align-items: center; justify-content: space-between;
      padding: 28px 22px 34px; color: #f3f4f6;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
    }
    #ae-voice-ov.open { display: flex; }
    .ae-v-top { width: 100%; display: flex; align-items: center; justify-content: space-between; }
    .ae-v-lang {
      display: flex; background: rgba(255,255,255,0.08); border-radius: 999px; padding: 3px;
    }
    .ae-v-lang button {
      border: 0; background: transparent; color: #94a3b8; font-size: 12px; font-weight: 600;
      padding: 6px 12px; border-radius: 999px; cursor: pointer;
    }
    .ae-v-lang button.active { background: #f3f4f6; color: #090a0f; }
    .ae-v-x {
      width: 38px; height: 38px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.14);
      background: rgba(255,255,255,0.06); color: #f3f4f6; font-size: 20px; cursor: pointer;
    }
    .ae-v-center { display: flex; flex-direction: column; align-items: center; gap: 22px; text-align: center; }
    #ae-v-orb {
      width: 156px; height: 156px; border-radius: 999px; cursor: pointer;
      background: radial-gradient(circle at 35% 30%, #67e8f9 0%, #6366f1 48%, #312e81 100%);
      box-shadow: 0 0 60px rgba(99,102,241,0.45), inset 0 0 32px rgba(255,255,255,0.28);
      transition: transform .18s ease, box-shadow .22s ease;
    }
    #ae-v-orb.listening {
      animation: aeOrbPulse 1.5s ease-in-out infinite;
      box-shadow: 0 0 85px rgba(34,211,238,0.6), inset 0 0 36px rgba(255,255,255,0.34);
    }
    #ae-v-orb.speaking {
      background: radial-gradient(circle at 35% 30%, #a5b4fc 0%, #8b5cf6 52%, #1e1b4b 100%);
      animation: aeOrbSpeak 0.9s ease-in-out infinite;
    }
    #ae-v-orb.thinking {
      background: radial-gradient(circle at 35% 30%, #94a3b8 0%, #334155 60%, #0f172a 100%);
    }
    @keyframes aeOrbPulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.09)} }
    @keyframes aeOrbSpeak { 0%,100%{transform:scale(1)} 50%{transform:scale(1.13)} }
    #ae-v-state { font-size: 16px; font-weight: 600; color: #f8fafc; }
    #ae-v-text { font-size: 14px; color: #94a3b8; max-width: 340px; min-height: 44px; line-height: 1.5; }
    .ae-v-controls { display: flex; gap: 14px; align-items: center; }
    .ae-v-btn {
      padding: 12px 22px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.16);
      background: rgba(255,255,255,0.07); color: #f3f4f6; font-size: 13.5px; font-weight: 600; cursor: pointer;
    }
    .ae-v-btn.primary { background: #f3f4f6; color: #090a0f; border: 0; }
  `;
  document.head.appendChild(style);

  const ov = document.createElement('div');
  ov.id = 'ae-voice-ov';
  ov.innerHTML = `
    <div class="ae-v-top">
      <div class="ae-v-lang">
        <button data-lang="en-IN" class="active">English</button>
        <button data-lang="hi-IN">Hinglish</button>
      </div>
      <button class="ae-v-x" id="ae-v-close" aria-label="Close">×</button>
    </div>
    <div class="ae-v-center">
      <div id="ae-v-orb" title="Tap to speak"></div>
      <div>
        <div id="ae-v-state">Tap orb to speak</div>
        <div id="ae-v-text">Ready when you are.</div>
      </div>
    </div>
    <div class="ae-v-controls">
      <button class="ae-v-btn" id="ae-v-stop">Stop Audio</button>
      <button class="ae-v-btn primary" id="ae-v-listen">Listen</button>
    </div>`;
  document.body.appendChild(ov);

  const orb = document.getElementById('ae-v-orb');
  const stateEl = document.getElementById('ae-v-state');
  const textEl = document.getElementById('ae-v-text');

  let active = false;
  let lang = 'en-IN';
  let rec = null;
  let silenceTimer = null;
  let transcript = '';
  let micWarmed = false;

  const setUI = (cls, title, sub) => {
    orb.className = cls || '';
    stateEl.textContent = title;
    if (sub !== undefined) textEl.textContent = sub;
  };

  const stopRec = () => {
    clearTimeout(silenceTimer);
    if (rec) {
      try { rec.onend = null; rec.onerror = null; rec.onresult = null; rec.abort(); } catch {}
      rec = null;
    }
  };

  const stopSpeak = () => {
    try { window.speechSynthesis?.cancel(); } catch {}
  };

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

  async function startListening() {
    if (!active) return;
    stopSpeak();
    stopRec();
    if (!SR) {
      setUI('', 'Not supported', 'Open Aether in Chrome on Android or Desktop for Voice.');
      return;
    }
    const ok = await warmMic();
    if (!ok) return;

    transcript = '';
    setTimeout(() => {
      if (!active) return;
      try {
        rec = new SR();
        rec.lang = lang;
        rec.continuous = false;
        rec.interimResults = true;
        rec.maxAlternatives = 1;

        rec.onstart = () => setUI('listening', 'Listening...', 'Speak clearly, then pause.');
        rec.onresult = (e) => {
          let interim = '';
          let finalPart = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const t = e.results[i][0].transcript;
            if (e.results[i].isFinal) finalPart += t + ' ';
            else interim += t;
          }
          if (finalPart) transcript += finalPart;
          const shown = (transcript + interim).trim();
          if (shown) setUI('listening', 'Listening...', shown);
          clearTimeout(silenceTimer);
          silenceTimer = setTimeout(() => {
            if (shown) { stopRec(); sendVoice(shown); }
          }, 1350);
        };
        rec.onerror = (e) => {
          if (e.error === 'not-allowed') setUI('', 'Mic blocked', 'Tap lock icon in browser and allow Microphone.');
          else if (e.error === 'no-speech') setUI('', 'No speech heard', 'Tap the orb to try again.');
          else if (e.error === 'network') setUI('', 'Network error', 'Check internet connection.');
          else setUI('', 'Tap orb to retry', `Mic paused (${e.error})`);
        };
        rec.onend = () => {
          const finalTxt = transcript.trim();
          if (active && finalTxt) sendVoice(finalTxt);
        };
        rec.start();
      } catch (err) {
        setUI('', 'Tap orb to retry', err.message);
      }
    }, 120);
  }

  async function sendVoice(userText) {
    setUI('thinking', 'Thinking...', userText);
    const sys = lang === 'hi-IN'
      ? 'Live voice mode. Reply naturally in 1 to 3 short sentences in Roman Hinglish (English letters only). No markdown, no emojis.'
      : 'Live voice mode. Reply naturally in 1 to 3 short spoken sentences. No markdown, no emojis.';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'openai/gpt-oss-120b',
          systemInstruction: sys,
          contents: [{ role: 'user', parts: [{ text: userText }] }]
        })
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const raw = await res.text();
      let reply = '';
      const lines = raw.split('\n').filter(l => l.startsWith('data:'));
      if (lines.length) {
        for (const l of lines) {
          const b = l.slice(5).trim();
          if (!b || b === '[DONE]') continue;
          try {
            const j = JSON.parse(b);
            reply += j.text || j.delta || j.chunk || j.reply || j.choices?.[0]?.delta?.content || '';
          } catch { reply += b; }
        }
      } else {
        try { const j = JSON.parse(raw); reply = j.reply || j.text || j.response || ''; }
        catch { reply = raw; }
      }
      reply = reply.replace(/[*_`#]/g, '').trim() || 'Could not catch that.';
      speak(reply);
    } catch (e) {
      setUI('', 'Connection issue', e.message + ' — tap Listen to retry.');
    }
  }

  function speak(text) {
    setUI('speaking', 'Speaking...', text);
    if (!window.speechSynthesis) { setUI('', 'Tap orb to speak', text); return; }
    stopSpeak();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = 1.03;
    u.onend = () => { if (active) startListening(); };
    u.onerror = () => { if (active) setUI('', 'Tap orb to speak', text); };
    window.speechSynthesis.speak(u);
  }

  const open = () => { active = true; ov.classList.add('open'); startListening(); };
  const close = () => { active = false; stopRec(); stopSpeak(); ov.classList.remove('open'); };

  document.getElementById('ae-v-close').onclick = close;
  document.getElementById('ae-v-stop').onclick = () => { stopSpeak(); stopRec(); setUI('', 'Paused', 'Tap Listen to continue.'); };
  document.getElementById('ae-v-listen').onclick = startListening;
  orb.onclick = startListening;

  ov.querySelectorAll('.ae-v-lang button').forEach(b => b.onclick = () => {
    ov.querySelectorAll('.ae-v-lang button').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    lang = b.dataset.lang;
    startListening();
  });

  // Wire into the ⋯ menu + any existing live voice button cleanly
  const injectMenuItem = () => {
    const pop = document.getElementById('ae-menu-pop');
    if (!pop || document.getElementById('ae-m-voice')) return;
    const item = document.createElement('button');
    item.className = 'ae-menu-item';
    item.id = 'ae-m-voice';
    item.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/></svg>Live Voice`;
    item.onclick = () => {
      pop.classList.remove('open');
      document.getElementById('ae-menu-backdrop')?.classList.remove('open');
      open();
    };
    pop.appendChild(item);
  };
  setInterval(injectMenuItem, 800);

  window.AetherVoice = { open, close };
})();
