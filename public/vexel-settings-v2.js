/* Vexel Settings v3 - Cosmic Indigo Interactive UI (100% Free) */
(function () {
  if (window.__vxSetV3) return;
  window.__vxSetV3 = true;

  const IC = {
    gear: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3.2" fill="#818cf8"/><path d="M12 2.5l1.5 2.4a7 7 0 012.2.9l2.7-.6 1.5 2.6-1.9 2a7 7 0 010 2.4l1.9 2-1.5 2.6-2.7-.6a7 7 0 01-2.2.9L12 21.5l-1.5-2.4a7 7 0 01-2.2-.9l-2.7.6-1.5-2.6 1.9-2a7 7 0 010-2.4l-1.9-2 1.5-2.6 2.7.6a7 7 0 012.2-.9L12 2.5z" stroke="#c4b5fd" stroke-width="1.6" fill="rgba(129,140,248,.22)"/></svg>',
    user: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="10" cy="8" r="4" fill="rgba(167,139,250,.35)" stroke="#c4b5fd" stroke-width="1.8"/><path d="M3 19c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5" stroke="#a78bfa" stroke-width="1.8" stroke-linecap="round"/><path d="M18 11l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7.7-1.7z" fill="#e879f9"/></svg>',
    shield: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 2.8l7 3v5.7c0 4.8-3 8.5-7 10-4-1.5-7-5.2-7-10V5.8l7-3z" fill="rgba(96,165,250,.25)" stroke="#93c5fd" stroke-width="1.8"/><path d="M9.5 12.2l1.8 1.8 3.6-3.8" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    info: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" rx="4.5" fill="rgba(192,132,252,.26)" stroke="#d8b4fe" stroke-width="1.8"/><circle cx="12" cy="8.5" r="1.2" fill="#fff"/><path d="M12 11.5v5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    crown: '<svg width="24" height="24" viewBox="0 0 24 24" fill="#fbbf24"><path d="M3 7l4.5 4L12 5l4.5 6L21 7l-1.5 11h-15L3 7z"/></svg>',
    google: '<svg width="22" height="22" viewBox="0 0 24 24"><path fill="#4285F4" d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5a4.7 4.7 0 01-2 3.1v2.6h3.3c1.9-1.8 3-4.4 3-7.5z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.6c-.9.6-2 1-3.4 1-2.6 0-4.9-1.8-5.7-4.2H3v2.7A10 10 0 0012 22z"/><path fill="#FBBC05" d="M6.3 13.8a6 6 0 010-3.6V7.5H3a10 10 0 000 9l3.3-2.7z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 003 7.5l3.3 2.7C7.1 7.8 9.4 6 12 6z"/></svg>',
    bell: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M6 16v-5a6 6 0 1112 0v5l2 2H4l2-2z" fill="rgba(167,139,250,.3)" stroke="#c4b5fd" stroke-width="1.8"/><path d="M10 19a2 2 0 004 0" stroke="#c4b5fd" stroke-width="1.8"/></svg>'
  };

  function getPrefs() {
    return {
      nick: localStorage.getItem('vx_nickname') || '',
      style: localStorage.getItem('vx_style') || 'Balanced',
      tone: localStorage.getItem('vx_tone') || 'Friendly',
      lang: localStorage.getItem('vx_lang') || 'English',
      inst: localStorage.getItem('vx_instructions') || '',
      mem: localStorage.getItem('vx_memory') !== '0',
      wake: localStorage.getItem('vx_wake_on') !== '0'
    };
  }

  function storageKB() {
    let bytes = 0;
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); bytes += (k.length + (localStorage.getItem(k) || '').length) * 2; } } catch {}
    return (bytes / 1024).toFixed(1) + ' KB';
  }

  function injectCSS() {
    if (document.getElementById('vx-set-v3-css')) return;
    const s = document.createElement('style');
    s.id = 'vx-set-v3-css';
    s.textContent = `
      #vx-s-ov { position: fixed; inset: 0; z-index: 99990; background: radial-gradient(circle at 80% 0%, rgba(139,92,246,.32), transparent 42%), linear-gradient(180deg, #0d081d 0%, #070511 100%); color: #f5f3ff; font-family: 'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif; display: flex; flex-direction: column; }
      .vx-s-bar { display: flex; align-items: center; gap: 12px; padding: 14px 16px 10px; }
      .vx-s-back { width: 36px; height: 36px; border-radius: 50%; border: 1px solid rgba(167,139,250,.28); background: rgba(255,255,255,.05); color: #f5f3ff; font-size: 18px; display: flex; align-items: center; justify-content: center; cursor: pointer; }
      .vx-s-title { font-size: 20px; font-weight: 700; letter-spacing: -.015em; margin: 0; flex: 1; }
      .vx-s-tabs { display: flex; gap: 6px; padding: 4px 16px 12px; overflow-x: auto; }
      .vx-s-tab { flex: 1; text-align: center; padding: 8px 10px; border-radius: 99px; font-size: 12.5px; font-weight: 600; color: rgba(221,214,254,.72); background: rgba(255,255,255,.04); border: 1px solid rgba(167,139,250,.18); cursor: pointer; white-space: nowrap; }
      .vx-s-tab.on { background: linear-gradient(90deg, #6d28d9, #a855f7); color: #fff; border-color: rgba(216,180,254,.65); box-shadow: 0 4px 18px rgba(139,92,246,.42); }
      .vx-s-body { flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 0 16px 26px; }
      .vx-s-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 11px; margin-bottom: 12px; }
      .vx-s-card { background: linear-gradient(155deg, rgba(44,28,84,.72), rgba(16,11,34,.92)); border: 1px solid rgba(167,139,250,.28); border-radius: 18px; padding: 14px; text-align: left; color: #f5f3ff; cursor: pointer; display: flex; flex-direction: column; gap: 8px; }
      .vx-s-card:active { transform: scale(.97); border-color: rgba(192,132,252,.72); }
      .vx-s-card-h { display: flex; align-items: center; justify-content: space-between; }
      .vx-s-card h4 { margin: 0; font-size: 14.5px; font-weight: 700; }
      .vx-s-card p { margin: 0; font-size: 11.5px; line-height: 1.35; color: rgba(221,214,254,.7); }
      .vx-s-banner { display: flex; align-items: center; gap: 12px; background: linear-gradient(115deg, rgba(88,28,135,.88), rgba(147,51,234,.55)); border: 1px solid rgba(216,180,254,.44); border-radius: 18px; padding: 14px; margin-bottom: 12px; cursor: pointer; }
      .vx-s-banner-txt { flex: 1; }
      .vx-s-banner-txt strong { display: block; font-size: 14.5px; font-weight: 700; }
      .vx-s-banner-txt span { font-size: 12px; color: rgba(243,232,255,.82); }
      .vx-s-exp { background: rgba(15,10,30,.65); border: 1px solid rgba(233,213,255,.55); color: #fff; border-radius: 99px; padding: 6px 12px; font-size: 12px; font-weight: 600; }
      .vx-s-grp { background: rgba(20,14,42,.85); border: 1px solid rgba(167,139,250,.24); border-radius: 18px; overflow: hidden; margin-bottom: 14px; }
      .vx-s-row { display: flex; align-items: center; gap: 12px; padding: 13px 14px; border-bottom: 1px solid rgba(167,139,250,.12); }
      .vx-s-row:last-child { border-bottom: none; }
      .vx-s-rt { flex: 1; }
      .vx-s-rt strong { display: block; font-size: 13.5px; font-weight: 600; }
      .vx-s-rt span { font-size: 11.5px; color: rgba(221,214,254,.66); }
      .vx-s-chk { width: 24px; height: 24px; border-radius: 50%; background: #22c55e; color: #052e16; font-weight: 800; font-size: 13px; display: flex; align-items: center; justify-content: center; }
      .vx-s-tog { width: 46px; height: 26px; border-radius: 99px; background: rgba(100,116,139,.4); border: 1px solid rgba(167,139,250,.3); position: relative; cursor: pointer; flex-shrink: 0; }
      .vx-s-tog.on { background: linear-gradient(90deg, #6366f1, #a855f7); border-color: rgba(216,180,254,.7); }
      .vx-s-tog::after { content: ''; position: absolute; top: 2px; left: 2px; width: 20px; height: 20px; border-radius: 50%; background: #fff; transition: transform .16s; }
      .vx-s-tog.on::after { transform: translateX(20px); }
      .vx-s-lbl { font-size: 13px; font-weight: 700; margin: 12px 0 7px; color: #ede9fe; }
      .vx-s-inp, .vx-s-sel, .vx-s-ta { width: 100%; box-sizing: border-box; background: rgba(18,12,38,.92); border: 1px solid rgba(167,139,250,.36); border-radius: 14px; padding: 11px 13px; color: #fff; font-size: 13.5px; font-family: inherit; outline: none; }
      .vx-s-ta { min-height: 78px; resize: vertical; }
      .vx-s-pills { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
      .vx-s-pill { padding: 10px 6px; border-radius: 99px; text-align: center; font-size: 12.5px; font-weight: 600; color: rgba(221,214,254,.78); background: rgba(24,16,50,.85); border: 1px solid rgba(167,139,250,.24); cursor: pointer; }
      .vx-s-pill.on { background: linear-gradient(90deg, #5b21b6, #9333ea); color: #fff; border-color: rgba(232,121,249,.85); box-shadow: 0 0 14px rgba(168,85,247,.5); }
      .vx-s-cta { width: 100%; margin-top: 14px; padding: 14px; border: none; border-radius: 99px; background: linear-gradient(90deg, #6366f1, #a855f7, #ec4899); color: #fff; font-size: 14.5px; font-weight: 700; cursor: pointer; box-shadow: 0 8px 26px rgba(139,92,246,.42); }
      .vx-s-btn { width: 100%; padding: 12px; border-radius: 14px; background: rgba(34,22,68,.9); border: 1px solid rgba(167,139,250,.32); color: #f5f3ff; font-size: 13px; font-weight: 600; cursor: pointer; margin-bottom: 8px; text-align: left; }
      .vx-s-toast { position: fixed; bottom: 26px; left: 50%; transform: translateX(-50%); z-index: 99999; background: #1e1b4b; border: 1px solid #a78bfa; color: #fff; padding: 9px 18px; border-radius: 99px; font-size: 12.5px; font-weight: 600; }
    `;
    document.head.appendChild(s);
  }

  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'vx-s-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 1800);
  }

  function close() {
    const el = document.getElementById('vx-s-ov');
    if (el) el.remove();
  }

  function open(startTab) {
    injectCSS();
    close();
    const p = getPrefs();
    let tab = startTab || 'general';

    const ov = document.createElement('div');
    ov.id = 'vx-s-ov';
    document.body.appendChild(ov);

    function render() {
      const tabs = [
        ['general', 'General'],
        ['personalize', 'Personalize'],
        ['data', 'Data'],
        ['about', 'About']
      ];
      let body = '';
      if (tab === 'general') {
        body = `
          <div class="vx-s-grid">
            <button class="vx-s-card" data-go="personalize"><div class="vx-s-card-h">${IC.gear}<span>›</span></div><h4>General</h4><p>Model, tone, language & voice</p></button>
            <button class="vx-s-card" data-go="personalize"><div class="vx-s-card-h">${IC.user}<span>›</span></div><h4>Personalization</h4><p>Memory, instructions & style</p></button>
            <button class="vx-s-card" data-go="data"><div class="vx-s-card-h">${IC.shield}<span>›</span></div><h4>Data & Privacy</h4><p>Chat backup, export & notes</p></button>
            <button class="vx-s-card" data-go="about"><div class="vx-s-card-h">${IC.info}<span>›</span></div><h4>About</h4><p>Version, credits & website</p></button>
          </div>
          <div class="vx-s-banner" id="vx-s-pg">
            ${IC.crown}
            <div class="vx-s-banner-txt"><strong>Vexel Playground</strong><span>Games, Arena, Aura & Daily Drop</span></div>
            <span class="vx-s-exp">Explore →</span>
          </div>
          <div class="vx-s-grp">
            <div class="vx-s-row">${IC.google}<div class="vx-s-rt"><strong>Account & Sync</strong><span>Free Plan • Vexel by Aayuxd</span></div><div class="vx-s-chk">✓</div></div>
            <div class="vx-s-row">${IC.bell}<div class="vx-s-rt"><strong>Wake Greeting</strong><span>Play short voice chime on live mode</span></div><div class="vx-s-tog ${p.wake ? 'on' : ''}" id="vx-t-wake"></div></div>
          </div>
          <button class="vx-s-cta" id="vx-s-save">Save settings ✓</button>
        `;
      } else if (tab === 'personalize') {
        body = `
          <div class="vx-s-lbl">Custom Instructions (Optional)</div>
          <textarea class="vx-s-ta" id="vx-p-inst" placeholder="e.g. Always explain concepts with real-world examples...">${p.inst.replace(/</g, '&lt;')}</textarea>
          <div class="vx-s-lbl">Response Style</div>
          <div class="vx-s-pills">${['Short', 'Balanced', 'Detailed'].map((x) => `<button class="vx-s-pill ${p.style === x ? 'on' : ''}" data-st="${x}">${x}</button>`).join('')}</div>
          <div class="vx-s-lbl">Personality</div>
          <div class="vx-s-pills">${['Friendly', 'Professional', 'Creative'].map((x) => `<button class="vx-s-pill ${p.tone === x ? 'on' : ''}" data-tn="${x}">${x}</button>`).join('')}</div>
          <div class="vx-s-lbl">Preferred Language</div>
          <select class="vx-s-sel" id="vx-p-lang">
            ${['English', 'Hinglish (Roman)', 'Hindi', 'Marathi', 'Gujarati', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Bengali', 'Punjabi', 'Urdu', 'Spanish', 'French', 'German', 'Japanese', 'Korean', 'Arabic'].map((l) => `<option ${p.lang === l ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
          <div class="vx-s-lbl">Nickname</div>
          <input class="vx-s-inp" id="vx-p-nick" placeholder="What should Vexel call you?" value="${p.nick.replace(/"/g, '&quot;')}" />
          <div class="vx-s-grp" style="margin-top:14px">
            <div class="vx-s-row"><div class="vx-s-rt"><strong>Memory</strong><span>Remember preferences on this device</span></div><div class="vx-s-tog ${p.mem ? 'on' : ''}" id="vx-t-mem"></div></div>
          </div>
          <button class="vx-s-cta" id="vx-p-save">Save Personalization ✓</button>
        `;
      } else if (tab === 'data') {
        body = `
          <div class="vx-s-grp">
            <div class="vx-s-row"><div class="vx-s-rt"><strong>Local Storage Used</strong><span>Notes, preferences & chats</span></div><strong style="font-size:13px;color:#c4b5fd">${storageKB()}</strong></div>
          </div>
          <button class="vx-s-btn" id="vx-d-exp">Export Backup (JSON)</button>
          <button class="vx-s-btn" id="vx-d-vault">Open Offline Vault</button>
          <button class="vx-s-btn" id="vx-d-lab">Open Vexel Lab (Error Memory • Quality Gate • Manual)</button>
          <button class="vx-s-btn" id="vx-d-share">Share on WhatsApp (+10 Chats)</button>
          <button class="vx-s-btn" id="vx-d-clear" style="color:#fca5a5;border-color:rgba(248,113,113,.35)">Reset Saved Preferences</button>
        `;
      } else {
        body = `
          <div class="vx-s-grp">
            <div class="vx-s-row"><div class="vx-s-rt"><strong>Vexel by Aayuxd</strong><span>Version v1.0 • 100% Free</span></div></div>
            <div class="vx-s-row"><div class="vx-s-rt"><strong>Privacy Policy</strong><span>Zero ads • Local-first preferences</span></div><a href="/privacy.html" style="color:#c4b5fd;font-size:12.5px;text-decoration:none;font-weight:600">View →</a></div>
            <div class="vx-s-row"><div class="vx-s-rt"><strong>Website</strong><span>nova-ai-6c4s.onrender.com</span></div><a href="/" style="color:#c4b5fd;font-size:12.5px;text-decoration:none;font-weight:600">Open →</a></div>
          </div>
        `;
      }

      ov.innerHTML = `
        <div class="vx-s-bar">
          <button class="vx-s-back" id="vx-s-close" aria-label="Back">←</button>
          <h2 class="vx-s-title">${tab === 'personalize' ? 'Personalization' : 'Settings'}</h2>
        </div>
        <div class="vx-s-tabs">${tabs.map(([k, l]) => `<button class="vx-s-tab ${tab === k ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('')}</div>
        <div class="vx-s-body">${body}</div>
      `;

      ov.querySelector('#vx-s-close').onclick = close;
      ov.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => { tab = b.getAttribute('data-tab'); render(); }; });
      ov.querySelectorAll('[data-go]').forEach((b) => { b.onclick = () => { tab = b.getAttribute('data-go'); render(); }; });

      const pg = ov.querySelector('#vx-s-pg');
      if (pg) pg.onclick = () => { close(); if (window.VexelVault && window.VexelVault.open) window.VexelVault.open(); };
      const tw = ov.querySelector('#vx-t-wake');
      if (tw) tw.onclick = () => { p.wake = !p.wake; localStorage.setItem('vx_wake_on', p.wake ? '1' : '0'); tw.classList.toggle('on', p.wake); };
      const sv = ov.querySelector('#vx-s-save');
      if (sv) sv.onclick = () => { toast('Settings saved'); setTimeout(close, 350); };

      ov.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => { p.style = b.getAttribute('data-st'); render(); }; });
      ov.querySelectorAll('[data-tn]').forEach((b) => { b.onclick = () => { p.tone = b.getAttribute('data-tn'); render(); }; });
      const tm = ov.querySelector('#vx-t-mem');
      if (tm) tm.onclick = () => { p.mem = !p.mem; tm.classList.toggle('on', p.mem); };
      const ps = ov.querySelector('#vx-p-save');
      if (ps) ps.onclick = () => {
        p.inst = ov.querySelector('#vx-p-inst').value.trim();
        p.lang = ov.querySelector('#vx-p-lang').value;
        p.nick = ov.querySelector('#vx-p-nick').value.trim();
        localStorage.setItem('vx_instructions', p.inst);
        localStorage.setItem('vx_style', p.style);
        localStorage.setItem('vx_tone', p.tone);
        localStorage.setItem('vx_lang', p.lang);
        localStorage.setItem('vx_nickname', p.nick);
        localStorage.setItem('vx_memory', p.mem ? '1' : '0');
        toast('Personalization saved');
        setTimeout(() => { tab = 'general'; render(); }, 350);
      };

      const de = ov.querySelector('#vx-d-exp');
      if (de) de.onclick = () => {
        const blob = new Blob([JSON.stringify(localStorage, null, 2)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'vexel-backup.json'; a.click();
        toast('Backup downloaded');
      };
      const dl = ov.querySelector('#vx-d-lab');
      if (dl) dl.onclick = () => { close(); if (window.VexelLab && window.VexelLab.open) window.VexelLab.open('errors'); };
      const dv = ov.querySelector('#vx-d-vault');
      if (dv) dv.onclick = () => { close(); if (window.VexelVault && window.VexelVault.open) window.VexelVault.open(); };
      const ds = ov.querySelector('#vx-d-share');
      if (ds) ds.onclick = () => { close(); if (window.VexelExtras && window.VexelExtras.shareUnlock) window.VexelExtras.shareUnlock(); };
      const dc = ov.querySelector('#vx-d-clear');
      if (dc) dc.onclick = () => {
        ['vx_instructions', 'vx_style', 'vx_tone', 'vx_lang', 'vx_nickname'].forEach((k) => localStorage.removeItem(k));
        toast('Preferences reset');
        render();
      };
    }
    render();
  }

  window.VexelSettingsV2 = { open, close };
  window.openVexelSettings = open;

  window.__vxSetCapture = true;
  document.addEventListener('click', (e) => {
    const el = e.target.closest('button, a, [role="menuitem"]');
    if (!el || el.closest('#vx-s-ov') || el.closest('#vx-m-bd')) return;
    const t = (el.textContent || '').trim();
    if (el.id === 'settingsBtn' || el.id === 'vx-settings-btn' || /^Settings$/i.test(t)) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      const old = document.getElementById('settingsModal') || document.querySelector('.settings-modal, .ps-overlay');
      if (old) old.classList.remove('open', 'show');
      open('general');
    }
  }, true);

})();
