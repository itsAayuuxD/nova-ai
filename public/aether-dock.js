(() => {
  'use strict';

  const SVG_GRID = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 17l.9 2.1L22 20l-2.1.9L19 23l-.9-2.1L16 20l2.1-.9L19 17z"/></svg>`;
  const SVG_CLOSE = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>`;

  function injectStyles() {
    if (document.getElementById('aetherDockStyles')) return;
    const st = document.createElement('style');
    st.id = 'aetherDockStyles';
    st.textContent = `
      /* Hide individual scattered floating buttons — unified inside Dock */
      #nv2Fab, #adbFab, #aehFab, #awsBtn { display: none !important; }

      #adkWrap {
        position: fixed;
        right: 14px;
        bottom: 126px;
        z-index: 99970;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 9px;
        font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
      }
      #adkMenu {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 8px;
        opacity: 0;
        transform: translateY(12px) scale(.94);
        pointer-events: none;
        transition: opacity .2s ease, transform .22s cubic-bezier(.22,1,.36,1);
      }
      #adkWrap.open #adkMenu {
        opacity: 1;
        transform: translateY(0) scale(1);
        pointer-events: auto;
      }
      .adk-item {
        display: inline-flex;
        align-items: center;
        gap: 9px;
        padding: 9px 14px;
        border-radius: 999px;
        border: 1px solid rgba(255,255,255,.14);
        background: rgba(13,17,30,.92);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        color: #f1f5ff;
        font-size: 12.5px;
        font-weight: 600;
        cursor: pointer;
        box-shadow: 0 10px 26px rgba(0,0,0,.48);
        white-space: nowrap;
        transition: border-color .15s, transform .12s;
      }
      .adk-item:active { transform: scale(.95); }
      .adk-item.web-on {
        border-color: #38bdf8;
        color: #e0f2fe;
        box-shadow: 0 0 18px rgba(56,189,248,.32);
      }
      #adkMain {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        border: 1px solid rgba(167,139,250,.48);
        background: linear-gradient(145deg, #4f46e5, #0891b2);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 10px 28px rgba(79,70,229,.42), 0 0 0 1px rgba(255,255,255,.08) inset;
        transition: transform .18s cubic-bezier(.22,1,.36,1), background .2s;
      }
      #adkMain:active { transform: scale(.92); }
      #adkWrap.open #adkMain { background: linear-gradient(145deg, #1e293b, #0f172a); }
    `;
    document.head.appendChild(st);
  }

  // Generate sleek PNG Share Card of latest Aether reply
  function createShareCard() {
    const msgs = document.querySelectorAll('.message.assistant, .msg.assistant, [data-role="assistant"]');
    const last = msgs[msgs.length - 1];
    const text = (last?.querySelector('.message-content, .msg-content, .markdown-body')?.textContent || last?.textContent || '').trim();
    if (!text) return alert('Send a message first to create a share card!');

    const canvas = document.createElement('canvas');
    const W = (canvas.width = 1080);
    const H = (canvas.height = 1080);
    const ctx = canvas.getContext('2d');

    // Deep obsidian gradient backdrop
    const bg = ctx.createRadialGradient(540, 260, 60, 540, 540, 820);
    bg.addColorStop(0, '#1e1b4b');
    bg.addColorStop(0.55, '#090d1a');
    bg.addColorStop(1, '#03050a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle glass card frame
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.strokeStyle = 'rgba(129,140,248,0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(72, 92, W - 144, H - 184, 42);
    ctx.fill();
    ctx.stroke();

    // Header
    ctx.fillStyle = '#a5b4fc';
    ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
    ctx.fillText('AETHER AI  ·  BY AAYUXD', 124, 178);

    // Divider
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(124, 212);
    ctx.lineTo(W - 124, 212);
    ctx.stroke();

    // Word-wrap answer snippet
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '400 38px system-ui, -apple-system, sans-serif';
    const words = text.replace(/\s+/g, ' ').slice(0, 420).split(' ');
    let line = '';
    let y = 290;
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > W - 248) {
        ctx.fillText(line, 124, y);
        line = w;
        y += 56;
        if (y > 830) { line += '...'; break; }
      } else {
        line = test;
      }
    }
    if (line && y <= 840) ctx.fillText(line, 124, y);

    // Footer watermark
    ctx.fillStyle = '#38bdf8';
    ctx.font = '600 28px system-ui, -apple-system, sans-serif';
    ctx.fillText('nova-ai-6c4s.onrender.com', 124, H - 146);

    const a = document.createElement('a');
    a.download = 'aether-ai-card.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  }

  function buildDock() {
    if (document.getElementById('adkWrap')) return;
    const wrap = document.createElement('div');
    wrap.id = 'adkWrap';
    wrap.innerHTML = `
      <div id="adkMenu">
        <button type="button" class="adk-item" id="adkWeb">🌐 Web Search</button>
        <button type="button" class="adk-item" id="adkPolish">✨ Polish Prompt</button>
        <button type="button" class="adk-item" id="adkDual">⚡ Dual-Brain</button>
        <button type="button" class="adk-item" id="adkVoice">🎙️ Live Voice</button>
        <button type="button" class="adk-item" id="adkMem">🧠 Memory</button>
        <button type="button" class="adk-item" id="adkShare">📸 Share Card</button>
      </div>
      <button type="button" id="adkMain" aria-label="Aether Actions">${SVG_GRID}</button>
    `;
    document.body.appendChild(wrap);

    const mainBtn = wrap.querySelector('#adkMain');
    const webBtn = wrap.querySelector('#adkWeb');

    const syncWeb = () => {
      const on = localStorage.getItem('aether_web_search_v1') === 'true';
      webBtn.classList.toggle('web-on', on);
      webBtn.textContent = on ? '🌐 Web Search: ON' : '🌐 Web Search';
    };
    const toggle = (force) => {
      const open = typeof force === 'boolean' ? force : !wrap.classList.contains('open');
      wrap.classList.toggle('open', open);
      mainBtn.innerHTML = open ? SVG_CLOSE : SVG_GRID;
      if (open) syncWeb();
    };

    mainBtn.addEventListener('click', () => toggle());
    webBtn.addEventListener('click', () => {
      document.getElementById('awsBtn')?.click();
      syncWeb();
    });
    wrap.querySelector('#adkPolish').addEventListener('click', () => { toggle(false); document.getElementById('aehFab')?.click(); });
    wrap.querySelector('#adkDual').addEventListener('click', () => { toggle(false); document.getElementById('adbFab')?.click(); });
    wrap.querySelector('#adkVoice').addEventListener('click', () => { toggle(false); window.novaLive2?.open?.(); });
    wrap.querySelector('#adkMem').addEventListener('click', () => { toggle(false); window.novaMemory?.open?.(); });
    wrap.querySelector('#adkShare').addEventListener('click', () => { toggle(false); createShareCard(); });

    syncWeb();
  }

  function init() {
    injectStyles();
    buildDock();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
