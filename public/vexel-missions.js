/* Vexel Missions: goal tracker + interactive step checklist + AI planner */
(function () {
  if (window.__vxMissions) return;
  window.__vxMissions = true;

  var KEY = 'vexel_missions_v1';
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }

  var st = document.createElement('style');
  st.textContent = `
    #vxMissionModal{position:fixed;inset:0;z-index:10030;display:none;flex-direction:column;background:#060612;color:#f3f4f6;font-family:inherit;}
    #vxMissionModal.open{display:flex;}
    .vxm-head{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:#0d0e1f;border-bottom:1px solid #23254a;}
    .vxm-head h3{margin:0;font-size:17px;font-weight:800;color:#fff;}
    .vxm-close{border:1px solid #262952;background:#141630;color:#fff;width:34px;height:34px;border-radius:10px;font-size:20px;line-height:1;cursor:pointer;}
    .vxm-body{flex:1;overflow-y:auto;padding:14px;}
    .vxm-new{display:flex;gap:8px;margin-bottom:14px;}
    .vxm-new input{flex:1;min-width:0;border:1px solid #262952;background:#0d0e1f;color:#fff;border-radius:12px;padding:11px 12px;font-size:14px;outline:none;}
    .vxm-btn{border:none;background:#fff;color:#060612;font-weight:800;font-size:13px;padding:0 14px;border-radius:12px;cursor:pointer;white-space:nowrap;}
    .vxm-btn.ghost{background:#151836;color:#cbd5e1;border:1px solid #2e3268;padding:7px 10px;font-size:12px;}
    .vxm-card{background:#0d0e1f;border:1px solid #23254a;border-radius:16px;padding:14px;margin-bottom:12px;}
    .vxm-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;}
    .vxm-title{font-weight:800;font-size:15px;color:#fff;word-break:break-word;}
    .vxm-del{border:none;background:transparent;color:#94a3b8;font-size:18px;cursor:pointer;padding:2px 6px;}
    .vxm-bar{height:6px;border-radius:999px;background:#1a1c38;overflow:hidden;margin-bottom:10px;}
    .vxm-fill{height:100%;background:linear-gradient(90deg,#38bdf8,#a855f7);transition:width .2s ease;}
    .vxm-pct{font-size:11.5px;color:#94a3b8;margin-bottom:8px;}
    .vxm-step{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid #1a1d3a;}
    .vxm-step input[type=checkbox]{width:17px;height:17px;accent-color:#a855f7;flex-shrink:0;}
    .vxm-step span{flex:1;min-width:0;font-size:13.5px;line-height:1.35;word-break:break-word;}
    .vxm-step.done span{text-decoration:line-through;opacity:.55;}
    .vxm-addstep{display:flex;gap:6px;margin-top:10px;}
    .vxm-addstep input{flex:1;min-width:0;border:1px solid #23254a;background:#080917;color:#fff;border-radius:10px;padding:8px 10px;font-size:13px;}
    .vxm-empty{text-align:center;color:#94a3b8;font-size:13.5px;padding:42px 16px;line-height:1.5;}
  `;
  document.head.appendChild(st);

  var modal = document.createElement('div');
  modal.id = 'vxMissionModal';
  modal.innerHTML =
    '<div class="vxm-head"><h3>🎯 Vexel Missions</h3><button type="button" class="vxm-close">&times;</button></div>' +
    '<div class="vxm-body">' +
      '<div class="vxm-new">' +
        '<input id="vxmGoalIn" type="text" placeholder="Enter a goal (e.g. Build my portfolio site)" />' +
        '<button type="button" class="vxm-btn" id="vxmCreateBtn">Add</button>' +
      '</div>' +
      '<div id="vxmList"></div>' +
    '</div>';
  document.body.appendChild(modal);

  function closeModal() { modal.classList.remove('open'); }
  modal.querySelector('.vxm-close').addEventListener('click', closeModal);

  function askInChat(text) {
    closeModal();
    var input = document.querySelector('#messageInput, #promptInput, #chatInput, textarea');
    if (input) {
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
    }
  }

  function render() {
    var listEl = modal.querySelector('#vxmList');
    var list = load();
    listEl.innerHTML = '';
    if (!list.length) {
      listEl.innerHTML = '<div class="vxm-empty">No missions yet.<br>Add a goal above, break it into steps, and track your progress right inside Vexel.</div>';
      return;
    }
    list.forEach(function (m, mi) {
      var done = m.steps.filter(function (s) { return s.done; }).length;
      var total = m.steps.length;
      var pct = total ? Math.round((done / total) * 100) : 0;

      var card = document.createElement('div');
      card.className = 'vxm-card';
      card.innerHTML =
        '<div class="vxm-top"><span class="vxm-title"></span><button type="button" class="vxm-del" title="Delete mission">&times;</button></div>' +
        '<div class="vxm-pct">' + done + '/' + total + ' steps done (' + pct + '%)</div>' +
        '<div class="vxm-bar"><div class="vxm-fill" style="width:' + pct + '%"></div></div>' +
        '<div style="margin-bottom:8px;"><button type="button" class="vxm-btn ghost vxm-ai-plan">✨ AI Plan Steps</button></div>' +
        '<div class="vxm-steps"></div>' +
        '<div class="vxm-addstep"><input type="text" placeholder="Add a step..." /><button type="button" class="vxm-btn ghost">+</button></div>';

      card.querySelector('.vxm-title').textContent = m.title;
      card.querySelector('.vxm-del').addEventListener('click', function () {
        var cur = load();
        cur.splice(mi, 1);
        save(cur);
        render();
      });
      card.querySelector('.vxm-ai-plan').addEventListener('click', function () {
        askInChat('Break this goal into 5 short, actionable numbered steps (no fluff): "' + m.title + '"');
      });

      var stepsWrap = card.querySelector('.vxm-steps');
      m.steps.forEach(function (step, si) {
        var row = document.createElement('div');
        row.className = 'vxm-step' + (step.done ? ' done' : '');
        var cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = !!step.done;
        cb.addEventListener('change', function () {
          var cur = load();
          if (cur[mi] && cur[mi].steps[si]) cur[mi].steps[si].done = cb.checked;
          save(cur);
          render();
        });
        var txt = document.createElement('span');
        txt.textContent = step.text;
        var askBtn = document.createElement('button');
        askBtn.type = 'button';
        askBtn.className = 'vxm-btn ghost';
        askBtn.textContent = 'Ask';
        askBtn.addEventListener('click', function () {
          askInChat('Help me complete this step for my goal "' + m.title + '": ' + step.text);
        });
        row.appendChild(cb);
        row.appendChild(txt);
        row.appendChild(askBtn);
        stepsWrap.appendChild(row);
      });

      var addIn = card.querySelector('.vxm-addstep input');
      var addBtn = card.querySelector('.vxm-addstep button');
      function addStep() {
        var val = (addIn.value || '').trim();
        if (!val) return;
        var cur = load();
        cur[mi].steps.push({ text: val, done: false });
        save(cur);
        render();
      }
      addBtn.addEventListener('click', addStep);
      addIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') addStep(); });

      listEl.appendChild(card);
    });
  }

  function createGoal() {
    var input = modal.querySelector('#vxmGoalIn');
    var title = (input.value || '').trim();
    if (!title) return;
    var cur = load();
    cur.unshift({ title: title, steps: [] });
    save(cur);
    input.value = '';
    render();
  }
  modal.querySelector('#vxmCreateBtn').addEventListener('click', createGoal);
  modal.querySelector('#vxmGoalIn').addEventListener('keydown', function (e) { if (e.key === 'Enter') createGoal(); });

  function openMissions() {
    document.querySelector('.sidebar-close, #closeSidebarBtn, .sidebar-overlay')?.click?.();
    render();
    modal.classList.add('open');
  }
  window.openVexelMissions = openMissions;

  // Inject button into sidebar #ahNav
  function injectBtn() {
    var nav = document.getElementById('ahNav');
    if (!nav || document.getElementById('vxMissionsNavBtn')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ah-row';
    btn.id = 'vxMissionsNavBtn';
    btn.innerHTML = '<span class="ah-row-left">🎯 <span>Missions</span></span>';
    btn.addEventListener('click', openMissions);
    nav.prepend(btn);
  }
  setInterval(injectBtn, 1500);
  injectBtn();
})();
