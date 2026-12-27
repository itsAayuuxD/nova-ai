/* Vexel Clean Sidebar v1 — Gemini layout + ChatGPT bottom profile menu */
(function () {
  if (window.__vxCleanSidebar) return;
  window.__vxCleanSidebar = true;

  const style = document.createElement('style');
  style.textContent = `
    /* Hide overlapping quota pill & raw cluttered footer buttons */
    .sidebar-footer > *:not(#vx-profile-trigger) { display: none !important; }
    #sidebar [class*="quota"], .quota-pill { display: none !important; }

    #sidebar.sidebar {
      display: flex !important;
      flex-direction: column !important;
      height: 100dvh !important;
      overflow: hidden !important;
    }
    #historyList.history-list {
      flex: 1 1 auto !important;
      min-height: 200px !important;
      overflow-y: auto !important;
      padding-bottom: 12px !important;
    }
    .sidebar-footer {
      flex: 0 0 auto !important;
      padding: 10px 12px 14px 12px !important;
      border-top: 1px solid rgba(255,255,255,0.08) !important;
      position: relative !important;
    }
    #vx-profile-trigger {
      display: flex !important;
      align-items: center !important;
      gap: 10px !important;
      width: 100% !important;
      padding: 10px 12px !important;
      border-radius: 12px !important;
      border: 1px solid rgba(255,255,255,0.10) !important;
      background: rgba(255,255,255,0.04) !important;
      color: #f5f3ff !important;
      font-family: inherit !important;
      cursor: pointer !important;
      text-align: left !important;
      transition: background 0.15s ease !important;
    }
    #vx-profile-trigger:hover { background: rgba(255,255,255,0.09) !important; }
    .vx-p-av {
      width: 32px; height: 32px; border-radius: 999px; flex-shrink: 0;
      display: grid; place-items: center; font-weight: 700; font-size: 13px;
      background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff;
    }
    .vx-p-meta { flex: 1; min-width: 0; }
    .vx-p-name { font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .vx-p-sub { font-size: 11px; color: rgba(221,214,254,0.65); }

    /* ChatGPT-style floating popup menu */
    #vx-menu-ov {
      position: fixed; inset: 0; z-index: 99992; display: none;
      background: rgba(0,0,0,0.25);
    }
    #vx-menu-ov.open { display: block; }
    #vx-menu-pop {
      position: fixed; left: 12px; bottom: 72px; z-index: 99993;
      width: 248px; border-radius: 16px; padding: 6px;
      background: #171326; border: 1px solid rgba(255,255,255,0.14);
      box-shadow: 0 20px 50px rgba(0,0,0,0.7);
      display: none; flex-direction: column; gap: 2px;
      font-family: inherit;
    }
    #vx-menu-pop.open { display: flex; }
    .vx-m-item {
      display: flex; align-items: center; gap: 10px; width: 100%;
      padding: 10px 12px; border-radius: 10px; border: none;
      background: transparent; color: #f3f0ff; font-size: 13.5px;
      font-family: inherit; cursor: pointer; text-align: left;
    }
    .vx-m-item:hover { background: rgba(255,255,255,0.08); }
    .vx-m-item.danger { color: #fca5a5; }
    .vx-m-sep { height: 1px; background: rgba(255,255,255,0.08); margin: 4px 8px; }
  `;
  document.head.appendChild(style);

  const ov = document.createElement('div'); ov.id = 'vx-menu-ov';
  const pop = document.createElement('div'); pop.id = 'vx-menu-pop';
  pop.setAttribute('role', 'menu');
  document.body.appendChild(ov);
  document.body.appendChild(pop);

  function closeMenu() { ov.classList.remove('open'); pop.classList.remove('open'); }
  ov.addEventListener('click', closeMenu);

  function findByText(txt) {
    const els = document.querySelectorAll('#sidebar button, #sidebar a, #sidebar [role="button"], .sidebar-footer *');
    for (const el of els) {
      if (el.closest('#vx-menu-pop') || el.closest('#vx-profile-trigger')) continue;
      if ((el.textContent || '').trim().toLowerCase() === txt.toLowerCase()) return el;
    }
    return null;
  }

  function clickAction(sel, fallbackText) {
    closeMenu();
    const el = (sel && document.querySelector(sel)) || (fallbackText && findByText(fallbackText));
    if (el) el.click();
  }

  function readAccountLabel() {
    const footer = document.querySelector('.sidebar-footer');
    if (footer) {
      const m = (footer.textContent || '').match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      if (m) return { name: m[0], sub: 'Cloud Sync Active', letter: m[0][0].toUpperCase() };
    }
    return { name: 'Vexel Account', sub: 'Settings & options', letter: 'V' };
  }

  function buildMenu() {
    const items = [
      { label: 'Settings', fn: () => clickAction('#openSettingsSidebarBtn', 'Settings') },
      { label: 'Saved Memory', fn: () => clickAction(null, 'Saved Memory') },
      { label: 'Export chat', fn: () => clickAction(null, 'Export chat') },
      { label: 'Report Bug', fn: () => clickAction(null, 'Report Bug') },
      { sep: true },
      { label: 'Clear history', danger: true, fn: () => clickAction('#clearAllBtn', 'Clear history') }
    ];
    pop.innerHTML = '';
    items.forEach(it => {
      if (it.sep) {
        const d = document.createElement('div'); d.className = 'vx-m-sep'; pop.appendChild(d); return;
      }
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'vx-m-item' + (it.danger ? ' danger' : '');
      b.textContent = it.label;
      b.addEventListener('click', it.fn);
      pop.appendChild(b);
    });
  }

  function mount() {
    const footer = document.querySelector('.sidebar-footer');
    if (!footer) return;
    const acc = readAccountLabel();
    let btn = document.getElementById('vx-profile-trigger');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button'; btn.id = 'vx-profile-trigger';
      btn.innerHTML = '<div class="vx-p-av" id="vx-p-av"></div><div class="vx-p-meta"><div class="vx-p-name" id="vx-p-name"></div><div class="vx-p-sub" id="vx-p-sub"></div></div><span style="opacity:0.65;font-size:16px">⋯</span>';
      btn.addEventListener('click', () => {
        if (pop.classList.contains('open')) return closeMenu();
        buildMenu();
        ov.classList.add('open');
        pop.classList.add('open');
      });
      footer.appendChild(btn);
    }
    const av = document.getElementById('vx-p-av');
    const nm = document.getElementById('vx-p-name');
    const sb = document.getElementById('vx-p-sub');
    if (av) av.textContent = acc.letter;
    if (nm) nm.textContent = acc.name;
    if (sb) sb.textContent = acc.sub;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });
})();
