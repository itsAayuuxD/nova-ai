(function () {
  function injectExploreRow() {
    if (document.getElementById('vx-sb-explore')) return;
    const items = Array.from(document.querySelectorAll('a, button, div'));
    const anchor = items.find(el =>
      el.children.length <= 2 && /^(Saved Memory|Library)$/i.test((el.textContent || '').trim())
    );
    if (!anchor || !anchor.parentElement) return;

    const btn = document.createElement(anchor.tagName === 'BUTTON' ? 'button' : 'div');
    btn.id = 'vx-sb-explore';
    btn.className = anchor.className;
    btn.style.cssText = 'cursor:pointer;display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:10px;background:transparent;border:1px solid transparent;margin:2px 0;color:#e5e7eb;font-weight:500;';
    let streak = 1;
    try { streak = JSON.parse(localStorage.getItem('vexel_streak_data') || '{"count":1}').count || 1; } catch {}
    btn.innerHTML = '<span>Explore &amp; Playground</span><span style="font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(236,72,153,.35);color:#fff;">›</span>';
    btn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (window.VexelVault && window.VexelVault.open) window.VexelVault.open();
    };
    anchor.parentElement.insertBefore(btn, anchor);
  }
  setInterval(injectExploreRow, 2500);
})();
