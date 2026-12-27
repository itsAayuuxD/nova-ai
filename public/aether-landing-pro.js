/* Vexel Landing Pro v1 — Non-destructive flagship showcase appended below hero (₹0) */
(function () {
  if (window.__aeLandingProLoaded) return;
  window.__aeLandingProLoaded = true;

  const style = document.createElement('style');
  style.textContent = `
    /* UNLOCK-SCROLL-V2 */
    html, body {
      height: auto !important;
      min-height: 100% !important;
      overflow-x: hidden !important;
      overflow-y: auto !important;
      scroll-behavior: smooth;
    }
    #ae-lp-jump {
      position: fixed;
      left: 50%;
      bottom: 18px;
      transform: translateX(-50%);
      z-index: 40;
      padding: 8px 16px;
      border-radius: 999px;
      border: 1px solid rgba(167, 139, 250, 0.45);
      background: rgba(16, 10, 34, 0.85);
      backdrop-filter: blur(10px);
      color: #ede9fe;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
      transition: opacity 0.25s ease, transform 0.25s ease;
    }
    #ae-lp-jump.hide {
      opacity: 0;
      pointer-events: none;
      transform: translateX(-50%) translateY(8px);
    }
    #ae-lp-root {
      position: relative;
      z-index: 5;
      width: 100%;
      max-width: 1060px;
      margin: 0 auto;
      padding: 40px 20px 80px 20px;
      box-sizing: border-box;
      color: #f3f0ff;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
    }
    #ae-lp-root * { box-sizing: border-box; }

    .ae-lp-status-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 10px;
      margin: 8px auto 44px auto;
    }
    .ae-lp-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 6px 13px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 500;
      color: #ddd6fe;
      background: rgba(139, 92, 246, 0.12);
      border: 1px solid rgba(167, 139, 250, 0.28);
      backdrop-filter: blur(8px);
    }
    .ae-lp-dot {
      width: 7px;
      height: 7px;
      border-radius: 999px;
      background: #94a3b8;
      box-shadow: 0 0 8px rgba(148,163,184,0.6);
    }
    .ae-lp-dot.online {
      background: #22c55e;
      box-shadow: 0 0 10px rgba(34, 197, 94, 0.9);
      animation: aePulseDot 2s ease-in-out infinite;
    }
    @keyframes aePulseDot {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.25); opacity: 0.72; }
    }

    .ae-lp-sec {
      margin-bottom: 64px;
      opacity: 0;
      transform: translateY(18px);
      transition: opacity 0.6s ease, transform 0.6s ease;
    }
    .ae-lp-sec.in {
      opacity: 1;
      transform: translateY(0);
    }
    .ae-lp-eyebrow {
      text-align: center;
      font-size: 11.5px;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #a78bfa;
      margin-bottom: 8px;
    }
    .ae-lp-h2 {
      text-align: center;
      font-size: clamp(24px, 4.4vw, 36px);
      font-weight: 700;
      line-height: 1.15;
      margin: 0 0 12px 0;
      background: linear-gradient(135deg, #ffffff 0%, #ddd6fe 55%, #a78bfa 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .ae-lp-lead {
      text-align: center;
      max-width: 600px;
      margin: 0 auto 28px auto;
      font-size: 14.5px;
      line-height: 1.6;
      color: rgba(221, 214, 254, 0.76);
    }

    /* Interactive Demo */
    .ae-lp-demo {
      border-radius: 20px;
      padding: 20px;
      background: linear-gradient(180deg, rgba(24, 16, 48, 0.85) 0%, rgba(12, 8, 26, 0.92) 100%);
      border: 1px solid rgba(167, 139, 250, 0.28);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
    }
    .ae-lp-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 16px;
    }
    .ae-lp-chip {
      padding: 7px 13px;
      border-radius: 999px;
      border: 1px solid rgba(167, 139, 250, 0.28);
      background: rgba(139, 92, 246, 0.10);
      color: #e9d5ff;
      font-size: 12.5px;
      cursor: pointer;
      font-family: inherit;
      transition: all 0.16s ease;
    }
    .ae-lp-chip:hover, .ae-lp-chip.active {
      background: linear-gradient(135deg, rgba(124,58,237,0.45), rgba(99,102,241,0.45));
      border-color: rgba(196, 181, 253, 0.7);
      color: #ffffff;
    }
    .ae-lp-screen {
      border-radius: 14px;
      padding: 16px;
      background: rgba(6, 4, 16, 0.78);
      border: 1px solid rgba(167, 139, 250, 0.18);
      min-height: 118px;
    }
    .ae-lp-msg-u {
      font-size: 12.5px;
      color: #c4b5fd;
      margin-bottom: 8px;
      font-weight: 600;
    }
    .ae-lp-msg-a {
      font-size: 14px;
      line-height: 1.6;
      color: #f5f3ff;
      white-space: pre-wrap;
    }
    .ae-lp-cursor {
      display: inline-block;
      width: 7px;
      height: 14px;
      background: #a78bfa;
      margin-left: 2px;
      vertical-align: middle;
      animation: aeBlink 0.9s infinite;
    }
    @keyframes aeBlink { 0%, 50% { opacity: 1; } 51%, 100% { opacity: 0; } }
    .ae-lp-demo-cta {
      display: flex;
      justify-content: flex-end;
      margin-top: 14px;
    }
    .ae-lp-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 18px;
      border-radius: 12px;
      border: none;
      background: linear-gradient(135deg, #7c3aed 0%, #6366f1 100%);
      color: #ffffff;
      font-size: 13.5px;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      box-shadow: 0 10px 26px rgba(124, 58, 237, 0.35);
      transition: transform 0.16s ease, box-shadow 0.16s ease;
    }
    .ae-lp-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 14px 32px rgba(124, 58, 237, 0.5);
    }

    /* Bento Grid */
    .ae-lp-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 16px;
    }
    .ae-lp-card {
      padding: 20px;
      border-radius: 18px;
      background: linear-gradient(180deg, rgba(25, 17, 50, 0.72) 0%, rgba(12, 8, 26, 0.86) 100%);
      border: 1px solid rgba(167, 139, 250, 0.22);
      transition: border-color 0.2s ease, transform 0.2s ease;
    }
    .ae-lp-card:hover {
      border-color: rgba(167, 139, 250, 0.55);
      transform: translateY(-2px);
    }
    .ae-lp-ico {
      width: 38px;
      height: 38px;
      border-radius: 11px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: rgba(139, 92, 246, 0.18);
      border: 1px solid rgba(167, 139, 250, 0.35);
      color: #c4b5fd;
      margin-bottom: 12px;
    }
    .ae-lp-card h3 {
      margin: 0 0 6px 0;
      font-size: 16px;
      font-weight: 600;
      color: #ffffff;
    }
    .ae-lp-card p {
      margin: 0;
      font-size: 13.5px;
      line-height: 1.55;
      color: rgba(221, 214, 254, 0.75);
    }

    /* Comparison Table */
    .ae-lp-table-wrap {
      overflow-x: auto;
      border-radius: 18px;
      border: 1px solid rgba(167, 139, 250, 0.24);
      background: rgba(14, 9, 30, 0.82);
    }
    .ae-lp-table {
      width: 100%;
      border-collapse: collapse;
      min-width: 460px;
      font-size: 13.5px;
    }
    .ae-lp-table th, .ae-lp-table td {
      padding: 13px 16px;
      text-align: left;
      border-bottom: 1px solid rgba(167, 139, 250, 0.12);
    }
    .ae-lp-table th {
      color: #ddd6fe;
      font-weight: 600;
      background: rgba(139, 92, 246, 0.10);
    }
    .ae-lp-table tr:last-child td { border-bottom: none; }
    .ae-lp-yes { color: #4ade80; font-weight: 600; }
    .ae-lp-mid { color: rgba(221, 214, 254, 0.65); }

    /* FAQ */
    .ae-lp-faq {
      max-width: 760px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .ae-lp-q {
      border-radius: 14px;
      border: 1px solid rgba(167, 139, 250, 0.22);
      background: rgba(18, 12, 38, 0.78);
      overflow: hidden;
    }
    .ae-lp-q summary {
      list-style: none;
      cursor: pointer;
      padding: 15px 18px;
      font-size: 14.5px;
      font-weight: 600;
      color: #f5f3ff;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .ae-lp-q summary::-webkit-details-marker { display: none; }
    .ae-lp-q summary::after {
      content: "+";
      font-size: 18px;
      color: #a78bfa;
      transition: transform 0.2s ease;
    }
    .ae-lp-q[open] summary::after {
      content: "−";
    }
    .ae-lp-q p {
      margin: 0;
      padding: 0 18px 16px 18px;
      font-size: 13.5px;
      line-height: 1.6;
      color: rgba(221, 214, 254, 0.78);
    }

    /* Footer */
    .ae-lp-footer {
      margin-top: 24px;
      padding-top: 26px;
      border-top: 1px solid rgba(167, 139, 250, 0.18);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      font-size: 12.5px;
      color: rgba(196, 181, 253, 0.7);
    }
    .ae-lp-footer a {
      color: #c4b5fd;
      text-decoration: none;
      margin-left: 14px;
    }
    .ae-lp-footer a:hover { color: #ffffff; }
    .ae-lp-cta-box {
      text-align: center;
      padding: 36px 22px;
      border-radius: 22px;
      background: radial-gradient(circle at 50% 0%, rgba(124, 58, 237, 0.30), rgba(12, 8, 26, 0.92) 70%);
      border: 1px solid rgba(167, 139, 250, 0.32);
    }
    .ae-lp-cta-box p {
      margin: 0 auto 20px auto;
      max-width: 520px;
      font-size: 14px;
      color: rgba(221, 214, 254, 0.8);
    }
  `;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'ae-lp-root';
  root.innerHTML = `
    <div class="ae-lp-status-bar">
      <span class="ae-lp-pill"><span class="ae-lp-dot" id="ae-lp-health-dot"></span><span id="ae-lp-health-txt">Checking status...</span></span>
      <span class="ae-lp-pill">Free to Start · No Card</span>
      <span class="ae-lp-pill">Web + Android App</span>
      <span class="ae-lp-pill">Built by Aayuxd</span>
    </div>

    <section class="ae-lp-sec">
      <div class="ae-lp-eyebrow">Interactive Preview</div>
      <h2 class="ae-lp-h2">Try what Vexel can do</h2>
      <p class="ae-lp-lead">Tap a prompt to preview instant answers — then open the real chat with zero sign-up required.</p>
      <div class="ae-lp-demo">
        <div class="ae-lp-chips" id="ae-lp-chips"></div>
        <div class="ae-lp-screen">
          <div class="ae-lp-msg-u" id="ae-lp-u"></div>
          <div class="ae-lp-msg-a" id="ae-lp-a"></div>
        </div>
        <div class="ae-lp-demo-cta">
          <a class="ae-lp-btn" href="/chat.html">Open Vexel Chat →</a>
        </div>
      </div>
    </section>

    <section class="ae-lp-sec">
      <div class="ae-lp-eyebrow">Capabilities</div>
      <h2 class="ae-lp-h2">Everything you expect from a flagship AI</h2>
      <p class="ae-lp-lead">Designed to be fast, private, and free — powered by multi-model routing so it keeps working even under heavy traffic.</p>
      <div class="ae-lp-grid">
        <div class="ae-lp-card">
          <div class="ae-lp-ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg></div>
          <h3>Live 3D Voice Orb</h3>
          <p>Speak naturally in English or Hinglish with an animated audio-reactive voice interface built for mobile.</p>
        </div>
        <div class="ae-lp-card">
          <div class="ae-lp-ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg></div>
          <h3>Multi-Model Auto-Fallback</h3>
          <p>Instant routing across Gemini, Groq, and Cloudflare Workers AI keeps replies fast and reliable.</p>
        </div>
        <div class="ae-lp-card">
          <div class="ae-lp-ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg></div>
          <h3>Code Preview &amp; Copy</h3>
          <p>One-tap copy buttons and a sandboxed live preview modal for HTML and SVG snippets right inside chat.</p>
        </div>
        <div class="ae-lp-card">
          <div class="ae-lp-ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
          <h3>Document &amp; Code Reader</h3>
          <p>Attach or drag-and-drop .txt, .md, .js, .py, .json, .csv, and .sql files for instant summaries and debugging.</p>
        </div>
        <div class="ae-lp-card">
          <div class="ae-lp-ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div>
          <h3>Private On-Device Memory</h3>
          <p>Save your name, language style, and custom instructions right on your device — never stored on our server.</p>
        </div>
        <div class="ae-lp-card">
          <div class="ae-lp-ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div>
          <h3>Chat Search &amp; Export</h3>
          <p>Search past chats instantly, listen to replies with Read Aloud, stop long streams, or export any chat as Markdown.</p>
        </div>
      </div>
    </section>

    <section class="ae-lp-sec">
      <div class="ae-lp-eyebrow">Why Vexel</div>
      <h2 class="ae-lp-h2">Built for everyday speed</h2>
      <div class="ae-lp-table-wrap">
        <table class="ae-lp-table">
          <thead>
            <tr>
              <th>Feature</th>
              <th>Vexel</th>
              <th>Typical Paid AI</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Cost to start</td><td class="ae-lp-yes">Free (no card)</td><td class="ae-lp-mid">Paid tiers for best speed</td></tr>
            <tr><td>Roman Hinglish support</td><td class="ae-lp-yes">Built-in</td><td class="ae-lp-mid">Inconsistent</td></tr>
            <tr><td>Animated 3D Voice mode</td><td class="ae-lp-yes">Included</td><td class="ae-lp-mid">Limited or paid</td></tr>
            <tr><td>On-device custom memory</td><td class="ae-lp-yes">Yes (localStorage)</td><td class="ae-lp-mid">Cloud-only</td></tr>
            <tr><td>Live HTML / SVG preview</td><td class="ae-lp-yes">Included</td><td class="ae-lp-mid">Plan-gated</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="ae-lp-sec">
      <div class="ae-lp-eyebrow">FAQ</div>
      <h2 class="ae-lp-h2">Common questions</h2>
      <div class="ae-lp-faq">
        <details class="ae-lp-q" open>
          <summary>Is Vexel really free to use?</summary>
          <p>Yes. You can jump straight into chat as a guest with no credit card and no subscription required.</p>
        </details>
        <details class="ae-lp-q">
          <summary>Where is my Memory &amp; chat history stored?</summary>
          <p>Your Memory note, custom instructions, and guest chat history live locally inside your browser/phone via localStorage.</p>
        </details>
        <details class="ae-lp-q">
          <summary>What if one AI model is busy or slow?</summary>
          <p>Vexel automatically falls back across multiple fast providers (Gemini, Groq, and Cloudflare Workers AI) so you still get a reply.</p>
        </details>
        <details class="ae-lp-q">
          <summary>Can I use it as an app on Android?</summary>
          <p>Yes. Open Vexel in Chrome and tap "Add to Home screen" (or install the APK) — it launches directly into chat.</p>
        </details>
      </div>
    </section>

    <section class="ae-lp-sec">
      <div class="ae-lp-cta-box">
        <h2 class="ae-lp-h2" style="margin-bottom:10px;">Start chatting in one tap</h2>
        <p>Fast replies, live 3D voice, code preview, and private memory — all in one clean app.</p>
        <a class="ae-lp-btn" href="/chat.html">Launch Vexel →</a>
      </div>
    </section>

    <footer class="ae-lp-footer">
      <div>© 2026 Vexel by Aayuxd</div>
      <div>
        <a href="/chat.html">Open App</a>
        <a href="/?landing=1">Home</a>
        <a href="/privacy.html">Privacy</a>
        <a href="mailto:itsaayuxd9@gmail.com">Contact</a>
      </div>
    </footer>
  `;

  function mount() {
    if (document.getElementById('ae-lp-root')) return;
    document.body.appendChild(root);
    const jump = document.createElement('button');
    jump.type = 'button';
    jump.id = 'ae-lp-jump';
    jump.textContent = 'Explore features ↓';
    jump.addEventListener('click', () => root.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    document.body.appendChild(jump);
    window.addEventListener('scroll', () => {
      jump.classList.toggle('hide', window.scrollY > 120);
    }, { passive: true });

    // Live health ping
    fetch('/health', { cache: 'no-store' })
      .then(r => r.json())
      .then(d => {
        const dot = document.getElementById('ae-lp-health-dot');
        const txt = document.getElementById('ae-lp-health-txt');
        if (d && d.status === 'ok' && dot && txt) {
          dot.classList.add('online');
          txt.textContent = 'All systems online';
        }
      })
      .catch(() => {
        const txt = document.getElementById('ae-lp-health-txt');
        if (txt) txt.textContent = 'Waking server...';
      });

    // Interactive prompt demo
    const demos = [
      {
        label: 'Hinglish caption',
        q: 'Write a short chill Instagram caption in Roman Hinglish for a late-night coding photo.',
        a: 'Raat ko chai, laptop, aur bas code. Duniya so rahi hai aur main apna future build kar raha hoon.\n\n#LateNightBuild #AetherAI'
      },
      {
        label: 'Debug JS',
        q: 'Why does JSON.parse fail on my API response?',
        a: 'Usually the server returned HTML (like a 502 error page) instead of JSON.\n\nCheck res.ok and content-type first:\nif (!res.ok) throw new Error(await res.text());'
      },
      {
        label: 'Study plan',
        q: 'Give me a focused 2-hour revision plan before an exam.',
        a: '0–15 min: Scan weak chapters only.\n15–70 min: Solve 5 past-paper questions without peeking.\n70–100 min: Review mistakes and write 1-page cheat notes.\n100–120 min: Quick recall quiz.'
      },
      {
        label: 'Build a timer',
        q: 'Make a tiny Pomodoro timer layout idea.',
        a: 'Keep it clean: 1 giant circular countdown, Start/Pause pill, 25/5/15 mode switcher, and a subtle completion chime. Hit Open Vexel Chat to generate and preview the live HTML!'
      }
    ];

    const chipsWrap = document.getElementById('ae-lp-chips');
    const elU = document.getElementById('ae-lp-u');
    const elA = document.getElementById('ae-lp-a');
    let timer = null;

    function playDemo(idx) {
      if (timer) clearInterval(timer);
      const d = demos[idx];
      Array.from(chipsWrap.children).forEach((b, i) => b.classList.toggle('active', i === idx));
      elU.textContent = 'You: ' + d.q;
      elA.innerHTML = '';
      let i = 0;
      timer = setInterval(() => {
        i += 2;
        elA.textContent = d.a.slice(0, i);
        const cur = document.createElement('span');
        cur.className = 'ae-lp-cursor';
        elA.appendChild(cur);
        if (i >= d.a.length) {
          clearInterval(timer);
          timer = null;
          elA.textContent = d.a;
        }
      }, 22);
    }

    demos.forEach((d, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ae-lp-chip';
      b.textContent = d.label;
      b.addEventListener('click', () => playDemo(idx));
      chipsWrap.appendChild(b);
    });
    playDemo(0);

    // Scroll reveal
    const secs = Array.from(root.querySelectorAll('.ae-lp-sec'));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.12 });
      secs.forEach(s => io.observe(s));
    } else {
      secs.forEach(s => s.classList.add('in'));
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
