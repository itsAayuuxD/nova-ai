(function () {
  let ws = null, micStream = null, inCtx = null, proc = null, outCtx = null;
  let nextPlayTime = 0, activeSources = [], liveActive = false;

  function toBase64(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function downsampleTo16k(float32, srcRate) {
    if (srcRate === 16000) return float32;
    const ratio = srcRate / 16000;
    const newLen = Math.round(float32.length / ratio);
    const out = new Float32Array(newLen);
    let offsetResult = 0, offsetBuffer = 0;
    while (offsetResult < out.length) {
      const nextOffset = Math.round((offsetResult + 1) * ratio);
      let accum = 0, count = 0;
      for (let i = offsetBuffer; i < nextOffset && i < float32.length; i++) {
        accum += float32[i]; count++;
      }
      out[offsetResult] = count ? accum / count : 0;
      offsetResult++;
      offsetBuffer = nextOffset;
    }
    return out;
  }

  function floatToPcm16Bytes(float32) {
    const buf = new ArrayBuffer(float32.length * 2);
    const view = new DataView(buf);
    for (let i = 0; i < float32.length; i++) {
      const s = Math.max(-1, Math.min(1, float32[i]));
      view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    return new Uint8Array(buf);
  }

  function stopPlayback() {
    activeSources.forEach(src => { try { src.stop(); } catch (_) {} });
    activeSources = [];
    if (outCtx) nextPlayTime = outCtx.currentTime;
  }

  function playPcm24(b64) {
    if (!outCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      outCtx = new AC({ sampleRate: 24000 });
      nextPlayTime = outCtx.currentTime;
    }
    if (outCtx.state === 'suspended') outCtx.resume().catch(() => {});
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const int16 = new Int16Array(bytes.buffer);
    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 32768;

    const audioBuf = outCtx.createBuffer(1, float32.length, 24000);
    audioBuf.copyToChannel(float32, 0);
    const src = outCtx.createBufferSource();
    src.buffer = audioBuf;
    src.connect(outCtx.destination);
    const startAt = Math.max(nextPlayTime, outCtx.currentTime + 0.02);
    src.start(startAt);
    nextPlayTime = startAt + audioBuf.duration;
    activeSources.push(src);
    src.onended = () => {
      activeSources = activeSources.filter(s => s !== src);
    };
  }

  function stop() {
    liveActive = false;
    stopPlayback();
    if (proc) { try { proc.disconnect(); } catch (_) {} proc = null; }
    if (inCtx) { try { inCtx.close(); } catch (_) {} inCtx = null; }
    if (micStream) { try { micStream.getTracks().forEach(t => t.stop()); } catch (_) {} micStream = null; }
    if (ws) { try { ws.close(1000); } catch (_) {} ws = null; }
    if (outCtx) { try { outCtx.close(); } catch (_) {} outCtx = null; }
    const btn = document.getElementById('vx-live-toggle');
    if (btn) btn.textContent = '⚡ Live';
  }

  async function start(voice, lang, onStatus, onFallback) {
    stop();
    liveActive = true;
    const btn = document.getElementById('vx-live-toggle');
    if (btn) btn.textContent = '🔴 End Live';
    if (onStatus) onStatus('thinking', 'Connecting Live...', 'Gemini Live 1');

    const proto = location.protocol === 'https:' ? 'wss://' : 'ws://';
    const url = proto + location.host + '/ws/live?voice=' + encodeURIComponent(voice || 'Kore') + '&lang=' + encodeURIComponent(lang || 'en-IN');

    let ready = false;
    const readyTimer = setTimeout(() => {
      if (!ready && liveActive) { stop(); if (onFallback) onFallback('timeout'); }
    }, 6500);

    try {
      ws = new WebSocket(url);
    } catch (e) {
      clearTimeout(readyTimer); stop();
      if (onFallback) onFallback('ws_error');
      return;
    }

    let userCap = '', aiCap = '';

    ws.onmessage = async (ev) => {
      if (!liveActive) return;
      try {
        const msg = JSON.parse(ev.data);
        if (msg.type === 'fallback') {
          clearTimeout(readyTimer); stop();
          if (onFallback) onFallback(msg.reason || 'busy');
        } else if (msg.type === 'ready') {
          ready = true;
          clearTimeout(readyTimer);
          try {
            micStream = await navigator.mediaDevices.getUserMedia({
              audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }
            });
            const AC = window.AudioContext || window.webkitAudioContext;
            inCtx = new AC();
            const source = inCtx.createMediaStreamSource(micStream);
            proc = inCtx.createScriptProcessor(4096, 1, 1);
            proc.onaudioprocess = (e) => {
              if (!liveActive || !ws || ws.readyState !== 1) return;
              const pcm = floatToPcm16Bytes(downsampleTo16k(e.inputBuffer.getChannelData(0), inCtx.sampleRate));
              ws.send(JSON.stringify({ type: 'audio', pcm16: toBase64(pcm) }));
            };
            source.connect(proc);
            proc.connect(inCtx.destination);
            if (onStatus) onStatus('listening', 'Live Listening...', 'Speak naturally — interrupt anytime');
          } catch (_) {
            stop();
            if (onStatus) onStatus('', 'Mic blocked', 'Allow microphone permission.');
          }
        } else if (msg.type === 'user_text') {
          userCap += msg.text;
          aiCap = '';
          if (onStatus) onStatus('listening', 'Hearing you...', userCap.trim());
        } else if (msg.type === 'ai_text') {
          userCap = '';
          aiCap += msg.text;
          if (onStatus) onStatus('speaking', 'Live Speaking...', aiCap.trim());
        } else if (msg.type === 'audio' && msg.pcm24) {
          playPcm24(msg.pcm24);
          if (onStatus) onStatus('speaking', 'Live Speaking...', aiCap.trim() || 'Gemini Live 1');
        } else if (msg.type === 'interrupted') {
          stopPlayback();
          aiCap = '';
          if (onStatus) onStatus('listening', 'Live Listening...', 'Listening...');
        } else if (msg.type === 'turn_done') {
          userCap = '';
          if (onStatus) onStatus('listening', 'Live Listening...', aiCap.trim() || 'Speak anytime...');
        }
      } catch (_) {}
    };

    ws.onerror = () => {
      if (!ready && liveActive) { clearTimeout(readyTimer); stop(); if (onFallback) onFallback('error'); }
    };
    ws.onclose = () => {
      clearTimeout(readyTimer);
      if (liveActive) stop();
    };
  }

  function mountToggle() {
    if (document.getElementById('vx-live-toggle')) return;
    const b = document.createElement('button');
    b.id = 'vx-live-toggle';
    b.type = 'button';
    b.textContent = '⚡ Live';
    b.style.cssText = 'position:fixed;top:96px;right:14px;z-index:99990;padding:6px 12px;border-radius:999px;background:rgba(124,58,237,0.88);color:#fff;border:1px solid rgba(216,180,254,0.55);font:700 12px/1 system-ui,sans-serif;box-shadow:0 4px 16px rgba(124,58,237,0.45);cursor:pointer;';
    b.onclick = () => {
      if (liveActive) return stop();
      const voice = (window.VexelVoicePro && window.VexelVoicePro.getVoice && window.VexelVoicePro.getVoice()) || 'Kore';
      const ov = document.getElementById('ae-voice-ov');
      if (ov && getComputedStyle(ov).display === 'none') ov.style.display = 'flex';
      const stateEl = document.getElementById('ae-v-state');
      const textEl = document.getElementById('ae-v-text');
      const orb = document.getElementById('ae-v-orb') || document.querySelector('#ae-voice-ov .orb');
      const setUI = (cls, t, s) => {
        if (orb) orb.className = cls || '';
        if (stateEl) stateEl.textContent = t;
        if (textEl && s !== undefined) textEl.textContent = s;
      };
      start(voice, 'en-IN', setUI, (reason) => {
        setUI('', 'Live busy (' + reason + ')', 'Tap orb to use normal voice backup.');
      });
    };
    document.body.appendChild(b);
  }

  window.VexelLive = { start, stop, isActive: () => liveActive };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountToggle);
  else mountToggle();

  setInterval(function __vxOrbSync() {
    var b = document.getElementById('vx-live-toggle');
    if (!b) return;
    var ov = document.getElementById('ae-voice-ov');
    var open = ov && getComputedStyle(ov).display !== 'none';
    b.style.display = open ? (b.tagName === 'BUTTON' && 'vx-live-toggle' === 'vx-voice-btn' ? 'inline-flex' : 'block') : 'none';
  }, 250);
})();
