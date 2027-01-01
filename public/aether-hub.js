(() => {
  'use strict';

  const LIB_KEY = 'aether_image_library_v1';
  const AUTH_KEY = 'aether_sb_session_v1';

  // ---- 1. Auto-capture generated images into Library ----
  function loadLib() {
    try {
      const a = JSON.parse(localStorage.getItem(LIB_KEY) || '[]');
      return Array.isArray(a) ? a : [];
    } catch { return []; }
  }
  function saveLib(arr) {
    try { localStorage.setItem(LIB_KEY, JSON.stringify(arr.slice(0, 60))); } catch {}
  }
  function captureImagesFromDom() {
    const imgs = document.querySelectorAll('img[src*="/api/image"], img[src*="pollinations.ai"], img[src*="data:image/"]');
    if (!imgs.length) return;
    const lib = loadLib();
    let changed = false;
    imgs.forEach((img) => {
      const src = img.currentSrc || img.getAttribute('src') || '';
      if (!src || src.includes('aether-logo') || src.length < 18) return;
      // Avoid storing huge raw base64 blobs (>180KB) inside localStorage
      if (src.startsWith('data:image/') && src.length > 180000) return;
      if (lib.some((it) => it.src === src)) return;
      const prompt = img.getAttribute('alt') || 'Generated with Vexel';
      lib.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), src, prompt, ts: Date.now() });
      changed = true;
    });
    if (changed) saveLib(lib);
  }

  // ---- 2. Styles (Clean Spotless Front Page + ChatGPT-style Hub & Library) ----
  function injectStyles() {
    if (document.getElementById('aetherHubStyles')) return;
    const st = document.createElement('style');
    st.id = 'aetherHubStyles';
    st.textContent = `
      /* Keep front page 100% spotless like ChatGPT — hide scattered floating buttons */
      #adkWrap, #nv2Fab, #adbFab, #aehFab, #awsBtn { display: none !important; }

      /* Single clean ChatGPT-style top-bar hub icon (injected cleanly into sidebar or subtle corner) */
      .ah-nav {
        display: flex; flex-direction: column; gap: 2px;
        padding: 8px 10px; margin: 4px 0 8px;
        border-bottom: 1px solid rgba(148,163,255,.14);
      }
      .ah-row {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        width: 100%; padding: 9px 10px; border-radius: 10px;
        border: 0; background: transparent; color: inherit;
        font-size: 13.5px; font-weight: 500; text-align: left;
        cursor: pointer; transition: background .15s;
      }
      .ah-row:hover { background: rgba(129,140,248,.12); }
      .ah-row-left { display: inline-flex; align-items: center; gap: 10px; }
      .ah-badge {
        font-size: 11px; padding: 2px 7px; border-radius: 999px;
        background: rgba(129,140,248,.18); color: #a5b4fc; font-weight: 600;
      }
      .ah-badge.on { background: rgba(56,189,248,.22); color: #7dd3fc; }
      .ah-acct {
        margin: 8px 10px 10px; padding: 10px 12px; border-radius: 12px;
        background: rgba(129,140,248,.09); border: 1px solid rgba(129,140,248,.2);
        display: flex; align-items: center; gap: 10px; cursor: pointer;
        color: inherit; text-align: left; width: calc(100% - 20px); box-sizing: border-box;
      }
      .ah-avatar {
        width: 32px; height: 32px; border-radius: 50%;
        background: linear-gradient(135deg, #6366f1, #22d3ee);
        color: #fff; font-weight: 700; font-size: 13px;
        display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .ah-acct-info { min-width: 0; flex: 1; }
      .ah-acct-info strong { display: block; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .ah-acct-info small { display: block; font-size: 11px; opacity: .7; }

      /* Image Library Modal */
      #ahLibOverlay {
        position: fixed; inset: 0; z-index: 99996;
        display: none; flex-direction: column;
        background: #070a14; color: #f1f5ff;
        padding: max(18px, env(safe-area-inset-top)) 16px max(18px, env(safe-area-inset-bottom));
        box-sizing: border-box;
        font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
      }
      #ahLibOverlay.open { display: flex; }
      .ahl-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
      .ahl-head h3 { margin: 0; font-size: 18px; }
      .ahl-close { background: rgba(255,255,255,.08); border: 0; color: #fff; width: 34px; height: 34px; border-radius: 50%; font-size: 20px; cursor: pointer; }
      .ahl-grid {
        flex: 1; overflow-y: auto; display: grid;
        grid-template-columns: repeat(2, 1fr); gap: 10px; align-content: start;
      }
      @media (min-width: 720px) { .ahl-grid { grid-template-columns: repeat(4, 1fr); } }
      .ahl-card {
        border-radius: 14px; overflow: hidden;
        background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.1);
        display: flex; flex-direction: column;
      }
      .ahl-card img { width: 100%; aspect-ratio: 1 / 1; object-fit: cover; display: block; cursor: pointer; }
      .ahl-meta { padding: 7px 9px; font-size: 11px; color: #cbd5e1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .ahl-card { position: relative; }
      .ahl-del { position: absolute; top: 6px; right: 6px; width: 26px; height: 26px; border: none; border-radius: 50%; background: rgba(0,0,0,0.72); color: #fff; font-size: 16px; line-height: 1; cursor: pointer; z-index: 2; display: flex; align-items: center; justify-content: center; }
      .ahl-del:active { background: #ef4444; transform: scale(0.92); }
      .ahl-empty { grid-column: 1 / -1; text-align: center; opacity: .68; font-size: 14px; padding: 60px 16px; line-height: 1.5; }
    `;
    document.head.appendChild(st);
  }

  function getUserEmail() {
    try { return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null')?.user?.email || ''; } catch { return ''; }
  }

  function openLibrary() {
    captureImagesFromDom();
    let ov = document.getElementById('ahLibOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'ahLibOverlay';
      ov.innerHTML = `
        <div class="ahl-head">
          <h3>🖼️ Vexel Library</h3>
          <button type="button" class="ahl-close">&times;</button>
        </div>
        <div class="ahl-grid" id="ahlGrid"></div>
      `;
      ov.querySelector('.ahl-close').addEventListener('click', () => ov.classList.remove('open'));
      document.body.appendChild(ov);
    }
    const grid = ov.querySelector('#ahlGrid');
    const rawLib = loadLib();
  let deleted = [];
  try { deleted = JSON.parse(localStorage.getItem('vexel_lib_deleted') || '[]'); } catch {}
  const deletedSet = new Set(deleted);
  const seen = new Set();
  const lib = [];
  rawLib.forEach((item) => {
    const src = String(item && item.src || '').trim();
    if (!src || deletedSet.has(src) || seen.has(src)) return;
    seen.add(src);
    lib.push({ ...item, src });
  });
  if (lib.length !== rawLib.length) {
    const updated = lib;
    saveLib(updated);
  }
  const countEl = document.getElementById('ahLibCount');
  if (countEl) countEl.textContent = String(lib.length);
  grid.innerHTML = '';
  if (!lib.length) {
    grid.innerHTML = '<div class="ahl-empty">No generated images yet.<br>Ask Vexel to generate an image and it will automatically appear here!</div>';
  } else {
    lib.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'ahl-card';
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'ahl-del';
      delBtn.title = 'Delete from Library';
      delBtn.innerHTML = '&times;';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const cur = loadLib().filter((x) => String(x && x.src || '').trim() !== item.src);
        const updated = cur;
        saveLib(updated);
        let delList = [];
        try { delList = JSON.parse(localStorage.getItem('vexel_lib_deleted') || '[]'); } catch {}
        if (!delList.includes(item.src)) delList.push(item.src);
        try { localStorage.setItem('vexel_lib_deleted', JSON.stringify(delList)); } catch {}
        card.remove();
        const badge = document.getElementById('ahLibCount');
        if (badge) badge.textContent = String(grid.querySelectorAll('.ahl-card').length);
        if (!grid.querySelector('.ahl-card')) {
          grid.innerHTML = '<div class="ahl-empty">No generated images yet.<br>Ask Vexel to generate an image and it will automatically appear here!</div>';
        }
      });
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.prompt || 'Vexel image';
      img.addEventListener('click', () => window.open(item.src, '_blank'));
      const meta = document.createElement('div');
      meta.className = 'ahl-meta';
      meta.textContent = item.prompt || 'Vexel Image';
      card.appendChild(delBtn);
      card.appendChild(img);
      card.appendChild(meta);
      grid.appendChild(card);
    });
  }
    ov.classList.add('open');
  }

  function closeSidebarIfOpen() {
    document.querySelector('.sidebar-close, #closeSidebarBtn, .sidebar-overlay')?.click?.();
  }

  function injectIntoSidebar() {
    const sidebar = document.querySelector('#sidebar, .sidebar, aside');
    if (!sidebar) return;

    if (!document.getElementById('ahNav')) {
      const nav = document.createElement('div');
      nav.id = 'ahNav';
      nav.className = 'ah-nav';
      nav.innerHTML = `
        <button type="button" class="ah-row" id="ahLibBtn"><span class="ah-row-left">🖼️ <span>Library</span></span><span class="ah-badge" id="ahLibCount">0</span></button>
        <button type="button" class="ah-row" id="ahVoiceBtn"><span class="ah-row-left">🎙️ <span>Live Voice</span></span></button>
        <button type="button" class="ah-row" id="ahDualBtn"><span class="ah-row-left">⚡ <span>Dual-Brain Compare</span></span></button>
        <button type="button" class="ah-row" id="ahWebBtn"><span class="ah-row-left">🌐 <span>Web Search</span></span><span class="ah-badge" id="ahWebBadge">Off</span></button>
        <button type="button" class="ah-row" id="ahMemBtn"><span class="ah-row-left">🧠 <span>Saved Memory</span></span></button>
      `;
      const header = sidebar.querySelector('.sidebar-header, header, .new-chat-btn')?.nextSibling;
      if (header && header.parentElement === sidebar) sidebar.insertBefore(nav, header);
      else sidebar.prepend(nav);

      nav.querySelector('#ahLibBtn').addEventListener('click', () => { closeSidebarIfOpen(); openLibrary(); });
      nav.querySelector('#ahVoiceBtn').addEventListener('click', () => { closeSidebarIfOpen(); window.novaLive2?.open?.(); });
      nav.querySelector('#ahDualBtn').addEventListener('click', () => { closeSidebarIfOpen(); document.getElementById('adbFab')?.click(); });
      nav.querySelector('#ahWebBtn').addEventListener('click', () => {
        document.getElementById('awsBtn')?.click();
        syncHub();
      });
      nav.querySelector('#ahMemBtn').addEventListener('click', () => { closeSidebarIfOpen(); window.novaMemory?.open?.(); });
    }

    if (!document.getElementById('ahAcctCard')) {
      const acct = document.createElement('button');
      acct.type = 'button';
      acct.id = 'ahAcctCard';
      acct.className = 'ah-acct';
      acct.innerHTML = `<div class="ah-avatar" id="ahAvatar">A</div><div class="ah-acct-info"><strong id="ahAcctTitle">Account & Cloud Sync</strong><small id="ahAcctSub">Sign in to save chats</small></div>`;
      acct.addEventListener('click', () => { closeSidebarIfOpen(); window.aetherCloud?.open?.(); });
      sidebar.appendChild(acct);
    }

    syncHub();
  }

  function syncHub() {
    const libBadge = document.getElementById('ahLibCount');
    if (libBadge) libBadge.textContent = String(loadLib().length);
    const webBadge = document.getElementById('ahWebBadge');
    if (webBadge) {
      const on = localStorage.getItem('aether_web_search_v1') === 'true';
      webBadge.textContent = on ? 'ON' : 'Off';
      webBadge.classList.toggle('on', on);
    }
    const email = getUserEmail();
    const title = document.getElementById('ahAcctTitle');
    const sub = document.getElementById('ahAcctSub');
    const av = document.getElementById('ahAvatar');
    if (title && sub && av) {
      if (email) {
        title.textContent = email;
        sub.textContent = '☁️ Cloud Sync Active';
        av.textContent = email[0].toUpperCase();
      } else {
        title.textContent = 'Account & Cloud Sync';
        sub.textContent = 'Tap to back up chats';
        av.textContent = 'A';
      }
    }
  }

  function init() {
    injectStyles();
    setTimeout(() => {
      injectIntoSidebar();
      captureImagesFromDom();
      setInterval(() => {
        injectIntoSidebar();
        captureImagesFromDom();
      }, 2500);
    }, 1800);
  }

  window.aetherHub = { openLibrary, syncHub };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
