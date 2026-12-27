/* Vexel Gemini UI v1 — Dynamic Send/Voice swap + Full-width clean replies */
(function () {
  if (window.__vxGeminiUI) return;
  window.__vxGeminiUI = true;

  const style = document.createElement('style');
  style.textContent = `
    /* Never show the old giant Read oval or duplicate sidebar buttons */
    .ae-tts-btn, #ae-mem-btn, #ae-export-btn, #vx-auth-btn { display: none !important; }

    /* Gemini-style spacious full-width AI replies */
    #messagesList .message-row.assistant,
    #messagesList .message.assistant,
    #messagesList [data-role="assistant"] {
      max-width: 100% !important;
      width: 100% !important;
    }
    #messagesList .message-row.assistant .message-bubble,
    #messagesList .assistant .message-bubble {
      max-width: 100% !important;
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;
      padding: 4px 2px !important;
    }

    /* Clean composer layout */
    .composer-toolbar {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px !important;
    }
    .vx-hide-btn {
      display: none !important;
    }
    .vx-send-active {
      background: linear-gradient(135deg, #7c3aed, #6366f1) !important;
      color: #ffffff !important;
      border-color: rgba(196,181,253,0.6) !important;
      box-shadow: 0 4px 16px rgba(124, 58, 237, 0.45) !important;
    }

    /* Ensure sidebar history always stays visible & scrollable */
    #sidebar.sidebar { display: flex !important; flex-direction: column !important; overflow-y: auto !important; }
    #historyList.history-list { flex: 1 1 auto !important; min-height: 220px !important; overflow-y: auto !important; }
  `;
  document.head.appendChild(style);

  function getSendBtn() {
    return document.getElementById('sendBtn')
      || document.querySelector('#chatForm button[type="submit"]')
      || document.querySelector('.composer-toolbar button[aria-label*="Send" i]');
  }

  function getVoiceBtn() {
    return document.getElementById('ae-composer-voice-btn');
  }

  function syncComposer() {
    const input = document.getElementById('messageInput');
    const sendBtn = getSendBtn();
    const voiceBtn = getVoiceBtn();
    if (!input) return;

    const hasText = input.value.trim().length > 0;
    if (sendBtn && voiceBtn) {
      if (hasText) {
        sendBtn.classList.remove('vx-hide-btn');
        sendBtn.classList.add('vx-send-active');
        voiceBtn.classList.add('vx-hide-btn');
      } else {
        sendBtn.classList.add('vx-hide-btn');
        sendBtn.classList.remove('vx-send-active');
        voiceBtn.classList.remove('vx-hide-btn');
      }
    }
  }

  function bind() {
    const input = document.getElementById('messageInput');
    if (input && !input.__vxBound) {
      input.__vxBound = true;
      input.addEventListener('input', syncComposer);
      input.addEventListener('keyup', syncComposer);
      input.addEventListener('change', syncComposer);
    }
    const form = document.getElementById('chatForm');
    if (form && !form.__vxBound) {
      form.__vxBound = true;
      form.addEventListener('submit', () => setTimeout(syncComposer, 60));
    }
    syncComposer();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
  new MutationObserver(bind).observe(document.documentElement, { childList: true, subtree: true });
})();
