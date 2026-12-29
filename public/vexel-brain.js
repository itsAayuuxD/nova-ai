(function () {
  const IMG_ENDPOINT = '/api/image';

  const st = document.createElement('style');
  st.textContent =
    '.vx-inline-img-wrap{margin:10px 0;border-radius:12px;overflow:hidden;border:1px solid rgba(167,139,250,.28);background:rgba(16,16,30,.6);max-width:100%;}' +
    '.vx-inline-img-wrap img{display:block;width:100%;max-height:280px;object-fit:cover;}' +
    '.vx-inline-cap{padding:6px 10px;font:500 11px system-ui,-apple-system,sans-serif;color:#c4b5fd;}' +
    '.vx-combo-strip{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;padding-top:6px;border-top:1px solid rgba(255,255,255,.07);}' +
    '.vx-combo-btn{padding:4px 9px;border-radius:999px;border:1px solid rgba(167,139,250,.28);background:rgba(124,58,237,.14);color:#e9d5ff;font:600 11px system-ui,-apple-system,sans-serif;cursor:pointer;}' +
    '.vx-combo-btn:active{transform:scale(.96);}';
  document.head.appendChild(st);

  function buildDynamicInstructions() {
    const parts = [];
    try {
      const p = JSON.parse(localStorage.getItem('vexel_prefs') || '{}');
      if (p.nickname) parts.push('Address the user naturally as ' + p.nickname + '.');
      if (p.tone && p.tone !== 'Default') parts.push('Response tone/style: ' + p.tone + '.');
      if (p.customInstr) parts.push('User instructions: ' + p.customInstr);
      if (p.reverseHook !== false) {
        parts.push('Reverse Question Hook: For explanations or multi-step answers, end with ONE short, sharp, curiosity-sparking follow-up question tailored to what the user just asked. Skip this for tiny one-word answers or pure code.');
      }
      const sp = JSON.parse(localStorage.getItem('vexel_student_profile') || '{}');
      if (sp.class || sp.board) {
        parts.push('Student context: ' + [sp.class, sp.board].filter(Boolean).join(', ') + '. Tailor exam answers accordingly.');
      }
    } catch {}
    parts.push('Inline Visuals: When a user asks to explain a concrete visual topic (like anatomy, physics setup, architecture, geography, or a real object), you may place AT MOST ONE marker formatted exactly as [IMG: short clear visual prompt] on its own line inside your explanation. Do NOT use it for greetings, pure code, or simple math arithmetic.');
    return parts.join('\n');
  }

  const origFetch = window.fetch;
  window.fetch = function (input, init) {
    try {
      const url = typeof input === 'string' ? input : (input && input.url) || '';
      if (url.includes('/api/chat') && init && typeof init.body === 'string') {
        const body = JSON.parse(init.body);
        const extra = buildDynamicInstructions();
        if (extra) {
          body.systemInstruction = body.systemInstruction
            ? body.systemInstruction + '\n\n' + extra
            : extra;
          init = Object.assign({}, init, { body: JSON.stringify(body) });
        }
      }
    } catch {}
    return origFetch.call(this, input, init);
  };

  function sendQuickPrompt(text) {
    const inp = document.querySelector('#msg-input, textarea[placeholder], input[type="text"][placeholder*="Ask" i], textarea');
    if (!inp) return;
    inp.value = text;
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    const sendBtn = document.querySelector('#send-btn, button[type="submit"], button[aria-label*="send" i]');
    if (sendBtn && !sendBtn.disabled) sendBtn.click();
    else inp.focus();
  }

  const imgRe = /\[IMG:\s*([^\]]{5,160})\]/i;
  async function generateInlineImage(prompt, container) {
    container.innerHTML = '<div class="vx-inline-cap">Generating visual: ' + prompt.replace(/</g, '&lt;') + '…</div>';
    try {
      const r = await origFetch.call(window, IMG_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });
      if (!r.ok) throw new Error('img fail');
      const ct = r.headers.get('content-type') || '';
      let src = '';
      if (ct.includes('image/')) {
        src = URL.createObjectURL(await r.blob());
      } else {
        const j = await r.json();
        src = j.image || j.url || j.dataUrl || (j.b64 ? 'data:image/png;base64,' + j.b64 : '');
      }
      if (!src) throw new Error('no src');
      container.innerHTML = '<img alt="' + prompt.replace(/"/g, '') + '" src="' + src + '"><div class="vx-inline-cap">Visual example · ' + prompt.replace(/</g, '&lt;') + '</div>';
    } catch {
      container.remove();
    }
  }

  function scanMessages() {
    const bubbles = document.querySelectorAll('.assistant-msg, .ai-msg, .msg.assistant, .msg.ai, .bubble.ai, [data-role="assistant"]');
    const list = bubbles.length ? bubbles : document.querySelectorAll('.msg, .message, .bubble');
    for (let i = 0; i < list.length; i++) {
      const el = list[i];
      if (el.__vxBrainDone) continue;
      const txt = (el.textContent || '').trim();
      if (txt.length < 40) continue;

      const m = txt.match(imgRe);
      if (m) {
        el.innerHTML = el.innerHTML.replace(imgRe, '<div class="vx-inline-img-wrap" data-vx-img="1"></div>');
        const slot = el.querySelector('[data-vx-img="1"]');
        if (slot) generateInlineImage(m[1].trim(), slot);
      }

      if (txt.length >= 220 && !el.querySelector('.vx-combo-strip')) {
        const topic = txt.slice(0, 80).replace(/[\n\r]+/g, ' ').trim();
        const strip = document.createElement('div');
        strip.className = 'vx-combo-strip';
        strip.innerHTML =
          '<button class="vx-combo-btn" data-act="pdf" type="button">1-Page PDF</button>' +
          '<button class="vx-combo-btn" data-act="quiz" type="button">Quiz Me</button>' +
          '<button class="vx-combo-btn" data-act="simpler" type="button">Simpler</button>' +
          '<button class="vx-combo-btn" data-act="save" type="button">Save Vault</button>';
        strip.querySelector('[data-act="pdf"]').onclick = () => sendQuickPrompt('Make a clean 1-page formula/summary PDF sheet for: ' + topic);
        strip.querySelector('[data-act="quiz"]').onclick = () => sendQuickPrompt('Create a 5-question interactive MCQ quiz based on: ' + topic);
        strip.querySelector('[data-act="simpler"]').onclick = () => sendQuickPrompt('Explain that last answer much simpler in 4 short points.');
        strip.querySelector('[data-act="save"]').onclick = () => {
          if (window.VexelVault && window.VexelVault.saveLatest) window.VexelVault.saveLatest();
          if (window.VexelMagic) window.VexelMagic.toast('Saved to Offline Vault');
        };
        el.appendChild(strip);
      }
      el.__vxBrainDone = true;
    }
  }

  setInterval(scanMessages, 1500);
})();
