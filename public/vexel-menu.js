(function () {
  const s = document.createElement('style');
  s.textContent =
    '#vx-menu-bd{position:fixed;inset:0;z-index:10075;background:rgba(4,4,12,.76);backdrop-filter:blur(10px);display:none;align-items:flex-end;justify-content:center;font-family:system-ui,-apple-system,sans-serif;}' +
    '#vx-menu-sheet{width:100%;max-width:460px;max-height:86vh;overflow-y:auto;background:#0b0816;border:1px solid rgba(167,139,250,.28);border-radius:20px 20px 0 0;padding:16px 14px 22px;color:#f3f4f6;box-sizing:border-box;}' +
    '.vx-m-sec{font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#9ca3af;margin:14px 2px 7px;}' +
    '.vx-m-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px;}' +
    '.vx-m-item{display:flex;align-items:center;gap:8px;padding:10px 11px;border-radius:11px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.035);color:#e5e7eb;font:500 12.5px system-ui;text-align:left;cursor:pointer;}' +
    '.vx-m-item:active{transform:scale(.97);background:rgba(124,58,237,.22);border-color:rgba(167,139,250,.4);}';
  document.head.appendChild(s);

  function closeMenu() {
    const bd = document.getElementById('vx-menu-bd');
    if (bd) bd.style.display = 'none';
  }

  function runPrompt(txt) {
    closeMenu();
    const inp = document.querySelector('#msg-input, textarea[placeholder], input[type="text"][placeholder*="Ask" i], textarea');
    if (!inp) return;
    inp.value = txt;
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.focus();
  }

  function openVault(tab) {
    closeMenu();
    if (!window.VexelVault || !window.VexelVault.open) return;
    window.VexelVault.open();
    setTimeout(() => {
      const b = document.querySelector('#vx-av-card .vx-tab[data-t="' + tab + '"]');
      if (b) b.click();
    }, 30);
  }

  function openVoice() {
    closeMenu();
    const btn = document.querySelector('#voice-btn, [aria-label*="voice" i], button[title*="voice" i]');
    if (btn) btn.click();
    else if (window.VexelWake && window.VexelWake.play) window.VexelWake.play();
  }

  function openSettings() {
    closeMenu();
    setTimeout(() => {
      const real = Array.from(document.querySelectorAll('button, a, [role="button"], div'))
        .find(el =>
          !el.closest('#vx-menu-sheet, #vx-menu-bd') &&
          el.children.length <= 2 &&
          (/^Settings$/i.test((el.textContent || '').trim()) || /settings/i.test(el.getAttribute('aria-label') || '') || /settings/i.test(el.id || ''))
        );
      if (real) real.click();
    }, 80);
  }

  const SECTIONS = [
    {
      title: 'CREATE',
      items: [
        { label: 'Image Studio', fn: () => runPrompt('Generate a detailed image of: ') },
        { label: 'Code Studio', fn: () => runPrompt('Build a clean, single-file HTML/JS web app for: ') }
      ]
    },
    {
      title: 'INTELLIGENCE',
      items: [
        { label: 'Explain anything', fn: () => runPrompt('Explain this clearly with a simple analogy: ') },
        { label: 'Study Mode', fn: () => runPrompt('Make a 1-page exam formula & summary sheet for: ') },
        { label: 'Research', fn: () => runPrompt('Give me a deep structured breakdown with key facts about: ') },
        { label: 'Brainstorm', fn: () => runPrompt('Give me 10 original, creative ideas for: ') },
        { label: 'Summarize', fn: () => runPrompt('Summarize this in 5 crisp bullet points: ') },
        { label: 'Compare', fn: () => runPrompt('Compare these side-by-side in a short table: ') },
        { label: 'Debug', fn: () => runPrompt('Find and fix the bug in this code: ') },
        { label: 'Quiz Me', fn: () => runPrompt('Create a 5-question interactive MCQ quiz on: ') }
      ]
    },
    {
      title: 'WORKSPACE',
      items: [
        { label: 'Arcade', fn: () => openVault('arcade') },
        { label: 'Offline Vault', fn: () => openVault('vault') },
        { label: 'Daily Drop', fn: () => openVault('drop') },
        { label: 'Aura Card', fn: () => openVault('aura') }
      ]
    },
    {
      title: 'ADVANCED TOOLS',
      items: [
        { label: 'Group Debate', fn: () => openVault('arena') },
        { label: 'What-If', fn: () => runPrompt('Walk through 3 realistic what-if scenarios for: ') },
        { label: 'Timer Ring', fn: () => { closeMenu(); if (window.VexelExtras) window.VexelExtras.startTimer(60); } },
        { label: '+10 Free Chats', fn: () => { closeMenu(); if (window.VexelExtras) window.VexelExtras.shareUnlock(); } }
      ]
    },
    {
      title: 'COMMUNICATION',
      items: [
        { label: 'Live Voice', fn: openVoice },
        { label: 'Settings', fn: openSettings }
      ]
    }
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
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">' +
        '<div style="font-size:16px;font-weight:800;letter-spacing:-.01em;">Vexel Tools</div>' +
        '<button id="vx-m-x" type="button" style="border:none;background:rgba(255,255,255,.1);color:#fff;width:30px;height:30px;border-radius:50%;font-size:16px;cursor:pointer;">×</button>' +
      '</div>';

    SECTIONS.forEach(sec => {
      const lbl = document.createElement('div');
      lbl.className = 'vx-m-sec';
      lbl.textContent = sec.title;
      sheet.appendChild(lbl);
      const grid = document.createElement('div');
      grid.className = 'vx-m-grid';
      sec.items.forEach(it => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'vx-m-item';
        b.textContent = it.label;
        b.onclick = it.fn;
        grid.appendChild(b);
      });
      sheet.appendChild(grid);
    });

    sheet.querySelector('#vx-m-x').onclick = closeMenu;
    bd.innerHTML = '';
    bd.appendChild(sheet);
    bd.style.display = 'flex';
  }

  // Wire the left Sidebar Explore button directly to open this clean 5-category menu
  function hijackExplore() {
    const btn = document.getElementById('vx-sb-explore');
    if (btn && !btn.__vxMenuBound) {
      btn.__vxMenuBound = true;
      btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); openMenu(); };
      const sp = btn.querySelector('span');
      if (sp) sp.textContent = 'Vexel Tools';
    }
  }

  window.VexelMenu = { open: openMenu, close: closeMenu };
  setInterval(hijackExplore, 450);
})();
