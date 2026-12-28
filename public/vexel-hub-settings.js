(function () {
  const PREF_KEY = 'vexel_prefs';
  const loadPrefs = () => {
    try { return JSON.parse(localStorage.getItem(PREF_KEY) || '{}'); } catch { return {}; }
  };
  const savePrefs = (p) => localStorage.setItem(PREF_KEY, JSON.stringify(p));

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
    box.style.cssText = 'margin-top:14px;padding:12px 14px;border-radius:14px;background:rgba(16,16,30,0.85);border:1px solid rgba(167,139,250,0.35);color:#fff;font-size:12.5px;';
    box.innerHTML =
      '<div style="font-weight:700;margin-bottom:8px;color:#c4b5fd;">Vexel Personalize & Controls</div>' +
      '<label style="display:block;font-size:11px;color:#a78bfa;margin-bottom:3px;">Nickname</label>' +
      '<input id="vx-pref-nick" placeholder="How should Vexel call you?" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid #4c3582;background:#1a1233;color:#fff;margin-bottom:8px;">' +
      '<label style="display:block;font-size:11px;color:#a78bfa;margin-bottom:3px;">Style & Tone</label>' +
      '<select id="vx-pref-tone" style="width:100%;padding:8px 10px;border-radius:10px;border:1px solid #4c3582;background:#1a1233;color:#fff;margin-bottom:8px;">' +
        ['Default', 'Concise', 'Friendly', 'Exam Coach', 'Senior Coder', 'Witty Savage Friend']
          .map(t => '<option ' + ((p.tone || 'Default') === t ? 'selected' : '') + '>' + t + '</option>').join('') +
      '</select>' +
      '<label style="display:flex;justify-content:space-between;align-items:center;margin:6px 0;"><span>Interrupt Live responses</span><input type="checkbox" id="vx-pref-int"></label>' +
      '<label style="display:flex;justify-content:space-between;align-items:center;margin:6px 0;"><span>Show Live captions</span><input type="checkbox" id="vx-pref-cap"></label>' +
      '<label style="display:flex;justify-content:space-between;align-items:center;margin:6px 0;"><span>Notifications & tips</span><input type="checkbox" id="vx-pref-notif"></label>' +
      '<label style="display:flex;justify-content:space-between;align-items:center;margin:6px 0;"><span>Follow-up curiosity hook</span><input type="checkbox" id="vx-pref-hook"></label>' +
      '<button type="button" id="vx-open-vault" style="width:100%;margin-top:10px;padding:10px;border-radius:12px;border:1px solid rgba(196,181,253,.45);background:linear-gradient(120deg,rgba(124,58,237,.35),rgba(236,72,153,.28));color:#fff;font-weight:700;font-size:12.5px;cursor:pointer;">Open Vault & Arcade (Daily Drop, Aura, Games)</button>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,.1);">' +
        '<span style="font-size:11px;color:#c4b5fd;">Local storage: ' + getStorageKB() + ' KB</span>' +
        '<button type="button" id="vx-pref-exp" style="padding:6px 10px;border-radius:8px;border:1px solid #6d28d9;background:rgba(124,58,237,.25);color:#fff;font-size:11px;font-weight:600;cursor:pointer;">Export JSON</button>' +
      '</div>';

    box.querySelector('#vx-pref-nick').value = p.nickname || '';
    box.querySelector('#vx-pref-int').checked = p.interruptLive !== false;
    box.querySelector('#vx-pref-cap').checked = p.liveCaptions !== false;
    box.querySelector('#vx-pref-notif').checked = p.notifications !== false;
    box.querySelector('#vx-pref-hook').checked = p.reverseHook !== false;

    const persist = () => savePrefs({
      ...loadPrefs(),
      nickname: box.querySelector('#vx-pref-nick').value.trim(),
      tone: box.querySelector('#vx-pref-tone').value,
      interruptLive: box.querySelector('#vx-pref-int').checked,
      liveCaptions: box.querySelector('#vx-pref-cap').checked,
      notifications: box.querySelector('#vx-pref-notif').checked,
      reverseHook: box.querySelector('#vx-pref-hook').checked,
    });
    box.querySelectorAll('input,select').forEach(el => el.addEventListener('change', persist));
    box.querySelector('#vx-pref-exp').onclick = exportAllChats;
    box.querySelector('#vx-open-vault').onclick = () => {
      if (window.VexelVault && window.VexelVault.open) window.VexelVault.open();
      else alert('Vault loading — try again in a second.');
    };
    return box;
  }

  function tryInject() {
    if (document.getElementById('vx-hub-panel')) return;
    // Anchor directly inside the Personalize pane by finding "Custom Instructions"
    const labels = Array.from(document.querySelectorAll('label, div, h3, h4, p'));
    const anchor = labels.find(el =>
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
