/* Vexel Vault & Arcade v5 - Cosmic Indigo Interactive Playground (100% Free) */
(function () {
  if (window.__vxVaultV5) return;
  window.__vxVaultV5 = true;

  const LS = {
    coins: () => Number(localStorage.getItem('vx_coins') || 0),
    setCoins: (v) => localStorage.setItem('vx_coins', String(v)),
    xp: () => Number(localStorage.getItem('vx_xp') || 100),
    setXp: (v) => localStorage.setItem('vx_xp', String(v)),
    streak: () => Number(localStorage.getItem('vx_streak') || 1),
    lastDrop: () => localStorage.getItem('vx_last_drop') || '',
    notes: () => { try { return JSON.parse(localStorage.getItem('vx_vault_notes') || '[]'); } catch { return []; } },
    setNotes: (a) => localStorage.setItem('vx_vault_notes', JSON.stringify(a))
  };

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function auraScore() {
    return LS.xp() + LS.streak() * 50 + LS.notes().length * 30 + Math.floor(LS.coins() / 2);
  }

  function auraRank(score) {
    if (score >= 1000) return 'Cosmic Architect';
    if (score >= 500) return 'Rising Builder';
    if (score >= 250) return 'Spark Explorer';
    return 'Nova Starter';
  }

  function injectCSS() {
    if (document.getElementById('vx-vault-v5-css')) return;
    const s = document.createElement('style');
    s.id = 'vx-vault-v5-css';
    s.textContent = `
      #vx-vault-modal { position: fixed; inset: 0; z-index: 99988; background: radial-gradient(circle at 50% 0%, rgba(139,92,246,.32), transparent 46%), linear-gradient(180deg, #0b0719 0%, #05030d 100%); color: #f5f3ff; font-family: 'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif; display: flex; flex-direction: column; }
      .vv-bar { display: flex; align-items: center; gap: 10px; padding: 14px 16px 10px; }
      .vv-icbtn { width: 34px; height: 34px; border-radius: 50%; border: 1px solid rgba(167,139,250,.28); background: rgba(255,255,255,.05); color: #f5f3ff; font-size: 17px; display: flex; align-items: center; justify-content: center; cursor: pointer; }
      .vv-title { font-size: 18px; font-weight: 700; flex: 1; margin: 0; letter-spacing: -.015em; }
      .vv-tabs { display: flex; gap: 6px; padding: 0 14px 12px; overflow-x: auto; }
      .vv-tab { flex: 1; text-align: center; padding: 7px 9px; border-radius: 99px; font-size: 12px; font-weight: 600; color: rgba(221,214,254,.72); background: rgba(255,255,255,.04); border: 1px solid rgba(167,139,250,.2); cursor: pointer; white-space: nowrap; }
      .vv-tab.on { background: linear-gradient(90deg, #6d28d9, #a855f7); color: #fff; border-color: rgba(216,180,254,.7); box-shadow: 0 0 16px rgba(139,92,246,.5); }
      .vv-body { flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 0 14px 28px; }
      .vv-hero { background: radial-gradient(circle at 50% 25%, rgba(124,58,237,.52), rgba(24,14,52,.94) 68%); border: 1px solid rgba(196,181,253,.38); border-radius: 22px; padding: 20px 16px; text-align: center; margin-bottom: 16px; box-shadow: 0 10px 30px rgba(88,28,135,.32); }
      .vv-hero h2 { margin: 8px 0 4px; font-size: 24px; font-weight: 800; letter-spacing: .02em; line-height: 1.08; }
      .vv-hero p { margin: 0 0 14px; font-size: 12.5px; color: rgba(233,213,255,.8); }
      .vv-cta { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 24px; border: none; border-radius: 99px; background: linear-gradient(90deg, #ec4899, #8b5cf6, #3b82f6); color: #fff; font-size: 14px; font-weight: 700; cursor: pointer; box-shadow: 0 6px 24px rgba(139,92,246,.5); }
      .vv-cta.full { width: 100%; }
      .vv-sec { display: flex; align-items: center; justify-content: space-between; margin: 4px 0 10px; font-size: 14.5px; font-weight: 700; }
      .vv-games { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; margin-bottom: 14px; }
      .vv-game { background: linear-gradient(160deg, rgba(36,24,68,.9), rgba(14,10,30,.95)); border: 1px solid rgba(167,139,250,.28); border-radius: 16px; padding: 14px 6px 11px; text-align: center; color: #fff; font-size: 12px; font-weight: 700; cursor: pointer; }
      .vv-game span { display: block; margin-top: 6px; line-height: 1.2; }
      .vv-game.gold { border-color: rgba(251,191,36,.45); background: linear-gradient(160deg, rgba(120,53,15,.72), rgba(28,16,12,.95)); }
      .vv-stage { background: rgba(18,12,38,.92); border: 1px solid rgba(167,139,250,.32); border-radius: 18px; padding: 16px; text-align: center; }
      .vv-aura-score { font-size: 46px; font-weight: 800; line-height: 1.05; margin: 6px 0 2px; background: linear-gradient(90deg, #fff, #e9d5ff); -webkit-background-clip: text; color: transparent; }
      .vv-pill { display: inline-block; background: rgba(255,255,255,.06); border: 1px solid rgba(167,139,250,.26); border-radius: 99px; padding: 6px 14px; font-size: 12px; color: #e9d5ff; margin: 10px 0 16px; }
      .vv-rewards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 14px 0 16px; }
      .vv-rw { background: rgba(26,18,52,.9); border: 1px solid rgba(167,139,250,.26); border-radius: 14px; padding: 12px 6px; text-align: center; }
      .vv-rw strong { display: block; font-size: 13px; margin-top: 6px; color: #fff; }
      .vv-rw span { font-size: 11px; color: rgba(221,214,254,.7); }
      .vv-inp, .vv-ta { width: 100%; box-sizing: border-box; background: rgba(14,10,30,.92); border: 1px solid rgba(167,139,250,.35); border-radius: 14px; padding: 11px 12px; color: #fff; font-size: 13.5px; font-family: inherit; outline: none; }
      .vv-ta { min-height: 82px; resize: vertical; margin-bottom: 10px; }
      .vv-note { background: rgba(24,16,50,.85); border: 1px solid rgba(167,139,250,.22); border-radius: 14px; padding: 11px 12px; margin-top: 8px; display: flex; justify-content: space-between; gap: 10px; font-size: 13px; text-align: left; }
      .vv-del { background: none; border: none; color: #fca5a5; font-size: 16px; cursor: pointer; padding: 0 4px; }
      .vv-deb { background: rgba(24,16,50,.88); border: 1px solid rgba(167,139,250,.26); border-radius: 14px; padding: 12px; margin-top: 10px; text-align: left; font-size: 13px; line-height: 1.45; }
      .vv-deb b { color: #c4b5fd; display: block; margin-bottom: 4px; font-size: 12px; letter-spacing: .04em; text-transform: uppercase; }
    `;
    document.head.appendChild(s);
  }

  function close() {
    const el = document.getElementById('vx-vault-modal');
    if (el) el.remove();
  }

  function downloadAuraPNG() {
    const c = document.createElement('canvas');
    c.width = 720; c.height = 960;
    const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 720, 960);
    bg.addColorStop(0, '#1e1042'); bg.addColorStop(0.55, '#0b0719'); bg.addColorStop(1, '#3b0764');
    g.fillStyle = bg; g.fillRect(0, 0, 720, 960);
    g.strokeStyle = 'rgba(196,181,253,0.45)'; g.lineWidth = 4;
    g.strokeRect(36, 36, 648, 888);
    const score = auraScore();
    g.fillStyle = '#e9d5ff'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center';
    g.fillText('VEXEL AURA CARD', 360, 140);
    g.fillStyle = '#ffffff'; g.font = 'bold 138px sans-serif';
    g.fillText(String(score), 360, 480);
    g.fillStyle = '#facc15'; g.font = 'bold 38px sans-serif';
    g.fillText(auraRank(score), 360, 555);
    g.fillStyle = '#c4b5fd'; g.font = '28px sans-serif';
    g.fillText(`Streak: Day ${LS.streak()}  •  Vault Notes: ${LS.notes().length}`, 360, 650);
    g.fillStyle = 'rgba(221,214,254,0.75)'; g.font = '24px sans-serif';
    g.fillText('Build. Create. Explore. — with VEXEL', 360, 845);
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `vexel-aura-${score}.png`;
    a.click();
  }

  function open(startTab) {
    injectCSS();
    close();
    let tab = startTab || 'arcade';
    let game = null;

    const m = document.createElement('div');
    m.id = 'vx-vault-modal';
    document.body.appendChild(m);

    function render() {
      const score = auraScore();
      const claimed = LS.lastDrop() === todayKey();
      const tabs = [['arcade', 'Arcade'], ['arena', 'Arena'], ['aura', 'Aura'], ['drop', 'Drop'], ['vault', 'Vault']];
      let body = '';

      if (tab === 'arcade') {
        body = `
          <div class="vv-hero">
            <svg width="58" height="40" viewBox="0 0 64 42" fill="none"><rect x="4" y="6" width="56" height="30" rx="15" fill="rgba(79,70,229,.45)" stroke="#93c5fd" stroke-width="2.6"/><path d="M20 15v12M14 21h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="43" cy="18" r="2.8" fill="#f0abfc"/><circle cx="49" cy="23" r="2.8" fill="#60a5fa"/></svg>
            <h2>VEXEL<br>ARCADE</h2>
            <p>Play • Learn • Have Fun</p>
            <button class="vv-cta" id="vv-play-main">▶ Start Playing</button>
          </div>
          <div class="vv-sec"><span>Popular Games</span><span style="font-size:12px;color:#c4b5fd">${LS.coins()} Coins</span></div>
          <div class="vv-games">
            <button class="vv-game" data-g="reflex"><svg width="26" height="26" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#a78bfa" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="#e879f9"/></svg><span>Reflex<br>Tap</span></button>
            <button class="vv-game" data-g="math"><span style="font-size:18px;font-weight:800;color:#93c5fd;margin:0">2+2</span><span>Math<br>Rush</span></button>
            <button class="vv-game gold" data-t="arena"><svg width="26" height="26" viewBox="0 0 24 24" fill="#fbbf24"><path d="M7 4h10v5a5 5 0 01-10 0V4zM12 14v4M8 20h8"/></svg><span>Arena<br>Challenge</span></button>
          </div>
          <div class="vv-stage" id="vv-stage">Tap <b>Start Playing</b> or pick a game to earn free Coins & Aura XP.</div>
        `;
      } else if (tab === 'arena') {
        body = `
          <div class="vv-hero" style="padding:16px">
            <h2 style="font-size:20px;margin:0 0 4px">Arena Challenge</h2>
            <p style="margin:0 0 12px">Get 3 sharp viewpoints on any idea</p>
            <input class="vv-inp" id="vv-arena-q" placeholder="e.g. Should I learn Python or JS first?" />
            <button class="vv-cta full" style="margin-top:10px" id="vv-arena-go">Run 3-Perspective Debate</button>
          </div>
          <div id="vv-arena-out"></div>
        `;
      } else if (tab === 'aura') {
        body = `
          <div class="vv-hero" style="padding:26px 16px">
            <div style="font-size:13px;font-weight:700;letter-spacing:.12em;color:#e9d5ff;margin-bottom:14px">VEXEL AURA CARD</div>
            <svg width="96" height="96" viewBox="0 0 100 100" fill="none">
              <ellipse cx="50" cy="54" rx="44" ry="16" stroke="#c084fc" stroke-width="2.2" opacity=".7"/>
              <rect x="24" y="14" width="52" height="68" rx="12" fill="rgba(76,29,149,.65)" stroke="#d8b4fe" stroke-width="3"/>
              <path d="M50 30l4.5 13.5L68 48l-13.5 4.5L50 66l-4.5-13.5L32 48l13.5-4.5L50 30z" fill="#f0abfc"/>
            </svg>
            <div class="vv-aura-score">${score}</div>
            <div style="font-size:15px;font-weight:700;color:#facc15">${auraRank(score)}</div>
            <div class="vv-pill">Streak: Day ${LS.streak()}  •  Vault Notes: ${LS.notes().length}</div>
            <button class="vv-cta full" id="vv-aura-dl">Download Aura Card PNG</button>
          </div>
        `;
      } else if (tab === 'drop') {
        body = `
          <div class="vv-hero" style="padding:24px 16px">
            <svg width="68" height="68" viewBox="0 0 24 24" fill="none"><rect x="3" y="9" width="18" height="12" rx="2.5" fill="rgba(168,85,247,.42)" stroke="#e879f9" stroke-width="1.8"/><path d="M3 13h18M12 9v12M12 9c-2-4-6-3-5-1s3 1 5 1zm0 0c2-4 6-3 5-1s-3 1-5 1z" stroke="#f5d0fe" stroke-width="1.8"/></svg>
            <h2 style="font-size:22px">Daily Drop</h2>
            <p>Claim your free daily rewards!</p>
            <div class="vv-rewards">
              <div class="vv-rw"><strong style="color:#facc15">+100</strong><span>Coins</span></div>
              <div class="vv-rw"><strong style="color:#c4b5fd">+50</strong><span>Aura XP</span></div>
              <div class="vv-rw"><strong style="color:#6ee7b7">+5</strong><span>Bonus Chats</span></div>
            </div>
            <button class="vv-cta full" id="vv-drop-btn" ${claimed ? 'style="opacity:.6"' : ''}>${claimed ? '✓ Claimed Today' : 'Claim Reward'}</button>
            <div style="font-size:11.5px;color:rgba(221,214,254,.68);margin-top:10px">${claimed ? 'Come back tomorrow for more!' : 'Available now • 100% Free'}</div>
          </div>
        `;
      } else {
        const notes = LS.notes();
        body = `
          <div class="vv-stage" style="text-align:left">
            <div style="font-weight:700;font-size:14px;margin-bottom:8px">Offline Vault Notes</div>
            <textarea class="vv-ta" id="vv-note-in" placeholder="Save ideas, formulas, or prompts offline..."></textarea>
            <button class="vv-cta full" id="vv-note-save">Save Note (+30 Aura)</button>
            <div id="vv-notes-list">
              ${notes.map((n, i) => `<div class="vv-note"><span>${n.replace(/</g, '&lt;')}</span><button class="vv-del" data-del="${i}">×</button></div>`).join('')}
            </div>
          </div>
        `;
      }

      m.innerHTML = `
        <div class="vv-bar">
          <button class="vv-icbtn" id="vv-close" aria-label="Back">←</button>
          <h3 class="vv-title">Vault & Arcade</h3>
          <button class="vv-icbtn" id="vv-x" aria-label="Close">×</button>
        </div>
        <div class="vv-tabs">${tabs.map(([k, l]) => `<button class="vv-tab ${tab === k ? 'on' : ''}" data-vt="${k}">${l}</button>`).join('')}</div>
        <div class="vv-body">${body}</div>
      `;

      m.querySelector('#vv-close').onclick = close;
      m.querySelector('#vv-x').onclick = close;
      m.querySelectorAll('[data-vt]').forEach((b) => { b.onclick = () => { tab = b.getAttribute('data-vt'); game = null; render(); }; });
      m.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => { tab = b.getAttribute('data-t'); render(); }; });

      function startReflex() {
        const st = m.querySelector('#vv-stage');
        if (!st) return;
        let pts = 0; let left = 10;
        st.innerHTML = `<div style="font-size:14px;margin-bottom:10px">Tap the glowing circle fast! <b id="vv-t">${left}s</b> • <b id="vv-p">0</b> pts</div><button id="vv-dot" style="width:74px;height:74px;border-radius:50%;border:none;background:radial-gradient(#f0abfc,#7c3aed);color:#fff;font-weight:800;font-size:13px;cursor:pointer;box-shadow:0 0 24px #a855f7">TAP!</button>`;
        const dot = st.querySelector('#vv-dot');
        dot.onclick = () => { pts++; st.querySelector('#vv-p').textContent = pts; dot.style.transform = `translate(${Math.floor(Math.random()*80-40)}px, ${Math.floor(Math.random()*16-8)}px)`; };
        const iv = setInterval(() => {
          left--;
          const tEl = st.querySelector('#vv-t');
          if (!tEl) { clearInterval(iv); return; }
          tEl.textContent = left + 's';
          if (left <= 0) {
            clearInterval(iv);
            const reward = pts * 5;
            LS.setCoins(LS.coins() + reward); LS.setXp(LS.xp() + pts * 2);
            st.innerHTML = `<div style="font-size:17px;font-weight:800">Score: ${pts} taps</div><p style="color:#facc15;margin:6px 0">+${reward} Coins • +${pts * 2} Aura XP</p><button class="vv-cta" id="vv-again">Play Again</button>`;
            st.querySelector('#vv-again').onclick = startReflex;
          }
        }, 1000);
      }

      function startMath() {
        const st = m.querySelector('#vv-stage');
        if (!st) return;
        const a = Math.floor(Math.random() * 15) + 4;
        const b = Math.floor(Math.random() * 15) + 3;
        const ans = a + b;
        const opts = [ans, ans + 2, ans - 1, ans + 5].sort(() => Math.random() - 0.5);
        st.innerHTML = `<div style="font-size:24px;font-weight:800;margin-bottom:12px">${a} + ${b} = ?</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${opts.map((o) => `<button class="vv-game" data-ans="${o}">${o}</button>`).join('')}</div>`;
        st.querySelectorAll('[data-ans]').forEach((btn) => {
          btn.onclick = () => {
            if (Number(btn.getAttribute('data-ans')) === ans) {
              LS.setCoins(LS.coins() + 15); LS.setXp(LS.xp() + 10);
              st.innerHTML = `<div style="font-size:16px;font-weight:700;color:#6ee7b7">Correct! +15 Coins • +10 XP</div><button class="vv-cta" style="margin-top:10px" id="vv-next-m">Next Question</button>`;
            } else {
              st.innerHTML = `<div style="font-size:16px;font-weight:700;color:#fca5a5">Answer was ${ans}</div><button class="vv-cta" style="margin-top:10px" id="vv-next-m">Try Another</button>`;
            }
            st.querySelector('#vv-next-m').onclick = startMath;
          };
        });
      }

      const pm = m.querySelector('#vv-play-main'); if (pm) pm.onclick = startReflex;
      m.querySelectorAll('[data-g]').forEach((b) => {
        b.onclick = () => { if (b.getAttribute('data-g') === 'reflex') startReflex(); else startMath(); };
      });

      const ar = m.querySelector('#vv-arena-go');
      if (ar) ar.onclick = () => {
        const q = (m.querySelector('#vv-arena-q').value || 'your idea').trim();
        m.querySelector('#vv-arena-out').innerHTML = `
          <div class="vv-deb"><b>Builder</b>Start small on "${q}" today — ship a working v1 first, then polish based on real feedback.</div>
          <div class="vv-deb"><b>Skeptic</b>Before committing to "${q}", list the one biggest bottleneck and test it in 10 minutes so you don't waste hours.</div>
          <div class="vv-deb"><b>Wildcard</b>Combine "${q}" with a completely different skill or audience — that's usually where standout projects come from.</div>
        `;
      };

      const ad = m.querySelector('#vv-aura-dl'); if (ad) ad.onclick = downloadAuraPNG;

      const db = m.querySelector('#vv-drop-btn');
      if (db && !claimed) db.onclick = () => {
        localStorage.setItem('vx_last_drop', todayKey());
        LS.setCoins(LS.coins() + 100);
        LS.setXp(LS.xp() + 50);
        render();
      };

      const ns = m.querySelector('#vv-note-save');
      if (ns) ns.onclick = () => {
        const val = m.querySelector('#vv-note-in').value.trim();
        if (!val) return;
        const arr = LS.notes(); arr.unshift(val); LS.setNotes(arr);
        render();
      };
      m.querySelectorAll('[data-del]').forEach((b) => {
        b.onclick = () => {
          const arr = LS.notes(); arr.splice(Number(b.getAttribute('data-del')), 1); LS.setNotes(arr);
          render();
        };
      });
    }
    render();
  }

  window.VexelVault = { open, close };
})();
