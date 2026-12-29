(function () {
  function injectSidebarRow() {
    if (document.getElementById('vx-sb-vault')) return;
    // Anchor right after "Saved Memory" row in the left sidebar
    const items = Array.from(document.querySelectorAll('a, button, div'));
    const mem = items.find(el =>
      el.children.length <= 2 && /^Saved Memory$/i.test((el.textContent || '').trim())
    );
    if (!mem || !mem.parentElement) return;

    const btn = document.createElement(mem.tagName === 'BUTTON' ? 'button' : 'div');
    btn.id = 'vx-sb-vault';
    btn.className = mem.className;
    btn.style.cssText = 'cursor:pointer;display:flex;align-items:center;justify-content:space-between;';
    let streak = 1;
    try { streak = JSON.parse(localStorage.getItem('vexel_streak_data') || '{"count":1}').count || 1; } catch {}
    btn.innerHTML = '<span>Vault &amp; Arcade</span><span style="font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(124,58,237,.35);color:#e9d5ff;font-weight:700;">Day ' + streak + '</span>';
    btn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (window.VexelVault && window.VexelVault.open) window.VexelVault.open();
    };
    mem.parentElement.insertBefore(btn, mem.nextSibling);
  }
  setInterval(injectSidebarRow, 600);
})();
