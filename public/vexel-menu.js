/* Vexel Tools Hub v5 - Cosmic Indigo Interactive Grid */
(function () {
  if (window.__vxMenuV5) return;
  window.__vxMenuV5 = true;

  const ICONS = {
    img: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="16" rx="3" stroke="#a78bfa" stroke-width="2"/><circle cx="9" cy="10" r="2" fill="#e879f9"/><path d="M4 17l5-5 4 4 3-3 4 4" stroke="#c4b5fd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    code: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 5l-4 14" stroke="#818cf8" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    scan: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M4 8V6a2 2 0 012-2h2M16 4h2a2 2 0 012 2v2M20 16v2a2 2 0 01-2 2h-2M8 20H6a2 2 0 01-2-2v-2" stroke="#c084fc" stroke-width="2" stroke-linecap="round"/><line x1="7" y1="12" x2="17" y2="12" stroke="#f0abfc" stroke-width="2" stroke-linecap="round"/></svg>',
    timer: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="13" r="8" stroke="#60a5fa" stroke-width="2"/><path d="M12 9v4l2.5 2M9 3h6" stroke="#93c5fd" stroke-width="2" stroke-linecap="round"/></svg>',
    share: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="18" cy="5" r="3" stroke="#34d399" stroke-width="2"/><circle cx="6" cy="12" r="3" stroke="#34d399" stroke-width="2"/><circle cx="18" cy="19" r="3" stroke="#34d399" stroke-width="2"/><path d="M8.7 13.5l6.6 4M15.3 6.5l-6.6 4" stroke="#6ee7b7" stroke-width="2"/></svg>',
    gear: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3.2" stroke="#c4b5fd" stroke-width="2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7" stroke="#a78bfa" stroke-width="2" stroke-linecap="round"/></svg>',
    arcade: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none"><rect x="2" y="7" width="20" height="11" rx="5.5" fill="rgba(167,139,250,.28)" stroke="#c4b5fd" stroke-width="1.9"/><path d="M8 10.5v4M6 12.5h4" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/><circle cx="15.5" cy="11.5" r="1.2" fill="#f0abfc"/><circle cx="18" cy="13.5" r="1.2" fill="#a78bfa"/></svg>',
    arena: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M7 4h10v5a5 5 0 01-10 0V4z" fill="rgba(251,191,36,.28)" stroke="#fbbf24" stroke-width="1.9"/><path d="M7 6H4v2a3 3 0 003 3M17 6h3v2a3 3 0 01-3 3M12 14v4M8.5 20h7" stroke="#fcd34d" stroke-width="1.9" stroke-linecap="round"/></svg>',
    aura: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none"><rect x="5" y="3" width="14" height="18" rx="3" fill="rgba(232,121,249,.24)" stroke="#f0abfc" stroke-width="1.9"/><path d="M12 7l1.3 3.2L16.5 11.5l-3.2 1.3L12 16l-1.3-3.2L7.5 11.5l3.2-1.3L12 7z" fill="#fff"/></svg>',
    drop: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><rect x="3" y="9" width="18" height="11" rx="2" fill="rgba(244,114,182,.3)" stroke="#f9a8d4" stroke-width="1.9"/><path d="M3 13h18M12 9v11M12 9c-1.5-3-5-3-5-1s3.5 1 5 1zm0 0c1.5-3 5-3 5-1s-3.5 1-5 1z" stroke="#fbcfe8" stroke-width="1.8" stroke-linecap="round"/></svg>',
    vault: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><rect x="5" y="11" width="14" height="9" rx="2.5" fill="rgba(129,140,248,.28)" stroke="#a5b4fc" stroke-width="1.9"/><path d="M8 11V8a4 4 0 018 0v3" stroke="#c7d2fe" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="15.5" r="1.4" fill="#fff"/></svg>',
    bolt: '<svg width="20" height="20" viewBox="0 0 24 24" fill="#facc15"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>'
  };

  function injectCSS() {
    if (document.getElementById('vx-menu-v5-css')) return;
    const s = document.createElement('style');
    s.id = 'vx-menu-v5-css';
    s.textContent = `
      #vx-m-bd { position: fixed; inset: 0; z-index: 99980; background: rgba(5,3,12,.72); display: flex; align-items: flex-end; justify-content: center; font-family: 'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif; }
      #vx-m-sheet { width: 100%; max-width: 480px; max-height: 88dvh; overflow-y: auto; -webkit-overflow-scrolling: touch; background: radial-gradient(circle at 85% 8%, rgba(139,92,246,.26), transparent 45%), linear-gradient(180deg, #110c24 0%, #090614 100%); border: 1px solid rgba(167,139,250,.32); border-bottom: none; border-radius: 26px 26px 0 0; padding: 14px 16px 24px; color: #f5f3ff; box-shadow: 0 -18px 50px rgba(0,0,0,.65); }
      .vx-m-grab { width: 42px; height: 4px; border-radius: 99px; background: rgba(196,181,253,.32); margin: 0 auto 14px; }
      .vx-m-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
      .vx-m-h { font-size: 17px; font-weight: 700; letter-spacing: -.01em; margin: 0; }
      .vx-m-x { width: 32px; height: 32px; border-radius: 50%; border: 1px solid rgba(167,139,250,.28); background: rgba(255,255,255,.05); color: #e9d5ff; font-size: 16px; display: flex; align-items: center; justify-content: center; cursor: pointer; }
      .vx-m-grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 18px; }
      .vx-m-qa { background: linear-gradient(160deg, rgba(36,24,68,.88), rgba(18,12,38,.92)); border: 1px solid rgba(167,139,250,.26); border-radius: 16px; padding: 14px 8px 12px; display: flex; flex-direction: column; align-items: center; gap: 8px; color: #f3f4f6; font-size: 12.5px; font-weight: 600; text-align: center; cursor: pointer; transition: transform .12s, border-color .15s; }
      .vx-m-qa:active { transform: scale(.96); border-color: rgba(192,132,252,.7); }
      .vx-m-pg-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
      .vx-m-pg-sub { font-size: 12px; color: rgba(221,214,254,.68); margin-top: 2px; }
      .vx-m-all { background: linear-gradient(90deg, #7c3aed, #a855f7); color: #fff; border: none; border-radius: 99px; padding: 6px 13px; font-size: 12px; font-weight: 600; cursor: pointer; }
      .vx-m-pg { border-radius: 18px; padding: 14px 8px 12px; display: flex; flex-direction: column; align-items: center; gap: 7px; color: #fff; font-size: 12.5px; font-weight: 700; text-align: center; cursor: pointer; transition: transform .12s; border: 1px solid rgba(196,181,253,.35); }
      .vx-m-pg:active { transform: scale(.96); }
      .vx-pg-arcade { background: linear-gradient(155deg, rgba(91,33,182,.9), rgba(46,16,101,.95)); }
      .vx-pg-arena { background: linear-gradient(155deg, rgba(120,53,15,.86), rgba(38,20,14,.95)); border-color: rgba(251,191,36,.42); }
      .vx-pg-aura { background: linear-gradient(155deg, rgba(109,40,217,.9), rgba(134,25,143,.78)); }
      .vx-m-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px; }
      .vx-m-wide { border-radius: 18px; padding: 14px 12px; display: flex; align-items: center; gap: 10px; color: #fff; font-size: 13px; font-weight: 700; line-height: 1.25; cursor: pointer; border: 1px solid rgba(216,180,254,.38); text-align: left; }
      .vx-m-wide:active { transform: scale(.97); }
      .vx-w-drop { background: linear-gradient(135deg, rgba(126,34,206,.92), rgba(190,24,93,.72)); }
      .vx-w-vault { background: linear-gradient(135deg, rgba(67,56,202,.88), rgba(30,27,75,.95)); }
      .vx-m-status { display: flex; align-items: center; justify-content: space-between; background: rgba(20,15,40,.85); border: 1px solid rgba(167,139,250,.24); border-radius: 16px; padding: 11px 14px; }
      .vx-m-dot { width: 10px; height: 10px; border-radius: 50%; background: #22c55e; box-shadow: 0 0 10px rgba(34,197,94,.7); flex-shrink: 0; }
      .vx-m-st-txt { flex: 1; margin-left: 10px; font-size: 12.5px; line-height: 1.3; }
      .vx-m-st-txt strong { display: block; color: #f5f3ff; font-weight: 600; }
      .vx-m-st-txt span { color: rgba(221,214,254,.65); font-size: 11.5px; }
    `;
    document.head.appendChild(s);
  }

  function closeMenu() {
    const el = document.getElementById('vx-m-bd');
    if (el) el.remove();
  }

  function openVaultTab(tabIdx) {
    closeMenu();
    if (window.VexelVault && window.VexelVault.open) {
      window.VexelVault.open();
      if (typeof tabIdx === 'number') {
        setTimeout(() => {
          const tabs = document.querySelectorAll('#vx-vault-modal button, [data-vx-tab]');
          if (tabs[tabIdx]) tabs[tabIdx].click();
        }, 120);
      }
    }
  }

  function promptFill(text) {
    closeMenu();
    const inp = document.getElementById('messageInput') || document.querySelector('textarea');
    if (inp) { inp.value = text; inp.focus(); inp.dispatchEvent(new Event('input', { bubbles: true })); }
  }

  function openMenu() {
    injectCSS();
    closeMenu();
    const bd = document.createElement('div');
    bd.id = 'vx-m-bd';
    bd.onclick = (e) => { if (e.target === bd) closeMenu(); };

    bd.innerHTML = `
      <div id="vx-m-sheet">
        <div class="vx-m-grab"></div>
        <div class="vx-m-top">
          <h3 class="vx-m-h">Quick Actions</h3>
          <button class="vx-m-x" id="vx-m-x" aria-label="Close">×</button>
        </div>
        <div class="vx-m-grid3">
          <button class="vx-m-qa" data-a="img">${ICONS.img}<span>Image Studio</span></button>
          <button class="vx-m-qa" data-a="code">${ICONS.code}<span>Code Studio</span></button>
          <button class="vx-m-qa" data-a="scan">${ICONS.scan}<span>Scanner</span></button>
          <button class="vx-m-qa" data-a="timer">${ICONS.timer}<span>Timer Ring</span></button>
          <button class="vx-m-qa" data-a="share">${ICONS.share}<span>Share +10</span></button>
          <button class="vx-m-qa" data-a="settings">${ICONS.gear}<span>Settings</span></button>
        </div>
        <div class="vx-m-pg-head">
          <div>
            <div class="vx-m-h">Vexel Playground</div>
            <div class="vx-m-pg-sub">Play • Learn • Have Fun</div>
          </div>
          <button class="vx-m-all" id="vx-m-all">View All →</button>
        </div>
        <div class="vx-m-grid3" style="margin-bottom:10px">
          <button class="vx-m-pg vx-pg-arcade" data-t="0">${ICONS.arcade}<span>Arcade<br>Games</span></button>
          <button class="vx-m-pg vx-pg-arena" data-t="1">${ICONS.arena}<span>Arena<br>Challenge</span></button>
          <button class="vx-m-pg vx-pg-aura" data-t="2">${ICONS.aura}<span>Aura Card<br>Collect</span></button>
        </div>
        <div class="vx-m-grid2">
          <button class="vx-m-wide vx-w-drop" data-t="3">${ICONS.drop}<span>Daily Drop<br>Rewards</span></button>
          <button class="vx-m-wide vx-w-vault" data-t="4">${ICONS.vault}<span>Vault<br>Notes</span></button>
        </div>
        <div class="vx-m-status">
          <div class="vx-m-dot"></div>
          <div class="vx-m-st-txt"><strong>Connected to Vexel server</strong><span>Free Plan • Live & Ready</span></div>
          ${ICONS.bolt}
        </div>
      </div>
    `;

    document.body.appendChild(bd);
    bd.querySelector('#vx-m-x').onclick = closeMenu;
    bd.querySelector('#vx-m-all').onclick = () => openVaultTab();

    bd.querySelectorAll('[data-t]').forEach((b) => {
      b.onclick = () => openVaultTab(Number(b.getAttribute('data-t')));
    });

    bd.querySelectorAll('[data-a]').forEach((b) => {
      b.onclick = () => {
        const a = b.getAttribute('data-a');
        if (a === 'img') promptFill('Generate an image of ');
        else if (a === 'code') promptFill('Write clean HTML/JS code for ');
        else if (a === 'scan') {
          closeMenu();
          const btn = document.getElementById('cameraBtn') || document.querySelector('[data-camera], .camera-btn');
          if (btn) btn.click();
          else promptFill('Explain this problem step by step: ');
        } else if (a === 'timer') {
          closeMenu();
          if (window.VexelExtras && window.VexelExtras.startTimer) window.VexelExtras.startTimer(60);
        } else if (a === 'share') {
          closeMenu();
          if (window.VexelExtras && window.VexelExtras.shareUnlock) window.VexelExtras.shareUnlock();
        } else if (a === 'settings') {
          closeMenu();
          if (window.VexelSettingsV2 && window.VexelSettingsV2.open) window.VexelSettingsV2.open();
          else {
            const s = document.getElementById('vx-settings-btn') || document.getElementById('settingsBtn');
            if (s) s.click();
          }
        }
      };
    });
  }

  function wire() {
    const btns = Array.from(document.querySelectorAll('button')).filter((b) => b.textContent.trim() === 'Tools');
    btns.forEach((btn) => {
      if (btn.__vxMenuV5Bound) return;
      btn.__vxMenuV5Bound = true;
      btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); openMenu(); };
    });
  }

  wire();
  setInterval(wire, 2500);
  
  function injectSidebarPolish() {
    if (document.getElementById('vx-sb-polish')) return;
    const st = document.createElement('style');
    st.id = 'vx-sb-polish';
    st.textContent = `
      #sidebar, .sidebar, #sidebar button, #sidebar a, #sidebar span, #sidebar div {
        font-family: 'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif !important;
        letter-spacing: -0.01em;
      }
      #sidebar button, #sidebar a {
        font-size: 13.5px !important;
        font-weight: 500 !important;
        border-radius: 12px !important;
        transition: background .15s, border-color .15s;
      }
      #sidebar h3, #sidebar .sidebar-section-title, #sidebar [class*="section-label"] {
        font-size: 11px !important;
        font-weight: 700 !important;
        letter-spacing: 0.08em !important;
        color: rgba(196, 181, 253, 0.7) !important;
      }
      #sidebar .new-chat-btn, #sidebar [id*="newChat"] {
        font-weight: 600 !important;
        background: linear-gradient(90deg, rgba(76, 29, 149, 0.55), rgba(109, 40, 217, 0.35)) !important;
        border: 1px solid rgba(167, 139, 250, 0.38) !important;
      }
      #sidebar .sidebar-footer {
        padding-bottom: 14px !important;
        position: relative !important;
        z-index: 2 !important;
      }
      
      /* Keep sidebar above floating quota pill & unclip recent chat row */
      #sidebar, .sidebar { z-index: 9000 !important; }
      #npUsagePill { z-index: 10 !important; transition: opacity .15s; }

      body:has(#sidebar.open) #npUsagePill,
      body:has(.sidebar.open) #npUsagePill,
      body:has(#sidebar.active) #npUsagePill,
      body:has(.sidebar.show) #npUsagePill {
        opacity: 0 !important;
        pointer-events: none !important;
      }

      #historyList, .history-list, #recentChats { padding-top: 8px !important; }
      #vx-quota-pill, .vx-quota-pill, #quotaPill, [id*="quota"][style*="fixed"], [class*="quota"][style*="fixed"] {
        z-index: 50 !important;
      }

      #sidebar .quota-pill, #sidebar [class*="quota-pill"] {
        display: none !important;
      }
    `;
    document.head.appendChild(st);
  }
  injectSidebarPolish();

  window.VexelMenu = { open: openMenu, close: closeMenu };

  window.__vxMenuCapture = true;
  document.addEventListener('click', (e) => {
    const el = e.target.closest('button, a, [role="menuitem"]');
    if (!el || el.closest('#vx-m-bd') || el.closest('#vx-s-ov')) return;
    const t = (el.textContent || '').trim();
    if (/^(Tools|Vexel Tools)$/i.test(t)) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      openMenu();
    }
  }, true);
  function addTopToolsPill() {
    if (document.getElementById('vx-top-tools-pill')) return;
    const pdfBtn = Array.from(document.querySelectorAll('button')).find((b) => b.textContent.trim() === 'PDF');
    if (!pdfBtn || !pdfBtn.parentNode) return;
    const btn = document.createElement('button');
    btn.id = 'vx-top-tools-pill';
    btn.type = 'button';
    btn.textContent = 'Tools';
    btn.style.cssText = 'padding:5px 12px;border-radius:99px;border:1px solid rgba(167,139,250,.45);background:linear-gradient(90deg,rgba(91,33,182,.55),rgba(139,92,246,.35));color:#f5f3ff;font-size:12px;font-weight:700;cursor:pointer;margin-right:6px;';
    btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); openMenu(); };
    pdfBtn.parentNode.insertBefore(btn, pdfBtn);
  }
  addTopToolsPill();
  setInterval(addTopToolsPill, 2000);

})();

  /* __vxVoiceChime v4 - Pre-unlocked AudioContext + reliable greeting pill */
  window.__vxVoiceChime = true;
  let __vxAudioCtx = null;
  let __vxLastChime = 0;

  function ensureAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!__vxAudioCtx || __vxAudioCtx.state === 'closed') __vxAudioCtx = new AC();
    if (__vxAudioCtx.state === 'suspended') __vxAudioCtx.resume().catch(() => {});
    return __vxAudioCtx;
  }

  // Unlock speaker hardware on the very first touch anywhere in the app
  document.addEventListener('pointerdown', () => { try { ensureAudio(); } catch {} }, { once: true, capture: true });

  function showVoiceToast(text) {
    const old = document.getElementById('vx-v-toast');
    if (old) old.remove();
    const t = document.createElement('div');
    t.id = 'vx-v-toast';
    t.textContent = text;
    t.style.cssText = 'position:fixed;top:70px;left:50%;transform:translateX(-50%);z-index:99999;padding:7px 16px;border-radius:99px;background:rgba(20,14,42,.95);border:1px solid rgba(167,139,250,.48);color:#f5f3ff;font-size:12.5px;font-weight:600;font-family:"Plus Jakarta Sans",system-ui,sans-serif;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,.45);';
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 1700);
  }

  async function playToneSet(notes, label) {
    if (label) showVoiceToast(label);
    if (localStorage.getItem('vx_wake_on') === '0') return;
    const nowMs = Date.now();
    if (nowMs - __vxLastChime < 280) return;
    __vxLastChime = nowMs;
    try {
      const ctx = ensureAudio();
      if (!ctx) return;
      if (ctx.state === 'suspended') await ctx.resume();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, ctx.currentTime);
      filter.connect(ctx.destination);
      const start = ctx.currentTime + 0.04;
      notes.forEach(([freq, d, dur, vol]) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start + d);
        gain.gain.setValueAtTime(0.0001, start + d);
        gain.gain.linearRampToValueAtTime(vol, start + d + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + d + dur);
        osc.connect(gain);
        gain.connect(filter);
        osc.start(start + d);
        osc.stop(start + d + dur + 0.03);
      });
    } catch {}
  }

  function playOpenChime() { playToneSet([[392.0, 0, 0.22, 0.22], [587.33, 0.085, 0.34, 0.2]], "Hey, I'm listening"); }
  function playCloseChime() { playToneSet([[523.25, 0, 0.2, 0.18], [349.23, 0.085, 0.3, 0.16]], 'Voice closed'); }
  window.vxPlayVoiceChime = playOpenChime;
  window.vxPlayCloseChime = playCloseChime;

  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('button, a, [role="button"], [role="menuitem"]');
    if (!btn || btn.closest('#vx-s-ov') || btn.closest('#vx-m-bd') || btn.closest('#vx-lab-ov')) return;
    const meta = ((btn.getAttribute('aria-label') || '') + ' ' + (btn.title || '') + ' ' + (btn.id || '') + ' ' + (btn.className || '') + ' ' + (btn.textContent || '')).toLowerCase();
    const inVoice = !!btn.closest('[id*="voice" i], [class*="voice" i], [id*="live" i], [class*="live" i]');
    if (inVoice && /close|end|stop|exit|cancel|dismiss|×/.test(meta)) {
      playCloseChime();
    } else if (/live voice|voice|mic|speak|orb/.test(meta)) {
      playOpenChime();
    }
  }, true);
