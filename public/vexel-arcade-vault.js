(function () {
  const VAULT_KEY = 'vexel_pocket_vault';
  const loadVault = () => { try { return JSON.parse(localStorage.getItem(VAULT_KEY) || '[]'); } catch { return []; } };
  const saveVault = (arr) => localStorage.setItem(VAULT_KEY, JSON.stringify(arr.slice(0, 40)));

  const SECRET_TOOLS = [
    { name: 'Future Self Letter', prompt: 'Write a short inspiring letter from my future self 5 years from now in Roman Hinglish.' },
    { name: 'Group Chat Lie Detector', prompt: 'Act as a funny Group Chat Lie Detector! Ask me to paste a friend message and rate how sus it is from 0 to 100%.' },
    { name: '60-Second Exam Sprint', prompt: 'Give me a 60-second rapid-fire 5-question challenge on my current Class & Board syllabus.' },
    { name: 'Procrastination Roast', prompt: 'Roast my procrastination habits playfully in 3 punchy lines, then give me 1 tiny 2-minute step to start.' }
  ];

  function getDailyTool() {
    const day = Math.floor(Date.now() / 86400000);
    return SECRET_TOOLS[day % SECRET_TOOLS.length];
  }

  function hoursLeftToday() {
    const now = new Date();
    return 24 - now.getHours();
  }

  function sendPrompt(text) {
    const inp = document.querySelector('textarea, input[type="text"]');
    if (!inp) return;
    inp.value = text;
    inp.focus();
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    if (window.VexelMagic) window.VexelMagic.toast('Prompt loaded — tap Send!');
  }

  function saveLatestToVault() {
    const btns = Array.from(document.querySelectorAll('button')).filter(b => /copy response/i.test(b.textContent || ''));
    const card = btns.length ? btns[btns.length - 1].closest('div')?.parentElement : null;
    const text = card ? (card.innerText || '').replace(/Copy response|Listen/gi, '').trim() : '';
    if (!text) { if (window.VexelMagic) window.VexelMagic.toast('No reply to save yet'); return; }
    const title = text.split('\n')[0].trim().slice(0, 48) || 'Saved Note';
    const v = loadVault();
    v.unshift({ id: Date.now(), title, text: text.slice(0, 5000), date: new Date().toLocaleDateString('en-IN') });
    saveVault(v);
    if (window.VexelMagic) window.VexelMagic.toast('Saved to Offline Vault!');
  }

  function openModal() {
    let bd = document.getElementById('vx-av-bd');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'vx-av-bd';
      bd.style.cssText = 'position:fixed;inset:0;z-index:99996;background:rgba(4,2,12,0.8);backdrop-filter:blur(8px);display:none;align-items:flex-end;justify-content:center;';
      bd.onclick = (e) => { if (e.target === bd) bd.style.display = 'none'; };
      document.body.appendChild(bd);
    }
    const daily = getDailyTool();
    const vault = loadVault();
    bd.innerHTML =
      '<div style="width:100%;max-width:460px;max-height:84vh;overflow-y:auto;background:linear-gradient(180deg,#150e2b 0%,#090517 100%);border:1px solid rgba(167,139,250,0.35);border-radius:22px 22px 0 0;padding:18px 16px 26px;color:#f3efff;font-family:system-ui,-apple-system,sans-serif">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
      '<h3 style="margin:0;font-size:16px">Vault & Arcade</h3>' +
      '<button id="vx-av-x" type="button" style="background:rgba(255,255,255,.1);color:#fff;border:0;width:30px;height:30px;border-radius:50%;font-size:16px;cursor:pointer">×</button></div>' +

      '<div style="padding:12px;border-radius:14px;background:linear-gradient(135deg,rgba(124,58,237,.35),rgba(236,72,153,.2));border:1px solid rgba(196,181,253,.4);margin-bottom:12px">' +
      '<div style="font-size:11px;color:#fde68a;font-weight:700">TODAY\'S SECRET TOOL • Resets in ' + hoursLeftToday() + 'h</div>' +
      '<div style="font-size:14px;font-weight:700;margin:4px 0 8px">' + daily.name + '</div>' +
      '<button type="button" id="vx-av-daily" style="padding:7px 14px;border-radius:999px;border:0;background:#fff;color:#3b0764;font-weight:700;font-size:12px;cursor:pointer">Try Now</button></div>' +

      '<div style="font-size:12px;font-weight:700;color:#c4b5fd;margin:8px 0 6px">Viral Mini-Modes</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px">' +
      '<button type="button" class="vx-mm" data-p="Start a Group Chat Debate! Have 3 personas (The Genius, The Savage Friend, and The Overthinker) debate this topic in a funny WhatsApp-style thread: Should I study tonight or sleep?">Group Chat Arena</button>' +
      '<button type="button" class="vx-mm" data-p="Analyze my vibe and create an Aura Card! Ask me 3 rapid-fire questions, then give me an Aura Score, 3 honest truths, and a cool title.">Aura Card Check</button>' +
      '<button type="button" class="vx-mm" data-p="Reply Coach mode! I will paste a message. Give me 4 short clickable replies with distinct vibes: 1) Smooth/Rizz, 2) Funny Savage, 3) Polite & Safe, 4) Plot Twist.">Reply Coach</button>' +
      '<button type="button" class="vx-mm" data-p="Make a playable single-file HTML mini-game where I dodge neon lasers with my finger, with live score and restart button.">Laser Game Mini-App</button>' +
      '</div>' +

      '<div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0 6px">' +
      '<span style="font-size:12px;font-weight:700;color:#c4b5fd">Offline Pocket Vault (' + vault.length + ')</span>' +
      '<button type="button" id="vx-av-save" style="padding:4px 10px;border-radius:999px;border:1px solid #10b981;background:rgba(16,185,129,.2);color:#d1fae5;font-size:11px;font-weight:600;cursor:pointer">+ Save Latest Reply</button></div>' +
      '<div id="vx-av-list" style="display:flex;flex-direction:column;gap:6px">' +
      (vault.length ? vault.map((it, idx) =>
        '<div style="padding:9px 11px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);display:flex;justify-content:space-between;align-items:center;gap:8px">' +
        '<div style="min-width:0;flex:1"><div style="font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + it.title + '</div><div style="font-size:10px;color:#94a3b8">' + it.date + ' • Offline ready</div></div>' +
        '<button type="button" data-del="' + idx + '" style="background:0;border:0;color:#f87171;font-size:13px;cursor:pointer">Delete</button></div>'
      ).join('') : '<div style="font-size:12px;color:#94a3b8;padding:8px">Save any great answer, formula list, or code snippet here to read offline anytime.</div>') +
      '</div></div>';

    bd.querySelectorAll('.vx-mm').forEach(b => {
      b.style.cssText = 'padding:10px 8px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(167,139,250,.28);color:#f3efff;font-size:12px;font-weight:600;cursor:pointer;text-align:left;';
      b.onclick = () => { sendPrompt(b.getAttribute('data-p')); bd.style.display = 'none'; };
    });
    bd.querySelector('#vx-av-x').onclick = () => { bd.style.display = 'none'; };
    bd.querySelector('#vx-av-daily').onclick = () => { sendPrompt(daily.prompt); bd.style.display = 'none'; };
    bd.querySelector('#vx-av-save').onclick = () => { saveLatestToVault(); openModal(); };
    bd.querySelectorAll('[data-del]').forEach(d => {
      d.onclick = () => {
        const arr = loadVault();
        arr.splice(Number(d.getAttribute('data-del')), 1);
        saveVault(arr); openModal();
      };
    });
    bd.style.display = 'flex';
  }

  // Hook inside Settings Personalize tab AND expose window.VexelVault
  function bindSettingsEntry() {
    const tabs = Array.from(document.querySelectorAll('button, [role="tab"]'));
    const persTab = tabs.find(el => /^personalize$/i.test((el.textContent || '').trim()));
    if (!persTab || persTab.__vxVaultBound) return;
    persTab.__vxVaultBound = true;
    persTab.addEventListener('click', () => {
      setTimeout(() => {
        if (document.getElementById('vx-open-vault')) return;
        const host = document.getElementById('vx-hub-panel') || document.querySelector('#tab-personalize, [data-tab="personalize"]');
        if (!host) return;
        const b = document.createElement('button');
        b.id = 'vx-open-vault';
        b.type = 'button';
        b.textContent = 'Open Vault & Arcade (Daily Drop, Aura, Games)';
        b.style.cssText = 'width:100%;margin-top:10px;padding:10px;border-radius:12px;border:1px solid rgba(196,181,253,.45);background:linear-gradient(135deg,rgba(124,58,237,.35),rgba(16,185,129,.2));color:#fff;font-weight:700;font-size:12px;cursor:pointer;';
        b.onclick = openModal;
        host.appendChild(b);
      }, 220);
    });
  }

  window.VexelVault = { open: openModal, saveLatest: saveLatestToVault };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindSettingsEntry);
  else bindSettingsEntry();
})();
