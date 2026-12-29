(function () {
  const s = document.createElement('style');
  s.textContent =
    '#vx-menu-bd{position:fixed;inset:0;z-index:10075;background:rgba(5,4,14,.78);backdrop-filter:blur(12px);display:none;align-items:flex-end;justify-content:center;font-family:system-ui,-apple-system,sans-serif;}' +
    '#vx-menu-sheet{width:100%;max-width:460px;max-height:84vh;overflow-y:auto;background:linear-gradient(180deg,#16102c 0%,#0b0816 100%);border:1px solid rgba(167,139,250,.24);border-radius:22px 22px 0 0;padding:16px 14px 24px;color:#f3f4f6;box-sizing:border-box;}' +
    '.vx-m-grp{background:rgba(24,18,46,.85);border:1px solid rgba(167,139,250,.14);border-radius:16px;overflow:hidden;margin-top:10px;}' +
    '.vx-m-row{width:100%;display:flex;align-items:center;justify-content:space-between;padding:13px 15px;border:none;border-bottom:1px solid rgba(167,139,250,.1);background:transparent;color:#f3f4f6;text-align:left;cursor:pointer;font-family:inherit;}' +
    '.vx-m-row:last-child{border-bottom:none;}' +
    '.vx-m-row:active{background:rgba(124,58,237,.22);}' +
    '.vx-m-t{font-size:14px;font-weight:600;color:#fff;}' +
    '.vx-m-d{font-size:11.5px;color:#a5b4fc;margin-top:2px;opacity:.85;}' +
    '.vx-m-chev{color:#a78bfa;font-size:18px;margin-left:10px;}';
  document.head.appendChild(s);

  function closeMenu() {
    const bd = document.getElementById('vx-menu-bd');
    if (bd) bd.style.display = 'none';
  }

  function openVault(tab) {
    closeMenu();
    if (!window.VexelVault || !window.VexelVault.open) return;
    window.VexelVault.open();
    setTimeout(() => {
      const b = document.querySelector('#vx-av-card .vx-tab[data-t="' + tab + '"]');
      if (b) b.click();
    }, 35);
  }

  function openVoice() {
    closeMenu();
    const btn = document.querySelector('#voice-btn, [aria-label*="voice" i], button[title*="voice" i]');
    if (btn) btn.click();
  }

  const TOOLS = [
    { t: 'Arcade', d: 'Play Reflex Tap or build a custom mini-game', fn: () => openVault('arcade') },
    { t: 'Group Debate Arena', d: '3 AI personas debate any dilemma live', fn: () => openVault('arena') },
    { t: 'Aura Card', d: 'Generate & download your shareable PNG card', fn: () => openVault('aura') },
    { t: 'Daily Secret Drop', d: 'Today’s rotating tool & streak countdown', fn: () => openVault('drop') },
    { t: 'Offline Vault', d: 'Read your saved answers with zero internet', fn: () => openVault('vault') },
    { t: 'Timer Ring', d: 'Start a live circular countdown timer', fn: () => { closeMenu(); if (window.VexelExtras) window.VexelExtras.startTimer(60); } },
    { t: 'Live Voice', d: 'Hands-free voice chat with instant greeting', fn: openVoice },
    { t: 'Share for +10 Chats', d: 'Share on WhatsApp to unlock bonus chats today', fn: () => { closeMenu(); if (window.VexelExtras) window.VexelExtras.shareUnlock(); } }
  ];

  function openMenu() {
    let bd = document.getElementById('vx-menu-bd');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'vx-menu-bd';
      bd.onclick = (e) => { if (e.target === bd) closeMenu(); };
      document.body.appendChild(bd);
    }
    const sheet = document.createElement('div');
    sheet.id = 'vx-menu-sheet';
    sheet.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<div><div style="font-size:17px;font-weight:700;">Vexel Tools</div><div style="font-size:11.5px;color:#9ca3af;">Interactive tools &amp; playground</div></div>' +
        '<button id="vx-m-x" type="button" style="border:1px solid rgba(167,139,250,.22);background:rgba(255,255,255,.06);color:#fff;width:32px;height:32px;border-radius:50%;font-size:17px;cursor:pointer;">×</button>' +
      '</div>';

    const grp = document.createElement('div');
    grp.className = 'vx-m-grp';
    TOOLS.forEach(it => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'vx-m-row';
      b.innerHTML = '<div><div class="vx-m-t">' + it.t + '</div><div class="vx-m-d">' + it.d + '</div></div><span class="vx-m-chev">›</span>';
      b.onclick = it.fn;
      grp.appendChild(b);
    });
    sheet.appendChild(grp);
    sheet.querySelector('#vx-m-x').onclick = closeMenu;
    bd.innerHTML = '';
    bd.appendChild(sheet);
    bd.style.display = 'flex';
  }

  function bindSidebar() {
    const btn = document.getElementById('vx-sb-explore');
    if (btn && !btn.__vxClean) {
      btn.__vxClean = true;
      btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); openMenu(); };
      btn.style.cssText = 'cursor:pointer;display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:10px;background:transparent;border:none;margin:2px 0;color:inherit;font-family:inherit;font-size:inherit;font-weight:inherit;letter-spacing:inherit;';
      btn.innerHTML = '<span>Vexel Tools</span><span style="color:#a78bfa;font-size:16px;">›</span>';
    }
  }

  window.VexelMenu = { open: openMenu, close: closeMenu };
  setInterval(bindSidebar, 450);
})();
