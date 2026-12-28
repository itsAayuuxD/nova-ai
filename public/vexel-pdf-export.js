(function () {
  function getLatestReplyHTML() {
    const selectors = [
      '.message.assistant .message-content',
      '.assistant .content',
      '[data-role="assistant"]',
      '.ai-message',
      '.msg-ai'
    ];
    for (const sel of selectors) {
      const list = document.querySelectorAll(sel);
      if (list.length) return list[list.length - 1].innerHTML;
    }
    const btns = Array.from(document.querySelectorAll('button')).filter(b =>
      /copy response/i.test(b.textContent || '')
    );
    if (btns.length) {
      const card = btns[btns.length - 1].closest('div')?.parentElement;
      if (card) {
        const clone = card.cloneNode(true);
        clone.querySelectorAll('button').forEach(b => b.remove());
        return clone.innerHTML;
      }
    }
    return '';
  }

  async function downloadRealPDF() {
    const tmp = document.createElement('div');
    tmp.innerHTML = getLatestReplyHTML();
    const text = (tmp.innerText || tmp.textContent || '').trim();
    if (!text) { alert('No Vexel reply found to export yet.'); return; }
    const firstLine = text.split('\n').map(x => x.trim()).find(Boolean) || 'Vexel Notes';
    const title = firstLine.slice(0, 60);
    const btn = document.getElementById('vx-pdf-btn');
    if (btn) btn.textContent = '...';
    try {
      const r = await fetch('/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content: text })
      });
      if (!r.ok) throw new Error('PDF HTTP ' + r.status);
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'vexel-notes.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      if (btn) { btn.textContent = 'Saved!'; setTimeout(() => { btn.textContent = 'PDF'; }, 2000); }
    } catch (_) {
      if (btn) btn.textContent = 'PDF';
      downloadRealPDF();
    }
  }
  function exportLatestPDF() {
    const html = getLatestReplyHTML();
    if (!html || !html.trim()) {
      alert('No Vexel reply found to export yet.');
      return;
    }
    const win = window.open('', '_blank', 'width=800,height=900');
    if (!win) { alert('Allow pop-ups to save as PDF.'); return; }
    win.document.write(
      '<!doctype html><html><head><meta charset="utf-8">' +
      '<title>Vexel Notes</title>' +
      '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">' +
      '<style>' +
      'body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111;max-width:740px;margin:28px auto;padding:0 20px;line-height:1.55;font-size:14px;}' +
      'h1,h2,h3{color:#2e1065;margin:16px 0 8px;}' +
      'pre{background:#f4f4f8;padding:12px;border-radius:8px;overflow-x:auto;}' +
      'table{border-collapse:collapse;width:100%;margin:12px 0;}th,td{border:1px solid #d4d4d8;padding:6px 10px;text-align:left;}' +
      '.hdr{border-bottom:2px solid #7c3aed;padding-bottom:8px;margin-bottom:18px;display:flex;justify-content:space-between;align-items:center;}' +
      '.hdr b{font-size:16px;color:#5b21b6;}.hdr span{font-size:11px;color:#666;}' +
      '</style></head><body>' +
      '<div class="hdr"><b>Vexel by Aayuxd</b><span>' + new Date().toLocaleDateString() + '</span></div>' +
      html +
      '<script>setTimeout(function(){window.print();},450);<\/script>' +
      '</body></html>'
    );
    win.document.close();
  }

  function mountBtn() {
    if (document.getElementById('vx-pdf-btn')) return;
    const b = document.createElement('button');
    b.id = 'vx-pdf-btn';
    b.type = 'button';
    b.textContent = 'PDF';
    b.title = 'Save latest reply as PDF';
    b.style.cssText =
      'position:fixed;top:14px;right:54px;z-index:9990;padding:5px 10px;border-radius:999px;' +
      'background:rgba(124,58,237,0.22);color:#e9d5ff;border:1px solid rgba(167,139,250,0.45);' +
      'font:600 11px/1 system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(8px);';
    b.onclick = downloadRealPDF;
    document.body.appendChild(b);
  }


  // Auto-trigger PDF when user types "in a pdf", "make a pdf", "save as pdf", etc.
  const PDF_SHORT_RE = /^(in a pdf|as a pdf|make( it| this)?( a| into a)? pdf|export( to| as)? pdf|save( it| this)? as pdf|download pdf|pdf please|give pdf)\.?$/i;
  const PDF_ANY_RE = /\b(in a pdf|as a pdf|make a pdf|export pdf|save as pdf|download pdf)\b/i;

  function interceptPdf(text, ev) {
    const t = String(text || '').trim();
    if (!t || !PDF_ANY_RE.test(t)) return false;
    if (PDF_SHORT_RE.test(t)) {
      if (ev) { ev.preventDefault(); ev.stopPropagation(); }
      downloadRealPDF();
      return true;
    }
    // New content + PDF requested: let AI reply, then auto-offer print dialog
    let checks = 0;
    const before = getLatestReplyHTML().length;
    const iv = setInterval(() => {
      checks++;
      const now = getLatestReplyHTML().length;
      if ((now > 120 && now !== before && checks > 4) || checks > 20) {
        clearInterval(iv);
        if (now > 80) downloadRealPDF();
      }
    }, 800);
    return false;
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey) return;
    const el = e.target;
    if (el && (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT')) {
      const hit = interceptPdf(el.value, e);
      if (hit) el.value = '';
    }
  }, true);
  window.__vxPdfAutoHook = true;
  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest && e.target.closest('button');
    if (!btn || btn.id === 'vx-pdf-btn') return;
    const isSend = /send/i.test((btn.getAttribute('aria-label') || '') + ' ' + (btn.id || '') + ' ' + (btn.title || ''));
    if (!isSend) return;
    const inp = document.querySelector('textarea, input[type="text"]');
    if (inp && interceptPdf(inp.value, e)) inp.value = '';
  }, true);
  window.__vxPdfClickHook = true;


  window.VexelPDF = { exportLatest: exportLatestPDF };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountBtn);
  else mountBtn();
})();
