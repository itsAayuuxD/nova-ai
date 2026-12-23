(() => {
  'use strict';
  if (window.__aetherAutopilotLoaded) return;
  window.__aetherAutopilotLoaded = true;

  const CONTACTS_KEY = 'aether_contacts_v1';
  const loadContacts = () => {
    try { return JSON.parse(localStorage.getItem(CONTACTS_KEY) || '[]'); }
    catch { return []; }
  };
  const saveContacts = (list) => {
    localStorage.setItem(CONTACTS_KEY, JSON.stringify(list));
  };
  const cleanPhone = (p) => (p || '').replace(/[^\d+]/g, '');
  const waPhone = (p) => cleanPhone(p).replace(/^\+/, '');
  const findContact = (raw) => {
    const q = raw.trim().toLowerCase();
    const list = loadContacts();
    return list.find(c => c.name.toLowerCase() === q)
        || list.find(c => c.name.toLowerCase().startsWith(q))
        || list.find(c => c.name.toLowerCase().includes(q));
  };

  // Styles
  const style = document.createElement('style');
  style.textContent = `
    #ae-auto-btn {
      position: fixed; right: 14px; bottom: 86px; z-index: 9980;
      width: 42px; height: 42px; border-radius: 14px;
      background: rgba(15, 22, 42, 0.86); backdrop-filter: blur(14px);
      border: 1px solid rgba(110, 231, 255, 0.28);
      color: #6ee7ff; display: flex; align-items: center; justify-content: center;
      box-shadow: 0 8px 24px rgba(0,0,0,0.38); cursor: pointer;
      transition: transform .15s ease, border-color .15s ease;
    }
    #ae-auto-btn:active { transform: scale(0.92); }
    #ae-auto-toast {
      position: fixed; top: 16px; left: 50%; transform: translateX(-50%) translateY(-16px);
      z-index: 9999; padding: 10px 16px; border-radius: 999px;
      background: rgba(11, 15, 28, 0.94); backdrop-filter: blur(16px);
      border: 1px solid rgba(110, 231, 255, 0.35);
      color: #e6f6ff; font: 600 13px/1.2 system-ui, sans-serif;
      box-shadow: 0 12px 32px rgba(0,0,0,0.45);
      opacity: 0; pointer-events: none; transition: all .22s ease;
      max-width: 88vw; text-align: center;
    }
    #ae-auto-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
    #ae-timer-hud {
      position: fixed; top: 14px; right: 14px; z-index: 9985;
      display: none; align-items: center; gap: 10px;
      padding: 8px 13px; border-radius: 999px;
      background: rgba(11, 15, 28, 0.92); backdrop-filter: blur(16px);
      border: 1px solid rgba(167, 139, 250, 0.45);
      color: #f3f0ff; font: 600 13px system-ui, sans-serif;
      box-shadow: 0 10px 28px rgba(0,0,0,0.42);
    }
    #ae-timer-hud button {
      background: rgba(255,255,255,0.1); border: 0; color: #fff;
      border-radius: 999px; width: 22px; height: 22px; cursor: pointer;
    }
    #ae-auto-modal {
      position: fixed; inset: 0; z-index: 9990; display: none;
      background: rgba(3, 5, 12, 0.72); backdrop-filter: blur(10px);
      align-items: flex-end; justify-content: center; padding: 12px;
    }
    #ae-auto-modal.open { display: flex; }
    .ae-auto-sheet {
      width: 100%; max-width: 440px; max-height: 80vh; overflow-y: auto;
      background: #0d1324; border: 1px solid rgba(255,255,255,0.12);
      border-radius: 22px; padding: 18px; color: #eef2ff;
      font-family: system-ui, -apple-system, sans-serif;
      box-shadow: 0 24px 60px rgba(0,0,0,0.65);
    }
    .ae-auto-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .ae-auto-head h3 { margin: 0; font-size: 16px; font-weight: 700; }
    .ae-auto-close { background: rgba(255,255,255,0.08); border: 0; color: #cbd5e1; border-radius: 10px; padding: 6px 10px; cursor: pointer; }
    .ae-auto-row { display: flex; gap: 8px; margin-bottom: 10px; }
    .ae-auto-row input {
      flex: 1; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
      color: #fff; border-radius: 12px; padding: 10px 12px; font-size: 13px; outline: none;
    }
    .ae-auto-primary {
      background: linear-gradient(135deg, #22d3ee, #818cf8); color: #060913;
      border: 0; border-radius: 12px; padding: 10px 14px; font-weight: 700; font-size: 13px; cursor: pointer;
    }
    .ae-auto-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 14px; }
    .ae-auto-chip {
      background: rgba(110,231,255,0.08); border: 1px solid rgba(110,231,255,0.22);
      color: #bae6fd; border-radius: 999px; padding: 6px 11px; font-size: 12px; cursor: pointer;
    }
    .ae-contact-item {
      display: flex; align-items: center; justify-content: space-between;
      padding: 9px 11px; border-radius: 12px; background: rgba(255,255,255,0.04);
      margin-bottom: 6px; font-size: 13px;
    }
    .ae-contact-item .acts { display: flex; gap: 6px; }
    .ae-contact-item button {
      border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.06);
      color: #e2e8f0; border-radius: 8px; padding: 4px 8px; font-size: 11px; cursor: pointer;
    }
    .ae-auto-hint { font-size: 11.5px; color: #94a3b8; line-height: 1.5; margin-top: 8px; }
  `;
  document.head.appendChild(style);

  // Toast
  const toast = document.createElement('div');
  toast.id = 'ae-auto-toast';
  document.body.appendChild(toast);
  let toastT;
  const showToast = (msg, ms = 2400) => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove('show'), ms);
  };

  // Timer HUD
  const hud = document.createElement('div');
  hud.id = 'ae-timer-hud';
  hud.innerHTML = `<span id="ae-timer-txt">00:00</span><button id="ae-timer-stop" title="Stop">×</button>`;
  document.body.appendChild(hud);
  let timerInt = null;
  const stopTimer = () => {
    clearInterval(timerInt);
    timerInt = null;
    hud.style.display = 'none';
  };
  document.getElementById('ae-timer-stop').onclick = stopTimer;

  const chime = () => {
    try {
      navigator.vibrate?.([180, 90, 180, 90, 260]);
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [587, 880, 1175].forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.value = freq;
        o.type = 'sine';
        g.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.14);
        g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + i * 0.14 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.35);
        o.connect(g); g.connect(ctx.destination);
        o.start(ctx.currentTime + i * 0.14);
        o.stop(ctx.currentTime + i * 0.14 + 0.38);
      });
    } catch {}
  };

  const startTimer = (seconds, label = 'Timer') => {
    stopTimer();
    let left = Math.max(1, Math.round(seconds));
    const render = () => {
      const m = String(Math.floor(left / 60)).padStart(2, '0');
      const s = String(left % 60).padStart(2, '0');
      document.getElementById('ae-timer-txt').textContent = `${label} · ${m}:${s}`;
    };
    hud.style.display = 'flex';
    render();
    showToast(`Started: ${label} (${Math.round(seconds)}s)`);
    timerInt = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        stopTimer();
        chime();
        showToast(`${label} done!`, 5000);
        if (Notification?.permission === 'granted') {
          new Notification('Aether Autopilot', { body: `${label} finished` });
        }
      } else render();
    }, 1000);
  };

  // Trigger button
  const btn = document.createElement('button');
  btn.id = 'ae-auto-btn';
  btn.title = 'Aether Autopilot & Quick Contacts';
  btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`;
  document.body.appendChild(btn);

  // Modal
  const modal = document.createElement('div');
  modal.id = 'ae-auto-modal';
  modal.innerHTML = `
    <div class="ae-auto-sheet">
      <div class="ae-auto-head">
        <h3>Aether Autopilot</h3>
        <button class="ae-auto-close" id="ae-auto-close">Close</button>
      </div>
      <div class="ae-auto-chips">
        <button class="ae-auto-chip" data-cmd="timer 5 min">Timer 5m</button>
        <button class="ae-auto-chip" data-cmd="timer 1 min">Timer 1m</button>
        <button class="ae-auto-chip" data-cmd="play lofi beats on youtube">Lo-Fi</button>
        <button class="ae-auto-chip" data-cmd="open maps">Maps</button>
        <button class="ae-auto-chip" data-cmd="open spotify">Spotify</button>
      </div>
      <div class="ae-auto-row">
        <input id="ae-c-name" placeholder="Name (e.g. Niki)" />
        <input id="ae-c-phone" placeholder="Phone (+91...)" inputmode="tel" />
        <button class="ae-auto-primary" id="ae-c-add">Save</button>
      </div>
      <div id="ae-c-list"></div>
      <div class="ae-auto-hint">
        Type or speak right in chat (uses 0 AI credits):<br>
        • <b>call Niki</b> · <b>whatsapp Niki hey</b> · <b>sms Niki ok</b><br>
        • <b>timer 5 min</b> · <b>remind me in 10 min water</b><br>
        • <b>play arijit on youtube</b> · <b>maps thane station</b> · <b>open spotify</b>
      </div>
    </div>`;
  document.body.appendChild(modal);

  const renderContacts = () => {
    const box = document.getElementById('ae-c-list');
    const list = loadContacts();
    if (!list.length) {
      box.innerHTML = `<div class="ae-auto-hint">No quick contacts saved yet.</div>`;
      return;
    }
    box.innerHTML = list.map((c, i) => `
      <div class="ae-contact-item">
        <div><b>${c.name.replace(/</g,'&lt;')}</b><div style="font-size:11px;color:#94a3b8">${c.phone.replace(/</g,'&lt;')}</div></div>
        <div class="acts">
          <button data-call="${i}">Call</button>
          <button data-wa="${i}">WA</button>
          <button data-del="${i}">×</button>
        </div>
      </div>`).join('');
    box.querySelectorAll('[data-call]').forEach(el => el.onclick = () => {
      location.href = `tel:${cleanPhone(list[el.dataset.call].phone)}`;
    });
    box.querySelectorAll('[data-wa]').forEach(el => el.onclick = () => {
      window.open(`https://wa.me/${waPhone(list[el.dataset.wa].phone)}`, '_blank');
    });
    box.querySelectorAll('[data-del]').forEach(el => el.onclick = () => {
      const next = loadContacts().filter((_, idx) => idx !== Number(el.dataset.del));
      saveContacts(next); renderContacts();
    });
  };

  btn.onclick = () => { renderContacts(); modal.classList.add('open'); };
  document.getElementById('ae-auto-close').onclick = () => modal.classList.remove('open');
  modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('open'); };
  modal.querySelectorAll('[data-cmd]').forEach(el => el.onclick = () => {
    modal.classList.remove('open');
    runAction(el.dataset.cmd);
  });
  document.getElementById('ae-c-add').onclick = () => {
    const name = document.getElementById('ae-c-name').value.trim();
    const phone = document.getElementById('ae-c-phone').value.trim();
    if (!name || !phone) return showToast('Enter both name and number');
    const list = loadContacts().filter(c => c.name.toLowerCase() !== name.toLowerCase());
    list.push({ name, phone });
    saveContacts(list);
    document.getElementById('ae-c-name').value = '';
    document.getElementById('ae-c-phone').value = '';
    renderContacts();
    showToast(`Saved ${name}`);
  };

  const APPS = {
    youtube: 'https://m.youtube.com',
    spotify: 'https://open.spotify.com',
    instagram: 'https://www.instagram.com',
    whatsapp: 'https://web.whatsapp.com',
    gmail: 'https://mail.google.com',
    github: 'https://github.com',
    maps: 'https://maps.google.com',
    google: 'https://www.google.com',
  };

  function runAction(raw) {
    const text = (raw || '').trim();
    const low = text.toLowerCase();
    if (!text) return false;

    // call <name or number>
    let m = text.match(/^(?:please\s+)?call\s+(.+)$/i);
    if (m) {
      const target = m[1].trim();
      if (/^[\d+\s()-]{5,}$/.test(target)) {
        showToast(`Dialing ${target}...`);
        location.href = `tel:${cleanPhone(target)}`;
        return true;
      }
      const c = findContact(target);
      if (c) {
        showToast(`Dialing ${c.name}...`);
        location.href = `tel:${cleanPhone(c.phone)}`;
      } else {
        showToast(`Save "${target}" in ⚡ Autopilot first`, 3200);
        renderContacts(); modal.classList.add('open');
        document.getElementById('ae-c-name').value = target;
      }
      return true;
    }

    // whatsapp / wa <name> [msg]
    m = text.match(/^(?:whatsapp|wa)\s+(\S+)(?:\s+([\s\S]+))?$/i);
    if (m) {
      const c = findContact(m[1]);
      if (!c) {
        showToast(`Save "${m[1]}" in ⚡ Autopilot first`, 3200);
        renderContacts(); modal.classList.add('open');
        document.getElementById('ae-c-name').value = m[1];
        return true;
      }
      const msg = m[2] ? `?text=${encodeURIComponent(m[2].trim())}` : '';
      showToast(`Opening WhatsApp for ${c.name}...`);
      window.open(`https://wa.me/${waPhone(c.phone)}${msg}`, '_blank');
      return true;
    }

    // sms <name> [msg]
    m = text.match(/^(?:sms|text)\s+(\S+)(?:\s+([\s\S]+))?$/i);
    if (m) {
      const c = findContact(m[1]);
      if (!c) {
        showToast(`Save "${m[1]}" in ⚡ Autopilot first`, 3200);
        renderContacts(); modal.classList.add('open');
        document.getElementById('ae-c-name').value = m[1];
        return true;
      }
      const body = m[2] ? `?body=${encodeURIComponent(m[2].trim())}` : '';
      location.href = `sms:${cleanPhone(c.phone)}${body}`;
      return true;
    }

    // timer <N> <unit>
    m = low.match(/^(?:set\s+(?:a\s+)?)?timer\s+(?:for\s+)?(\d+(?:\.\d+)?)\s*(s|sec|secs|second|seconds|m|min|mins|minute|minutes|h|hr|hrs|hour|hours)$/);
    if (m) {
      const n = parseFloat(m[1]);
      const u = m[2][0];
      const secs = u === 'h' ? n * 3600 : u === 'm' ? n * 60 : n;
      startTimer(secs, 'Timer');
      return true;
    }

    // remind me in <N> <unit> <label>
    m = text.match(/^remind(?:\s+me)?\s+in\s+(\d+(?:\.\d+)?)\s*(s|sec|m|min|mins|minute|minutes|h|hr|hour|hours)\s+(.+)$/i);
    if (m) {
      const n = parseFloat(m[1]);
      const u = m[2].toLowerCase()[0];
      const secs = u === 'h' ? n * 3600 : u === 'm' ? n * 60 : n;
      startTimer(secs, m[3].trim().slice(0, 22));
      return true;
    }

    // play <query> on youtube
    m = text.match(/^play\s+(.+?)\s+on\s+youtube$/i) || text.match(/^youtube\s+(.+)$/i);
    if (m) {
      showToast(`Playing on YouTube...`);
      window.open(`https://m.youtube.com/results?search_query=${encodeURIComponent(m[1].trim())}`, '_blank');
      return true;
    }

    // maps <place>
    m = text.match(/^(?:maps|navigate to)\s+(.+)$/i);
    if (m) {
      showToast(`Opening Maps...`);
      window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m[1].trim())}`, '_blank');
      return true;
    }

    // open <app>
    m = low.match(/^open\s+(youtube|spotify|instagram|whatsapp|gmail|github|maps|google)$/);
    if (m) {
      showToast(`Opening ${m[1]}...`);
      window.open(APPS[m[1]], '_blank');
      return true;
    }

    return false;
  }

  // Intercept chat Enter key cleanly (capture phase, zero MutationObserver)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey) return;
    const t = e.target;
    if (!t || (t.tagName !== 'TEXTAREA' && t.tagName !== 'INPUT')) return;
    if (t.closest('#ae-auto-modal')) return;
    if (runAction(t.value)) {
      e.preventDefault();
      e.stopPropagation();
      t.value = '';
      t.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, true);

  window.AetherAutopilot = { run: runAction, open: () => { renderContacts(); modal.classList.add('open'); } };
})();
