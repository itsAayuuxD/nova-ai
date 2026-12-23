(() => {
  'use strict';
  if (window.__aetherScannerLoaded) return;
  window.__aetherScannerLoaded = true;

  const style = document.createElement('style');
  style.textContent = `
    #ae-scan-ov {
      position: fixed; inset: 0; z-index: 9996; display: none;
      background: rgba(0,0,0,0.82); backdrop-filter: blur(10px);
      align-items: center; justify-content: center; padding: 14px;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
    }
    #ae-scan-ov.open { display: flex; }
    .ae-sc-card {
      width: 100%; max-width: 460px; background: #14151a;
      border: 1px solid rgba(255,255,255,0.10); border-radius: 22px;
      color: #f3f4f6; overflow: hidden; box-shadow: 0 28px 70px rgba(0,0,0,0.78);
    }
    .ae-sc-head {
      display: flex; align-items: center; justify-content: space-between;
      padding: 15px 18px; border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    .ae-sc-head h3 { margin: 0; font-size: 16px; font-weight: 600; }
    .ae-sc-sub { font-size: 11.5px; color: #94a3b8; margin-top: 2px; }
    .ae-sc-x { background: rgba(255,255,255,0.08); border: 0; color: #e5e7eb; border-radius: 999px; width: 30px; height: 30px; cursor: pointer; font-size: 16px; }
    .ae-sc-view {
      position: relative; width: 100%; aspect-ratio: 4/3; background: #07080c;
      display: flex; align-items: center; justify-content: center; overflow: hidden;
    }
    .ae-sc-view video, .ae-sc-view canvas { width: 100%; height: 100%; object-fit: cover; }
    .ae-sc-reticle {
      position: absolute; inset: 18%; border: 1px solid rgba(255,255,255,0.38);
      border-radius: 16px; pointer-events: none;
    }
    .ae-sc-body { padding: 14px 18px 18px; }
    .ae-sc-in {
      width: 100%; box-sizing: border-box; background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.12); border-radius: 12px;
      padding: 10px 12px; color: #fff; font-size: 13.5px; outline: none; margin-bottom: 10px;
    }
    .ae-sc-row { display: flex; gap: 8px; }
    .ae-sc-row button, .ae-sc-row label {
      flex: 1; text-align: center; padding: 11px 12px; border-radius: 999px; border: 0;
      font-size: 13.5px; font-weight: 600; cursor: pointer;
    }
    .ae-sc-row .prim { background: #f3f4f6; color: #090a0f; }
    .ae-sc-row .sec { background: rgba(255,255,255,0.09); color: #e5e7eb; }
    .ae-sc-msg { font-size: 12px; color: #94a3b8; margin-top: 9px; text-align: center; }
  `;
  document.head.appendChild(style);

  const ov = document.createElement('div');
  ov.id = 'ae-scan-ov';
  ov.innerHTML = `
    <div class="ae-sc-card">
      <div class="ae-sc-head">
        <div>
          <h3>Reality Scanner</h3>
          <div class="ae-sc-sub">Capture any object, circuit, or page for AI vision</div>
        </div>
        <button class="ae-sc-x" id="ae-sc-x">×</button>
      </div>
      <div class="ae-sc-view">
        <video id="ae-sc-video" playsinline autoplay muted></video>
        <div class="ae-sc-reticle"></div>
      </div>
      <div class="ae-sc-body">
        <input class="ae-sc-in" id="ae-sc-prompt" value="Identify what is in this photo and explain it clearly." />
        <div class="ae-sc-row">
          <button class="prim" id="ae-sc-snap">Capture &amp; Attach</button>
          <label class="sec">Choose Photo<input type="file" id="ae-sc-pick" accept="image/*" capture="environment" hidden></label>
        </div>
        <div class="ae-sc-msg" id="ae-sc-msg">Starting rear camera...</div>
      </div>
    </div>`;
  document.body.appendChild(ov);

  let stream = null;
  const video = document.getElementById('ae-sc-video');
  const msg = document.getElementById('ae-sc-msg');

  const stopCam = () => {
    if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
    video.srcObject = null;
  };
  const close = () => { stopCam(); ov.classList.remove('open'); };

  const startCam = async () => {
    msg.textContent = 'Starting rear camera...';
    if (!navigator.mediaDevices?.getUserMedia) {
      msg.textContent = 'Camera unavailable — tap Choose Photo.';
      return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      video.srcObject = stream;
      msg.textContent = 'Frame your subject and tap Capture & Attach.';
    } catch {
      msg.textContent = 'Camera permission denied — tap Choose Photo.';
    }
  };

  const attachFileToChat = (file) => {
    const promptText = document.getElementById('ae-sc-prompt').value.trim();
    const chatFileInput = [...document.querySelectorAll('input[type="file"]')].find(el => el.id !== 'ae-sc-pick');
    const chatTextInput = document.querySelector('textarea, input[type="text"]');
    if (chatTextInput && promptText) {
      chatTextInput.value = promptText;
      chatTextInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (chatFileInput && window.DataTransfer) {
      const dt = new DataTransfer();
      dt.items.add(file);
      chatFileInput.files = dt.files;
      chatFileInput.dispatchEvent(new Event('change', { bubbles: true }));
      close();
      return;
    }
    msg.textContent = 'Attached fallback: open the + icon in chat to select the photo.';
  };

  document.getElementById('ae-sc-snap').onclick = () => {
    if (!video.videoWidth) { msg.textContent = 'Camera not ready — tap Choose Photo.'; return; }
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      attachFileToChat(new File([blob], `aether-scan-${Date.now()}.jpg`, { type: 'image/jpeg' }));
    }, 'image/jpeg', 0.9);
  };

  document.getElementById('ae-sc-pick').onchange = (e) => {
    const f = e.target.files?.[0];
    if (f) attachFileToChat(f);
  };

  document.getElementById('ae-sc-x').onclick = close;
  ov.onclick = (e) => { if (e.target === ov) close(); };

  const injectMenuItem = () => {
    const pop = document.getElementById('ae-menu-pop');
    if (!pop || document.getElementById('ae-m-scan')) return;
    const item = document.createElement('button');
    item.className = 'ae-menu-item';
    item.id = 'ae-m-scan';
    item.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3.5"/></svg>Scanner`;
    item.onclick = () => {
      pop.classList.remove('open');
      document.getElementById('ae-menu-backdrop')?.classList.remove('open');
      ov.classList.add('open');
      startCam();
    };
    pop.appendChild(item);
  };
  setInterval(injectMenuItem, 800);
  window.AetherScanner = { open: () => { ov.classList.add('open'); startCam(); } };
})();
