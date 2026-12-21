(() => {
  'use strict';

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  let overlay = null;
  let orb = null;
  let statusEl = null;
  let captionEl = null;
  let rec = null;
  let active = false;
  let muted = false;
  let voiceHistory = [];
  let abortCtrl = null;

  function cleanForSpeech(text) {
    return String(text || '')
      .replace(/```[\s\S]*?```/g, ' Here is the code on screen. ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[#*_~>|]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 700);
  }

  function setState(mode, label, caption) {
    if (!orb || !statusEl) return;
    orb.dataset.state = mode;
    statusEl.textContent = label;
    if (typeof caption === 'string' && captionEl) captionEl.textContent = caption;
  }

  function stopSpeaking() {
    try { window.speechSynthesis?.cancel(); } catch {}
  }

  function stopListening() {
    try { rec?.abort(); } catch {}
  }

  function endCall() {
    active = false;
    muted = false;
    abortCtrl?.abort();
    stopSpeaking();
    stopListening();
    overlay?.classList.add('hidden');
  }

  function startListening() {
    if (!active || muted) {
      setState('idle', muted ? 'Muted — tap mic to resume' : 'Paused');
      return;
    }
    if (!SpeechRec) {
      setState('idle', 'Voice input not supported in this browser');
      return;
    }

    stopSpeaking();
    rec = new SpeechRec();
    rec.lang = navigator.language || 'en-IN';
    rec.interimResults = true;
    rec.continuous = false;

    let finalText = '';
    setState('listening', 'Listening…');

    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += t + ' ';
        else interim += t;
      }
      if (captionEl) captionEl.textContent = (finalText + interim).trim();
    };

    rec.onerror = (e) => {
      if (!active || muted) return;
      if (e.error === 'not-allowed') {
        setState('idle', 'Allow microphone permission to talk');
        return;
      }
      setTimeout(() => { if (active && !muted) startListening(); }, 600);
    };

    rec.onend = () => {
      if (!active || muted) return;
      const said = finalText.trim();
      if (said) askNova(said);
      else setTimeout(() => { if (active && !muted) startListening(); }, 450);
    };

    try { rec.start(); } catch { setTimeout(startListening, 500); }
  }

  async function askNova(text) {
    setState('thinking', 'Thinking…', text);
    abortCtrl = new AbortController();

    const model = (typeof state !== 'undefined' && state?.settings?.model) || 'gemini-3.5-flash-lite';
    const userSys = (typeof state !== 'undefined' && state?.settings?.systemInstruction) || '';
    const voiceSys = `${userSys}\nYou are in a live voice conversation. Reply naturally in 1 to 3 short spoken sentences with no markdown or bullet points.`.trim();

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortCtrl.signal,
        body: JSON.stringify({
          message: text,
          history: voiceHistory.slice(-10),
          model,
          temperature: 0.7,
          systemInstruction: voiceSys
        })
      });

      if (!res.ok) throw new Error('Server busy');
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      let full = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const events = buf.split('\n\n');
        buf = events.pop() || '';
        for (const evt of events) {
          const line = evt.trim();
          if (!line.startsWith('data:')) continue;
          try {
            const p = JSON.parse(line.slice(5).trim());
            if (p.type === 'chunk' && p.text) full += p.text;
          } catch {}
        }
      }

      if (!active) return;
      if (!full.trim()) { startListening(); return; }

      voiceHistory.push({ role: 'user', text });
      voiceHistory.push({ role: 'model', text: full });
      speakReply(full);
    } catch (err) {
      if (err?.name === 'AbortError' || !active) return;
      setState('idle', 'Could not reach NOVA — retrying…');
      setTimeout(() => { if (active && !muted) startListening(); }, 1200);
    }
  }

  function speakReply(rawText) {
    const spoken = cleanForSpeech(rawText);
    if (!spoken || !window.speechSynthesis) {
      startListening();
      return;
    }
    stopSpeaking();
    setState('speaking', 'Speaking… (tap orb to interrupt)', spoken);

    const u = new SpeechSynthesisUtterance(spoken);
    u.rate = 1.04;
    u.pitch = 1.0;
    const voices = window.speechSynthesis.getVoices();
    const pick = voices.find((v) => /en-IN|hi-IN/i.test(v.lang)) || voices.find((v) => /en/i.test(v.lang));
    if (pick) u.voice = pick;

    u.onend = () => { if (active && !muted) startListening(); };
    u.onerror = () => { if (active && !muted) startListening(); };
    window.speechSynthesis.speak(u);
  }

  function buildUI() {
    if (document.getElementById('novaLiveOverlay')) return;
    overlay = document.createElement('div');
    overlay.id = 'novaLiveOverlay';
    overlay.className = 'nova-live-overlay hidden';
    overlay.innerHTML = `
      <div class="nova-live-top">
        <span class="nova-live-badge">NOVA Live Voice</span>
      </div>
      <div class="nova-live-center">
        <button type="button" class="nova-live-orb" id="novaLiveOrb" data-state="listening" aria-label="Tap to interrupt"></button>
        <div class="nova-live-status" id="novaLiveStatus">Listening…</div>
        <div class="nova-live-caption" id="novaLiveCaption">Say anything to start talking with NOVA</div>
      </div>
      <div class="nova-live-controls">
        <button type="button" class="nova-live-ctrl" id="novaLiveMute" aria-label="Mute">🎙️</button>
        <button type="button" class="nova-live-ctrl end" id="novaLiveEnd" aria-label="End voice mode">✕</button>
      </div>
    `;
    document.body.appendChild(overlay);

    orb = document.getElementById('novaLiveOrb');
    statusEl = document.getElementById('novaLiveStatus');
    captionEl = document.getElementById('novaLiveCaption');

    orb.addEventListener('click', () => {
      if (!active) return;
      stopSpeaking();
      abortCtrl?.abort();
      muted = false;
      document.getElementById('novaLiveMute').classList.remove('muted');
      startListening();
    });

    document.getElementById('novaLiveMute').addEventListener('click', (e) => {
      muted = !muted;
      e.currentTarget.classList.toggle('muted', muted);
      if (muted) {
        stopSpeaking();
        stopListening();
        setState('idle', 'Muted');
      } else {
        startListening();
      }
    });

    document.getElementById('novaLiveEnd').addEventListener('click', endCall);
  }

  function mountButton() {
    buildUI();
    const right = document.querySelector('.composer-tools-right');
    const sendBtn = document.getElementById('sendBtn');
    if (!right || !sendBtn || document.getElementById('novaLiveBtn')) return;

    const btn = document.createElement('button');
    btn.id = 'novaLiveBtn';
    btn.type = 'button';
    btn.className = 'tool-btn nova-live-trigger';
    btn.title = 'Live Voice Mode';
    btn.setAttribute('aria-label', 'Start Live Voice Mode');
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v18M8 7v10M16 7v10M4 11v2M20 11v2"/></svg>';

    btn.addEventListener('click', () => {
      active = true;
      muted = false;
      voiceHistory = [];
      overlay.classList.remove('hidden');
      startListening();
    });

    right.insertBefore(btn, sendBtn);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(mountButton, 180));
  } else {
    setTimeout(mountButton, 180);
  }
})();
