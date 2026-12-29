(function () {
  const VAULT_KEY = 'vexel_offline_vault';
  const STREAK_KEY = 'vexel_streak_data';
  const BEST_KEY = 'vexel_reflex_best';

  const loadVault = () => { try { return JSON.parse(localStorage.getItem(VAULT_KEY) || '[]'); } catch { return []; } };
  const saveVault = (arr) => localStorage.setItem(VAULT_KEY, JSON.stringify(arr.slice(0, 60)));

  function updateStreak() {
    const today = new Date().toISOString().slice(0, 10);
    let d = { count: 0, last: '' };
    try { d = JSON.parse(localStorage.getItem(STREAK_KEY) || '{"count":0,"last":""}'); } catch {}
    if (d.last === today) return d.count;
    const yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    d.count = d.last === yest ? (d.count || 0) + 1 : 1;
    d.last = today;
    localStorage.setItem(STREAK_KEY, JSON.stringify(d));
    return d.count;
  }

  const DAILY_TOOLS = [
    { name: 'Exam Panic Cheat-Sheet', prompt: 'Give me a super crisp 1-page last-minute revision sheet with key formulas & common exam traps for: ' },
    { name: 'Savage Code Reviewer', prompt: 'Roast and fix this code in 3 crisp bullets with the clean fixed version: ' },
    { name: '30-Second Pitch Builder', prompt: 'Turn this idea into a punchy 30-second pitch with hook, problem, and CTA: ' },
    { name: 'Reply Coach Pro', prompt: 'Give me 4 natural replies (1 Witty, 1 Short, 1 Calm, 1 Bold) to: ' },
    { name: 'ELI12 Concept Crusher', prompt: 'Explain this like I am 12 with 1 real-life Indian analogy and 1 quick check question: ' }
  ];

  function getDailyTool() {
    const dayIdx = Math.floor(Date.now() / 86400000) % DAILY_TOOLS.length;
    return DAILY_TOOLS[dayIdx];
  }

  function midnightCountdown() {
    const now = new Date();
    const end = new Date(now);
    end.setHours(24, 0, 0, 0);
    const ms = Math.max(0, end - now);
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    return h + 'h ' + m + 'm';
  }

  function saveLatestToVault() {
    const els = document.querySelectorAll('.assistant-msg, .ai-msg, .msg.assistant, .msg.ai, .bubble.ai, .msg, .message');
    const last = els.length ? (els[els.length - 1].textContent || '').trim() : '';
    if (!last || last.length < 10) return false;
    const arr = loadVault();
    arr.unshift({ text: last.slice(0, 3000), date: new Date().toLocaleDateString() });
    saveVault(arr);
    return true;
  }

  function sendToChat(text) {
    const bd = document.getElementById('vx-av-bd');
    if (bd) bd.style.display = 'none';
    const inp = document.querySelector('#msg-input, textarea[placeholder], input[type="text"][placeholder*="Ask" i], textarea');
    if (!inp) return;
    inp.value = text;
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    const sendBtn = document.querySelector('#send-btn, button[type="submit"], button[aria-label*="send" i]');
    if (sendBtn && !sendBtn.disabled) sendBtn.click();
    else inp.focus();
  }

  const st = document.createElement('style');
  st.textContent =
    '#vx-av-bd{position:fixed;inset:0;z-index:10080;background:rgba(4,4,12,.78);backdrop-filter:blur(10px);display:none;align-items:flex-end;justify-content:center;font-family:system-ui,-apple-system,sans-serif;}' +
    '#vx-av-card{width:100%;max-width:460px;max-height:84vh;overflow:auto;background:linear-gradient(180deg,#151029,#090712);border:1px solid rgba(167,139,250,.32);border-radius:20px 20px 0 0;padding:14px;color:#fff;box-sizing:border-box;}' +
    '.vx-tabs{display:flex;gap:6px;overflow-x:auto;margin:10px 0 12px;padding-bottom:2px;}' +
    '.vx-tab{flex:1;min-width:60px;padding:7px 8px;border-radius:10px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);color:#cbd5e1;font:600 11.5px system-ui;cursor:pointer;}' +
    '.vx-tab.on{background:rgba(124,58,237,.35);border-color:#a78bfa;color:#fff;}' +
    '.vx-btn{width:100%;padding:10px;border-radius:12px;border:none;background:linear-gradient(120deg,#7c3aed,#ec4899);color:#fff;font:700 13px system-ui;cursor:pointer;}' +
    '.vx-inp{width:100%;box-sizing:border-box;padding:9px 11px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#fff;font-size:13px;margin-bottom:8px;}' +
    '.vx-bubble{padding:9px 11px;border-radius:12px;margin-bottom:7px;font-size:12.5px;line-height:1.4;}';
  document.head.appendChild(st);

  let activeTab = 'arcade';
  let reflexTimer = null, reflexStart = 0, reflexState = 'idle';

  function renderAura(canvas) {
    const ctx = canvas.getContext('2d');
    const streak = updateStreak();
    const saved = loadVault().length;
    const score = Math.min(999, 420 + streak * 45 + saved * 18 + Math.floor((localStorage.getItem('vx_bonus_chats') || 0) * 3));
    const badge = streak >= 7 ? 'Cosmic Legend' : streak >= 3 ? 'Night Sprinter' : 'Rising Builder';

    const g = ctx.createLinearGradient(0, 0, 540, 720);
    g.addColorStop(0, '#1e1040'); g.addColorStop(0.5, '#0b0618'); g.addColorStop(1, '#2b0d38');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 540, 720);

    const orb = ctx.createRadialGradient(270, 260, 12, 270, 260, 170);
    orb.addColorStop(0, 'rgba(236,72,153,.85)'); orb.addColorStop(0.5, 'rgba(124,58,237,.55)'); orb.addColorStop(1, 'rgba(124,58,237,0)');
    ctx.fillStyle = orb; ctx.beginPath(); ctx.arc(270, 260, 170, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#c4b5fd'; ctx.font = '700 22px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('VEXEL AURA CARD', 270, 78);
    ctx.fillStyle = '#fff'; ctx.font = '800 92px system-ui'; ctx.fillText(String(score), 270, 290);
    ctx.fillStyle = '#f9a8d4'; ctx.font = '700 24px system-ui'; ctx.fillText(badge, 270, 345);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '600 18px system-ui';
    ctx.fillText('Streak: Day ' + streak + '  ·  Vault Notes: ' + saved, 270, 460);
    ctx.fillStyle = '#94a3b8'; ctx.font = '500 15px system-ui';
    ctx.fillText('nova-ai-6c4s.onrender.com', 270, 665);
  }

  function openModal() {
    let bd = document.getElementById('vx-av-bd');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'vx-av-bd';
      bd.onclick = (e) => { if (e.target === bd) bd.style.display = 'none'; };
      document.body.appendChild(bd);
    }
    const streak = updateStreak();
    const daily = getDailyTool();
    const vault = loadVault();
    const best = localStorage.getItem(BEST_KEY) || '--';

    let bodyHtml = '';
    if (activeTab === 'arcade') {
      bodyHtml =
        '<div style="padding:14px;border-radius:14px;background:rgba(124,58,237,.16);border:1px solid rgba(167,139,250,.3);text-align:center;margin-bottom:12px;">' +
          '<div style="font-weight:700;margin-bottom:6px;">Reflex Tap · Best: <span id="vx-rx-best">' + best + '</span> ms</div>' +
          '<button id="vx-rx-pad" type="button" style="width:100%;height:110px;border-radius:12px;border:none;background:#312e81;color:#fff;font:700 16px system-ui;cursor:pointer;">Tap to Start</button>' +
        '</div>' +
        '<input id="vx-gm-inp" class="vx-inp" placeholder="Game idea (e.g. dodge neon lasers)">' +
        '<button id="vx-gm-go" class="vx-btn" type="button">Generate Playable HTML Game</button>';
    } else if (activeTab === 'arena') {
      bodyHtml =
        '<div style="font-size:12px;color:#cbd5e1;margin-bottom:8px;">Drop any dilemma — 3 personas debate it live:</div>' +
        '<input id="vx-ar-inp" class="vx-inp" placeholder="e.g. Should I study tonight or sleep?">' +
        '<button id="vx-ar-go" class="vx-btn" type="button">Start Group Debate</button>' +
        '<div id="vx-ar-out" style="margin-top:10px;"></div>';
    } else if (activeTab === 'aura') {
      bodyHtml =
        '<canvas id="vx-aura-cv" width="540" height="720" style="width:100%;max-height:360px;object-fit:contain;border-radius:14px;margin-bottom:10px;border:1px solid rgba(255,255,255,.12);"></canvas>' +
        '<button id="vx-aura-dl" class="vx-btn" type="button">Download Aura Card PNG</button>';
    } else if (activeTab === 'drop') {
      bodyHtml =
        '<div style="padding:14px;border-radius:14px;background:linear-gradient(135deg,rgba(236,72,153,.22),rgba(124,58,237,.22));border:1px solid rgba(244,114,182,.35);margin-bottom:10px;">' +
          '<div style="font-size:11px;color:#f9a8d4;font-weight:700;letter-spacing:.04em;">DAY ' + streak + ' STREAK · RESETS IN ' + midnightCountdown() + '</div>' +
          '<div style="font-size:16px;font-weight:800;margin:6px 0;">' + daily.name + '</div>' +
          '<input id="vx-dr-inp" class="vx-inp" placeholder="Topic / code / message...">' +
          '<button id="vx-dr-go" class="vx-btn" type="button">Unlock Today’s Secret Tool</button>' +
        '</div>';
    } else {
      bodyHtml =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<span style="font-size:12px;color:#c4b5fd;">' + vault.length + ' saved offline</span>' +
          '<button id="vx-vl-save" type="button" style="padding:5px 10px;border-radius:8px;border:1px solid #7c3aed;background:rgba(124,58,237,.25);color:#fff;font-size:11.5px;font-weight:600;cursor:pointer;">+ Save Latest</button>' +
        '</div>' +
        (vault.length ? vault.map((it, i) =>
          '<div style="padding:9px;border-radius:10px;background:rgba(255,255,255,.05);margin-bottom:6px;font-size:12px;display:flex;justify-content:space-between;gap:8px;">' +
            '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + it.text.replace(/</g, '&lt;') + '</span>' +
            '<button data-del="' + i + '" type="button" style="border:none;background:transparent;color:#f87171;cursor:pointer;">×</button>' +
          '</div>'
        ).join('') : '<div style="font-size:12px;color:#94a3b8;padding:12px 0;">No offline notes yet. Tap Save Latest anytime.</div>');
    }

    bd.innerHTML =
      '<div id="vx-av-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<div style="font-size:16px;font-weight:800;">Vault & Arcade</div>' +
          '<button id="vx-av-x" type="button" style="border:none;background:rgba(255,255,255,.1);color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:16px;">×</button>' +
        '</div>' +
        '<div class="vx-tabs">' +
          ['arcade','arena','aura','drop','vault'].map(t =>
            '<button class="vx-tab ' + (activeTab === t ? 'on' : '') + '" data-t="' + t + '" type="button">' + t.charAt(0).toUpperCase() + t.slice(1) + '</button>'
          ).join('') +
        '</div>' +
        bodyHtml +
      '</div>';

    bd.querySelector('#vx-av-x').onclick = () => { clearTimeout(reflexTimer); bd.style.display = 'none'; };
    bd.querySelectorAll('.vx-tab').forEach(b => b.onclick = () => { clearTimeout(reflexTimer); activeTab = b.getAttribute('data-t'); openModal(); });

    if (activeTab === 'arcade') {
      const pad = bd.querySelector('#vx-rx-pad');
      reflexState = 'idle';
      pad.onclick = () => {
        if (reflexState === 'idle') {
          reflexState = 'wait';
          pad.style.background = '#991b1b'; pad.textContent = 'Wait for green…';
          reflexTimer = setTimeout(() => {
            reflexState = 'go'; reflexStart = performance.now();
            pad.style.background = '#059669'; pad.textContent = 'TAP NOW!';
          }, 1200 + Math.random() * 2200);
        } else if (reflexState === 'wait') {
          clearTimeout(reflexTimer); reflexState = 'idle';
          pad.style.background = '#312e81'; pad.textContent = 'Too soon! Tap again';
        } else {
          const ms = Math.round(performance.now() - reflexStart);
          reflexState = 'idle';
          const prev = Number(localStorage.getItem(BEST_KEY) || '99999');
          if (ms < prev) { localStorage.setItem(BEST_KEY, String(ms)); bd.querySelector('#vx-rx-best').textContent = String(ms); }
          pad.style.background = '#312e81'; pad.textContent = ms + ' ms! Tap to replay';
        }
      };
      bd.querySelector('#vx-gm-go').onclick = () => {
        const idea = (bd.querySelector('#vx-gm-inp').value || 'dodge neon lasers').trim();
        sendToChat('Make a playable single-file HTML mini-game where I ' + idea + ', with score tracking and touch controls.');
      };
    } else if (activeTab === 'arena') {
      bd.querySelector('#vx-ar-go').onclick = async () => {
        const q = (bd.querySelector('#vx-ar-inp').value || 'Should I study tonight or sleep?').trim();
        const out = bd.querySelector('#vx-ar-out');
        out.innerHTML = '<div style="font-size:12px;color:#c4b5fd;">Debating live…</div>';
        try {
          const r = await fetch('/api/chat', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: 'Return ONLY JSON array of 3 objects: [{"p":"Genius","t":"..."},{"p":"Savage Friend","t":"..."},{"p":"Overthinker","t":"..."}]. Keep each reply under 18 words, fun & punchy.',
              contents: [{ role: 'user', parts: [{ text: q }] }]
            })
          });
          const j = await r.json();
          const raw = (j.text || j.reply || j.response || '').match(/\[[\s\S]*\]/);
          const arr = raw ? JSON.parse(raw[0]) : [];
          const colors = ['rgba(56,189,248,.16)', 'rgba(236,72,153,.18)', 'rgba(167,139,250,.18)'];
          out.innerHTML = arr.length ? arr.map((m, i) =>
            '<div class="vx-bubble" style="background:' + colors[i % 3] + ';"><b>' + String(m.p).replace(/</g, '&lt;') + ':</b> ' + String(m.t).replace(/</g, '&lt;') + '</div>'
          ).join('') : '<div class="vx-bubble" style="background:rgba(255,255,255,.08);">Try asking in main chat for a full debate!</div>';
        } catch {
          out.innerHTML = '<div class="vx-bubble" style="background:rgba(239,68,68,.18);">Network busy — try again in a second.</div>';
        }
      };
    } else if (activeTab === 'aura') {
      const cv = bd.querySelector('#vx-aura-cv');
      renderAura(cv);
      bd.querySelector('#vx-aura-dl').onclick = () => {
        const a = document.createElement('a');
        a.href = cv.toDataURL('image/png');
        a.download = 'vexel-aura-card.png';
        a.click();
      };
    } else if (activeTab === 'drop') {
      bd.querySelector('#vx-dr-go').onclick = () => {
        const topic = (bd.querySelector('#vx-dr-inp').value || 'today’s toughest problem').trim();
        sendToChat(daily.prompt + topic);
      };
    } else {
      bd.querySelector('#vx-vl-save').onclick = () => { saveLatestToVault(); openModal(); };
      bd.querySelectorAll('[data-del]').forEach(d => d.onclick = () => {
        const arr = loadVault(); arr.splice(Number(d.getAttribute('data-del')), 1); saveVault(arr); openModal();
      });
    }

    bd.style.display = 'flex';
  }

  window.VexelVault = { open: openModal, saveLatest: saveLatestToVault };
})();
