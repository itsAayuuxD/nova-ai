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

  // Auto-capture Supabase Magic Link token from URL hash (#access_token=...)
  function captureMagicLink() {
    const hash = window.location.hash || '';
    if (!hash.includes('access_token=')) return;
    const params = new URLSearchParams(hash.slice(1));
    const access_token = params.get('access_token');
    const refresh_token = params.get('refresh_token') || '';
    if (!access_token) return;
    fetch(`${SB_URL}/auth/v1/user`, {
      headers: { apikey: SB_KEY, Authorization: `Bearer ${access_token}` }
    })
      .then((r) => r.json())
      .then((u) => {
        if (u && u.id) {
          setSession({ access_token, refresh_token, user: { id: u.id, email: u.email } });
          history.replaceState(null, '', window.location.pathname + window.location.search);
          backupNow().catch(() => {});
        }
      })
      .catch(() => {});
  }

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

  async function sendMagicLink(email) {
    const res = await fetch(`${SB_URL}/auth/v1/otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SB_KEY },
      body: JSON.stringify({
        email,
        create_user: true,
        email_redirect_to: window.location.origin
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.msg || data.error_description || data.error || 'Could not send link');
    return true;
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
        width: 100%; max-width: 380px; border-radius: 20px;
        background: #0f1322; color: #f1f5ff;
        border: 1px solid rgba(129,140,248,.34);
        padding: 20px; display: flex; flex-direction: column; gap: 12px;
        box-shadow: 0 22px 60px rgba(0,0,0,.6);
      }
      .acs-hdr { display: flex; align-items: center; justify-content: space-between; }
      .acs-hdr h3 { margin: 0; font-size: 16px; }
      .acs-x { background: rgba(255,255,255,.08); border: 0; color: #fff; width: 30px; height: 30px; border-radius: 50%; font-size: 18px; cursor: pointer; }
      .acs-inp { width: 100%; box-sizing: border-box; padding: 11px 13px; border-radius: 12px; border: 1px solid rgba(255,255,255,.16); background: rgba(255,255,255,.06); color: #fff; font-size: 14px; outline: none; }
      .acs-row { display: flex; gap: 8px; }
      .acs-btn { flex: 1; padding: 11px 12px; border-radius: 12px; border: 1px solid rgba(255,255,255,.16); background: rgba(255,255,255,.08); color: #fff; font-size: 13px; font-weight: 600; cursor: pointer; }
      .acs-btn.primary { background: linear-gradient(135deg,#6366f1,#38bdf8); border: 0; }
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
        <div style="font-size:13px;opacity:.88">Synced with <b>${sess.user.email}</b><br><small style="opacity:.68">Auto-backup every 90 seconds.</small></div>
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
        <div style="font-size:13px;opacity:.8">No password needed — enter your email and we'll send a 1-tap login link.</div>
        <input class="acs-inp" id="acsEmail" type="email" placeholder="you@gmail.com">
        <button type="button" class="acs-btn primary" id="acsSend">Send 1-Tap Login Link</button>
        <div class="acs-status" id="acsMsg"></div>
      `;
      card.querySelector('.acs-x').addEventListener('click', close);
      const msg = card.querySelector('#acsMsg');
      const send = async () => {
        const email = card.querySelector('#acsEmail').value.trim();
        if (!email || !email.includes('@')) { msg.textContent = 'Enter a valid email address.'; return; }
        msg.textContent = 'Sending link...';
        try {
          await sendMagicLink(email);
          msg.textContent = 'Link sent! Open your email and tap it to sync.';
        } catch (e) {
          msg.textContent = e.message;
        }
      };
      card.querySelector('#acsSend').addEventListener('click', send);
      card.querySelector('#acsEmail').addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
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
    captureMagicLink();
    if (new URLSearchParams(window.location.search).get('sync') === '1' && !getSession()?.user) {
      setTimeout(open, 450);
    }
    injectStyles();
    setTimeout(() => {
      wireIntoDock();
      setInterval(wireIntoDock, 2500);
    }, 2000);
    setInterval(() => {
      if (getSession()?.access_token) backupNow().catch(() => {});
    }, 90000);
  }

  window.aetherCloud = { open, close, backupNow, restoreNow };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
