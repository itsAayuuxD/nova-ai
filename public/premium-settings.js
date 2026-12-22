(() => {
  'use strict';

  function upgradeSettings() {
    const modal = document.getElementById('settingsModal');
    const card = modal?.querySelector('.modal-card');
    const body = modal?.querySelector('.modal-body');
    const header = modal?.querySelector('.modal-header');
    if (!modal || !card || !body || !header || card.dataset.novaPro === '1') return;
    card.dataset.novaPro = '1';
    modal.classList.add('nova-pro-modal');

    // Collect existing field groups without deleting any IDs script.js depends on
    const groups = Array.from(body.querySelectorAll('.field-group'));
    const statusBox = document.getElementById('serverStatusBox');

    const modelGroup = groups[0] || null;
    const tempGroup = groups[1] || null;
    const sysGroup = groups[2] || null;

    // Build tabbed nav bar
    const tabsBar = document.createElement('div');
    tabsBar.className = 'nova-st-tabs';
    tabsBar.setAttribute('role', 'tablist');
    const tabDefs = [
      { id: 'general', label: 'General' },
      { id: 'personal', label: 'Personalize' },
      { id: 'data', label: 'Data' },
      { id: 'about', label: 'About' }
    ];
    tabsBar.innerHTML = tabDefs.map((t, i) =>
      `<button type="button" class="nova-st-tab${i === 0 ? ' active' : ''}" data-tab="${t.id}">${t.label}</button>`
    ).join('');

    // Build panels
    const pGeneral = document.createElement('div');
    pGeneral.className = 'nova-st-panel active';
    pGeneral.dataset.panel = 'general';

    // Appearance switcher inside General
    const themeRow = document.createElement('div');
    themeRow.className = 'nova-st-card-row';
    themeRow.innerHTML = `
      <div>
        <div class="nova-st-label">Appearance</div>
        <div class="nova-st-sub">OLED Dark or crisp Light theme</div>
      </div>
      <div class="nova-seg">
        <button type="button" class="nova-seg-btn" data-theme-set="dark">Dark</button>
        <button type="button" class="nova-seg-btn" data-theme-set="light">Light</button>
      </div>
    `;
    pGeneral.appendChild(themeRow);
    if (modelGroup) pGeneral.appendChild(modelGroup);

    if (tempGroup) {
      const presets = document.createElement('div');
      presets.className = 'nova-st-presets';
      presets.innerHTML = `
        <button type="button" class="nova-preset" data-temp="0.2">Precise (0.2)</button>
        <button type="button" class="nova-preset" data-temp="0.7">Balanced (0.7)</button>
        <button type="button" class="nova-preset" data-temp="1.2">Creative (1.2)</button>
      `;
      presets.addEventListener('click', (e) => {
        const b = e.target.closest('[data-temp]');
        if (!b) return;
        const rng = document.getElementById('temperatureRange');
        const val = document.getElementById('temperatureValue');
        if (rng) {
          rng.value = b.dataset.temp;
          rng.dispatchEvent(new Event('input', { bubbles: true }));
        }
        if (val) val.textContent = b.dataset.temp;
      });
      tempGroup.appendChild(presets);
      pGeneral.appendChild(tempGroup);
    }

    // Personalize panel
    const pPersonal = document.createElement('div');
    pPersonal.className = 'nova-st-panel';
    pPersonal.dataset.panel = 'personal';
    if (sysGroup) {
      const chips = document.createElement('div');
      chips.className = 'nova-st-presets';
      chips.style.marginTop = '8px';
      const snippets = [
        { label: 'Short & crisp', text: 'Keep answers concise, clear, and straight to the point.' },
        { label: 'Like I\'m 15', text: 'Explain topics simply with everyday examples.' },
        { label: 'Bullet points', text: 'Prefer clean bullet points for structured answers.' },
        { label: 'Step-by-step', text: 'Always break down solutions step by step.' }
      ];
      for (const sn of snippets) {
        const c = document.createElement('button');
        c.type = 'button';
        c.className = 'nova-preset';
        c.textContent = `+ ${sn.label}`;
        c.addEventListener('click', () => {
          const inp = document.getElementById('systemPromptInput');
          if (!inp) return;
          const cur = inp.value.trim();
          if (!cur.includes(sn.text)) {
            inp.value = cur ? `${cur}\n${sn.text}` : sn.text;
          }
        });
        chips.appendChild(c);
      }
      sysGroup.appendChild(chips);
      pPersonal.appendChild(sysGroup);
    }

    // Data & Server panel
    const pData = document.createElement('div');
    pData.className = 'nova-st-panel';
    pData.dataset.panel = 'data';

    const statsCard = document.createElement('div');
    statsCard.className = 'nova-st-card-row';
    statsCard.innerHTML = `
      <div>
        <div class="nova-st-label">Saved Conversations</div>
        <div class="nova-st-sub" id="novaChatCount">Counting…</div>
      </div>
      <button type="button" class="nova-preset" id="novaBackupJsonBtn">Backup .json</button>
    `;
    pData.appendChild(statsCard);
    if (statusBox) pData.appendChild(statusBox);

    // About panel
    const pAbout = document.createElement('div');
    pAbout.className = 'nova-st-panel';
    pAbout.dataset.panel = 'about';
    pAbout.innerHTML = `
      <div class="nova-about-card">
        <div class="nova-about-logo">N</div>
        <div>
          <div class="nova-about-title">Aether AI by Aayuxd</div>
          <div class="nova-st-sub">Powered by Google Gemini &amp; Groq Turbo · Firebase Cloud Sync</div>
        </div>
      </div>
      <a class="nova-about-link" href="/website.html" target="_blank" rel="noopener">Open Official Showcase Website →</a>
    `;

    // Clear body and attach tabbed layout
    body.innerHTML = '';
    body.append(pGeneral, pPersonal, pData, pAbout);
    header.parentNode.insertBefore(tabsBar, body);

    // Theme button sync
    const syncThemeButtons = () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'dark';
      themeRow.querySelectorAll('[data-theme-set]').forEach((b) => {
        b.classList.toggle('active', b.dataset.themeSet === cur);
      });
    };
    themeRow.addEventListener('click', (e) => {
      const b = e.target.closest('[data-theme-set]');
      if (!b) return;
      if (typeof applyTheme === 'function') applyTheme(b.dataset.themeSet);
      else document.documentElement.setAttribute('data-theme', b.dataset.themeSet);
      syncThemeButtons();
    });

    // Tab switching
    tabsBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.nova-st-tab');
      if (!btn) return;
      const target = btn.dataset.tab;
      tabsBar.querySelectorAll('.nova-st-tab').forEach((t) => t.classList.toggle('active', t === btn));
      body.querySelectorAll('.nova-st-panel').forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      if (target === 'data') updateStats();
      if (target === 'general') syncThemeButtons();
    });

    function updateStats() {
      const el = document.getElementById('novaChatCount');
      if (!el) return;
      try {
        const arr = JSON.parse(localStorage.getItem('nova_ai_conversations_v1') || '[]');
        const msgCount = arr.reduce((s, c) => s + (Array.isArray(c.messages) ? c.messages.length : 0), 0);
        el.textContent = `${arr.length} chat(s) · ${msgCount} message(s)`;
      } catch {
        el.textContent = '0 chats';
      }
    }

    pData.querySelector('#novaBackupJsonBtn')?.addEventListener('click', () => {
      try {
        const raw = localStorage.getItem('nova_ai_conversations_v1') || '[]';
        const blob = new Blob([raw], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nova-ai-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch {}
    });

    // Refresh stats & theme whenever modal opens
    const obs = new MutationObserver(() => {
      if (!modal.classList.contains('hidden')) {
        syncThemeButtons();
        updateStats();
      }
    });
    obs.observe(modal, { attributes: true, attributeFilter: ['class'] });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(upgradeSettings, 120));
  } else {
    setTimeout(upgradeSettings, 120);
  }
})();
