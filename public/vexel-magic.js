(function () {
  const VIBE_KEY = 'vexel_vibe_counts';
  const loadVibes = () => { try { return JSON.parse(localStorage.getItem(VIBE_KEY) || '{}'); } catch { return {}; } };
  const saveVibes = (v) => localStorage.setItem(VIBE_KEY, JSON.stringify(v));

  function toast(msg, color) {
    let el = document.getElementById('vx-magic-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'vx-magic-toast';
      el.style.cssText = 'position:fixed;bottom:96px;left:50%;transform:translateX(-50%);z-index:99995;padding:8px 16px;border-radius:999px;font:600 12px/1.2 system-ui,sans-serif;color:#fff;backdrop-filter:blur(10px);box-shadow:0 8px 24px rgba(0,0,0,.45);transition:opacity .25s;pointer-events:none;white-space:nowrap;';
      document.body.appendChild(el);
    }
    el.style.background = color || 'rgba(124,58,237,0.92)';
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = '0'; }, 3200);
  }

  // 1. Live Context Chameleon UI: Midnight Owl (12 AM - 3 AM) & Low Battery (< 15%)
  function applyChameleon() {
    const h = new Date().getHours();
    if (h >= 0 && h < 3) {
      document.documentElement.style.filter = 'brightness(0.92)';
      if (!sessionStorage.getItem('vx_owl_seen')) {
        sessionStorage.setItem('vx_owl_seen', '1');
        setTimeout(() => toast('Midnight Owl Mode unlocked', 'rgba(30,58,138,0.92)'), 1500);
      }
    }
    if (navigator.getBattery) {
      navigator.getBattery().then((bat) => {
        const check = () => {
          if (bat.level <= 0.15 && !bat.charging) {
            window.__vxLowBattery = true;
            document.body.style.backgroundColor = '#000';
            toast('Battery < 15% — Ultra-short OLED mode on', 'rgba(153,27,27,0.9)');
          } else {
            window.__vxLowBattery = false;
          }
        };
        check();
        bat.addEventListener('levelchange', check);
        bat.addEventListener('chargingchange', check);
      }).catch(() => {});
    }
  }

  // 2. Typing Energy Auto-Morphing + Vibe Badges + Secret Easter Eggs (/godmode, /3am)
  function getEnergyHint(msg) {
    const t = String(msg || '').trim();
    if (!t) return '';
    // Vibe tracker
    const vibes = loadVibes();
    if (/\b(code|bug|error|python|js|javascript|html|css|node|function|api)\b/i.test(t)) {
      vibes.code = (vibes.code || 0) + 1;
      if (vibes.code === 3) toast('Vibe Unlocked: Night Coder', 'rgba(5,150,105,0.92)');
    }
    if (/\b(matrix|matrices|calculus|physics|chemistry|exam|hsc|cbse|mht-cet|mcq|formula)\b/i.test(t)) {
      vibes.study = (vibes.study || 0) + 1;
      if (vibes.study === 3) toast('Vibe Unlocked: Exam Sprint Mode', 'rgba(124,58,237,0.92)');
    }
    saveVibes(vibes);

    const hints = [];
    if (window.__vxLowBattery) hints.push('User battery is below 15%: reply ultra-short (max 2 lines).');
    if (t.length >= 12 && (t === t.toUpperCase() && /[A-Z]/.test(t) || t.includes('!!!'))) {
      hints.push('User typed in high-energy/panic caps: respond quickly with crisp, punchy bullet points.');
    } else if (/^(idk|bored|tired|meh|ok|hi|bruh|hm+)$/i.test(t)) {
      hints.push('User sent a short dry text: keep it calm, witty, and offer one fun curiosity hook or quick game idea.');
    } else if (t.length > 500) {
      hints.push('User pasted a long block: start with a crisp 3-line TL;DR before details.');
    }
    // Custom Personality & Instructions from Settings
    try {
      const cfg = JSON.parse(localStorage.getItem('vexel_prefs') || '{}');
      if (cfg.tone && cfg.tone !== 'Default') hints.push('Tone: ' + cfg.tone + '.');
      if (cfg.nickname) hints.push('Call the user: ' + cfg.nickname + '.');
      if (cfg.customInstr) hints.push(cfg.customInstr);
      if (cfg.reverseHook !== false) hints.push('End with one short intriguing follow-up question only when genuinely helpful.');
    } catch (_) {}
    return hints.join(' ');
  }

  // Secret Easter Egg handler
  function checkEasterEgg(text) {
    const t = String(text || '').trim().toLowerCase();
    if (t === '/godmode') {
      toast('GODMODE unlocked — Savage + Coder Boost ON', 'rgba(234,88,12,0.95)');
      const p = JSON.parse(localStorage.getItem('vexel_prefs') || '{}');
      p.tone = 'Witty Savage Friend';
      localStorage.setItem('vexel_prefs', JSON.stringify(p));
      return true;
    }
    if (t === '/3am') {
      toast('3AM Overthinking Mode unlocked', 'rgba(30,64,175,0.95)');
      document.documentElement.style.filter = 'brightness(0.85) hue-rotate(-10deg)';
      return true;
    }
    return false;
  }

  // Hook fetch('/api/chat') to inject Typing Energy & Settings Personality
  if (window.fetch && !window.__vxMagicFetchHooked) {
    window.__vxMagicFetchHooked = true;
    const origFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
      try {
        const url = typeof input === 'string' ? input : (input && input.url) || '';
        if (url.includes('/api/chat') && init && typeof init.body === 'string') {
          const body = JSON.parse(init.body);
          if (body.message) {
            checkEasterEgg(body.message);
            const extra = getEnergyHint(body.message);
            if (extra) body.systemInstruction = (body.systemInstruction ? body.systemInstruction + '\n' : '') + extra;
            init = Object.assign({}, init, { body: JSON.stringify(body) });
          }
        }
      } catch (_) {}
      return origFetch(input, init);
    };
  }

  // 3. Shake Phone to Roast (Easter Egg)
  let lastShake = 0;
  window.addEventListener('devicemotion', (e) => {
    const a = e.accelerationIncludingGravity;
    if (!a) return;
    const mag = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0);
    if (mag > 42 && Date.now() - lastShake > 6000) {
      lastShake = Date.now();
      if (navigator.vibrate) navigator.vibrate([40, 30, 40]);
      const roasts = [
        'Why are you shaking me? Fix your sleep schedule first.',
        'Bro stop shaking, I am not a protein shaker.',
        'Easy! My brain is on ₹0 servers.'
      ];
      toast(roasts[Math.floor(Math.random() * roasts.length)], 'rgba(220,38,38,0.92)');
    }
  });

  // 4. Shareable Smart Answer Card PNG (canvas, ₹0, instant)
  function shareAnswerCard(text) {
    const clean = String(text || '').replace(/[*_#`]/g, '').trim().slice(0, 360);
    if (!clean) { toast('No answer to share yet.'); return; }
    const c = document.createElement('canvas');
    c.width = 1080; c.height = 1080;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 1080, 1080);
    g.addColorStop(0, '#0f0724'); g.addColorStop(0.5, '#24104f'); g.addColorStop(1, '#090414');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1080);
    ctx.strokeStyle = 'rgba(167,139,250,0.45)'; ctx.lineWidth = 6;
    ctx.strokeRect(48, 48, 984, 984);
    ctx.fillStyle = '#c4b5fd'; ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.fillText('VEXEL', 96, 136);
    ctx.fillStyle = '#94a3b8'; ctx.font = '28px system-ui, sans-serif';
    ctx.fillText('by Aayuxd', 240, 136);
    ctx.fillStyle = '#f8fafc'; ctx.font = '44px system-ui, sans-serif';
    const words = clean.split(/\s+/);
    let line = '', y = 260;
    for (const w of words) {
      const test = line + w + ' ';
      if (ctx.measureText(test).width > 880 && line) {
        ctx.fillText(line, 96, y); line = w + ' '; y += 62;
        if (y > 900) { ctx.fillText('...', 96, y); break; }
      } else line = test;
    }
    if (y <= 900) ctx.fillText(line, 96, y);
    ctx.fillStyle = '#a78bfa'; ctx.font = '30px system-ui, sans-serif';
    ctx.fillText('nova-ai-6c4s.onrender.com', 96, 985);
    c.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], 'vexel-card.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: 'Vexel by Aayuxd' }); return; } catch (_) {}
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'vexel-card.png'; a.click();
      toast('Card saved! Ready for WhatsApp/Insta');
    });
  }

  window.VexelMagic = { toast, shareAnswerCard, getEnergyHint };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyChameleon);
  else applyChameleon();
})();
