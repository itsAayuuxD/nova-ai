(() => {
  'use strict';

  const WELCOMED_KEY = 'aether_welcomed_v1';
  const AUTH_KEY = 'aether_sb_session_v1';

  function isSignedIn() {
    try { return Boolean(JSON.parse(localStorage.getItem(AUTH_KEY) || 'null')?.user?.email); } catch { return false; }
  }
  function shouldShow() {
    if (new URLSearchParams(window.location.search).get('welcome') === '1') return true;
    return !isSignedIn() && localStorage.getItem(WELCOMED_KEY) !== '1';
  }

  function showWelcome() {
    if (document.getElementById('awOverlay')) return;
    const st = document.createElement('style');
    st.textContent = `
      #awOverlay {
        position: fixed; inset: 0; z-index: 99999;
        display: flex; align-items: center; justify-content: center; padding: 22px;
        background: radial-gradient(ellipse 90% 60% at 50% 25%, rgba(99,102,241,.28), #04060d 62%);
        color: #f8fafc;
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif;
        opacity: 1; transition: opacity .25s ease;
      }
      #awOverlay.hide { opacity: 0; pointer-events: none; }
      .aw-card {
        width: 100%; max-width: 390px; text-align: center;
        padding: 34px 26px 28px; border-radius: 26px;
        background: rgba(14,18,34,.82);
        border: 1px solid rgba(255,255,255,.12);
        backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
        box-shadow: 0 28px 70px rgba(0,0,0,.65);
      }
      .aw-logo {
        width: 80px; height: 80px; border-radius: 20px; margin: 0 auto 18px; display: block;
        box-shadow: 0 12px 36px rgba(99,102,241,.48), 0 0 0 1px rgba(255,255,255,.12);
      }
      .aw-title { margin: 0 0 8px; font-size: 26px; font-weight: 800; letter-spacing: -.02em; }
      .aw-grad { background: linear-gradient(110deg,#67e8f9,#a5b4fc,#e879f9); -webkit-background-clip: text; background-clip: text; color: transparent; }
      .aw-sub { margin: 0 0 26px; font-size: 14px; color: #94a3b8; line-height: 1.5; }
      .aw-btn {
        width: 100%; padding: 13px 16px; border-radius: 14px; font-size: 14px; font-weight: 600;
        cursor: pointer; border: 1px solid rgba(255,255,255,.14); margin-bottom: 10px;
        transition: transform .13s ease, opacity .15s;
      }
      .aw-btn:active { transform: scale(.97); }
      .aw-btn.primary {
        background: linear-gradient(135deg,#6366f1,#0891b2); border: 0; color: #fff;
        box-shadow: 0 10px 26px rgba(99,102,241,.38);
      }
      .aw-btn.ghost { background: rgba(255,255,255,.06); color: #e2e8f0; margin-bottom: 0; }
      .aw-foot { margin-top: 16px; font-size: 11.5px; color: #64748b; }
    `;
    document.head.appendChild(st);

    const ov = document.createElement('div');
    ov.id = 'awOverlay';
    ov.innerHTML = `
      <div class="aw-card">
        <img class="aw-logo" src="/aether-512.png?v=2" alt="Aether AI">
        <h2 class="aw-title">Welcome to <span class="aw-grad">Aether</span></h2>
        <p class="aw-sub">Live Voice, Dual-Brain Compare, Playable Apps, Web Search &amp; Passwordless Cloud Sync.</p>
        <button type="button" class="aw-btn primary" id="awSync">Continue with Email (Cloud Sync)</button>
        <button type="button" class="aw-btn ghost" id="awGuest">Continue as Guest</button>
        <div class="aw-foot">Built by Aayuxd &middot; No password required</div>
      </div>
    `;
    document.body.appendChild(ov);

    const dismiss = () => {
      localStorage.setItem(WELCOMED_KEY, '1');
      ov.classList.add('hide');
      setTimeout(() => ov.remove(), 260);
    };

    ov.querySelector('#awGuest').addEventListener('click', dismiss);
    ov.querySelector('#awSync').addEventListener('click', () => {
      dismiss();
      setTimeout(() => window.aetherCloud?.open?.(), 150);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { if (shouldShow()) showWelcome(); });
  } else if (shouldShow()) {
    showWelcome();
  }
})();
