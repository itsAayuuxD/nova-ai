(() => {
  'use strict';

  const PIN_KEY = 'nova_pinned_chats_v1';
  let query = '';
  let observer = null;

  function getPinned() {
    try {
      const arr = JSON.parse(localStorage.getItem(PIN_KEY) || '[]');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  }

  function savePinned(set) {
    localStorage.setItem(PIN_KEY, JSON.stringify([...set]));
  }

  function getConvByTitleIndex(item, allItems) {
    if (typeof state === 'undefined' || !Array.isArray(state.conversations)) return null;
    const idx = allItems.indexOf(item);
    return state.conversations[idx] || null;
  }

  function mountSearch() {
    const section = document.querySelector('.history-section');
    const list = document.getElementById('historyList');
    if (!section || !list || document.getElementById('novaChatSearch')) return;

    const wrap = document.createElement('div');
    wrap.className = 'nova-search-wrap';
    wrap.innerHTML = '<input id="novaChatSearch" class="nova-chat-search" type="search" placeholder="Search chats..." autocomplete="off" aria-label="Search conversations" />';
    section.insertBefore(wrap, list);

    wrap.querySelector('input').addEventListener('input', (e) => {
      query = (e.target.value || '').trim().toLowerCase();
      applyFilterAndPins();
    });
  }

  function applyFilterAndPins() {
    const list = document.getElementById('historyList');
    if (!list) return;
    if (observer) observer.disconnect();

    const pinned = getPinned();
    const items = Array.from(list.querySelectorAll('.history-item'));

    items.forEach((item, i) => {
      if (!item.dataset.novaOrg) {
        item.dataset.novaOrg = '1';
        const conv = getConvByTitleIndex(item, items);
        if (conv) item.dataset.convId = conv.id;

        const delBtn = item.querySelector('.history-delete-btn');
        const mini = document.createElement('div');
        mini.className = 'nova-item-tools';

        const pinBtn = document.createElement('button');
        pinBtn.type = 'button';
        pinBtn.className = 'nova-mini-btn';
        pinBtn.title = 'Pin / Unpin';
        pinBtn.textContent = '📌';
        pinBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = item.dataset.convId;
          if (!id) return;
          const set = getPinned();
          if (set.has(id)) set.delete(id);
          else set.add(id);
          savePinned(set);
          applyFilterAndPins();
        });

        const renBtn = document.createElement('button');
        renBtn.type = 'button';
        renBtn.className = 'nova-mini-btn';
        renBtn.title = 'Rename chat';
        renBtn.textContent = '✏️';
        renBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = item.dataset.convId;
          if (!id || typeof state === 'undefined') return;
          const c = state.conversations.find((x) => x.id === id);
          if (!c) return;
          const next = prompt('Rename conversation:', c.title || '');
          if (next && next.trim()) {
            c.title = next.trim().slice(0, 60);
            if (typeof saveConversations === 'function') saveConversations();
            if (typeof renderHistory === 'function') renderHistory();
          }
        });

        mini.append(pinBtn, renBtn);
        if (delBtn) item.insertBefore(mini, delBtn);
        else item.appendChild(mini);
      }

      const id = item.dataset.convId;
      const isPin = id && pinned.has(id);
      item.classList.toggle('nova-pinned', Boolean(isPin));
      item.style.order = isPin ? '-1' : String(i);

      const title = (item.querySelector('.history-item-title')?.textContent || '').toLowerCase();
      const match = !query || title.includes(query);
      item.style.display = match ? '' : 'none';
    });

    list.style.display = 'flex';
    list.style.flexDirection = 'column';

    if (observer) observer.observe(list, { childList: true });
  }

  function init() {
    mountSearch();
    const list = document.getElementById('historyList');
    if (!list) return;
    observer = new MutationObserver(() => applyFilterAndPins());
    applyFilterAndPins();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(init, 100));
  } else {
    setTimeout(init, 100);
  }
})();
