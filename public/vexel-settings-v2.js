(function () {
  const PREF_KEY = 'vexel_prefs';
  const load = () => { try { return JSON.parse(localStorage.getItem(PREF_KEY) || '{}'); } catch { return {}; } };
  const save = (p) => localStorage.setItem(PREF_KEY, JSON.stringify(p));

  function storageKB() {
    let total = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      total += (k.length + (localStorage.getItem(k) || '').length) * 2;
    }
    return (total / 1024).toFixed(1);
  }

  function vaultCount() {
    try { return JSON.parse(localStorage.getItem('vexel_offline_vault') || '[]').length; } catch { return 0; }
  }

  function streakCount() {
    try { return JSON.parse(localStorage.getItem('vexel_streak_data') || '{"count":1}').count || 1; } catch { return 1; }
  }

  function exportJSON() {
    const dump = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      dump[k] = localStorage.getItem(k);
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' }));
    a.download = 'vexel-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    if (window.VexelMagic) window.VexelMagic.toast('Backup exported');
  }

  function openVault(tab) {
    close();
    if (!window.VexelVault || !window.VexelVault.open) return;
    window.VexelVault.open();
    setTimeout(() => {
      const b = document.querySelector('#vx-av-card .vx-tab[data-t="' + tab + '"]');
      if (b) b.click();
    }, 40);
  }

  const css = document.createElement('style');
  css.textContent =
    '#vx-pdf-btn,.vx-pdf-pill,button[title*="PDF" i],#vx-study-btn{display:none!important;}' +
    '#vx-set-v2{position:fixed;inset:0;z-index:10100;background:radial-gradient(circle at 50% 0%,#1a1138 0%,#0b0816 55%,#070510 100%);color:#fff;display:none;flex-direction:column;font-family:system-ui,-apple-system,sans-serif;}' +
    '.vs-top{display:flex;align-items:center;justify-content:space-between;padding:14px 16px 10px;}' +
    '.vs-iconbtn{width:38px;height:38px;border-radius:50%;border:1px solid rgba(167,139,250,.22);background:rgba(26,20,48,.92);color:#fff;font-size:18px;display:flex;align-items:center;justify-content:center;cursor:pointer;}' +
    '.vs-title{font-size:18px;font-weight:700;}' +
    '.vs-body{flex:1;overflow-y:auto;padding:8px 16px 96px;}' +
    '.vs-grp{background:rgba(20,16,38,.92);border:1px solid rgba(167,139,250,.14);border-radius:18px;overflow:hidden;margin-bottom:14px;}' +
    '.vs-row{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid rgba(167,139,250,.10);font-size:15px;color:#f3f4f6;cursor:pointer;}' +
    '.vs-row:last-child{border-bottom:none;}' +
    '.vs-row:active{background:rgba(255,255,255,.05);}' +
    '.vs-sub{display:block;font-size:12px;color:#9ca3af;margin-top:2px;}' +
    '.vs-val{color:#9ca3af;font-size:13.5px;display:flex;align-items:center;gap:6px;}' +
    '.vs-lbl{font-size:13px;font-weight:600;color:#d1d5db;margin:14px 4px 8px;}' +
    '.vs-inp,.vs-sel,.vs-ta{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:14px;border:1px solid rgba(167,139,250,.18);background:rgba(20,16,38,.92);color:#fff;font-size:14.5px;outline:none;margin-bottom:10px;}' +
    '.vs-ta{min-height:84px;resize:vertical;}' +
    '.vs-sw{width:42px;height:24px;border-radius:999px;background:#323238;position:relative;cursor:pointer;transition:background .2s;flex-shrink:0;}' +
    '.vs-sw.on{background:#7c3aed;}' +
    '.vs-sw::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .2s;}' +
    '.vs-sw.on::after{transform:translateX(18px);}' +
    '.vs-bar-bg{height:6px;border-radius:999px;background:#26262b;overflow:hidden;margin:8px 0 4px;}' +
    '.vs-bar-fg{height:100%;border-radius:999px;background:linear-gradient(90deg,#8b5cf6,#ec4899);}' +
    '.vs-search-wrap{position:fixed;left:16px;right:16px;bottom:16px;z-index:10102;}' +
    '.vs-search{width:100%;box-sizing:border-box;padding:13px 16px;border-radius:999px;border:1px solid rgba(167,139,250,.22);background:rgba(22,17,40,.96);color:#fff;font-size:14.5px;outline:none;}';
  document.head.appendChild(css);

  const root = document.createElement('div');
  root.id = 'vx-set-v2';
  document.body.appendChild(root);

  let page = 'home';
  let query = '';

  function close() {
    root.style.display = 'none';
    page = 'home';
    query = '';
  }

  function toggleRow(title, sub, val, onFlip) {
    const r = document.createElement('div');
    r.className = 'vs-row';
    r.innerHTML = '<div><div>' + title + '</div>' + (sub ? '<span class="vs-sub">' + sub + '</span>' : '') + '</div><div class="vs-sw ' + (val ? 'on' : '') + '"></div>';
    r.onclick = () => {
      const next = !r.querySelector('.vs-sw').classList.contains('on');
      r.querySelector('.vs-sw').classList.toggle('on', next);
      onFlip(next);
    };
    return r;
  }

  function navRow(title, sub, val, onClick) {
    const r = document.createElement('div');
    r.className = 'vs-row';
    r.innerHTML = '<div><div>' + title + '</div>' + (sub ? '<span class="vs-sub">' + sub + '</span>' : '') + '</div><div class="vs-val">' + (val || '') + '<span>›</span></div>';
    r.onclick = onClick;
    return r;
  }

  function render() {
    const p = load();
    const kb = Number(storageKB());
    const pct = Math.min(100, Math.max(4, Math.round((kb / 5120) * 100)));
    const bonus = Number(localStorage.getItem('vx_bonus_chats') || '0');
    const streak = streakCount();
    const vCount = vaultCount();

    const titles = {
      home: 'Settings',
      general: 'General',
      voice: 'Voice & Live',
      usage: 'Usage & Rewards',
      storage: 'Storage & Vault',
      tools: 'Tools & Playground',
      about: 'About Vexel'
    };

    root.innerHTML =
      '<div class="vs-top">' +
        '<button type="button" class="vs-iconbtn" id="vs-back">←</button>' +
        '<div class="vs-title">' + (titles[page] || 'Settings') + '</div>' +
        '<button type="button" class="vs-iconbtn" id="vs-info">i</button>' +
      '</div>' +
      '<div class="vs-body" id="vs-body"></div>' +
      (page === 'home' ? '<div class="vs-search-wrap"><input id="vs-q" class="vs-search" placeholder="Search settings" value="' + query.replace(/"/g, '&quot;') + '"></div>' : '');

    root.querySelector('#vs-back').onclick = () => {
      if (page === 'home') close();
      else { page = 'home'; render(); }
    };
    root.querySelector('#vs-info').onclick = () => { page = 'about'; render(); };

    const body = root.querySelector('#vs-body');

    if (page === 'home') {
      const grp = document.createElement('div');
      grp.className = 'vs-grp';
      const rows = [
        ['General', 'Nickname, tone, instructions', '', () => { page = 'general'; render(); }],
        ['Voice & Live', 'Interrupt, captions, wake greeting', '', () => { page = 'voice'; render(); }],
        ['Usage & Rewards', 'Streak, bonus chats, WhatsApp share', 'Day ' + streak, () => { page = 'usage'; render(); }],
        ['Storage & Vault', 'Backup JSON & offline notes', kb + ' KB', () => { page = 'storage'; render(); }],
        ['Tools & Playground', 'Arcade, Arena, Aura Card, Daily Drop', '', () => { page = 'tools'; render(); }],
        ['About Vexel', 'Version, privacy, credits', 'v1.0', () => { page = 'about'; render(); }]
      ];
      rows
        .filter(it => !query || (it[0] + ' ' + it[1]).toLowerCase().includes(query.toLowerCase()))
        .forEach(it => grp.appendChild(navRow(it[0], it[1], it[2], it[3])));
      body.appendChild(grp);

      const qInp = root.querySelector('#vs-q');
      if (qInp) {
        qInp.oninput = (e) => { query = e.target.value; render(); const nq = root.querySelector('#vs-q'); if (nq) { nq.focus(); nq.setSelectionRange(query.length, query.length); } };
      }
      return;
    }

    if (page === 'general') {
      body.innerHTML =
        '<div class="vs-lbl">Nickname</div>' +
        '<input id="vg-nick" class="vs-inp" placeholder="Choose nickname">' +
        '<div class="vs-lbl">Style &amp; tone</div>' +
        '<select id="vg-tone" class="vs-sel">' +
          ['Default','Concise','Friendly','Exam Coach','Senior Coder','Witty Savage Friend']
            .map(t => '<option ' + ((p.tone || 'Default') === t ? 'selected' : '') + '>' + t + '</option>').join('') +
        '</select>' +
        '<div class="vs-lbl">Custom instructions</div>' +
        '<textarea id="vg-ci" class="vs-ta" placeholder="How should Vexel answer you?"></textarea>';
      body.querySelector('#vg-nick').value = p.nickname || '';
      body.querySelector('#vg-ci').value = p.customInstr || '';

      const g = document.createElement('div'); g.className = 'vs-grp';
      g.appendChild(toggleRow('Follow-up curiosity hook', 'End explanations with 1 smart question', p.reverseHook !== false, (v) => save({ ...load(), reverseHook: v })));
      body.appendChild(g);

      const persist = () => save({
        ...load(),
        nickname: body.querySelector('#vg-nick').value.trim(),
        tone: body.querySelector('#vg-tone').value,
        customInstr: body.querySelector('#vg-ci').value.trim()
      });
      body.querySelectorAll('input,select,textarea').forEach(el => el.addEventListener('change', persist));
      return;
    }

    if (page === 'voice') {
      const g = document.createElement('div'); g.className = 'vs-grp';
      g.appendChild(toggleRow('Interrupt Live responses', 'Talk to interrupt voice replies', p.interruptLive !== false, (v) => save({ ...load(), interruptLive: v })));
      g.appendChild(toggleRow('Live captions', 'Show transcript in Voice mode', p.liveCaptions !== false, (v) => save({ ...load(), liveCaptions: v })));
      g.appendChild(navRow('Reset cached wake greeting', 'Re-fetch greeting on next Voice open', '', () => {
        if (window.VexelWake && window.VexelWake.reset) window.VexelWake.reset();
        if (window.VexelMagic) window.VexelMagic.toast('Wake greeting reset');
      }));
      body.appendChild(g);
      return;
    }

    if (page === 'usage') {
      body.innerHTML =
        '<div class="vs-grp" style="padding:14px 16px;">' +
          '<div style="display:flex;justify-content:space-between;font-size:14px;font-weight:600;"><span>Daily streak</span><span style="color:#f472b6;">Day ' + streak + '</span></div>' +
          '<div class="vs-bar-bg"><div class="vs-bar-fg" style="width:' + Math.min(100, streak * 14) + '%"></div></div>' +
          '<div style="font-size:12px;color:#9ca3af;margin-top:4px;">Bonus chats unlocked: ' + bonus + '</div>' +
        '</div>';
      const g = document.createElement('div'); g.className = 'vs-grp';
      g.appendChild(navRow('Share Vexel on WhatsApp', 'Unlock +10 bonus chats today', '+10', () => {
        if (window.VexelExtras && window.VexelExtras.shareUnlock) window.VexelExtras.shareUnlock();
      }));
      body.appendChild(g);
      return;
    }

    if (page === 'storage') {
      body.innerHTML =
        '<div class="vs-grp" style="padding:14px 16px;">' +
          '<div style="font-size:15px;font-weight:700;">' + kb + ' KB of 5 MB used</div>' +
          '<div class="vs-bar-bg"><div class="vs-bar-fg" style="width:' + pct + '%"></div></div>' +
          '<div style="font-size:12px;color:#9ca3af;">Saved locally on this device</div>' +
        '</div>';
      const g = document.createElement('div'); g.className = 'vs-grp';
      g.appendChild(navRow('Offline Pocket Vault', 'Saved notes & answers', vCount + ' saved', () => openVault('vault')));
      g.appendChild(navRow('Export backup', 'Download all local data as JSON', 'JSON', exportJSON));
      body.appendChild(g);
      return;
    }

    if (page === 'tools') {
      const g = document.createElement('div'); g.className = 'vs-grp';
      g.appendChild(navRow('Arcade', 'Reflex Tap & custom HTML games', '', () => openVault('arcade')));
      g.appendChild(navRow('Group Debate Arena', '3 personas debate any topic live', '', () => openVault('arena')));
      g.appendChild(navRow('Aura Card', 'Generate shareable PNG card', '', () => openVault('aura')));
      g.appendChild(navRow('Daily Secret Drop', 'Rotating tool & countdown', '', () => openVault('drop')));
      g.appendChild(navRow('Timer Ring', 'Start a 60s visual SVG timer', '', () => {
        close();
        if (window.VexelExtras) window.VexelExtras.startTimer(60);
      }));
      body.appendChild(g);
      return;
    }

    if (page === 'about') {
      const g = document.createElement('div'); g.className = 'vs-grp';
      g.appendChild(navRow('Vexel by Aayuxd', 'Version 1.0 · Free edition', '', () => {}));
      g.appendChild(navRow('Privacy Policy', 'Read how data is handled', '', () => window.open('/privacy.html', '_blank', 'noopener')));
      g.appendChild(navRow('Website', 'nova-ai-6c4s.onrender.com', '', () => window.open('https://nova-ai-6c4s.onrender.com', '_blank', 'noopener')));
      body.appendChild(g);
    }
  }

  function open(startPage) {
    page = startPage || 'home';
    render();
    root.style.display = 'flex';
  }

  // Capture clicks on the real Sidebar "Settings" button cleanly
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, a, [role="button"], div');
    if (!t || t.closest('#vx-set-v2')) return;
    const txt = (t.textContent || '').trim();
    if (/^Settings$/i.test(txt) && t.children.length <= 2) {
      e.preventDefault();
      e.stopPropagation();
      open('home');
    }
  }, true);

  window.VexelSettingsV2 = { open, close };
})();
