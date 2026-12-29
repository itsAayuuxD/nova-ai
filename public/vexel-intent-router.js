/* Vexel Smart Intent Router v1 — Auto-routes visual requests to /api/image (zero MutationObserver) */
(function () {
  if (window.__vxIntentRouter) return;
  window.__vxIntentRouter = true;

  // Fix horizontal clipping on mobile code blocks & replies
  const css = document.createElement('style');
  css.textContent = `
    #messagesList pre, #messagesList .code-block, #messagesList [class*="code"] {
      max-width: 100% !important;
      overflow-x: auto !important;
      box-sizing: border-box !important;
    }
    #messagesList .message-bubble, #messagesList .message-content {
      max-width: calc(100vw - 68px) !important;
      overflow-wrap: anywhere !important;
      box-sizing: border-box !important;
    }
  `;
  document.head.appendChild(css);

  const NOT_IMAGE = /\b(code|coding|python|javascript|js|html|css|java|cpp|sql|script|function|class|program|app|website|web\s*app|game|calculator|essay|story|poem|song|lyrics|music|lofi|lo-fi|beat|beats|melody|track|audio|sound|chord|chords|rap|video|animation|email|letter|resume|plan|list|notes|summary|summarize|quiz|mcq|pdf|caption|bio|quote|explain|solve|debug|fix)\b/i;

  const EXPLICIT_IMAGE = /\b(generate|create|make|draw|paint|sketch|render|show)\s+(me\s+)?(a\s+|an\s+|some\s+)?(4k\s+|hd\s+|ultra\s+|realistic\s+)?(image|img|pic|picture|photo|wallpaper|poster|artwork|art|illustration|portrait|avatar)\b|\b(image|photo|pic|wallpaper|logo|poster|tasveer)\s+bana\b|\b4k\s+image\b|\bdraw\s+(me\s+)?a\b/i;

  const SHORT_MAKE = /^\s*(make|create|draw|generate|banao|bana)\s+(me\s+)?(a|an|ek)?\s*[a-z0-9][a-z0-9\s\-]{2,45}\s*$/i;

  function isImageIntent(text) {
    const t = String(text || '').trim();
    if (!t || t.length > 220) return false;
    if (NOT_IMAGE.test(t)) return false;
    if (EXPLICIT_IMAGE.test(t)) return true;
    if (SHORT_MAKE.test(t) && t.split(/\s+/).length <= 8) return true;
    return false;
  }

  function cleanPrompt(text) {
    return String(text || '')
      .replace(/^\s*(please\s+)?(generate|create|make|draw|paint|sketch|render|show)\s+(me\s+)?(a\s+|an\s+)?/i, '')
      .replace(/\b(image|photo|pic|bana|banao)\b/gi, '')
      .trim() || String(text || '').trim();
  }

  const origFetch = window.fetch;
  if (typeof origFetch === 'function' && !origFetch.__vxIntentWrapped) {
    const wrapped = function (resource, init) {
      try {
        const url = typeof resource === 'string' ? resource : (resource && resource.url) || '';
        const isChatPost = url.includes('/api/') && !url.includes('/api/image') && !url.includes('report-bug')
          && init && (!init.method || init.method.toUpperCase() === 'POST') && typeof init.body === 'string';
        if (isChatPost) {
          const payload = JSON.parse(init.body);
          const rawMsg = (payload && typeof payload.message === 'string') ? payload.message : '';
          // Ignore messages that already have an attached file or memory header wrapping
          const userPart = rawMsg.includes('[End Memory]') ? rawMsg.split('[End Memory]').pop().trim() : rawMsg.trim();
          const hasAttachedDoc = userPart.includes('Attached file:');
          if (!hasAttachedDoc && !payload.image && isImageIntent(userPart)) {
            const prompt = cleanPrompt(userPart);
            const seed = Math.floor(Math.random() * 999999);
            const imgUrl = '/api/image?prompt=' + encodeURIComponent(prompt) + '&seed=' + seed;
            const md = `Here's your **${prompt}**:\n\n[${imgUrl}]`;
            const sse =
              `data: ${JSON.stringify({ type: 'delta', text: md })}\n\n` +
              `data: ${JSON.stringify({ type: 'done', model: 'vexel-visual' })}\n\n`;
            return Promise.resolve(new Response(sse, {
              status: 200,
              headers: { 'Content-Type': 'text/event-stream; charset=utf-8' }
            }));
          }
        }
      } catch (_) {}
      return origFetch.call(this, resource, init);
    };
    wrapped.__vxIntentWrapped = true;
    window.fetch = wrapped;
  }
})();
