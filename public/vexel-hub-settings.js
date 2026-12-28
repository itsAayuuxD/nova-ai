(function () {
  const PREF_KEY = 'vexel_prefs';
  const loadPrefs = () => {
    try { return JSON.parse(localStorage.getItem(PREF_KEY) || '{}'); }
    catch { return {}; }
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
    if (window.VexelMagic) window.VexelMagic.toast('Backup exported!');
  }

  function injectUnifiedSettings() {
    const tabs = Array.from(document.querySelectorAll('button, [role="tab"]'));
    const persTab = tabs.find(el => /^personalize$/i.test((el.textContent || '').trim()));
    if (!persTab || persTab.__vxHubBound) return;
    persTab.__vxHubBound = true;

    persTab.addEventListener('click', () => {
      setTimeout(() => {
        if (document.getElementById('vx-hub-panel')) return;
        const pane = document.querySelector('#tab-personalize, [data-tab="personalize"], .settings-pane.active, .tab-content.active')
          || persTab.closest('div')?.parentElement;
        if (!pane) return;
        const p = loadPrefs();
        const box = document.createElement('div');
        box.id = 'vx-hub-panel';
        box.style.cssText = 'margin:12px 0;padding:12px 14px;border-radius:14px;background:rgba(15,10,32,0.75);border:1px solid rgba(167,139,250,0.3);color:#f3efff;font-family:system-ui,-apple-system,sans-serif;font-size:12.5px;';
        box.innerHTML =
          '<div style="font-weight:700;margin-bottom:8px;color:#e9d5ff">Personality & Preferences</div>' +
          '<label style="display:block;font-size:11px;color:#a78bfa;margin-bottom:3px">Nickname</label>' +
          '<input id="vx-pref-nick" placeholder="How should Vexel call you?" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;background:#1a1233;border:1px solid #4c3582;color:#fff;margin-bottom:8px">' +
          '<label style="display:block;font-size:11px;color:#a78bfa;margin-bottom:3px">Style & Tone</label>' +
          '<select id="vx-pref-tone" style="width:100%;padding:8px 10px;border-radius:10px;background:#1a1233;border:1px solid #4c3582;color:#fff;margin-bottom:8px">' +
          ['Default','Concise','Friendly','Exam Coach','Senior Coder','Witty Savage Friend'].map(t => '<option' + (t===(p.tone||'Default')?' selected':'') + '>' + t + '</option>').join('') +
          '</select>' +
          '<label style="display:block;font-size:11px;color:#a78bfa;margin-bottom:3px">Custom Instructions</label>' +
          '<textarea id="vx-pref-ci" rows="2" placeholder="Anything else Vexel should remember..." style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;background:#1a1233;border:1px solid #4c3582;color:#fff;margin-bottom:8px"></textarea>' +
          '<label style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span>Interrupt Live responses</span><input type="checkbox" id="vx-pref-int"></label>' +
          '<label style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span>Show Live captions</span><input type="checkbox" id="vx-pref-cap"></label>' +
          '<label style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span>Notifications & tips</span><input type="checkbox" id="vx-pref-notif"></label>' +
          '<label style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span>Follow-up curiosity hook</span><input type="checkbox" id="vx-pref-hook"></label>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,255,255,.1)">' +
          '<span style="font-size:11px;color:#94a3b8">Local storage: ' + getStorageKB() + ' KB</span>' +
          '<button type="button" id="vx-pref-exp" style="padding:5px 10px;border-radius:999px;border:1px solid #6d28d9;background:rgba(124,58,237,.25);color:#e9d5ff;font-size:11px;font-weight:600;cursor:pointer">Export Data</button>' +
          '</div>';
        pane.appendChild(box);

        box.querySelector('#vx-pref-nick').value = p.nickname || '';
        box.querySelector('#vx-pref-ci').value = p.customInstr || '';
        box.querySelector('#vx-pref-int').checked = p.interruptLive !== false;
        box.querySelector('#vx-pref-cap').checked = p.liveCaptions !== false;
        box.querySelector('#vx-pref-notif').checked = p.notifications !== false;
        box.querySelector('#vx-pref-hook').checked = p.reverseHook !== false;

        const persist = () => {
          savePrefs({
            nickname: box.querySelector('#vx-pref-nick').value.trim(),
            tone: box.querySelector('#vx-pref-tone').value,
            customInstr: box.querySelector('#vx-pref-ci').value.trim(),
            interruptLive: box.querySelector('#vx-pref-int').checked,
            liveCaptions: box.querySelector('#vx-pref-cap').checked,
            notifications: box.querySelector('#vx-pref-notif').checked,
            reverseHook: box.querySelector('#vx-pref-hook').checked
          });
        };
        box.querySelectorAll('input,select,textarea').forEach(el => el.addEventListener('change', persist));
        box.querySelector('#vx-pref-exp').onclick = exportAllChats;
      }, 150);
    });
  }

  window.VexelPrefs = { load: loadPrefs, exportAll: exportAllChats };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectUnifiedSettings);
  else injectUnifiedSettings();
})();
