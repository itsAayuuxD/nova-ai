async function callAIJson(prompt) {
  const gemKey = process.env.GEMINI_API_KEY;
  if (gemKey) {
    try {
      const r = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + gemKey,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.35, maxOutputTokens: 4096 }
          })
        }
      );
      if (r.ok) {
        const d = await r.json();
        const t = d?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        return JSON.parse(t.replace(/^```json\s*|\s*```$/g, '').trim());
      }
    } catch (e) { console.warn('Study Gemini fallback:', e.message); }
  }
  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey) {
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + groqKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          response_format: { type: 'json_object' },
          temperature: 0.35,
          messages: [{ role: 'user', content: prompt }]
        })
      });
      if (r.ok) {
        const d = await r.json();
        const t = d?.choices?.[0]?.message?.content || '';
        return JSON.parse(t.replace(/^```json\s*|\s*```$/g, '').trim());
      }
    } catch (e) { console.warn('Study Groq fallback:', e.message); }
  }
  return null;
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderFormulaSheet(data, meta) {
  const groups = Array.isArray(data.groups) ? data.groups : [];
  const checklist = Array.isArray(data.checklist) ? data.checklist : [];
  const groupsHtml = groups.map(g => `
    <div class="grp">
      <h2>${esc(g.title)}</h2>
      <table>
        <thead><tr><th>Concept</th><th>Formula & Condition</th><th>Shortcut / Exam Trap</th></tr></thead>
        <tbody>
          ${(g.items || []).map(it => `
            <tr>
              <td class="c-name">${esc(it.name)}</td>
              <td class="c-form"><span class="fm">${esc(it.formula)}</span>${it.condition ? `<div class="cond">${esc(it.condition)}</div>` : ''}</td>
              <td class="c-trap">${esc(it.trap)}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`).join('');

  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(meta.topic)} — 1-Page Formula Sheet</title>
<style>
  @page { size: A4; margin: 10mm; }
  *{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;margin:0;padding:12px;background:#f5f3ff;color:#111827;font-size:10.5px;line-height:1.32}
  .page{max-width:794px;margin:0 auto;background:#fff;padding:14px 16px;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.08)}
  .top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #6d28d9;padding-bottom:6px;margin-bottom:8px;gap:8px;flex-wrap:wrap}
  .top h1{margin:0;font-size:16px;color:#3b0764}
  .meta{font-size:10px;color:#5b21b6;font-weight:600}
  .pbtn{background:#6d28d9;color:#fff;border:0;border-radius:999px;padding:6px 12px;font-size:11px;font-weight:600;cursor:pointer}
  .grid{display:grid;grid-template-columns:1fr;gap:8px}
  .grp h2{margin:0 0 3px;font-size:11px;color:#fff;background:#5b21b6;padding:3px 7px;border-radius:4px;display:inline-block}
  table{width:100%;border-collapse:collapse;table-layout:fixed;word-wrap:break-word}
  th{background:#ede9fe;color:#3b0764;text-align:left;padding:3px 5px;border:1px solid #c4b5fd;font-size:9.5px}
  td{padding:3.5px 5px;border:1px solid #ddd6fe;vertical-align:top}
  .c-name{width:24%;font-weight:600;color:#1f2937}
  .c-form{width:46%}
  .c-trap{width:30%;color:#7c2d12;font-size:9.5px}
  .fm{font-family:'Cambria Math',Georgia,monospace;font-weight:600;color:#0f172a;white-space:pre-wrap}
  .cond{font-size:8.8px;color:#475569;margin-top:1px}
  .chk{margin-top:9px;padding:7px 9px;background:#faf5ff;border:1px dashed #7c3aed;border-radius:6px}
  .chk b{color:#4c1d95;font-size:10.5px}
  .chk ul{margin:4px 0 0;padding-left:16px}
  .chk li{margin-bottom:2px}
  .ft{text-align:right;font-size:8.5px;color:#64748b;margin-top:6px}
  @media print { body{background:#fff;padding:0}.page{box-shadow:none;border-radius:0;padding:0}.pbtn{display:none} }
</style></head><body>
<div class="page">
  <div class="top">
    <div>
      <h1>${esc(meta.topic)} — 1-Page Formula Sheet</h1>
      <div class="meta">${esc(meta.classLevel)} • ${esc(meta.board)} • Vexel by Aayuxd</div>
    </div>
    <button class="pbtn" onclick="window.print()">Print / Save PDF</button>
  </div>
  <div class="grid">${groupsHtml}</div>
  <div class="chk"><b>Last-Minute Checklist</b><ul>${checklist.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>
  <div class="ft">Generated by Vexel by Aayuxd</div>
</div></body></html>`;
}

function renderInteractiveQuiz(data, meta) {
  const qs = Array.isArray(data.questions) ? data.questions : [];
  const safeJson = JSON.stringify(qs).replace(/</g, '\\u003c');
  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(meta.topic)} — Interactive Practice Test</title>
<style>
  *{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;margin:0;padding:12px;background:#090517;color:#f3efff;min-height:100vh}
  .wrap{max-width:640px;margin:0 auto}
  .bar{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px}
  .bar h1{margin:0;font-size:15px;color:#e9d5ff}
  .sub{font-size:11px;color:#a78bfa}
  .score{background:#1e133b;border:1px solid #6d28d9;padding:5px 11px;border-radius:999px;font-size:12px;font-weight:700}
  .pbtn{background:#7c3aed;color:#fff;border:0;border-radius:999px;padding:6px 12px;font-size:11.5px;font-weight:600;cursor:pointer}
  .card{background:#140c29;border:1px solid #3b2668;border-radius:16px;padding:16px;margin-bottom:14px;page-break-after:always;break-after:page}
  .qnum{font-size:11px;font-weight:700;color:#a78bfa;margin-bottom:6px;text-transform:uppercase;letter-spacing:.05em}
  .qtxt{font-size:15px;line-height:1.45;margin-bottom:14px;white-space:pre-wrap;font-weight:500}
  .opt{display:block;width:100%;text-align:left;padding:11px 13px;margin-bottom:8px;border-radius:12px;background:#1e1538;border:1px solid #4c3582;color:#f3efff;font-size:13.5px;cursor:pointer;white-space:pre-wrap}
  .opt.correct{background:#064e3b;border-color:#10b981;color:#ecfdf5}
  .opt.wrong{background:#7f1d1d;border-color:#ef4444;color:#fef2f2}
  .fb{font-size:12.5px;font-weight:600;margin:6px 0 10px;min-height:16px}
  details{background:#10172a;border:1px solid #243252;border-radius:12px;margin-top:9px;padding:10px 13px}
  details.p-hint{border-color:rgba(56,189,248,.4);background:rgba(14,116,144,.12)}
  details.p-why{border-color:rgba(52,211,153,.4);background:rgba(6,95,70,.14)}
  details.p-trap{border-color:rgba(251,113,133,.4);background:rgba(136,19,55,.14)}
  details.p-sc{border-color:rgba(250,204,21,.4);background:rgba(113,63,18,.14)}
  details.p-hint summary{color:#7dd3fc}
  details.p-why summary{color:#6ee7b7}
  details.p-trap summary{color:#fda4af}
  details.p-sc summary{color:#fde047}
  .opt{display:flex;align-items:center;gap:10px}
  .opt .bdg{width:26px;height:26px;flex:none;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:#1e293b;border:1px solid #475569;font-size:12px;font-weight:700}
  .pills{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:14px}
  .pill{min-width:30px;height:30px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#cbd5e1;font-size:12px;font-weight:700;cursor:pointer}
  .pill.active{border-color:#818cf8;background:#1e1b4b;color:#fff}
  .pill.ok{border-color:#10b981;color:#6ee7b7}.pill.bad{border-color:#ef4444;color:#fca5a5}
  summary{cursor:pointer;font-size:12.5px;font-weight:600;color:#c4b5fd}
  details p{margin:7px 0 2px;font-size:12.5px;line-height:1.45;color:#e2daf7;white-space:pre-wrap}
  .nav{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px}
  .nbtn{flex:1;padding:11px;border-radius:12px;border:1px solid #4c3582;background:#1a1033;color:#fff;font-weight:700;cursor:pointer}
  .nbtn.pri{background:#7c3aed;border-color:#7c3aed}
  .nbtn:disabled{opacity:.4}
  .hidden{display:none}
  @media print {
    @page{size:A4;margin:12mm}
    body{background:#fff;color:#111;padding:0}
    .nav,.pbtn{display:none!important}
    .card{display:block!important;background:#fff;color:#111;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:14px}
    .opt{background:#f8fafc;color:#111;border-color:#cbd5e1}
    details{background:#f8fafc;border-color:#cbd5e1}
    details p{color:#1f2937}
    summary,.qnum,.sub,.bar h1{color:#3b0764}
    .score{background:#ede9fe;color:#3b0764}
  }
</style></head><body>
<div class="wrap">
  <div class="bar">
    <div><h1>${esc(meta.topic)} — Practice Test</h1><div class="sub">${esc(meta.classLevel)} • ${esc(meta.board)} • Vexel by Aayuxd</div></div>
    <div style="display:flex;gap:8px;align-items:center">
      <span class="score" id="sc">Score: 0 / ${qs.length}</span>
      <button class="pbtn" onclick="window.print()">Print / PDF</button>
    </div>
  </div>
  <div id="deck"></div>
  <div class="pills" id="pills"></div><div class="nav">
    <button class="nbtn" id="prev">← Previous</button>
    <button class="nbtn pri" id="next">Next →</button>
  </div>
</div>
<script>
  const QS = ${safeJson};
  let cur = 0, answered = {}, correct = 0;
  const deck = document.getElementById('deck');
  const sc = document.getElementById('sc');
  QS.forEach((q, i) => {
    const c = document.createElement('div');
    c.className = 'card' + (i === 0 ? '' : ' hidden');
    c.id = 'q-' + i;
    c.innerHTML =
      '<div class="qnum">Question ' + (i+1) + ' of ' + QS.length + '</div>' +
      '<div class="qtxt"></div>' +
      '<div class="opts"></div>' +
      '<div class="fb" id="fb-' + i + '"></div>' +
      '<details class="p-hint"><summary>● Hint</summary><p class="d-hint"></p></details>' +
      '<details class="p-why"><summary>● Why Right Answer is Correct</summary><p class="d-why"></p></details>' +
      '<details class="p-trap"><summary>● Where You Go Wrong (Trap)</summary><p class="d-trap"></p></details>' +
      '<details class="p-sc"><summary>● Shortcut</summary><p class="d-sc"></p></details>';
    c.querySelector('.qtxt').textContent = q.question || '';
    c.querySelector('.d-hint').textContent = q.hint || '';
    c.querySelector('.d-why').textContent = q.solution || '';
    c.querySelector('.d-trap').textContent = q.traps || '';
    c.querySelector('.d-sc').textContent = q.shortcut || '';
    const ow = c.querySelector('.opts');
    (q.options || []).forEach((op, oi) => {
      const b = document.createElement('button');
      b.className = 'opt';
      b.innerHTML = '<span class="bdg">' + String.fromCharCode(65 + oi) + '</span><span></span>'; b.children[1].textContent = op;
      b.onclick = () => {
        if (answered[i] !== undefined) return;
        answered[i] = oi;
        const ok = oi === q.answerIndex;
        if (ok) { b.classList.add('correct'); correct++; }
        else { b.classList.add('wrong'); const right = ow.children[q.answerIndex]; if (right) right.classList.add('correct'); }
        document.getElementById('fb-' + i).textContent = ok ? 'Correct! Open drawers below if you want the shortcut.' : 'Not quite — open the drawers below to see why.';
        sc.textContent = 'Score: ' + correct + ' / ' + QS.length;
      };
      ow.appendChild(b);
    });
    deck.appendChild(c);
  });
  function show(n) {
    cur = Math.max(0, Math.min(QS.length - 1, n));
    document.querySelectorAll('.card').forEach((el, i) => el.classList.toggle('hidden', i !== cur));
    document.getElementById('prev').disabled = cur === 0;
    document.getElementById('next').disabled = cur === QS.length - 1;
  }
  document.getElementById('prev').onclick = () => show(cur - 1);
  document.getElementById('next').onclick = () => show(cur + 1);
  document.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });
  const pills = document.getElementById('pills');
  QS.forEach((_, i) => {
    const p = document.createElement('button');
    p.className = 'pill'; p.textContent = String(i+1);
    p.onclick = () => show(i);
    pills.appendChild(p);
  });
  const _origShow = show;
  show = (n) => {
    _origShow(n);
    document.querySelectorAll('.pill').forEach((p, i) => {
      p.classList.toggle('active', i === cur);
      if (answered[i] !== undefined) {
        p.classList.toggle('ok', answered[i] === QS[i].answerIndex);
        p.classList.toggle('bad', answered[i] !== QS[i].answerIndex);
      }
    });
  };
  let tx = 0;
  document.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 65) show(cur + (dx < 0 ? 1 : -1));
  }, { passive: true });
  show(0);
</script></body></html>`;
}

export default function mountVexelStudy(app) {

  app.post('/api/intent', async (req, res) => {
    const message = String(req.body?.message || '').trim().slice(0, 400);
    if (!message) return res.json({ action: 'chat' });
    const prompt = `Classify this student message into JSON ONLY.
Message: "${message.replace(/"/g, "'")}"
Rules:
- "formula_1page" if asking for a formula sheet, cheat sheet, 1-page printable sheet, quick revision sheet, or printable notes.
- "interactive_quiz" if asking for an interactive quiz/test/slide deck, interactive PDF of questions, MCQs, practice test, or "test me on X".
- "notes_pdf" if asking to export/download a normal PDF of notes or the previous reply.
- "chat" for all normal questions, explanations, coding, casual chat, or image requests.
Return ONLY valid JSON: {"action":"chat|formula_1page|interactive_quiz|notes_pdf","topic":"short chapter/topic name or empty","count":10}`;
    const data = await callAIJson(prompt);
    if (!data || !data.action) return res.json({ action: 'chat' });
    return res.json({
      action: ['formula_1page','interactive_quiz','notes_pdf'].includes(data.action) ? data.action : 'chat',
      topic: String(data.topic || '').trim().slice(0, 80),
      count: Math.max(5, Math.min(10, Number(data.count) || 10))
    });
  });

  app.post('/api/study-pack', async (req, res) => {
    const topic = String(req.body?.topic || '').trim().slice(0, 100);
    const mode = req.body?.mode === 'interactive_quiz' ? 'interactive_quiz' : 'formula_1page';
    const classLevel = String(req.body?.classLevel || 'Class 12').trim().slice(0, 30);
    const board = String(req.body?.board || 'Maharashtra HSC + MHT-CET').trim().slice(0, 60);
    const count = Math.max(3, Math.min(10, Number(req.body?.count) || 5));
    if (!topic) return res.status(400).json({ error: 'Topic required' });

    const meta = { topic, classLevel, board };
    let prompt = '';
    if (mode === 'formula_1page') {
      prompt = `Create a compact 1-page formula sheet JSON for "${topic}" tailored strictly to ${classLevel}, ${board}.
Return ONLY valid JSON:
{"groups":[{"title":"Group Name","items":[{"name":"Concept","formula":"Clean formula or bracketed matrix notation","condition":"exact domain/condition e.g. |A| != 0","trap":"1-line shortcut or exam trap"}]}],"checklist":["bullet 1","bullet 2","bullet 3"]}
Include 3 to 4 core groups with 3 to 4 concise items each and 4 checklist bullets. No derivations. Fit cleanly on 1 A4 page.`;
    } else {
      prompt = `Create ${count} exam-style MCQs as JSON for "${topic}" tailored strictly to ${classLevel}, ${board}.
Return ONLY valid JSON:
{"questions":[{"question":"Question text (use clean bracketed matrices if needed)","options":["opt A","opt B","opt C","opt D"],"answerIndex":0,"hint":"Short hint without giving answer","solution":"Step-by-step why correct","traps":"Common mistake for wrong options","shortcut":"1-line exam trick"}]}
Ensure answerIndex is 0..3 and matches the exact right option.`;
    }

    const data = await callAIJson(prompt);
    if (!data) return res.status(503).json({ error: 'AI busy, please retry in a moment.' });
    const html = mode === 'formula_1page' ? renderFormulaSheet(data, meta) : renderInteractiveQuiz(data, meta);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(html);
  });
}
