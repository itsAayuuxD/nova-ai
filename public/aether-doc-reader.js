/* Aether Doc Reader v1 — Client-side text/code/data file reader (₹0, zero deps) */
(function () {
  if (window.__aeDocReaderLoaded) return;
  window.__aeDocReaderLoaded = true;

  const MAX_FILES = 3;
  const MAX_PER_FILE = 12000;
  const MAX_TOTAL = 20000;
  const ACCEPT_EXT = '.txt,.md,.js,.mjs,.cjs,.ts,.jsx,.tsx,.py,.java,.c,.cpp,.h,.cs,.go,.rs,.php,.rb,.html,.htm,.css,.json,.csv,.tsv,.sql,.xml,.yaml,.yml,.sh,.log,.ini,.toml';

  const staged = []; // { name, ext, size, text, truncated }

  const style = document.createElement('style');
  style.textContent = `
    #ae-doc-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      border-radius: 10px;
      border: 1px solid rgba(167, 139, 250, 0.25);
      background: rgba(139, 92, 246, 0.10);
      color: #ddd6fe;
      cursor: pointer;
      transition: background 0.18s ease, border-color 0.18s ease, transform 0.15s ease;
      padding: 0;
      flex-shrink: 0;
    }
    #ae-doc-btn:hover {
      background: rgba(139, 92, 246, 0.22);
      border-color: rgba(167, 139, 250, 0.55);
      transform: translateY(-1px);
    }
    #ae-doc-chips {
      display: none;
      flex-wrap: wrap;
      gap: 6px;
      padding: 8px 10px 2px 10px;
    }
    #ae-doc-chips.has-files {
      display: flex;
    }
    .ae-doc-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      max-width: 100%;
      padding: 5px 10px;
      border-radius: 999px;
      background: rgba(139, 92, 246, 0.16);
      border: 1px solid rgba(167, 139, 250, 0.35);
      color: #ede9fe;
      font-size: 12px;
      line-height: 1.2;
      font-family: inherit;
    }
    .ae-doc-chip-name {
      max-width: 160px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-weight: 500;
    }
    .ae-doc-chip-meta {
      color: rgba(221, 214, 254, 0.72);
      font-size: 11px;
    }
    .ae-doc-chip-x {
      border: none;
      background: transparent;
      color: rgba(237, 233, 254, 0.75);
      cursor: pointer;
      padding: 0 2px;
      font-size: 14px;
      line-height: 1;
    }
    .ae-doc-chip-x:hover {
      color: #ffffff;
    }
    #chatForm.ae-doc-drag {
      outline: 1.5px dashed rgba(167, 139, 250, 0.85) !important;
      outline-offset: 2px;
      background: rgba(139, 92, 246, 0.08) !important;
    }
  `;
  document.head.appendChild(style);

  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.id = 'aeDocInput';
  fileInput.multiple = true;
  fileInput.accept = ACCEPT_EXT;
  fileInput.style.display = 'none';
  document.body.appendChild(fileInput);

  function fmtSize(chars) {
    if (chars < 1000) return chars + 'c';
    return (chars / 1000).toFixed(1) + 'k';
  }

  function getChipStrip() {
    let strip = document.getElementById('ae-doc-chips');
    if (strip) return strip;
    const form = document.getElementById('chatForm');
    if (!form) return null;
    strip = document.createElement('div');
    strip.id = 'ae-doc-chips';
    const input = document.getElementById('messageInput');
    if (input && input.parentNode === form) {
      form.insertBefore(strip, input);
    } else {
      form.prepend(strip);
    }
    return strip;
  }

  function renderChips() {
    const strip = getChipStrip();
    if (!strip) return;
    strip.innerHTML = '';
    strip.classList.toggle('has-files', staged.length > 0);
    staged.forEach((doc, idx) => {
      const chip = document.createElement('span');
      chip.className = 'ae-doc-chip';
      chip.title = doc.truncated ? doc.name + ' (trimmed to fit context)' : doc.name;

      const name = document.createElement('span');
      name.className = 'ae-doc-chip-name';
      name.textContent = doc.name;

      const meta = document.createElement('span');
      meta.className = 'ae-doc-chip-meta';
      meta.textContent = fmtSize(doc.text.length) + (doc.truncated ? '+' : '');

      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'ae-doc-chip-x';
      rm.setAttribute('aria-label', 'Remove ' + doc.name);
      rm.textContent = '×';
      rm.addEventListener('click', () => {
        staged.splice(idx, 1);
        renderChips();
      });

      chip.appendChild(name);
      chip.appendChild(meta);
      chip.appendChild(rm);
      strip.appendChild(chip);
    });

    const msgInput = document.getElementById('messageInput');
    if (msgInput && staged.length > 0 && !msgInput.value.trim()) {
      msgInput.placeholder = 'Ask about attached file(s)...';
    }
  }

  async function addFiles(fileList) {
    const files = Array.from(fileList || []);
    for (const file of files) {
      if (staged.length >= MAX_FILES) break;
      const ext = (file.name.split('.').pop() || 'txt').toLowerCase();
      if (file.type && file.type.startsWith('image/')) continue;
      try {
        const raw = await file.text();
        if (!raw) continue;
        const used = staged.reduce((s, d) => s + d.text.length, 0);
        const budget = Math.min(MAX_PER_FILE, Math.max(500, MAX_TOTAL - used));
        const truncated = raw.length > budget;
        staged.push({
          name: file.name,
          ext: ext,
          size: raw.length,
          text: truncated ? raw.slice(0, budget) : raw,
          truncated: truncated
        });
      } catch (_) {}
    }
    renderChips();
  }

  fileInput.addEventListener('change', (e) => {
    addFiles(e.target.files);
    fileInput.value = '';
  });

  function mountUI() {
    const tools = document.querySelector('.composer-tools-left');
    if (tools && !document.getElementById('ae-doc-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'ae-doc-btn';
      btn.title = 'Attach code or text file';
      btn.setAttribute('aria-label', 'Attach code or text file');
      btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>';
      btn.addEventListener('click', () => fileInput.click());
      const attachBtn = document.getElementById('attachBtn');
      if (attachBtn && attachBtn.parentNode === tools) {
        attachBtn.insertAdjacentElement('afterend', btn);
      } else {
        tools.appendChild(btn);
      }
    }

    const form = document.getElementById('chatForm');
    if (form && !form.__aeDropBound) {
      form.__aeDropBound = true;
      form.addEventListener('dragover', (e) => {
        if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) {
          e.preventDefault();
          form.classList.add('ae-doc-drag');
        }
      });
      form.addEventListener('dragleave', () => form.classList.remove('ae-doc-drag'));
      form.addEventListener('drop', (e) => {
        form.classList.remove('ae-doc-drag');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
          const nonImages = Array.from(e.dataTransfer.files).filter(f => !f.type.startsWith('image/'));
          if (nonImages.length) {
            e.preventDefault();
            addFiles(nonImages);
          }
        }
      });
    }
  }

  // Wrap fetch only when sending chat requests with staged docs
  const origFetch = window.fetch;
  if (typeof origFetch === 'function' && !origFetch.__aeDocWrapped) {
    const wrapped = function (resource, init) {
      try {
        if (staged.length > 0 && init && typeof init.body === 'string' && (!init.method || init.method.toUpperCase() === 'POST')) {
          const url = typeof resource === 'string' ? resource : (resource && resource.url) || '';
          if (url.includes('/api/')) {
            const payload = JSON.parse(init.body);
            if (payload && typeof payload.message === 'string') {
              const bundle = staged.map(d => {
                const note = d.truncated ? ' [truncated to fit context]' : '';
                return 'Attached file: ' + d.name + note + '\n```' + d.ext + '\n' + d.text + '\n```';
              }).join('\n\n');
              payload.message = bundle + '\n\nUser request:\n' + (payload.message.trim() || 'Summarize and analyze the attached file(s).');
              init = Object.assign({}, init, { body: JSON.stringify(payload) });
              staged.length = 0;
              renderChips();
            }
          }
        }
      } catch (_) {}
      return origFetch.call(this, resource, init);
    };
    wrapped.__aeDocWrapped = true;
    window.fetch = wrapped;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountUI);
  } else {
    mountUI();
  }
  const mo = new MutationObserver(mountUI);
  mo.observe(document.documentElement, { childList: true, subtree: true });
})();
