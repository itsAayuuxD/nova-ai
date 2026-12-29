(function () {
  const CACHE_KEY = 'vx_wake_wav_v1';
  const TEXT = "Hey, I'm listening.";
  let wasOpen = false;
  let playing = false;

  async function ensureGreeting() {
    try {
      const saved = localStorage.getItem(CACHE_KEY);
      if (saved && saved.startsWith('data:audio/')) return saved;
    } catch {}
    try {
      const r = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: TEXT })
      });
      if (!r.ok) return '';
      const blob = await r.blob();
      return await new Promise((resolve) => {
        const fr = new FileReader();
        fr.onloadend = () => {
          const dataUrl = String(fr.result || '');
          if (dataUrl.startsWith('data:audio/') && dataUrl.length < 400000) {
            try { localStorage.setItem(CACHE_KEY, dataUrl); } catch {}
          }
          resolve(dataUrl);
        };
        fr.onerror = () => resolve('');
        fr.readAsDataURL(blob);
      });
    } catch {
      return '';
    }
  }

  async function playWake() {
    if (playing) return;
    playing = true;
    try {
      const src = await ensureGreeting();
      if (!src) { playing = false; return; }
      const audio = new Audio(src);
      audio.volume = 0.9;
      audio.onended = () => { playing = false; };
      audio.onerror = () => { playing = false; };
      await audio.play().catch(() => { playing = false; });
    } catch {
      playing = false;
    }
  }

  window.VexelWake = {
    play: playWake,
    reset: () => { localStorage.removeItem(CACHE_KEY); }
  };

  setInterval(() => {
    const ov = document.getElementById('ae-voice-ov');
    const isOpen = !!(ov && getComputedStyle(ov).display !== 'none' && getComputedStyle(ov).visibility !== 'hidden');
    if (isOpen && !wasOpen) playWake();
    wasOpen = isOpen;
  }, 300);
})();
