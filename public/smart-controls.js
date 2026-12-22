(() => {
  'use strict';

  const getEl = (id) => document.getElementById(id);
  const hasState = () => typeof state !== 'undefined' && state && Array.isArray(state.conversations);

  function showToast(msg) {
    let t = getEl('novaToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'novaToast';
      t.className = 'nova-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function stopActiveWork() {
    try { window.speechSynthesis?.cancel(); } catch {}
    if (hasState() && state.isStreaming && state.abortController) {
      state.abortController.abort();
      return true;
    }
    return false;
  }

  /* 1. Regenerate button on latest model reply (and error cards) */
  function attachRegenerate() {
    const list = getEl('messagesList');
    if (!list) return;

    list.querySelectorAll('.nova-regen-btn').forEach((b) => b.remove());
    if (hasState() && state.isStreaming) return;

    const rows = list.querySelectorAll('.message-row.model');
    if (!rows.length) return;
    const lastRow = rows[rows.length - 1];
    if (lastRow.querySelector('.thinking-dots')) return;

    const bubble = lastRow.querySelector('.message-bubble');
    if (!bubble) return;

    let actions = bubble.querySelector('.message-actions');
    if (!actions) {
      actions = document.createElement('div');
      actions.className = 'message-actions';
      bubble.appendChild(actions);
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'msg-action-btn nova-regen-btn';
    btn.title = 'Regenerate response';
    btn.innerHTML = '<span>↻ Regenerate</span>';

    btn.addEventListener('click', () => {
      if (!hasState()) return;
      const conv = typeof getActiveConversation === 'function'
        ? getActiveConversation()
        : state.conversations.find((c) => c.id === state.activeId);
      if (!conv || !conv.messages.length) return;

      stopActiveWork();

      // Drop trailing model/error messages to find the last user prompt
      while (conv.messages.length && conv.messages[conv.messages.length - 1].role !== 'user') {
        conv.messages.pop();
      }
      const lastUser = conv.messages[conv.messages.length - 1];
      if (!lastUser) return;

      conv.messages.pop();
      if (typeof saveConversations === 'function') saveConversations();
      if (typeof renderMessages === 'function') renderMessages();

      const input = getEl('messageInput');
      if (input) {
        input.value = lastUser.text || '';
        state.pendingImages = Array.isArray(lastUser.images) ? [...lastUser.images] : [];
        if (typeof renderAttachments === 'function') renderAttachments();
        if (typeof autoResizeTextarea === 'function') autoResizeTextarea();
        if (typeof updateSendButtonState === 'function') updateSendButtonState();
      }
      if (typeof sendMessage === 'function') sendMessage();
    });

    actions.appendChild(btn);
  }

  /* 2. Export current chat (.md / .txt) */
  function exportConversation(format) {
    if (!hasState()) return;
    const conv = typeof getActiveConversation === 'function'
      ? getActiveConversation()
      : state.conversations.find((c) => c.id === state.activeId);
    if (!conv || !conv.messages.length) {
      showToast('Nothing to export yet');
      return;
    }

    const date = new Date().toISOString().slice(0, 10);
    const title = conv.title || 'Aether AI Chat';
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36) || 'chat';

    let content = '';
    if (format === 'md') {
      content = `# ${title}\n_Exported from Aether AI by Aayuxd on ${date}_\n\n`;
      for (const m of conv.messages) {
        const who = m.role === 'user' ? 'You' : 'Aether';
        const imgNote = m.images?.length ? `\n\n_[${m.images.length} image(s) attached]_` : '';
        content += `## ${who}\n\n${m.text || ''}${imgNote}\n\n---\n\n`;
      }
    } else {
      content = `${title}\nExported from Aether AI by Aayuxd on ${date}\n${'='.repeat(40)}\n\n`;
      for (const m of conv.messages) {
        const who = m.role === 'user' ? 'YOU' : 'Aether';
        const imgNote = m.images?.length ? `\n[${m.images.length} image(s) attached]` : '';
        content += `[${who}]\n${m.text || ''}${imgNote}\n\n`;
      }
    }

    const blob = new Blob([content], { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nova-${slug}-${date}.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Exported .${format} file`);
  }

  function initExportButton() {
    const footer = document.querySelector('.sidebar-footer');
    if (!footer || getEl('exportChatBtn')) return;

    const btn = document.createElement('button');
    btn.id = 'exportChatBtn';
    btn.type = 'button';
    btn.className = 'sidebar-footer-btn';
    btn.title = 'Export current conversation';
    btn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg><span>Export chat</span>';

    btn.addEventListener('click', () => {
      let modal = getEl('novaExportModal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'novaExportModal';
        modal.className = 'nova-export-modal hidden';
        modal.innerHTML = `
          <div class="nova-export-card">
            <div class="nova-export-title">Export conversation</div>
            <button type="button" class="nova-export-opt" data-fmt="md">Markdown (.md)</button>
            <button type="button" class="nova-export-opt" data-fmt="txt">Plain Text (.txt)</button>
            <button type="button" class="nova-export-cancel">Cancel</button>
          </div>
        `;
        modal.addEventListener('click', (e) => {
          const opt = e.target.closest('[data-fmt]');
          if (opt) {
            exportConversation(opt.dataset.fmt);
            modal.classList.add('hidden');
            return;
          }
          if (e.target === modal || e.target.closest('.nova-export-cancel')) {
            modal.classList.add('hidden');
          }
        });
        document.body.appendChild(modal);
      }
      if (typeof closeMobileSidebar === 'function') closeMobileSidebar();
      modal.classList.remove('hidden');
    });

    footer.insertBefore(btn, footer.firstChild);
  }

  /* 3. Clean stop/cancel when switching chats, starting new chat, or clearing */
  function initCleanCancel() {
    document.addEventListener('click', (e) => {
      if (!hasState() || !state.isStreaming) return;
      const target = e.target;
      const newBtn = target.closest('#newChatBtn');
      const clearBtn = target.closest('#clearChatBtn');
      const histItem = target.closest('.history-item');

      if (!newBtn && !clearBtn && !histItem) return;
      if (target.closest('.history-delete-btn')) return;

      e.preventDefault();
      e.stopPropagation();
      stopActiveWork();

      setTimeout(() => {
        if (newBtn) {
          state.activeId = null;
          if (typeof saveConversations === 'function') saveConversations();
          if (typeof renderHistory === 'function') renderHistory();
          if (typeof renderMessages === 'function') renderMessages();
          if (typeof closeMobileSidebar === 'function') closeMobileSidebar();
          getEl('messageInput')?.focus();
        } else if (clearBtn) {
          clearBtn.click();
        } else if (histItem) {
          histItem.click();
        }
      }, 90);
    }, true);
  }

  function init() {
    initExportButton();
    initCleanCancel();
    attachRegenerate();

    const list = getEl('messagesList');
    if (list) {
      let timer = null;
      const obs = new MutationObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(attachRegenerate, 120);
      });
      obs.observe(list, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
