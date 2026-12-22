(() => {
  'use strict';

  const QUIZ_SYS_RULE = `\n\n[Interactive Quiz Format]: Whenever the user asks for a quiz, MCQ, test, or practice questions, respond ONLY with a short 1-line intro followed by a fenced code block using the language tag \`nova-quiz\` containing valid JSON in this exact shape:
{"title":"Topic Quiz","questions":[{"q":"Question text?","options":["A","B","C","D"],"answer":0,"why":"Short 1-sentence explanation"}]}
Use 0-based index for "answer". Default to 5 questions unless user specifies a count.`;

  // 1. Tell the model about nova-quiz format on POST /api/chat
  const prevFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    try {
      const url = typeof input === 'string' ? input : (input && input.url) || '';
      const method = ((init && init.method) || 'GET').toUpperCase();
      if (method === 'POST' && /\/api\/chat(\?|$)/.test(url) && init && typeof init.body === 'string') {
        const body = JSON.parse(init.body);
        const sys = typeof body.systemInstruction === 'string' ? body.systemInstruction : '';
        if (!sys.includes('[Interactive Quiz Format]')) {
          body.systemInstruction = sys + QUIZ_SYS_RULE;
          init = Object.assign({}, init, { body: JSON.stringify(body) });
        }
      }
    } catch {
      // Never block chat
    }
    return prevFetch(input, init);
  };

  // 2. Styles (Quiz UI + Fast PDF Print Sheet)
  function injectStyles() {
    if (document.getElementById('novaStudyStyles')) return;
    const st = document.createElement('style');
    st.id = 'novaStudyStyles';
    st.textContent = `
      .nsk-pdf-btn{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;border:1px solid rgba(128,140,180,.28);background:rgba(128,140,180,.1);color:inherit;font-size:12px;cursor:pointer;margin-left:6px;opacity:.85;transition:.15s}
      .nsk-pdf-btn:hover{opacity:1;border-color:#6366f1}
      .nsk-quiz{background:rgba(20,24,38,.92);color:#f3f6ff;border:1px solid rgba(129,140,248,.32);border-radius:18px;padding:16px;margin:10px 0;font-family:inherit;box-shadow:0 10px 28px rgba(0,0,0,.28)}
      .nsk-q-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;flex-wrap:wrap}
      .nsk-q-title{font-weight:700;font-size:15px}
      .nsk-q-score{font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;background:rgba(99,102,241,.22);color:#c7d2fe}
      .nsk-prog{height:5px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden;margin-bottom:14px}
      .nsk-prog>div{height:100%;background:linear-gradient(90deg,#6366f1,#22d3ee);transition:width .25s ease}
      .nsk-card{padding:12px 0;border-top:1px solid rgba(255,255,255,.08)}
      .nsk-card:first-of-type{border-top:0}
      .nsk-q-text{font-size:14px;font-weight:600;margin-bottom:10px;line-height:1.4}
      .nsk-opts{display:grid;gap:8px}
      .nsk-opt{width:100%;text-align:left;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);color:#f3f6ff;font-size:13px;cursor:pointer;display:flex;align-items:center;gap:10px;transition:.15s}
      .nsk-opt:hover:not(:disabled){background:rgba(99,102,241,.18);border-color:rgba(129,140,248,.6)}
      .nsk-opt .lbl{min-width:22px;height:22px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;background:rgba(255,255,255,.12)}
      .nsk-opt.correct{background:rgba(16,185,129,.22);border-color:#10b981;color:#ecfdf5}
      .nsk-opt.wrong{background:rgba(239,68,68,.22);border-color:#ef4444;color:#fef2f2}
      .nsk-opt:disabled{cursor:default}
      .nsk-why{margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.06);font-size:12px;line-height:1.4;color:#d6dcff}
      .nsk-actions{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}
      .nsk-actions button{padding:8px 14px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;font-size:12px;font-weight:600;cursor:pointer}
      .nsk-actions .primary{background:#6366f1;border-color:#6366f1}
    `;
    document.head.appendChild(st);
  }

  // 3. Fast zero-dependency PDF generator (opens clean print-to-PDF sheet)
  function exportHtmlAsPdf(title, innerHtml) {
    const win = window.open('', '_blank', 'width=820,height=920');
    if (!win) {
      alert('Allow popups to save as PDF.');
      return;
    }
    const safeTitle = String(title || 'NOVA AI Document').replace(/</g, '&lt;');
    const now = new Date().toLocaleString();
    win.document.open();
    win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${safeTitle}</title>
      <style>
        body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#111827;margin:0;padding:34px;line-height:1.6}
        .hdr{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #4f46e5;padding-bottom:10px;margin-bottom:22px}
        .hdr h1{margin:0;font-size:20px;color:#111827}
        .hdr span{font-size:12px;color:#6b7280}
        pre{background:#f3f4f6;padding:12px;border-radius:8px;overflow:auto;font-size:12px}
        code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.92em}
        .q-item{margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid #e5e7eb;page-break-inside:avoid}
        .q-item ol{margin:6px 0 0;padding-left:20px}
        .ftr{margin-top:28px;font-size:11px;color:#9ca3af;text-align:center}
        @media print{body{padding:16px}@page{margin:14mm}}
      </style></head><body>
      <div class="hdr"><h1>${safeTitle}</h1><span>NOVA AI by Aayuxd &middot; ${now}</span></div>
      ${innerHtml}
      <div class="ftr">Generated with NOVA AI by Aayuxd</div>
      <script>setTimeout(()=>window.print(),180);<\/script>
      </body></html>`);
    win.document.close();
  }

  function quizToPrintHtml(data) {
    return (data.questions || []).map((q, i) => {
      const opts = (q.options || []).map((o) => `<li>${escapeHtml(o)}</li>`).join('');
      const ans = q.options && q.options[q.answer] ? escapeHtml(q.options[q.answer]) : '';
      return `<div class="q-item"><b>${i + 1}. ${escapeHtml(q.q)}</b><ol type="A">${opts}</ol><div style="margin-top:6px;font-size:12px;color:#059669"><b>Answer:</b> ${ans}${q.why ? ' — ' + escapeHtml(q.why) : ''}</div></div>`;
    }).join('');
  }

  function escapeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // 4. Build interactive quiz card
  function renderQuizCard(data) {
    const wrap = document.createElement('div');
    wrap.className = 'nsk-quiz';
    const qs = Array.isArray(data.questions) ? data.questions : [];
    const total = qs.length;
    let answered = 0;
    let correct = 0;

    wrap.innerHTML = `
      <div class="nsk-q-head">
        <div class="nsk-q-title">📝 ${escapeHtml(data.title || 'Interactive Quiz')}</div>
        <div class="nsk-q-score">Score: 0 / ${total}</div>
      </div>
      <div class="nsk-prog"><div style="width:0%"></div></div>
      <div class="nsk-body"></div>
      <div class="nsk-actions">
        <button type="button" class="nsk-retry">↻ Retry</button>
        <button type="button" class="primary nsk-pdf">📄 Save Quiz PDF</button>
      </div>
    `;

    const scoreEl = wrap.querySelector('.nsk-q-score');
    const barEl = wrap.querySelector('.nsk-prog > div');
    const bodyEl = wrap.querySelector('.nsk-body');

    function updateHeader() {
      scoreEl.textContent = `Score: ${correct} / ${total}`;
      barEl.style.width = total ? `${Math.round((answered / total) * 100)}%` : '0%';
    }

    function populate() {
      answered = 0;
      correct = 0;
      updateHeader();
      bodyEl.innerHTML = '';
      const letters = ['A', 'B', 'C', 'D', 'E'];

      qs.forEach((item, idx) => {
        const card = document.createElement('div');
        card.className = 'nsk-card';
        const qText = document.createElement('div');
        qText.className = 'nsk-q-text';
        qText.textContent = `${idx + 1}. ${item.q || ''}`;
        card.appendChild(qText);

        const optsDiv = document.createElement('div');
        optsDiv.className = 'nsk-opts';
        let locked = false;

        (item.options || []).forEach((optText, oIdx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'nsk-opt';
          btn.innerHTML = `<span class="lbl">${letters[oIdx] || oIdx + 1}</span><span>${escapeHtml(optText)}</span>`;
          btn.addEventListener('click', () => {
            if (locked) return;
            locked = true;
            answered += 1;
            const allBtns = optsDiv.querySelectorAll('.nsk-opt');
            allBtns.forEach((b, bi) => {
              b.disabled = true;
              if (bi === item.answer) b.classList.add('correct');
            });
            if (oIdx === item.answer) {
              correct += 1;
            } else {
              btn.classList.add('wrong');
            }
            if (item.why) {
              const why = document.createElement('div');
              why.className = 'nsk-why';
              why.textContent = (oIdx === item.answer ? '✅ ' : '❌ ') + item.why;
              card.appendChild(why);
            }
            updateHeader();
          });
          optsDiv.appendChild(btn);
        });

        card.appendChild(optsDiv);
        bodyEl.appendChild(card);
      });
    }

    wrap.querySelector('.nsk-retry').addEventListener('click', populate);
    wrap.querySelector('.nsk-pdf').addEventListener('click', () => {
      exportHtmlAsPdf(data.title || 'NOVA AI Quiz', quizToPrintHtml(data));
    });

    populate();
    return wrap;
  }

  // 5. Scan messages for ```nova-quiz blocks & add PDF buttons
  function scan() {
    document.querySelectorAll('pre code').forEach((codeEl) => {
      if (codeEl.dataset.nskDone) return;
      const cls = (codeEl.className || '').toLowerCase();
      const raw = (codeEl.textContent || '').trim();
      const isQuizTag = cls.includes('nova-quiz') || (raw.startsWith('{') && raw.includes('"questions"') && raw.includes('"options"'));
      if (!isQuizTag) return;
      try {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.questions) && parsed.questions.length) {
          codeEl.dataset.nskDone = '1';
          const pre = codeEl.closest('pre') || codeEl;
          pre.replaceWith(renderQuizCard(parsed));
        }
      } catch {
        // Still streaming JSON — wait for next mutation
      }
    });

    document.querySelectorAll('.message.assistant, .msg.assistant, [data-role="assistant"]').forEach((msg) => {
      if (msg.dataset.nskPdf) return;
      const bar = msg.querySelector('.message-actions, .msg-actions, .copy-btn')?.parentElement || msg;
      const content = msg.querySelector('.message-content, .msg-content, .markdown-body') || msg;
      if (!content.textContent || content.textContent.trim().length < 25) return;
      msg.dataset.nskPdf = '1';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nsk-pdf-btn';
      btn.textContent = '📄 PDF';
      btn.title = 'Save response as PDF';
      btn.addEventListener('click', () => {
        exportHtmlAsPdf('NOVA AI Notes', content.innerHTML);
      });
      bar.appendChild(btn);
    });
  }

  function init() {
    injectStyles();
    scan();
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  window.novaStudyKit = { exportHtmlAsPdf, renderQuizCard };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
