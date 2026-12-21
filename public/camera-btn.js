(() => {
  'use strict';

  function mountCamera() {
    const tools = document.querySelector('.composer-tools-left');
    const attachBtn = document.getElementById('attachBtn');
    if (!tools || !attachBtn || document.getElementById('novaCamBtn')) return;

    const input = document.createElement('input');
    input.id = 'novaCamInput';
    input.type = 'file';
    input.accept = 'image/*';
    input.setAttribute('capture', 'environment');
    input.hidden = true;

    const btn = document.createElement('button');
    btn.id = 'novaCamBtn';
    btn.type = 'button';
    btn.className = 'tool-btn';
    btn.title = 'Take a photo';
    btn.setAttribute('aria-label', 'Take a photo');
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>';

    btn.addEventListener('click', () => input.click());
    input.addEventListener('change', (e) => {
      if (e.target.files?.length && typeof handleFiles === 'function') {
        handleFiles(e.target.files);
      }
      input.value = '';
    });

    attachBtn.parentNode.insertBefore(input, attachBtn.nextSibling);
    attachBtn.parentNode.insertBefore(btn, input.nextSibling);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountCamera);
  } else {
    mountCamera();
  }
})();
