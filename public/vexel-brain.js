(function () {
  const IMG_ENDPOINT = '/api/image';

  const st = document.createElement('style');
  st.textContent =
    '.vx-inline-img-wrap{margin:10px 0;border-radius:12px;overflow:hidden;border:1px solid rgba(167,139,250,.28);background:rgba(16,16,30,.6);max-width:100%;}' +
    '.vx-inline-img-wrap img{display:block;width:100%;max-height:280px;object-fit:cover;}' +
    '.vx-inline-cap{padding:6px 10px;font:500 11px system-ui,-apple-system,sans-serif;color:#c4b5fd;}' +
    '.vx-combo-strip{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;padding-top:6px;border-top:1px solid rgba(167,139,250,.12);}' +
    '.vx-combo-btn{padding:4px 10px;border-radius:999px;border:1px solid rgba(167,139,250,.3);background:rgba(124,58,237,.16);color:#e9d5ff;font:600 11px system-ui,-apple-system,sans-serif;cursor:pointer;}' +
    '.vx-combo-btn.vx-act{background:linear-gradient(120deg,rgba(124,58,237,.45),rgba(236,72,153,.35));border-color:rgba(244,114,182,.5);color:#fff;}' +
    '.vx-combo-btn:active{transform:scale(.96);}';
  document.head.appendChild(st);

  function detectUserHint(lastMsg) {
    const t = (lastMsg || '').toLowerCase();
    const hints = [];
    if (/\b(hsc|cbse|icse|board|11th|12th|exam|marks|theorem|derivation|matrices|physics|chemistry|biology|maths)\b/.test(t)) {
      hints.push('Intent detected: Exam/Board question. Structure clearly for full marks: crisp definition, key formula/steps, and 1 common exam trap.');
    }
    if (/\b(typeerror|referenceerror|syntaxerror|bug|debug|fix my code|not working|crash|exception)\b/.test(t)) {
      hints.push('Intent detected: Debugging/Code. State the exact root cause in 1 line, then give the clean fixed code.');
    }
    if (/\b(should i|confused between|vs\b|which is better|dilemma|advice)\b/.test(t)) {
      hints.push('Intent detected: Decision/Dilemma. Give a direct recommendation first, brief trade-offs, and include [ACTION: OPEN_ARENA] on its own line so the user can debate it with 3 personas.');
    }
    if (/\b(bored|mini.?game|timepass|fun game|play something)\b/.test(t)) {
      hints.push('Intent detected: Fun/Game. Keep it playful and include [ACTION: OPEN_ARCADE] on its own line.');
    }
    if (/\b(pomodoro|focus|study timer|countdown|timer for)\b/.test(t)) {
      hints.push('Intent detected: Focus/Timer. Encourage briefly and include [ACTION: TIMER_300] (or TIMER_60) on its own line.');
    }
    if (/\b(make|create|generate|build)\b.*\b(music|song|beat|melody|lofi|lo-fi|track)\b/.test(t)) {
      hints.push('Intent detected: Music/Beat. Note briefly that studio vocal MP3s require paid APIs, then deliver original lyrics/chords OR a single self-contained playable HTML/JS Web Audio API beat/synth maker (Play/Stop, BPM, bass/chords/drums).');
    }
    if (/\b(make|create|generate|build)\b.*\b(website|landing page|portfolio|web app|homepage)\b/.test(t)) {
      hints.push('Intent detected: Website. Output ONE complete, modern, responsive single-file HTML/CSS/JS website (mobile-first, clean typography, working buttons/animations) ready for live preview or download.');
    }
    return hints.join('\n');
  }

  function buildDynamicInstructions(lastUserText) {
    const parts = [
      'Core intelligence: Lead immediately with the sharpest direct answer—zero filler openers ("Great question!", "Sure!"). Silently double-check math, units, logic, and code edge cases before answering. Never blindly agree with a flawed plan—point out the issue and better fix directly. Avoid vague "it depends" answers: give concrete recommendations, decision thresholds, and exact steps. Never fabricate facts, stats, or URLs; state uncertainty cleanly when unsure. Match the user\'s language and tone naturally.'
    ];
    try {
      const p = JSON.parse(localStorage.getItem('vexel_prefs') || '{}');
      if (p.nickname) parts.push('Address the user naturally as ' + p.nickname + '.');
      if (p.tone && p.tone !== 'Default') parts.push('Preferred style/tone: ' + p.tone + '.');
      if (p.customInstr) parts.push('Custom instructions: ' + p.customInstr);
      if (p.reverseHook !== false) {
        parts.push('Reverse Question Hook: For explanations or multi-step answers, end with ONE sharp, curiosity-sparking follow-up question tailored to this exact topic. Skip for greetings, 1-word answers, or pure code.');
      }
      const sp = JSON.parse(localStorage.getItem('vexel_student_profile') || '{}');
      if (sp.class || sp.board) {
        parts.push('Student profile: ' + [sp.class, sp.board].filter(Boolean).join(', ') + '.');
      }
    } catch {}
    const intent = detectUserHint(lastUserText);
    if (intent) parts.push(intent);
    parts.push('Inline Visuals: When explaining a concrete visual concept (anatomy, physics diagram, geometry, architecture, geography), you may place AT MOST ONE marker formatted exactly as [IMG: short visual prompt] on its own line. Never use it for greetings or simple arithmetic.');
    return parts.join('\n');
  }

  const origFetch = window.fetch;
  window.fetch = function (input, init) {
    try {
      const url = typeof input === 'string' ? input : (input && input.url) || '';
      if (url.includes('/api/chat') && init && typeof init.body === 'string') {
        const body = JSON.parse(init.body);
        let lastUser = '';
        if (Array.isArray(body.contents) && body.contents.length) {
          const u = [...body.contents].reverse().find(c => c.role === 'user');
          if (u && Array.isArray(u.parts)) lastUser = u.parts.map(pt => pt.text || '').join(' ');
        }
        const extra = buildDynamicInstructions(lastUser);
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

  function openVaultTab(tab) {
    if (!window.VexelVault || !window.VexelVault.open) return;
    window.VexelVault.open();
    setTimeout(() => {
      const b = document.querySelector('#vx-av-card .vx-tab[data-t="' + tab + '"]');
      if (b) b.click();
    }, 35);
  }

  const imgRe = /\[IMG:\s*([^\]]{5,160})\]/i;
  const actRe = /\[ACTION:\s*(OPEN_ARCADE|OPEN_ARENA|TIMER_60|TIMER_300)\]/gi;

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
      if (ct.includes('image/')) src = URL.createObjectURL(await r.blob());
      else {
        const j = await r.json();
        src = j.image || j.url || j.dataUrl || (j.b64 ? 'data:image/png;base64,' + j.b64 : '');
      }
      if (!src) throw new Error('no src');
      container.innerHTML = '<img alt="' + prompt.replace(/"/g, '') + '" src="' + src + '"><div class="vx-inline-cap">Visual · ' + prompt.replace(/</g, '&lt;') + '</div>';
    } catch {
      container.remove();
    }
  }

  function scanMessages() {
    const bubbles = document.querySelectorAll('.assistant-msg, .ai-msg, .msg.assistant, .msg.ai, .bubble.ai, [data-role="assistant"]');
    const list = bubbles.length ? bubbles : document.querySelectorAll('.msg, .message, .bubble');
    for (let i = 0; i < list.length; i++) {
      const el = list[i];
      if (el.__vxBrainV2) continue;
      const txt = (el.textContent || '').trim();
      if (txt.length < 30) continue;

      // 1) Inline [IMG: ...]
      const m = txt.match(imgRe);
      if (m) {
        el.innerHTML = el.innerHTML.replace(imgRe, '<div class="vx-inline-img-wrap" data-vx-img="1"></div>');
        const slot = el.querySelector('[data-vx-img="1"]');
        if (slot) generateInlineImage(m[1].trim(), slot);
      }

      // 2) Autonomous [ACTION: ...] parsing & tag cleanup
      const actions = [];
      let am;
      actRe.lastIndex = 0;
      while ((am = actRe.exec(txt)) !== null) actions.push(am[1].toUpperCase());
      if (actions.length) {
        el.innerHTML = el.innerHTML.replace(actRe, '');
        if (actions.includes('TIMER_60') && window.VexelExtras) window.VexelExtras.startTimer(60);
        if (actions.includes('TIMER_300') && window.VexelExtras) window.VexelExtras.startTimer(300);
      }

      // 3) Smart contextual strip + combo chaining
      if ((actions.length || txt.length >= 220) && !el.querySelector('.vx-combo-strip')) {
        const strip = document.createElement('div');
        strip.className = 'vx-combo-strip';

        if (actions.includes('OPEN_ARENA')) {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'vx-combo-btn vx-act'; b.textContent = 'Debate in Arena ›';
          b.onclick = () => openVaultTab('arena');
          strip.appendChild(b);
        }
        if (actions.includes('OPEN_ARCADE')) {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'vx-combo-btn vx-act'; b.textContent = 'Play in Arcade ›';
          b.onclick = () => openVaultTab('arcade');
          strip.appendChild(b);
        }

        if (txt.length >= 220) {
          const topic = txt.slice(0, 80).replace(/[\n\r]+/g, ' ').trim();
          const addBtn = (label, fn) => {
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'vx-combo-btn'; b.textContent = label;
            b.onclick = fn; strip.appendChild(b);
          };
          addBtn('1-Page PDF', () => sendQuickPrompt('Make a clean 1-page formula/summary PDF sheet for: ' + topic));
          addBtn('Quiz Me', () => sendQuickPrompt('Create a 5-question interactive MCQ quiz based on: ' + topic));
          addBtn('Simpler', () => sendQuickPrompt('Explain that last answer much simpler in 4 short points.'));
          addBtn('Save Vault', () => {
            if (window.VexelVault && window.VexelVault.saveLatest) window.VexelVault.saveLatest();
            if (window.VexelMagic) window.VexelMagic.toast('Saved to Offline Vault');
          });
        }
        if (strip.children.length) el.appendChild(strip);
      }

      el.__vxBrainV2 = true;
    }
  }

  setInterval(scanMessages, 1200);
})();
