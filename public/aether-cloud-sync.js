(() => {
  'use strict';

  const SB_URL = 'https://odzinebcfpadshocloew.supabase.co';
  const SB_KEY = 'sb_publishable_-tVSePVkSP-srHReUB3BPA_5CwP_Pgw';
  const AUTH_KEY = 'aether_sb_session_v1';

  const getSession = () => {
    try { return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); } catch { return null; }
  };
  const setSession = (s) => {
    if (s) localStorage.setItem(AUTH_KEY, JSON.stringify(s));
    else localStorage.removeItem(AUTH_KEY);
  };

  function collectAppData() {
    const out = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || k === AUTH_KEY || k === 'nova_local_usage_v1') continue;
      out[k] = localStorage.getItem(k);
    }
    return out;
  }

  function applyAppData(data) {
    if (!data || typeof data !== 'object') return 0;
    let count = 0;
    for (const [k, v] of Object.entries(data)) {
      if (k === AUTH_KEY || typeof v !== 'string') continue;
      localStorage.setItem(k, v);
      count++;
    }
    return count;
  }

  async function sbFetch(path, opts = {}) {
    const sess = getSession();
    const headers = Object.assign({
      'Content-Type': 'application/json',
      apikey: SB_KEY,
      Authorization: `Bearer ${sess?.access_token || SB_KEY}`
    }, opts.headers || {});
    return fetch(`${SB_URL}${path}`, Object.assign({}, opts, { headers }));
  }

  async function authAction(mode, email, password) {
    const ep = mode === 'signup' ? '/auth/v1/signup' : '/auth/v1/token?grant_type=password';
    const res = await fetch(`${SB_URL}${ep}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SB_KEY },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.msg || data.error_description || data.error || 'Auth failed');
    if (data.access_token && data.user) {
      setSession({
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        user: { id: data.user.id, email: data.user.email }
      });
      return { signedIn: true, email: data.user.email };
    }
    return { signedIn: false, message: 'Check your email inbox to confirm, then Sign In!' };
  }

  async function backupNow() {
    const sess = getSession();
    if (!sess?.access_token || !sess?.user?.id) throw new Error('Sign in first');
    const res = await sbFetch('/rest/v1/aether_backups?on_conflict=user_id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({
        user_id: sess.user.id,
        data: collectAppData(),
        updated_at: new Date().toISOString()
      })
    });
    if (!res.ok) throw new Error(`Backup failed (${res.status})`);
    return true;
  }

  async function restoreNow() {
    const sess = getSession();
    if (!sess?.access_token || !sess?.user?.id) throw new Error('Sign in first');
    const res = await sbFetch(`/rest/v1/aether_backups?user_id=eq.${encodeURIComponent(sess.user.id)}&select=data,updated_at`);
    if (!res.ok) throw new Error(`Restore failed (${res.status})`);
    const rows = await res.json();
    if (!rows.length || !rows[0].data) return { count: 0, msg: 'No cloud backup saved yet.' };
    const count = applyAppData(rows[0].data);
    return { count, msg: `Restored ${count} items! Reloading...` };
  }

  function injectStyles() {
    if (document.getElementById('aetherCloudStyles')) return;
    const st = document.createElement('style');
    st.id = 'aetherCloudStyles';
    st.textContent = `
      #acsOverlay {
        position: fixed; inset: 0; z-index: 99997;
        background: rgba(0,0,0,.68); backdrop-filter: blur(8px);
        display: none; align-items: center; justify-content: center; padding: 16px;
        font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
      }
      #acsOverlay.open { display: flex; }
      #acsCard {
        width: 100%; max-width: 390px; border-radius: 20px;
        background: #0f1322; color: #f1f5ff;
        border: 1px solid rgba(129,140,248,.34);
        padding: 20px; display: flex; flex-direction: column; gap: 12px;
        box-shadow: 0 22px 60px rgba(0,0,0,.6);
      }
      .acs-hdr { display: flex; align-items: center; justify-content: space-between; }
      .acs-hdr h3 { margin: 0; font-size: 16px; }
      .acs-x { background: rgba(255,255,255,.08); border: 0; color: #fff; width: 30px; height: 30px; border-radius: 50%; font-size: 18px; cursor: pointer; }
      .acs-inp { width: 100%; box-sizing: border-box; padding: 10px 12px; border-radius: 12px; border: 1px solid rgba(255,255,255,.15); background: rgba(255,255,255,.06); color: #fff; font-size: 14px; outline: none; }
      .acs-row { display: flex; gap: 8px; }
      .acs-btn { flex: 1; padding: 10px 12px; border-radius: 12px; border: 1px solid rgba(255,255,255,.16); background: rgba(255,255,255,.08); color: #fff; font-size: 13px; font-weight: 600; cursor: pointer; }
      .acs-btn.primary { background: #6366f1; border-color: #6366f1; }
      .acs-btn.danger { background: rgba(239,68,68,.18); border-color: rgba(239,68,68,.45); color: #fca5a5; }
      .acs-status { font-size: 12px; color: #93c5fd; min-height: 16px; line-height: 1.4; }
    `;
    document.head.appendChild(st);
  }

  function renderCard() {
    const card = document.getElementById('acsCard');
    if (!card) return;
    const sess = getSession();
    if (sess?.user?.email) {
      card.innerHTML = `
        <div class="acs-hdr"><h3>☁️ Aether Cloud Sync</h3><button type="button" class="acs-x">&times;</button></div>
        <div style="font-size:13px;opacity:.85">Signed in as <b>${sess.user.email}</b><br><small style="opacity:.7">Auto-backup active every 90 seconds.</small></div>
        <div class="acs-row">
          <button type="button" class="acs-btn primary" id="acsBak">Backup Now</button>
          <button type="button" class="acs-btn" id="acsRes">Restore</button>
        </div>
        <button type="button" class="acs-btn danger" id="acsOut">Sign Out</button>
        <div class="acs-status" id="acsMsg"></div>
      `;
      card.querySelector('.acs-x').addEventListener('click', close);
      const msg = card.querySelector('#acsMsg');
      card.querySelector('#acsBak').addEventListener('click', async () => {
        msg.textContent = 'Backing up...';
        try { await backupNow(); msg.textContent = 'Saved safely to cloud!'; } catch (e) { msg.textContent = e.message; }
      });
      card.querySelector('#acsRes').addEventListener('click', async () => {
        msg.textContent = 'Checking cloud backup...';
        try {
          const r = await restoreNow();
          msg.textContent = r.msg;
          if (r.count > 0) setTimeout(() => location.reload(), 900);
        } catch (e) { msg.textContent = e.message; }
      });
      card.querySelector('#acsOut').addEventListener('click', () => { setSession(null); renderCard(); });
    } else {
      card.innerHTML = `
        <div class="acs-hdr"><h3>☁️ Aether Cloud Sync</h3><button type="button" class="acs-x">&times;</button></div>
        <div style="font-size:12.5px;opacity:.78">Save all chats & memories in the cloud so reinstalling never wipes your data.</div>
        <input class="acs-inp" id="acsEmail" type="email" placeholder="Email address">
        <input class="acs-inp" id="acsPass" type="password" placeholder="Password (min 6 chars)">
        <div class="acs-row">
          <button type="button" class="acs-btn primary" id="acsIn">Sign In</button>
          <button type="button" class="acs-btn" id="acsUp">Sign Up</button>
        </div>
        <div class="acs-status" id="acsMsg"></div>
      `;
      card.querySelector('.acs-x').addEventListener('click', close);
      const msg = card.querySelector('#acsMsg');
      const run = async (mode) => {
        const email = card.querySelector('#acsEmail').value.trim();
        const pass = card.querySelector('#acsPass').value;
        if (!email || pass.length < 6) { msg.textContent = 'Enter a valid email and 6+ char password.'; return; }
        msg.textContent = mode === 'signup' ? 'Creating account...' : 'Signing in...';
        try {
          const r = await authAction(mode, email, pass);
          if (r.signedIn) { renderCard(); } else { msg.textContent = r.message; }
        } catch (e) { msg.textContent = e.message; }
      };
      card.querySelector('#acsIn').addEventListener('click', () => run('signin'));
      card.querySelector('#acsUp').addEventListener('click', () => run('signup'));
    }
  }

  function open() {
    injectStyles();
    let ov = document.getElementById('acsOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'acsOverlay';
      ov.innerHTML = '<div id="acsCard"></div>';
      ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
      document.body.appendChild(ov);
    }
    renderCard();
    ov.classList.add('open');
  }
  function close() {
    document.getElementById('acsOverlay')?.classList.remove('open');
  }

  function wireIntoDock() {
    const menu = document.getElementById('adkMenu');
    if (!menu || document.getElementById('adkCloud')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'adk-item';
    btn.id = 'adkCloud';
    btn.textContent = '☁️ Cloud Sync';
    btn.addEventListener('click', () => {
      document.getElementById('adkWrap')?.classList.remove('open');
      open();
    });
    menu.appendChild(btn);
  }

  function init() {
    injectStyles();
    setTimeout(() => {
      wireIntoDock();
      setInterval(wireIntoDock, 2500);
    }, 2000);
    // Gentle auto-backup every 90s when signed in
    setInterval(() => {
      if (getSession()?.access_token) backupNow().catch(() => {});
    }, 90000);
  }

  window.aetherCloud = { open, close, backupNow, restoreNow };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
