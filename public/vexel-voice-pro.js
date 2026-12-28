(function () {
  const VOICES = [
    { id: 'Kore',   desc: 'Clear & balanced' },
    { id: 'Puck',   desc: 'Upbeat & energetic' },
    { id: 'Zephyr', desc: 'Bright & friendly' },
    { id: 'Aoede',  desc: 'Warm & natural' },
    { id: 'Charon', desc: 'Calm & thoughtful' },
    { id: 'Fenrir', desc: 'Bold & expressive' },
    { id: 'Leda',   desc: 'Soft & youthful' },
    { id: 'Orus',   desc: 'Deep & confident' },
  ];

  const STORE_KEY = 'vexel_voice_id';
  let currentVoice = localStorage.getItem(STORE_KEY) || 'Kore';
  let activeAudio = null;
  let activeUrl = null;
  let lastProvider = '';
  let playToken = 0;

  function stopActive() {
    playToken++;
    if (activeAudio) {
      try {
        activeAudio.onplay = null;
        activeAudio.onended = null;
        activeAudio.onerror = null;
        activeAudio.pause();
        activeAudio.removeAttribute('src');
        activeAudio.load();
      } catch (_) {}
      activeAudio = null;
    }
    if (activeUrl) {
      try { URL.revokeObjectURL(activeUrl); } catch (_) {}
      activeUrl = null;
    }
  }

  async function speakWithAPI(text, voiceId, opts) {
    stopActive();
    const myToken = playToken;
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 14000);
    try {
      const r = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice: voiceId || currentVoice }),
        signal: ac.signal
      });
      clearTimeout(timer);
      if (!r.ok || myToken !== playToken) return false;
      lastProvider = r.headers.get('X-Voice-Provider') || 'ai';
      const blob = await r.blob();
      if (!blob || blob.size < 200 || myToken !== playToken) return false;
      activeUrl = URL.createObjectURL(blob);
      const audio = new Audio(activeUrl);
      activeAudio = audio;
      updateBadge(lastProvider);
      if (opts && opts.onstart) audio.onplay = opts.onstart;
      audio.onended = () => { stopActive(); if (opts && opts.onend) opts.onend(); };
      audio.onerror = () => { stopActive(); if (opts && opts.onerror) opts.onerror(); };
      await audio.play();
      return true;
    } catch (_) {
      clearTimeout(timer);
      stopActive();
      return false;
    }
  }

  // Transparently upgrade speechSynthesis.speak -> Gemini -> Groq -> Browser fallback
  if (window.speechSynthesis && !window.__vexelVoiceHooked) {
    window.__vexelVoiceHooked = true;
    const origSpeak = window.speechSynthesis.speak.bind(window.speechSynthesis);
    const origCancel = window.speechSynthesis.cancel.bind(window.speechSynthesis);

    window.speechSynthesis.cancel = function () {
      if (typeof stopStream === "function") stopStream(); else stopActive();
      return origCancel();
    };

    window.speechSynthesis.speak = function (utterance) {
      const text = utterance && utterance.text ? String(utterance.text).trim() : '';
      if (!text) return origSpeak(utterance);
      speakWithAPI(text, currentVoice, {
        onstart: () => { try { utterance.onstart && utterance.onstart(new Event('start')); } catch (_) {} },
        onend: () => { try { utterance.onend && utterance.onend(new Event('end')); } catch (_) {} },
        onerror: () => {}
      }).then((ok) => {
        if (!ok) {
          lastProvider = 'browser';
          updateBadge('browser');
          try { origSpeak(utterance); } catch (_) {}
        }
      });
    };
  }

  // Smart STT helper (Gemini -> Groq Whisper)
  async function transcribeBlob(blob) {
    const buf = await blob.arrayBuffer();
    let bin = '';
    const bytes = new Uint8Array(buf);
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const audioBase64 = btoa(bin);
    const r = await fetch('/api/stt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audioBase64, mimeType: blob.type || 'audio/webm' })
    });
    if (!r.ok) return null;
    return await r.json();
  }

  // Inject compact glass CSS + Voice Picker UI
  function mountUI() {
    if (document.getElementById('vx-voice-btn')) return;
    const style = document.createElement('style');
    style.textContent = `
      #vx-voice-btn {
        position: fixed; top: 58px; right: 14px; z-index: 99990;
        display: inline-flex; align-items: center; gap: 6px;
        padding: 6px 12px; border-radius: 999px;
        background: rgba(18, 12, 38, 0.82); color: #efeaff;
        border: 1px solid rgba(167, 139, 250, 0.45);
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
        font: 600 12px/1 system-ui, -apple-system, sans-serif;
        box-shadow: 0 4px 18px rgba(0,0,0,0.35); cursor: pointer;
      }
      #vx-voice-backdrop {
        position: fixed; inset: 0; z-index: 99998;
        background: rgba(5, 3, 14, 0.72); backdrop-filter: blur(6px);
        display: none; align-items: flex-end; justify-content: center;
      }
      #vx-voice-backdrop.open { display: flex; }
      #vx-voice-sheet {
        width: 100%; max-width: 440px; max-height: 82vh; overflow-y: auto;
        background: linear-gradient(180deg, #17102b 0%, #0d081c 100%);
        border: 1px solid rgba(167, 139, 250, 0.35);
        border-radius: 22px 22px 0 0; padding: 18px 16px 26px;
        color: #f3efff; font-family: system-ui, -apple-system, sans-serif;
      }
      .vx-vhead { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
      .vx-vhead h3 { margin: 0; font-size: 16px; font-weight: 700; }
      .vx-vsub { font-size: 11px; color: #b6a8d9; margin: 0 0 12px; }
      .vx-vclose { background: rgba(255,255,255,0.1); color: #fff; border: 0; width: 30px; height: 30px; border-radius: 50%; font-size: 16px; cursor: pointer; }
      .vx-vgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .vx-vcard {
        padding: 12px; border-radius: 14px;
        background: rgba(255,255,255,0.04);
        border: 1px solid rgba(255,255,255,0.1);
        cursor: pointer; transition: 0.15s;
      }
      .vx-vcard.active { border-color: #a855f7; background: rgba(168,85,247,0.18); }
      .vx-vname { font-size: 14px; font-weight: 700; margin-bottom: 2px; }
      .vx-vdesc { font-size: 11px; color: #b6a8d9; margin-bottom: 8px; }
      .vx-vprev {
        font-size: 11px; font-weight: 600; color: #e9d5ff;
        background: rgba(168,85,247,0.25); border: 1px solid rgba(168,85,247,0.4);
        border-radius: 999px; padding: 4px 10px; cursor: pointer;
      }
    `;
    document.head.appendChild(style);

    const btn = document.createElement('button');
    btn.id = 'vx-voice-btn';
    btn.type = 'button';
    btn.innerHTML = '<span>🎙</span><span id="vx-voice-label">' + currentVoice + '</span><span>▾</span>';
    btn.onclick = () => backdrop.classList.add('open');
    document.body.appendChild(btn);

    const backdrop = document.createElement('div');
    backdrop.id = 'vx-voice-backdrop';
    backdrop.onclick = (e) => { if (e.target === backdrop) backdrop.classList.remove('open'); };

    const sheet = document.createElement('div');
    sheet.id = 'vx-voice-sheet';
    sheet.innerHTML =
      '<div class="vx-vhead"><h3>Vexel Voice</h3><button class="vx-vclose" type="button">×</button></div>' +
      '<p class="vx-vsub">Gemini 3.8 TTS primary • Groq Orpheus fallback • Browser backup</p>' +
      '<div class="vx-vgrid">' +
      VOICES.map(v =>
        '<div class="vx-vcard' + (v.id === currentVoice ? ' active' : '') + '" data-v="' + v.id + '">' +
        '<div class="vx-vname">' + v.id + '</div>' +
        '<div class="vx-vdesc">' + v.desc + '</div>' +
        '<button type="button" class="vx-vprev" data-prev="' + v.id + '">▶ Preview</button>' +
        '</div>'
      ).join('') +
      '</div>';

    sheet.querySelector('.vx-vclose').onclick = () => backdrop.classList.remove('open');
    sheet.querySelectorAll('.vx-vcard').forEach(card => {
      card.onclick = (e) => {
        if (e.target.closest('.vx-vprev')) return;
        currentVoice = card.getAttribute('data-v');
        localStorage.setItem(STORE_KEY, currentVoice);
        sheet.querySelectorAll('.vx-vcard').forEach(c => c.classList.toggle('active', c === card));
        const lbl = document.getElementById('vx-voice-label');
        if (lbl) lbl.textContent = currentVoice;
      };
    });
    sheet.querySelectorAll('.vx-vprev').forEach(p => {
      p.onclick = async (e) => {
        e.stopPropagation();
        const vid = p.getAttribute('data-prev');
        p.textContent = '...';
        const ok = await speakWithAPI('Hi, I am ' + vid + ', your voice on Vexel by Aayuxd.', vid, {
          onend: () => { p.textContent = '▶ Preview'; },
          onerror: () => { p.textContent = '▶ Preview'; }
        });
        if (!ok) p.textContent = 'Limit hit';
        else setTimeout(() => { if (p.textContent === '...') p.textContent = '▶ Preview'; }, 5000);
      };
    });

    backdrop.appendChild(sheet);
    document.body.appendChild(backdrop);
  }

  function updateBadge(provider) {
    const lbl = document.getElementById('vx-voice-label');
    if (lbl) lbl.textContent = currentVoice + (provider ? ' · ' + provider : '');
  }

  
  let activeStreamCtrl = null;
  function stopStream() {
    if (activeStreamCtrl) { try { activeStreamCtrl.abort(); } catch (_) {} activeStreamCtrl = null; }
    stopActive();
  }

  async function streamReply(message, lang, callbacks) {
    stopStream();
    const myToken = playToken;
    const ctrl = new AbortController();
    activeStreamCtrl = ctrl;
    const queue = [];
    let playing = false;
    let streamDone = false;

    const drain = () => {
      if (myToken !== playToken) { queue.length = 0; return; }
      if (playing) return;
      const item = queue.shift();
      if (!item) {
        if (streamDone && callbacks && callbacks.onAllDone) callbacks.onAllDone();
        return;
      }
      playing = true;
      if (item.audioBase64) {
        const bin = atob(item.audioBase64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const blob = new Blob([bytes], { type: 'audio/wav' });
        activeUrl = URL.createObjectURL(blob);
        const audio = new Audio(activeUrl);
        activeAudio = audio;
        lastProvider = item.provider || 'gemini';
        updateBadge(lastProvider);
        audio.onplay = () => { if (callbacks && callbacks.onSpeakStart) callbacks.onSpeakStart(); };
        audio.onended = () => {
          playing = false;
          if (activeAudio === audio) { audio.onended = null; audio.onerror = null; activeAudio = null; }
          if (activeUrl) { try { URL.revokeObjectURL(activeUrl); } catch (_) {} activeUrl = null; }
          drain();
        };
        audio.onerror = () => { playing = false; drain(); };
        audio.play().catch(() => { playing = false; drain(); });
      } else if (item.text && window.speechSynthesis) {
        updateBadge('browser');
        if (callbacks && callbacks.onSpeakStart) callbacks.onSpeakStart();
        const u = new SpeechSynthesisUtterance(item.text);
        u.onend = () => { playing = false; drain(); };
        u.onerror = () => { playing = false; drain(); };
        try { window.speechSynthesis.speak(u); } catch (_) { playing = false; drain(); }
      } else {
        playing = false;
        drain();
      }
    };

    try {
      const r = await fetch('/api/voice-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, voice: currentVoice, lang }),
        signal: ctrl.signal
      });
      if (!r.ok || !r.body) throw new Error('stream HTTP ' + r.status);
      const reader = r.body.getReader();
      const dec = new TextDecoder();
      let carry = '';
      while (myToken === playToken) {
        const { value, done } = await reader.read();
        if (done) break;
        carry += dec.decode(value, { stream: true });
        const lines = carry.split('\n');
        carry = lines.pop() || '';
        for (const line of lines) {
          const t = line.trim();
          if (!t.startsWith('data:')) continue;
          try {
            const j = JSON.parse(t.slice(5).trim());
            if (j.type === 'text' && callbacks && callbacks.onText) callbacks.onText(j.text);
            else if (j.type === 'audio' || j.type === 'audio_fallback') { queue.push(j); drain(); }
            else if (j.type === 'done' && callbacks && callbacks.onText && j.text) callbacks.onText(j.text);
          } catch (_) {}
        }
      }
      streamDone = true;
      drain();
      return true;
    } catch (e) {
      if (e.name === 'AbortError') return true;
      return false;
    } finally {
      if (activeStreamCtrl === ctrl) activeStreamCtrl = null;
    }
  }

  window.VexelVoicePro = {
    streamReply,
    stopStream,
    getVoice: () => currentVoice,
    setVoice: (id) => { currentVoice = id; localStorage.setItem(STORE_KEY, id); updateBadge(''); },
    speak: speakWithAPI,
    transcribeBlob,
    openPicker: () => { const b = document.getElementById('vx-voice-backdrop'); if (b) b.classList.add('open'); },
    stop: stopActive
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountUI);
  else mountUI();

  setInterval(function __vxOrbSync() {
    var b = document.getElementById('vx-voice-btn');
    if (!b) return;
    var ov = document.getElementById('ae-voice-ov');
    var open = ov && getComputedStyle(ov).display !== 'none';
    b.style.display = open ? (b.tagName === 'BUTTON' && 'vx-voice-btn' === 'vx-voice-btn' ? 'inline-flex' : 'block') : 'none';
  }, 250);
})();
