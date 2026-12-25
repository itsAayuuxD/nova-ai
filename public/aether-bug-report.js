(() => {
  'use strict';
  if (window.__aetherBugReportLoaded) return;
  window.__aetherBugReportLoaded = true;

  const style = document.createElement('style');
  style.textContent = `
    #ae-bug-modal {
      position: fixed;
      inset: 0;
      z-index: 99999;
      background: rgba(5, 4, 14, 0.8);
      backdrop-filter: blur(10px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 18px;
    }
    #ae-bug-modal.open { display: flex; }
    .ae-bug-card {
      width: 100%;
      max-width: 400px;
      background: #120d26;
      border: 1px solid rgba(167, 139, 250, 0.34);
      border-radius: 20px;
      padding: 18px;
      color: #f5f3ff;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
    }
    .ae-bug-card h3 {
      margin: 0 0 6px;
      font-size: 16px;
      font-weight: 600;
    }
    .ae-bug-card p {
      margin: 0 0 12px;
      font-size: 12.5px;
      color: rgba(226, 222, 248, 0.68);
    }
    .ae-bug-text {
      width: 100%;
      min-height: 104px;
      border-radius: 12px;
      border: 1px solid rgba(167, 139, 250, 0.28);
      background: rgba(255, 255, 255, 0.04);
      color: #f5f3ff;
      padding: 10px 12px;
      font-family: inherit;
      font-size: 14px;
      outline: none;
      resize: vertical;
    }
    .ae-bug-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 12px;
    }
    .ae-bug-btn {
      height: 36px;
      padding: 0 16px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(255, 255, 255, 0.06);
      color: #f5f3ff;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }
    .ae-bug-btn.primary {
      border: none;
      background: linear-gradient(135deg, #a855f7, #6366f1);
      box-shadow: 0 0 16px rgba(168, 85, 247, 0.4);
    }
    .ae-bug-status {
      font-size: 12px;
      color: #c4b5fd;
      margin-top: 8px;
      min-height: 16px;
    }
    .ae-err-bar {
      display: flex;
      gap: 8px;
      margin-top: 8px;
    }
  `;
  document.head.appendChild(style);

  const modal = document.createElement('div');
  modal.id = 'ae-bug-modal';
  modal.innerHTML = `
    <div class="ae-bug-card">
      <h3>Report a Bug</h3>
      <p>Describe what happened. Device info and time attach automatically so we can fix it fast.</p>
      <textarea class="ae-bug-text" id="ae-bug-input" placeholder="Example: Voice stopped listening after 2 replies..."></textarea>
      <div class="ae-bug-status" id="ae-bug-status"></div>
      <div class="ae-bug-actions">
        <button type="button" class="ae-bug-btn" id="ae-bug-cancel">Cancel</button>
        <button type="button" class="ae-bug-btn primary" id="ae-bug-submit">Submit</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const openModal = (prefill = '') => {
    const inp = document.getElementById('ae-bug-input');
    const st = document.getElementById('ae-bug-status');
    inp.value = prefill;
    st.textContent = '';
    modal.classList.add('open');
    setTimeout(() => inp.focus(), 60);
  };

  document.getElementById('ae-bug-cancel').onclick = () => modal.classList.remove('open');
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });

  document.getElementById('ae-bug-submit').onclick = async () => {
    const msg = document.getElementById('ae-bug-input').value.trim();
    const st = document.getElementById('ae-bug-status');
    const btn = document.getElementById('ae-bug-submit');
    if (!msg) { st.textContent = 'Please type a short description first.'; return; }
    btn.disabled = true;
    st.textContent = 'Sending...';
    try {
      const r = await fetch('/api/report-bug', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: msg,
          device_info: `${navigator.userAgent} | ${window.innerWidth}x${window.innerHeight}`,
          page_url: window.location.href
        })
      });
      const j = await r.json().catch(() => ({}));
      if (j.ok) {
        st.textContent = 'Sent! Thanks for helping improve Aether.';
        setTimeout(() => { modal.classList.remove('open'); btn.disabled = false; }, 900);
      } else {
        st.textContent = j.error || 'Could not send right now.';
        btn.disabled = false;
      }
    } catch (_) {
      st.textContent = 'Network issue — please try again in a moment.';
      btn.disabled = false;
    }
  };

  // Inject "Report Bug" right below Settings in left sidebar
  const injectSidebarBtn = () => {
    if (document.getElementById('ae-report-bug-btn')) return;
    const settingsBtn = document.getElementById('openSettingsSidebarBtn');
    if (!settingsBtn || !settingsBtn.parentNode) return;
    const b = document.createElement('button');
    b.id = 'ae-report-bug-btn';
    b.type = 'button';
    b.className = settingsBtn.className || 'sidebar-footer-btn';
    b.textContent = 'Report Bug';
    b.onclick = () => openModal();
    settingsBtn.insertAdjacentElement('afterend', b);
  };

  // Add subtle "Report / Retry" bar under any failed message
  const markErrors = () => {
    const list = document.getElementById('messagesList');
    if (!list) return;
    list.querySelectorAll('.message, .msg, [data-role="assistant"]').forEach((m) => {
      if (m.querySelector('.ae-err-bar')) return;
      const t = (m.textContent || '').toLowerCase();
      if (!t.includes('network error') && !t.includes('temporarily busy')) return;
      const bar = document.createElement('div');
      bar.className = 'ae-err-bar';
      const rep = document.createElement('button');
      rep.type = 'button';
      rep.className = 'ae-bug-btn';
      rep.textContent = 'Report';
      rep.onclick = () => openModal('Failed AI reply: ' + (m.textContent || '').slice(0, 140));
      const ret = document.createElement('button');
      ret.type = 'button';
      ret.className = 'ae-bug-btn';
      ret.textContent = 'Retry';
      ret.onclick = () => {
        const regen = m.querySelector('[aria-label*="Regenerate"], button[title*="Regenerate"]');
        if (regen) regen.click();
        else openModal('Retried failed reply');
      };
      bar.append(rep, ret);
      m.appendChild(bar);
    });
  };

  setInterval(() => { injectSidebarBtn(); markErrors(); }, 700);
  injectSidebarBtn();
})();
