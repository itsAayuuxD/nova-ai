
/* vx-welcome-auto */
function _vxSendWelcomeOnce(u) {
  try {
    var email = (u && u.email ? String(u.email) : '').trim().toLowerCase();
    if (!email) return;
    var flag = 'vexel_welcome_sent_' + email;
    if (localStorage.getItem(flag)) return;
    localStorage.setItem(flag, '1');
    fetch('/api/send-welcome', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, name: (u.displayName || u.name || '').trim() })
    }).catch(function () {
      try { localStorage.removeItem(flag); } catch (e) {}
    });
  } catch (e) {}
}

/* Vexel Firebase Auth v1 — Clean Google Sign-In (₹0, zero bundler needed) */
(function () {
  if (window.__vxAuthLoaded) return;
  window.__vxAuthLoaded = true;

  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyDkYkS8TDNHjVUWuOrhovikLtm25Q0Rh6s",
    authDomain: "vexel-2bb92.firebaseapp.com",
    projectId: "vexel-2bb92",
    storageBucket: "vexel-2bb92.firebasestorage.app",
    messagingSenderId: "953704843436",
    appId: "1:953704843436:web:3185684746a1fa7a8b7709",
    measurementId: "G-LLS0616F3K"
  };

  const SDK_BASE = "https://www.gstatic.com/firebasejs/10.12.2/";
  let auth = null;
  let currentUser = null;
  let initStarted = false;

  const style = document.createElement('style');
  style.textContent = `
    #vx-auth-btn {
      display: flex; align-items: center; gap: 9px; width: 100%;
      padding: 9px 12px; border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      background: rgba(255, 255, 255, 0.06); color: #f5f3ff;
      font-size: 13px; font-weight: 500; font-family: inherit;
      cursor: pointer; margin-bottom: 6px;
    }
    #vx-auth-btn:hover { background: rgba(255, 255, 255, 0.12); border-color: rgba(196, 181, 253, 0.45); }
    #vx-auth-avatar { width: 20px; height: 20px; border-radius: 999px; object-fit: cover; flex-shrink: 0; }
    #vx-auth-ov {
      position: fixed; inset: 0; z-index: 99995;
      background: rgba(5, 3, 12, 0.76); backdrop-filter: blur(8px);
      display: none; align-items: center; justify-content: center; padding: 16px;
    }
    #vx-auth-ov.open { display: flex; }
    #vx-auth-card {
      width: 100%; max-width: 360px; border-radius: 20px;
      background: linear-gradient(180deg, #171229 0%, #0d0919 100%);
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
      padding: 22px; color: #f5f3ff; font-family: inherit;
      text-align: center; position: relative;
    }
    #vx-auth-close {
      position: absolute; right: 14px; top: 12px; border: none;
      background: transparent; color: rgba(221, 214, 254, 0.75); font-size: 20px; cursor: pointer;
    }
    .vx-auth-title { font-size: 18px; font-weight: 700; margin: 4px 0 6px 0; }
    .vx-auth-sub { font-size: 13px; color: rgba(221, 214, 254, 0.74); margin: 0 0 18px 0; line-height: 1.5; }
    .vx-google-btn {
      width: 100%; display: inline-flex; align-items: center; justify-content: center; gap: 10px;
      padding: 11px 16px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.2);
      background: #ffffff; color: #111827; font-size: 14px; font-weight: 600; cursor: pointer;
    }
    .vx-guest-btn {
      margin-top: 10px; width: 100%; padding: 10px 14px; border-radius: 12px;
      border: 1px solid rgba(255,255,255,0.16); background: transparent;
      color: #ddd6fe; font-size: 13px; cursor: pointer;
    }
    .vx-signout-btn {
      margin-top: 14px; width: 100%; padding: 10px 14px; border-radius: 12px;
      border: 1px solid rgba(248, 113, 113, 0.45); background: rgba(239, 68, 68, 0.14);
      color: #fecaca; font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .vx-auth-err { margin-top: 10px; font-size: 12px; color: #fca5a5; min-height: 16px; }
    .vx-acct-pic {
      width: 56px; height: 56px; border-radius: 999px; object-fit: cover;
      margin: 4px auto 10px auto; border: 2px solid rgba(167, 139, 250, 0.5);
    }
  `;
  document.head.appendChild(style);

  const googleSvg = '<svg width="16" height="16" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.57-5.17 3.57-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>';

  const ov = document.createElement('div');
  ov.id = 'vx-auth-ov';
  ov.innerHTML = '<div id="vx-auth-card" role="dialog" aria-modal="true" aria-label="Vexel Account"><button type="button" id="vx-auth-close" aria-label="Close">×</button><div id="vx-auth-body"></div></div>';
  document.body.appendChild(ov);
  ov.querySelector('#vx-auth-close').addEventListener('click', () => ov.classList.remove('open'));
  ov.addEventListener('click', (e) => { if (e.target === ov) ov.classList.remove('open'); });

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve();
      const s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = resolve;
      s.onerror = () => reject(new Error('Failed to load ' + src));
      document.head.appendChild(s);
    });
  }

  async function ensureAuth() {
    if (auth) return auth;
    if (!initStarted) {
      initStarted = true;
      await loadScript(SDK_BASE + 'firebase-app-compat.js');
      await loadScript(SDK_BASE + 'firebase-auth-compat.js');
      if (!window.firebase.apps.length) window.firebase.initializeApp(FIREBASE_CONFIG);
      auth = window.firebase.auth();
      auth.onAuthStateChanged((user) => {
        currentUser = user || null;
        try {
          if (user) {
            localStorage.setItem('vexel_auth_user', JSON.stringify({ name: user.displayName || '', email: user.email || '', photo: user.photoURL || '' })); try { _vxSendWelcomeOnce(JSON.parse(localStorage.getItem('vexel_auth_user') || 'null')); } catch (e) {}
          } else {
            localStorage.removeItem('vexel_auth_user');
          }
        } catch (_) {}
        updateBtn();
      });
      try { await auth.getRedirectResult(); } catch (_) {}
    }
    return auth;
  }

  async function signInGoogle() {
    const errEl = ov.querySelector('.vx-auth-err');
    if (errEl) errEl.textContent = '';
    try {
      const a = await ensureAuth();
      const provider = new window.firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      try {
        await a.signInWithPopup(provider);
        ov.classList.remove('open');
      } catch (popErr) {
        const code = popErr?.code || '';
        if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
          await a.signInWithRedirect(provider);
        } else { throw popErr; }
      }
    } catch (err) {
      if (errEl) {
        const code = err?.code || '';
        if (code === 'auth/unauthorized-domain') errEl.textContent = 'Add nova-ai-6c4s.onrender.com in Firebase Authorized domains.';
        else if (code === 'auth/operation-not-allowed') errEl.textContent = 'Enable Google Sign-In in Firebase Authentication first.';
        else if (code === 'auth/popup-closed-by-user') errEl.textContent = '';
        else errEl.textContent = err?.message || 'Sign-in failed. Please try again.';
      }
    }
  }

  async function signOut() {
    try {
      const a = await ensureAuth();
      await a.signOut();
      ov.classList.remove('open');
    } catch (_) {}
  }

  function renderModal() {
    const body = ov.querySelector('#vx-auth-body');
    if (!body) return;
    if (currentUser) {
      body.innerHTML = '';
      if (currentUser.photoURL) {
        const img = document.createElement('img');
        img.className = 'vx-acct-pic'; img.src = currentUser.photoURL; img.alt = 'Profile';
        body.appendChild(img);
      }
      const h = document.createElement('div'); h.className = 'vx-auth-title'; h.textContent = currentUser.displayName || 'Vexel Account';
      const p = document.createElement('div'); p.className = 'vx-auth-sub'; p.textContent = currentUser.email || 'Signed in with Google';
      const so = document.createElement('button'); so.type = 'button'; so.className = 'vx-signout-btn'; so.textContent = 'Sign out';
      so.addEventListener('click', signOut);
    if (so.parentNode && !so.parentNode.querySelector('#vxSwitchAcBtn')) {
      const sw = document.createElement('button');
      sw.id = 'vxSwitchAcBtn';
      sw.type = 'button';
      sw.textContent = 'Switch account';
      sw.className = so.className || '';
      sw.style.cssText = 'margin-right:8px;padding:8px 14px;border-radius:10px;border:1px solid rgba(167,139,250,0.45);background:rgba(139,92,246,0.16);color:#e9d5ff;font-weight:600;font-size:13px;cursor:pointer;';
      sw.addEventListener('click', switchAccount);
      so.parentNode.insertBefore(sw, so);
    }
      body.appendChild(h); body.appendChild(p); body.appendChild(so);
    } else {
      body.innerHTML = `<div class="vx-auth-title">Sign in to Vexel</div><div class="vx-auth-sub">Use your Google account — fast, secure, and free. Or keep chatting as a guest.</div><button type="button" class="vx-google-btn" id="vx-g-btn">${googleSvg}<span>Continue with Google</span></button><button type="button" class="vx-guest-btn" id="vx-guest-btn">Continue as Guest</button><div class="vx-auth-err"></div>`;
      body.querySelector('#vx-g-btn').addEventListener('click', signInGoogle);
      body.querySelector('#vx-guest-btn').addEventListener('click', () => ov.classList.remove('open'));
    }
  }

  function openModal() { renderModal(); ov.classList.add('open'); }

  function updateBtn() {
    const btn = document.getElementById('vx-auth-btn');
    if (!btn) return;
    if (currentUser) {
      const label = (currentUser.displayName || currentUser.email || 'Account').split(' ')[0];
      btn.innerHTML = (currentUser.photoURL ? `<img id="vx-auth-avatar" src="${currentUser.photoURL}" alt="" />` : '') + `<span>${label}</span>`;
    } else {
      btn.innerHTML = googleSvg + '<span>Sign in with Google</span>';
    }
  }

  function mountUI() {
    const footer = document.querySelector('.sidebar-footer');
    if (footer && !document.getElementById('vx-auth-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.id = 'vx-auth-btn';
      btn.addEventListener('click', openModal);
      footer.prepend(btn);
      updateBtn();
    }
  }

  async function switchAccount() {
    try { await signOut(); } catch (_) {}
    await new Promise(r => setTimeout(r, 150));
    await signInGoogle();
  }
  window.VexelAuth = { open: openModal, signIn: signInGoogle, signOut, switchAccount };

  function boot() {
    mountUI();
    ensureAuth().catch(() => {});
    if (location.search.includes('sync=1')) {
      setTimeout(() => { if (!currentUser) openModal(); }, 600);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(mountUI, 500);
})();
