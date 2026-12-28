(function () {
  const PROF_KEY = 'vexel_student_profile';
  const loadProf = () => {
    try { return JSON.parse(localStorage.getItem(PROF_KEY) || '') || { classLevel: 'Class 12', board: 'Maharashtra HSC + MHT-CET' }; }
    catch { return { classLevel: 'Class 12', board: 'Maharashtra HSC + MHT-CET' }; }
  };

  // Hide old corner pills cleanly
  const cleanCss = document.createElement('style');
  cleanCss.textContent = '#vx-pdf-btn,#vx-study-btn{display:none!important}';
  document.head.appendChild(cleanCss);

  function getChatContainer() {
    return document.querySelector('#chatMessages, #messages, .chat-messages, .messages, main');
  }

  function appendDocCard(title, subtitle) {
    const box = getChatContainer();
    if (!box) return null;
    const wrap = document.createElement('div');
    wrap.style.cssText = 'margin:12px 14px;padding:14px 16px;border-radius:16px;background:rgba(24,18,46,0.92);border:1px solid rgba(167,139,250,0.4);color:#f3efff;font-family:system-ui,-apple-system,sans-serif;max-width:440px;box-shadow:0 6px 24px rgba(0,0,0,.28)';
    wrap.innerHTML =
      '<div style="display:flex;align-items:center;gap:12px">' +
      '<div style="width:40px;height:40px;border-radius:10px;background:rgba(124,58,237,.28);border:1px solid rgba(167,139,250,.45);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:11px;color:#e9d5ff">PDF</div>' +
      '<div style="flex:1;min-width:0">' +
      '<div class="vx-ctitle" style="font-size:14px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div>' +
      '<div class="vx-csub" style="font-size:12px;color:#a78bfa;margin-top:2px"></div>' +
      '</div></div>';
    wrap.querySelector('.vx-ctitle').textContent = title;
    wrap.querySelector('.vx-csub').textContent = subtitle;
    box.appendChild(wrap);
    wrap.scrollIntoView({ behavior: 'smooth', block: 'end' });
    return wrap;
  }

  function quickCheck(text) {
    return /\b(pdf|formula sheet|cheat sheet|printable|interactive|quiz|mcq|mcqs|test me|practice test|revision sheet)\b/i.test(text);
  }

  async function handleNaturalRequest(rawText, ev) {
    const text = String(rawText || '').trim();
    if (!text || !quickCheck(text)) return false;

    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    const inp = document.querySelector('textarea, input[type="text"]');
    if (inp) inp.value = '';

    const prof = loadProf();
    const card = appendDocCard('Understanding request...', prof.classLevel + ' • ' + prof.board);

    let intent = { action: 'chat', topic: text, count: 10 };
    try {
      const ir = await fetch('/api/intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });
      if (ir.ok) intent = await ir.json();
    } catch (_) {}

    if (intent.action === 'notes_pdf') {
      if (card) card.querySelector('.vx-ctitle').textContent = 'Exporting Notes PDF';
      if (card) card.querySelector('.vx-csub').textContent = 'Ready to download';
      if (window.VexelPDF && window.VexelPDF.exportLatest) window.VexelPDF.exportLatest();
      return true;
    }

    if (intent.action !== 'formula_1page' && intent.action !== 'interactive_quiz') {
      if (card) card.remove();
      return false;
    }

    const topic = intent.topic || text;
    const isQuiz = intent.action === 'interactive_quiz';
    if (card) {
      card.querySelector('.vx-ctitle').textContent = topic + (isQuiz ? ' — Interactive Practice Deck' : ' — 1-Page Formula Sheet');
      card.querySelector('.vx-csub').textContent = 'Creating document for ' + prof.classLevel + ' • ' + prof.board + '...';
    }

    try {
      const r = await fetch('/api/study-pack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          mode: intent.action,
          classLevel: prof.classLevel,
          board: prof.board,
          count: intent.count || 10
        })
      });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const html = await r.text();
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);

      if (card) {
        card.style.cursor = 'pointer';
        card.querySelector('.vx-csub').textContent = isQuiz ? 'Ready — Tap to open Practice Deck & Save PDF' : 'Ready — Tap to open 1-Page Formula Sheet & Print PDF';
        card.onclick = () => window.open(url, '_blank');
      }
      window.open(url, '_blank');
    } catch (_) {
      if (card) card.querySelector('.vx-csub').textContent = 'Could not generate right now — try again.';
    }
    return true;
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey) return;
    const el = e.target;
    if (el && (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') && quickCheck(el.value)) {
      handleNaturalRequest(el.value, e);
    }
  }, true);

  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest && e.target.closest('button');
    if (!btn) return;
    const isSend = /send/i.test((btn.getAttribute('aria-label') || '') + ' ' + (btn.id || '') + ' ' + (btn.title || ''));
    if (!isSend) return;
    const inp = document.querySelector('textarea, input[type="text"]');
    if (inp && quickCheck(inp.value)) handleNaturalRequest(inp.value, e);
  }, true);

  function injectSettingsProfile() {
    if (document.getElementById('vx-prof-card')) return;
    const tabs = Array.from(document.querySelectorAll('button, [role="tab"]'));
    const persTab = tabs.find(el => /^personalize$/i.test((el.textContent || '').trim()));
    if (!persTab) return;
    const mountCard = () => {
      setTimeout(() => {
        if (document.getElementById('vx-prof-card')) return;
        const pane = document.querySelector('#tab-personalize, [data-tab="personalize"], .settings-pane.active, .tab-content.active')
          || persTab.closest('div')?.parentElement;
        if (!pane) return;
        const prof = loadProf();
        const card = document.createElement('div');
        card.id = 'vx-prof-card';
        card.style.cssText = 'margin:12px 0;padding:12px 14px;border-radius:14px;background:rgba(124,58,237,0.12);border:1px solid rgba(167,139,250,0.35);color:#f3efff;font-family:system-ui,-apple-system,sans-serif';
        card.innerHTML =
          '<div style="font-size:13px;font-weight:700;margin-bottom:4px">Student Profile (Class & Board)</div>' +
          '<div style="font-size:11px;color:#b6a8d9;margin-bottom:10px">Tailors every formula sheet, quiz & study reply automatically.</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1.6fr;gap:8px">' +
          '<select id="vx-set-cls" style="padding:9px;border-radius:10px;background:#160f2b;border:1px solid #4c3582;color:#fff;font-size:12.5px">' +
          ['Class 8','Class 9','Class 10','Class 11','Class 12','College'].map(c => '<option' + (c===prof.classLevel?' selected':'') + '>' + c + '</option>').join('') +
          '</select>' +
          '<select id="vx-set-brd" style="padding:9px;border-radius:10px;background:#160f2b;border:1px solid #4c3582;color:#fff;font-size:12.5px">' +
          ['Maharashtra HSC + MHT-CET','CBSE / NCERT','ICSE / ISC','JEE Main + Adv','NEET UG','State Board'].map(b => '<option' + (b===prof.board?' selected':'') + '>' + b + '</option>').join('') +
          '</select>' +
          '</div>' +
          '<div id="vx-prof-saved" style="font-size:11px;color:#6ee7b7;margin-top:6px;min-height:14px"></div>';
        pane.prepend(card);
        const save = () => {
          const classLevel = card.querySelector('#vx-set-cls').value;
          const board = card.querySelector('#vx-set-brd').value;
          localStorage.setItem(PROF_KEY, JSON.stringify({ classLevel, board }));
          const ok = card.querySelector('#vx-prof-saved');
          if (ok) { ok.textContent = 'Saved: ' + classLevel + ' • ' + board; setTimeout(() => { ok.textContent = ''; }, 2000); }
        };
        card.querySelector('#vx-set-cls').onchange = save;
        card.querySelector('#vx-set-brd').onchange = save;
      }, 120);
    };
    persTab.addEventListener('click', mountCard);
  }
  window.__vxProfileMounted = true;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectSettingsProfile);
  else injectSettingsProfile();

  // Auto-inject Class & Board into normal /api/chat + auto-learn from chat text
  function autoLearnProfile(text) {
    const t = String(text || '');
    const prof = loadProf();
    let changed = false;
    const cm = t.match(/\bclass\s*(8|9|10|11|12)\b|\b(11th|12th|10th|9th)\b/i);
    if (cm) {
      const num = (cm[1] || cm[2]).replace(/\D/g, '');
      const val = 'Class ' + num;
      if (prof.classLevel !== val) { prof.classLevel = val; changed = true; }
    }
    if (/\bhsc\b|\bmht[-\s]?cet\b|\bmaharashtra\b/i.test(t) && prof.board !== 'Maharashtra HSC + MHT-CET') {
      prof.board = 'Maharashtra HSC + MHT-CET'; changed = true;
    } else if (/\bcbse\b|\bncert\b/i.test(t) && prof.board !== 'CBSE / NCERT') {
      prof.board = 'CBSE / NCERT'; changed = true;
    } else if (/\bicse\b|\bisc\b/i.test(t) && prof.board !== 'ICSE / ISC') {
      prof.board = 'ICSE / ISC'; changed = true;
    } else if (/\bjee\b/i.test(t) && prof.board !== 'JEE Main + Adv') {
      prof.board = 'JEE Main + Adv'; changed = true;
    } else if (/\bneet\b/i.test(t) && prof.board !== 'NEET UG') {
      prof.board = 'NEET UG'; changed = true;
    }
    if (changed) localStorage.setItem(PROF_KEY, JSON.stringify(prof));
  }

  if (window.fetch && !window.__vxChatCtxHooked) {
    window.__vxChatCtxHooked = true;
    const origFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
      try {
        const url = typeof input === 'string' ? input : (input && input.url) || '';
        if (url.includes('/api/chat') && init && typeof init.body === 'string') {
          const body = JSON.parse(init.body);
          if (body.message) autoLearnProfile(body.message);
          const prof = loadProf();
          const note = 'Student context: ' + prof.classLevel + ', ' + prof.board + '. Tailor academic examples, notation, and difficulty to this board when relevant.';
          body.systemInstruction = body.systemInstruction ? (body.systemInstruction + '\n' + note) : note;
          init = Object.assign({}, init, { body: JSON.stringify(body) });
        }
      } catch (_) {}
      return origFetch(input, init);
    };
  }
})();
