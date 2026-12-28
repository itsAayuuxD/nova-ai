(function () {
  const PREF_KEY = 'vexel_prefs';
  const loadPrefs = () => {
    try { return JSON.parse(localStorage.getItem(PREF_KEY) || '{}'); } catch { return {}; }
  };
  const savePrefs = (p) => localStorage.setItem(PREF_KEY, JSON.stringify(p));

  // Hide leftover floating top-right PDF pill for a cleaner chat header
  const s = document.createElement('style');
  s.textContent =
    '#vx-pdf-btn, .vx-pdf-pill, button[title*="PDF" i], #vx-study-btn { display: none !important; }' +
    '#vx-hub-panel .vx-row { display:flex; justify-content:space-between; align-items:center; padding:12px 2px; border-bottom:1px solid rgba(255,255,255,.07); font-size:13.5px; color:#e5e7eb; }' +
    '#vx-hub-panel .vx-row:last-child { border-bottom:none; }' +
    '#vx-hub-panel .vx-sub { display:block; font-size:11.5px; color:#9ca3af; margin-top:2px; }' +
    '#vx-hub-panel .vx-inp { width:100%; box-sizing:border-box; margin-top:6px; padding:9px 11px; border-radius:10px; border:1px solid rgba(255,255,255,.12); background:rgba(255,255,255,.05); color:#fff; font-size:13px; outline:none; }' +
    '#vx-hub-panel .vx-sw { width:18px; height:18px; accent-color:#8b5cf6; cursor:pointer; }';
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
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'vexel-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    if (window.VexelMagic) window.VexelMagic.toast('Backup exported');
  }

  function buildPanel() {
    const p = loadPrefs();
    const box = document.createElement('div');
    box.id = 'vx-hub-panel';
    box.style.cssText = 'margin-top:16px;padding-top:12px;border-top:1px solid rgba(255,255,255,.09);font-family:system-ui,-apple-system,sans-serif;';
    box.innerHTML =
      '<div style="font-size:11.5px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#9ca3af;margin-bottom:6px;">Preferences</div>' +
      '<div style="margin-bottom:10px;">' +
        '<span style="font-size:12.5px;color:#d1d5db;">Nickname</span>' +
        '<input id="vx-pref-nick" class="vx-inp" placeholder="What should Vexel call you?">' +
      '</div>' +
      '<div style="margin-bottom:10px;">' +
        '<span style="font-size:12.5px;color:#d1d5db;">Style & tone</span>' +
        '<select id="vx-pref-tone" class="vx-inp">' +
          ['Default', 'Concise', 'Friendly', 'Exam Coach', 'Senior Coder', 'Witty Savage Friend']
            .map(t => '<option style="background:#111;color:#fff;" ' + ((p.tone || 'Default') === t ? 'selected' : '') + '>' + t + '</option>').join('') +
        '</select>' +
      '</div>' +
      '<label class="vx-row"><span>Interrupt Live responses<span class="vx-sub">Talk to interrupt voice replies</span></span><input type="checkbox" class="vx-sw" id="vx-pref-int"></label>' +
      '<label class="vx-row"><span>Live captions<span class="vx-sub">Show spoken text during Live mode</span></span><input type="checkbox" class="vx-sw" id="vx-pref-cap"></label>' +
      '<label class="vx-row"><span>Follow-up curiosity hook<span class="vx-sub">Ask one smart next question</span></span><input type="checkbox" class="vx-sw" id="vx-pref-hook"></label>' +
      '<div class="vx-row" id="vx-open-vault" style="cursor:pointer;"><span>Vault & Arcade<span class="vx-sub">Offline notes, daily drop, aura & games</span></span><span style="color:#9ca3af;font-size:18px;">›</span></div>' +
      '<div class="vx-row" id="vx-pref-exp" style="cursor:pointer;"><span>Export backup<span class="vx-sub">' + getStorageKB() + ' KB saved locally</span></span><span style="color:#a78bfa;font-size:12.5px;font-weight:600;">JSON</span></div>';

    box.querySelector('#vx-pref-nick').value = p.nickname || '';
    box.querySelector('#vx-pref-int').checked = p.interruptLive !== false;
    box.querySelector('#vx-pref-cap').checked = p.liveCaptions !== false;
    box.querySelector('#vx-pref-hook').checked = p.reverseHook !== false;

    const persist = () => savePrefs({
      ...loadPrefs(),
      nickname: box.querySelector('#vx-pref-nick').value.trim(),
      tone: box.querySelector('#vx-pref-tone').value,
      interruptLive: box.querySelector('#vx-pref-int').checked,
      liveCaptions: box.querySelector('#vx-pref-cap').checked,
      reverseHook: box.querySelector('#vx-pref-hook').checked,
    });
    box.querySelectorAll('input,select').forEach(el => el.addEventListener('change', persist));
    box.querySelector('#vx-pref-exp').onclick = exportAllChats;
    box.querySelector('#vx-open-vault').onclick = () => {
      if (window.VexelVault && window.VexelVault.open) window.VexelVault.open();
    };
    return box;
  }

  function tryInject() {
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
  setInterval(tryInject, 500);
})();
