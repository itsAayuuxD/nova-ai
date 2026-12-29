(function () {
  const PREF_KEY = 'vexel_prefs';
  const loadPrefs = () => { try { return JSON.parse(localStorage.getItem(PREF_KEY) || '{}'); } catch { return {}; } };
  const savePrefs = (p) => localStorage.setItem(PREF_KEY, JSON.stringify(p));

  const s = document.createElement('style');
  s.textContent =
    '#vx-pdf-btn,.vx-pdf-pill,button[title*="PDF" i],#vx-study-btn{display:none!important;}' +
    '#vx-hub-panel{margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,.09);font-family:system-ui,-apple-system,sans-serif;color:#e5e7eb;}' +
    '.vx-sec-lbl{font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#9ca3af;margin:12px 0 6px;}' +
    '.vx-row{display:flex;justify-content:space-between;align-items:center;padding:9px 2px;border-bottom:1px solid rgba(255,255,255,.06);font-size:13px;}' +
    '.vx-row:last-child{border-bottom:none;}' +
    '.vx-sub{display:block;font-size:11px;color:#9ca3af;margin-top:1px;}' +
    '.vx-inp{width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#fff;font-size:12.5px;outline:none;}' +
    '.vx-grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px;}' +
    '.vx-sw{width:17px;height:17px;accent-color:#8b5cf6;cursor:pointer;}';
  document.head.appendChild(s);

  function getStorageKB() {
    let total = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      total += (k.length + (localStorage.getItem(k) || '').length) * 2;
    }
    return (total / 1024).toFixed(1);
  }

  function exportAllChats() {
    const dump = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      dump[k] = localStorage.getItem(k);
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' }));
    a.download = 'vexel-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    if (window.VexelMagic) window.VexelMagic.toast('Backup exported');
  }

  function buildPanel() {
    const p = loadPrefs();
    const box = document.createElement('div');
    box.id = 'vx-hub-panel';
    box.innerHTML =
      '<div class="vx-sec-lbl">AI Personality</div>' +
      '<div class="vx-grid2">' +
        '<div><input id="vx-pref-nick" class="vx-inp" placeholder="Nickname"></div>' +
        '<div><select id="vx-pref-tone" class="vx-inp">' +
          ['Default','Concise','Friendly','Exam Coach','Senior Coder','Witty Savage Friend']
            .map(t => '<option style="background:#111;color:#fff;" ' + ((p.tone || 'Default') === t ? 'selected' : '') + '>' + t + '</option>').join('') +
        '</select></div>' +
      '</div>' +
      '<label class="vx-row"><span>Follow-up hook<span class="vx-sub">Smart curiosity question after answers</span></span><input type="checkbox" class="vx-sw" id="vx-pref-hook"></label>' +
      '<div class="vx-sec-lbl">Voice &amp; Live</div>' +
      '<label class="vx-row"><span>Interrupt Live<span class="vx-sub">Speak to cut off voice replies</span></span><input type="checkbox" class="vx-sw" id="vx-pref-int"></label>' +
      '<label class="vx-row"><span>Live captions<span class="vx-sub">Show transcript during Voice mode</span></span><input type="checkbox" class="vx-sw" id="vx-pref-cap"></label>' +
      '<div class="vx-sec-lbl">Rewards &amp; Data</div>' +
      '<div class="vx-row" id="vx-share-unlock" style="cursor:pointer;"><span>Share Vexel on WhatsApp<span class="vx-sub">Unlock +10 bonus chats today</span></span><span style="color:#34d399;font-size:12px;font-weight:700;">+10</span></div>' +
      '<div class="vx-row" id="vx-pref-exp" style="cursor:pointer;"><span>Export backup<span class="vx-sub">' + getStorageKB() + ' KB saved locally</span></span><span style="color:#a78bfa;font-size:12px;font-weight:700;">JSON</span></div>';

    box.querySelector('#vx-pref-nick').value = p.nickname || '';
    box.querySelector('#vx-pref-hook').checked = p.reverseHook !== false;
    box.querySelector('#vx-pref-int').checked = p.interruptLive !== false;
    box.querySelector('#vx-pref-cap').checked = p.liveCaptions !== false;

    const persist = () => savePrefs({
      ...loadPrefs(),
      nickname: box.querySelector('#vx-pref-nick').value.trim(),
      tone: box.querySelector('#vx-pref-tone').value,
      reverseHook: box.querySelector('#vx-pref-hook').checked,
      interruptLive: box.querySelector('#vx-pref-int').checked,
      liveCaptions: box.querySelector('#vx-pref-cap').checked,
    });
    box.querySelectorAll('input,select').forEach(el => el.addEventListener('change', persist));
    box.querySelector('#vx-share-unlock').onclick = () => {
      if (window.VexelExtras && window.VexelExtras.shareUnlock) window.VexelExtras.shareUnlock();
    };
    box.querySelector('#vx-pref-exp').onclick = exportAllChats;
    return box;
  }

  // Bug 1 & Bug 5 & Bug 3 runtime guard
  function enforceCleanSettings() {
    // Only show Saved Memory card when Personalize tab is active
    const persTab = Array.from(document.querySelectorAll('button, [role="tab"]'))
      .find(b => /^Personalize$/i.test((b.textContent || '').trim()));
    if (persTab) {
      const persActive = persTab.getAttribute('aria-selected') === 'true' ||
        /active|selected/i.test(persTab.className || '') ||
        /Custom Instructions/i.test(document.body.innerText);
      const memCards = Array.from(document.querySelectorAll('div, section'))
        .filter(el => el.children.length > 0 && el.children.length <= 4 && /Saved Memory/i.test(el.textContent || '') && /Remember facts/i.test(el.textContent || ''));
      memCards.forEach(c => {
        if (!c.closest('#sidebar, aside, nav')) c.style.display = persActive ? '' : 'none';
      });
    }

    // Hide dev/API key status line in About tab
    Array.from(document.querySelectorAll('div, p, span')).forEach(el => {
      if (el.children.length > 0) return;
      const t = (el.textContent || '').trim();
      if (/API key configured|Connected to NOVA server/i.test(t)) {
        el.textContent = 'Vexel Cloud · Ready';
      }
      if (/^Aether AI$/i.test(t)) el.textContent = 'Vexel';
    });
  }

  function tryInject() {
    enforceCleanSettings();
    if (document.getElementById('vx-hub-panel')) return;
    const nodes = Array.from(document.querySelectorAll('label, div, h3, h4, p'));
    const anchor = nodes.find(el =>
      el.children.length === 0 && /Custom Instructions/i.test(el.textContent || '') && el.offsetParent !== null
    );
    if (!anchor) return;
    const host = anchor.closest('div')?.parentElement;
    if (!host || host.querySelector('#vx-hub-panel')) return;
    host.appendChild(buildPanel());
  }

  window.VexelPrefs = { load: loadPrefs, exportAll: exportAllChats };
  setInterval(tryInject, 450);
})();
