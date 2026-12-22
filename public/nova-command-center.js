(() => {
  const actions = [
    ['Explain anything', 'Explain this topic clearly, step by step, with examples.'],
    ['Write code', 'Help me write clean, production-quality code for: '],
    ['Debug code', 'Find the bugs in this code, explain why they happen, and fix them: '],
    ['Study mode', 'Act as my study tutor. Teach me this topic step by step: '],
    ['Brainstorm', 'Give me original, creative ideas for: '],
    ['Summarize', 'Summarize the following into clear, useful points: '],
    ['Compare', 'Compare these options with advantages, disadvantages, and a recommendation: '],
    ['Improve writing', 'Rewrite this to make it clearer and more professional: ']
  ];

  const style = document.createElement('style');
  style.textContent = `
    #novaCommandOverlay{position:fixed;inset:0;z-index:99999;background:#050610b8;backdrop-filter:blur(12px);display:none;align-items:flex-start;justify-content:center;padding:12vh 16px 20px}
    #novaCommandOverlay.open{display:flex}
    .nova-command-box{width:min(580px,100%);max-height:76vh;overflow:auto;background:var(--bg-surface-solid,#181c2b);border:1px solid var(--border-strong,rgba(255,255,255,.15));border-radius:22px;box-shadow:0 28px 100px #0009;padding:18px;animation:novaCommandIn .2s ease}
    @keyframes novaCommandIn{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}
    .nova-command-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
    .nova-command-head strong{font-size:1.05rem}
    .nova-command-head small{color:var(--text-muted)}
    #novaCommandSearch{width:100%;padding:14px 15px;border:1px solid var(--border-strong);border-radius:13px;background:var(--bg-app);color:var(--text-primary);font:inherit;outline:none}
    #novaCommandSearch:focus{border-color:var(--accent-purple);box-shadow:0 0 0 3px #6d5df622}
    .nova-command-label{font-size:.72rem;font-weight:700;letter-spacing:.1em;color:var(--text-muted);margin:18px 2px 9px}
    .nova-command-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
    .nova-command-item{border:1px solid var(--border-subtle);background:var(--bg-surface);color:var(--text-primary);border-radius:13px;padding:13px;text-align:left;font:inherit;cursor:pointer;transition:.18s}
    .nova-command-item:hover{border-color:var(--accent-purple);background:var(--bg-hover);transform:translateY(-2px)}
    .nova-command-item b{display:block;font-size:.88rem}
    .nova-command-item span{display:block;color:var(--text-muted);font-size:.75rem;margin-top:3px}
    #novaCommandClose{border:0;background:var(--bg-hover);color:var(--text-primary);border-radius:9px;padding:7px 11px;cursor:pointer}
    #novaCommandTrigger{border:1px solid var(--border-subtle);background:var(--bg-hover);color:var(--text-primary);border-radius:10px;padding:7px 11px;font:inherit;font-size:.8rem;cursor:pointer}
    @media(max-width:520px){#novaCommandOverlay{padding:9vh 10px 12px}.nova-command-box{padding:14px;border-radius:18px}.nova-command-grid{gap:7px}.nova-command-item{padding:11px 9px}}
  `;
  document.head.appendChild(style);

  function init() {
    if (document.getElementById('novaCommandOverlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'novaCommandOverlay';
    overlay.innerHTML = `
      <section class="nova-command-box" role="dialog" aria-modal="true" aria-label="Aether Command Center">
        <div class="nova-command-head">
          <div><strong>✦ Aether Command Center</strong><br><small>Quick actions for your workflow</small></div>
          <button id="novaCommandClose" type="button">ESC ✕</button>
        </div>
        <input id="novaCommandSearch" placeholder="Search actions..." autocomplete="off">
        <div class="nova-command-label">QUICK ACTIONS</div>
        <div id="novaCommandActions" class="nova-command-grid"></div>
        <div class="nova-command-label">TOOLS</div>
        <div class="nova-command-grid" id="novaCommandTools"></div>
      </section>`;
    document.body.appendChild(overlay);

    const actionsBox = overlay.querySelector('#novaCommandActions');
    const toolsBox = overlay.querySelector('#novaCommandTools');

    function addAction(name, prompt) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'nova-command-item';
      button.dataset.search = name.toLowerCase();
      const title = document.createElement('b');
      title.textContent = name;
      const detail = document.createElement('span');
      detail.textContent = 'Start with Aether';
      button.append(title, detail);
      button.addEventListener('click', () => {
        const input = document.getElementById('messageInput');
        if (!input) return;
        input.value = prompt;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        close();
        input.focus();
      });
      actionsBox.appendChild(button);
    }

    actions.forEach(([name, prompt]) => addAction(name, prompt));

    [
      ['New conversation', 'newChatBtn'],
      ['Open settings', 'openSettingsBtn'],
      ['Attach image', 'attachBtn'],
      ['Voice input', 'voiceBtn']
    ].forEach(([name, id]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'nova-command-item';
      button.innerHTML = `<b>${name}</b><span>Open existing tool</span>`;
      button.addEventListener('click', () => {
        close();
        document.getElementById(id)?.click();
      });
      toolsBox.appendChild(button);
    });

    function open() {
      overlay.classList.add('open');
      const search = overlay.querySelector('#novaCommandSearch');
      search.value = '';
      filter('');
      setTimeout(() => search.focus(), 50);
    }
    function close() {
      overlay.classList.remove('open');
    }
    function filter(value) {
      const q = value.toLowerCase();
      overlay.querySelectorAll('.nova-command-item').forEach(item => {
        item.hidden = !item.textContent.toLowerCase().includes(q);
      });
    }

    overlay.querySelector('#novaCommandClose').addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    overlay.querySelector('#novaCommandSearch').addEventListener('input', e => filter(e.target.value));

    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open();
      }
      if (e.key === 'Escape') close();
    });

    const right = document.querySelector('.topbar-right');
    if (right) {
      const trigger = document.createElement('button');
      trigger.id = 'novaCommandTrigger';
      trigger.type = 'button';
      trigger.textContent = '✦ Tools';
      trigger.addEventListener('click', open);
      right.prepend(trigger);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
