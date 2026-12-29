(function () {
  const s = document.createElement('style');
  s.textContent =
    '#vx-vv-card{position:fixed;left:50%;transform:translateX(-50%);top:72px;z-index:10054;display:none;flex-direction:column;align-items:center;gap:6px;padding:12px 14px;border-radius:16px;background:rgba(14,12,28,.92);border:1px solid rgba(167,139,250,.38);backdrop-filter:blur(12px);box-shadow:0 12px 32px rgba(0,0,0,.5);color:#e9d5ff;font:600 12px system-ui,-apple-system,sans-serif;}' +
    '#vx-vv-x{position:absolute;top:4px;right:8px;border:none;background:transparent;color:#9ca3af;font-size:16px;cursor:pointer;}';
  document.head.appendChild(s);

  const card = document.createElement('div');
  card.id = 'vx-vv-card';
  card.innerHTML = '<button id="vx-vv-x" type="button">×</button><div id="vx-vv-svg"></div><div id="vx-vv-lbl"></div>';
  document.body.appendChild(card);
  card.querySelector('#vx-vv-x').onclick = () => { card.style.display = 'none'; };

  const SVGS = {
    triangle: {
      label: 'Right Triangle · a² + b² = c²',
      svg: '<svg width="160" height="100" viewBox="0 0 160 100"><polygon points="30,82 130,82 30,18" fill="rgba(124,58,237,.18)" stroke="#a78bfa" stroke-width="2.5"/><rect x="30" y="70" width="12" height="12" fill="none" stroke="#c4b5fd" stroke-width="1.5"/><text x="78" y="96" fill="#e9d5ff" font-size="11">a</text><text x="16" y="54" fill="#e9d5ff" font-size="11">b</text><text x="86" y="46" fill="#f472b6" font-size="11">c</text></svg>'
    },
    circle: {
      label: 'Circle · C = 2πr · A = πr²',
      svg: '<svg width="120" height="100" viewBox="0 0 120 100"><circle cx="60" cy="50" r="36" fill="rgba(124,58,237,.18)" stroke="#a78bfa" stroke-width="2.5"/><line x1="60" y1="50" x2="96" y2="50" stroke="#f472b6" stroke-width="2"/><circle cx="60" cy="50" r="2.5" fill="#fff"/><text x="74" y="45" fill="#f472b6" font-size="11">r</text></svg>'
    },
    sine: {
      label: 'Sine Wave · y = sin(x)',
      svg: '<svg width="170" height="90" viewBox="0 0 170 90"><line x1="8" y1="45" x2="162" y2="45" stroke="rgba(255,255,255,.22)" stroke-width="1"/><path d="M10 45 Q30 8 50 45 T90 45 T130 45 T165 45" fill="none" stroke="#38bdf8" stroke-width="2.5"/></svg>'
    },
    parabola: {
      label: 'Parabola · y = x²',
      svg: '<svg width="140" height="95" viewBox="0 0 140 95"><line x1="10" y1="78" x2="130" y2="78" stroke="rgba(255,255,255,.22)" stroke-width="1"/><line x1="70" y1="8" x2="70" y2="88" stroke="rgba(255,255,255,.22)" stroke-width="1"/><path d="M25 14 Q70 132 115 14" fill="none" stroke="#f472b6" stroke-width="2.5"/></svg>'
    },
    atom: {
      label: 'Atom Model · Electrons orbiting nucleus',
      svg: '<svg width="120" height="100" viewBox="0 0 120 100"><ellipse cx="60" cy="50" rx="42" ry="16" fill="none" stroke="#a78bfa" stroke-width="1.8" transform="rotate(0 60 50)"/><ellipse cx="60" cy="50" rx="42" ry="16" fill="none" stroke="#38bdf8" stroke-width="1.8" transform="rotate(60 60 50)"/><ellipse cx="60" cy="50" rx="42" ry="16" fill="none" stroke="#f472b6" stroke-width="1.8" transform="rotate(120 60 50)"/><circle cx="60" cy="50" r="6" fill="#fff"/></svg>'
    }
  };

  function showDiagram(key) {
    const d = SVGS[key];
    if (!d) return;
    card.querySelector('#vx-vv-svg').innerHTML = d.svg;
    card.querySelector('#vx-vv-lbl').textContent = d.label;
    card.style.display = 'flex';
  }

  let lastSeen = '';
  function parseVoiceText(txt) {
    if (!txt || txt === lastSeen) return;
    lastSeen = txt;
    const low = txt.toLowerCase();

    // Auto-start timer from speech
    const tm = low.match(/(?:timer|countdown|alarm)\s+(?:for\s+)?(\d+)\s*(sec|second|seconds|min|minute|minutes|hr|hour|hours)?/);
    if (tm && window.VexelExtras && window.VexelExtras.startTimer) {
      const n = Number(tm[1]);
      const unit = tm[2] || 'sec';
      const sec = unit.startsWith('min') ? n * 60 : unit.startsWith('h') ? n * 3600 : n;
      window.VexelExtras.startTimer(sec);
      return;
    }

    if (/right\s*triangle|pythagoras|\btriangle\b/.test(low)) showDiagram('triangle');
    else if (/\bsine\s*wave\b|\bsin\s*x\b|\bwave\b/.test(low)) showDiagram('sine');
    else if (/\bparabola\b|\bquadratic\b/.test(low)) showDiagram('parabola');
    else if (/\batom\b|\belectron\b|\bnucleus\b/.test(low)) showDiagram('atom');
    else if (/\bcircle\b|\bcircumference\b/.test(low)) showDiagram('circle');
  }

  window.VexelVoiceVisual = { show: showDiagram, hide: () => { card.style.display = 'none'; } };

  setInterval(() => {
    const ov = document.getElementById('ae-voice-ov');
    if (!ov || getComputedStyle(ov).display === 'none') {
      if (card.style.display !== 'none') card.style.display = 'none';
      return;
    }
    const text = (ov.textContent || '').trim().slice(-240);
    parseVoiceText(text);
  }, 800);
})();
