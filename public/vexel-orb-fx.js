(function () {
  let ctx = null, analyser = null, src = null, stream = null, raf = null;
  let running = false, silentSince = 0, hintShown = false;

  const s = document.createElement('style');
  s.textContent =
    '.vx-orb-whisper{filter:hue-rotate(15deg) brightness(.95)!important;transition:transform .08s ease,filter .25s ease!important;}' +
    '.vx-orb-loud{filter:brightness(1.22) saturate(1.25)!important;transition:transform .06s ease,filter .18s ease!important;}' +
    '#vx-orb-hint{position:fixed;left:50%;transform:translateX(-50%);bottom:118px;z-index:10050;padding:6px 14px;border-radius:999px;background:rgba(16,16,30,.82);border:1px solid rgba(167,139,250,.35);color:#e9d5ff;font:500 12px system-ui,-apple-system,sans-serif;pointer-events:none;opacity:0;transition:opacity .3s ease;}';
  document.head.appendChild(s);

  const hint = document.createElement('div');
  hint.id = 'vx-orb-hint';
  hint.textContent = 'Still there? Ask anything…';
  document.body.appendChild(hint);

  function getOv() { return document.getElementById('ae-voice-ov'); }
  function getOrb(ov) {
    return ov && (ov.querySelector('.ae-orb, .voice-orb, #ae-orb, canvas') || ov.firstElementChild);
  }
  function isVisible(el) {
    if (!el) return false;
    const st = getComputedStyle(el);
    return st.display !== 'none' && st.visibility !== 'hidden' && Number(st.opacity || '1') > 0.05;
  }

  async function start() {
    if (running || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    running = true;
    silentSince = Date.now();
    hintShown = false;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src = ctx.createMediaStreamSource(stream);
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        if (!running) return;
        const ov = getOv();
        const orb = getOrb(ov);
        if (orb && isVisible(ov)) {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) sum += data[i];
          const avg = sum / data.length; // 0..255
          const scale = 1 + Math.min(avg / 220, 0.28);
          orb.style.transform = 'scale(' + scale.toFixed(3) + ')';
          if (avg > 4 && avg < 20) {
            orb.classList.add('vx-orb-whisper');
            orb.classList.remove('vx-orb-loud');
            silentSince = Date.now();
            hint.style.opacity = '0';
          } else if (avg >= 38) {
            orb.classList.add('vx-orb-loud');
            orb.classList.remove('vx-orb-whisper');
            silentSince = Date.now();
            hint.style.opacity = '0';
          } else {
            orb.classList.remove('vx-orb-whisper', 'vx-orb-loud');
            if (Date.now() - silentSince > 3500 && !hintShown) {
              hintShown = true;
              hint.style.opacity = '1';
            }
          }
        }
        raf = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      stop();
    }
  }

  function stop() {
    running = false;
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    hint.style.opacity = '0';
    const orb = getOrb(getOv());
    if (orb) {
      orb.style.transform = '';
      orb.classList.remove('vx-orb-whisper', 'vx-orb-loud');
    }
    if (src) { try { src.disconnect(); } catch {} src = null; }
    if (stream) { try { stream.getTracks().forEach(t => t.stop()); } catch {} stream = null; }
    if (ctx) { try { ctx.close(); } catch {} ctx = null; }
  }

  setInterval(() => {
    const ov = getOv();
    if (ov && isVisible(ov)) start();
    else if (running) stop();
  }, 500);
})();
