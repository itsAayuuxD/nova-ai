/* ==========================================================================
   Vexel — Frontend Application Controller
   Real-time SSE streaming · LocalStorage history · Multimodal · Voice input
   ========================================================================== */

const STORAGE_KEYS = {
  CONVERSATIONS: 'nova_ai_conversations_v1',
  ACTIVE_ID: 'nova_ai_active_id_v1',
  SETTINGS: 'nova_ai_settings_v1',
  THEME: 'nova_ai_theme_v1'
};

const DEFAULT_SETTINGS = {
  model: 'gemini-4-hydrogen',
  temperature: 0.7,
  systemInstruction: ''
};

const MAX_PENDING_IMAGES = 4;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

// Application State
const state = {
  conversations: [],
  activeId: null,
  settings: { ...DEFAULT_SETTINGS },
  models: [],
  pendingImages: [],
  isStreaming: false,
  abortController: null,
  recognition: null,
  isRecording: false
};

// DOM Elements
const els = {
  sidebar: document.getElementById('sidebar'),
  sidebarBackdrop: document.getElementById('sidebarBackdrop'),
  openSidebarBtn: document.getElementById('openSidebarBtn'),
  closeSidebarBtn: document.getElementById('closeSidebarBtn'),
  newChatBtn: document.getElementById('newChatBtn'),
  historyList: document.getElementById('historyList'),
  clearAllBtn: document.getElementById('clearAllBtn'),
  clearChatBtn: document.getElementById('clearChatBtn'),
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  modelPillBtn: document.getElementById('modelPillBtn'),
  activeModelLabel: document.getElementById('activeModelLabel'),
  apiStatusDot: document.getElementById('apiStatusDot'),
  apiConfigBanner: document.getElementById('apiConfigBanner'),
  chatViewport: document.getElementById('chatViewport'),
  welcomeScreen: document.getElementById('welcomeScreen'),
  messagesList: document.getElementById('messagesList'),
  chatForm: document.getElementById('chatForm'),
  messageInput: document.getElementById('messageInput'),
  sendBtn: document.getElementById('sendBtn'),
  stopBtn: document.getElementById('stopBtn'),
  attachBtn: document.getElementById('attachBtn'),
  imageInput: document.getElementById('imageInput'),
  attachmentStrip: document.getElementById('attachmentStrip'),
  dropOverlay: document.getElementById('dropOverlay'),
  voiceBtn: document.getElementById('voiceBtn'),
  voiceStatus: document.getElementById('voiceStatus'),
  settingsModal: document.getElementById('settingsModal'),
  openSettingsBtn: document.getElementById('openSettingsBtn'),
  openSettingsSidebarBtn: document.getElementById('openSettingsSidebarBtn'),
  closeSettingsBtn: document.getElementById('closeSettingsBtn'),
  modelSelect: document.getElementById('modelSelect'),
  modelDescription: document.getElementById('modelDescription'),
  temperatureRange: document.getElementById('temperatureRange'),
  temperatureValue: document.getElementById('temperatureValue'),
  systemPromptInput: document.getElementById('systemPromptInput'),
  modalStatusDot: document.getElementById('modalStatusDot'),
  modalStatusText: document.getElementById('modalStatusText'),
  saveSettingsBtn: document.getElementById('saveSettingsBtn'),
  resetSettingsBtn: document.getElementById('resetSettingsBtn')
};

/* ==========================================================================
   Safe HTML Escaping & Lightweight Markdown Renderer
   ========================================================================== */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderInlineMarkdown(text) {
  let out = escapeHtml(text);

  // Inline code
  out = out.replace(/`([^`\n]+)`/g, '<code class="inline-code">$1</code>');
  // Links [label](https://...)
  out = out.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
  );
  // Bold **text**
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic *text*
  out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');

  return out;
}

function renderMarkdown(rawText) {
  if (!rawText) return '';

  // Extract fenced code blocks first so their contents are never mangled
  const codeBlocks = [];
  const withPlaceholders = rawText.replace(/```([a-zA-Z0-9_+-]*)\n([\s\S]*?)```/g, (_m, lang, code) => {
    const id = `@@CODE_BLOCK_${codeBlocks.length}@@`;
    codeBlocks.push({
      lang: lang || 'text',
      code: code.replace(/\n$/, '')
    });
    return id;
  });

  // Extract math blocks before HTML escaping so KaTeX renders cleanly
  const katexBlocks = [];
  const stashMath = (expr, displayMode) => {
    const id = '@@KATEX_' + katexBlocks.length + '@@';
    katexBlocks.push({ expr: expr.trim(), displayMode });
    return id;
  };
  let preMath = withPlaceholders
    .replace(/\$\$([\s\S]+?)\$\$/g, (_m, e) => stashMath(e, true))
    .replace(/\\\[([\s\S]+?)\\\]/g, (_m, e) => stashMath(e, true))
    .replace(/\\\((.+?)\\\)/g, (_m, e) => stashMath(e, false))
    .replace(/\$([^$\n]+?)\$/g, (_m, e) => stashMath(e, false));

  const lines = preMath.split('\n');
  const html = [];
  let inUl = false;
  let inOl = false;
  let inTable = false;

  const closeLists = () => {
    if (inUl) { html.push('</ul>'); inUl = false; }
    if (inOl) { html.push('</ol>'); inOl = false; }
  };

  const closeTable = () => {
    if (inTable) { html.push('</tbody></table>'); inTable = false; }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (/^@@CODE_BLOCK_(\d+)@@$/.test(trimmed)) {
      closeLists();
      closeTable();
      html.push(trimmed);
      continue;
    }

    if (!trimmed) {
      closeLists();
      closeTable();
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      closeLists();
      closeTable();
      const level = headingMatch[1].length;
      html.push(`<h${level}>${renderInlineMarkdown(headingMatch[2])}</h${level}>`);
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      closeLists();
      closeTable();
      html.push(`<blockquote>${renderInlineMarkdown(trimmed.slice(2))}</blockquote>`);
      continue;
    }

    // Markdown Table
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      closeLists();
      const cells = trimmed.slice(1, -1).split('|').map((c) => c.trim());
      const nextLine = (lines[i + 1] || '').trim();
      const isSeparator = cells.every((c) => /^:?-{2,}:?$/.test(c));

      if (isSeparator) {
        continue;
      }

      if (!inTable && nextLine.startsWith('|') && /^[\s|:-]+$/.test(nextLine)) {
        html.push('<table><thead><tr>');
        cells.forEach((c) => html.push(`<th>${renderInlineMarkdown(c)}</th>`));
        html.push('</tr></thead><tbody>');
        inTable = true;
        continue;
      }

      if (inTable) {
        html.push('<tr>');
        cells.forEach((c) => html.push(`<td>${renderInlineMarkdown(c)}</td>`));
        html.push('</tr>');
        continue;
      }
    } else {
      closeTable();
    }

    // Unordered list
    const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (ulMatch) {
      if (inOl) { html.push('</ol>'); inOl = false; }
      if (!inUl) { html.push('<ul>'); inUl = true; }
      html.push(`<li>${renderInlineMarkdown(ulMatch[1])}</li>`);
      continue;
    }

    // Ordered list
    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      if (inUl) { html.push('</ul>'); inUl = false; }
      if (!inOl) { html.push('<ol>'); inOl = true; }
      html.push(`<li>${renderInlineMarkdown(olMatch[1])}</li>`);
      continue;
    }

    closeLists();
    if (/^-{3,}$/.test(trimmed)) { html.push('<hr class="md-divider" />'); continue; }
    html.push(`<p>${renderInlineMarkdown(trimmed)}</p>`);
  }

  closeLists();
  closeTable();

  let result = html.join('\n');

  // Re-insert fenced code blocks with Copy button
  codeBlocks.forEach((block, index) => {
    const encoded = encodeURIComponent(block.code);
    const blockHtml = `
      <div class="code-block">
        <div class="code-block-header">
          <span>${escapeHtml(block.lang)}</span>
          <button type="button" class="copy-code-btn" data-code="${encoded}">Copy code</button>
        </div>
        <pre><code>${escapeHtml(block.code)}</code></pre>
      </div>
    `;
    result = result.replace(`@@CODE_BLOCK_${index}@@`, blockHtml);
  });

  // Restore KaTeX rendered equations
  katexBlocks.forEach((m, index) => {
    let rendered = escapeHtml(m.expr);
    if (window.katex && window.katex.renderToString) {
      try {
        rendered = window.katex.renderToString(m.expr, {
          displayMode: m.displayMode,
          throwOnError: false,
          strict: false
        });
      } catch {}
    }
    result = result.replace('@@KATEX_' + index + '@@', rendered);
  });

  return result;
}

/* ==========================================================================
   Persistence & Conversation Management
   ========================================================================== */

function generateId() {
  return `conv_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function loadFromStorage() {
  try {
    const savedConvs = JSON.parse(localStorage.getItem(STORAGE_KEYS.CONVERSATIONS) || '[]');
    if (Array.isArray(savedConvs)) {
      state.conversations = savedConvs;
    }
    const savedActiveId = localStorage.getItem(STORAGE_KEYS.ACTIVE_ID);
    if (savedActiveId && state.conversations.some((c) => c.id === savedActiveId)) {
      state.activeId = savedActiveId;
    }
    const savedSettings = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || '{}');
    state.settings = { ...DEFAULT_SETTINGS, ...savedSettings };
  } catch {
    state.conversations = [];
  }
}

function saveConversations() {
  try {
    localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(state.conversations));
    if (state.activeId) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_ID, state.activeId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_ID);
    }
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function getActiveConversation() {
  return state.conversations.find((c) => c.id === state.activeId) || null;
}

function createConversation(initialTitle = 'New conversation') {
  const conv = {
    id: generateId(),
    title: initialTitle,
    updatedAt: Date.now(),
    messages: []
  };
  state.conversations.unshift(conv);
  state.activeId = conv.id;
  saveConversations();
  renderHistory();
  renderMessages();
  return conv;
}

function deriveTitle(text, hasImages) {
  const clean = (text || '').trim().replace(/\s+/g, ' ');
  if (!clean && hasImages) return 'Image analysis';
  return clean.length > 42 ? `${clean.slice(0, 42)}…` : clean || 'New conversation';
}

/* ==========================================================================
   UI Rendering
   ========================================================================== */

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.THEME);
  if (saved === 'light' || saved === 'dark') {
    applyTheme(saved);
  } else {
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark ? 'dark' : 'light');
  }
}

function renderHistory() {
  els.historyList.innerHTML = '';
  if (state.conversations.length === 0) {
    els.historyList.innerHTML = '<div class="history-empty">No conversations yet</div>';
    return;
  }

  for (const conv of state.conversations) {
    const item = document.createElement('div');
    item.className = `history-item${conv.id === state.activeId ? ' active' : ''}`;
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');

    const titleSpan = document.createElement('span');
    titleSpan.className = 'history-item-title';
    titleSpan.textContent = conv.title;

    const delBtn = document.createElement('button');
    delBtn.className = 'history-delete-btn';
    delBtn.type = 'button';
    delBtn.setAttribute('aria-label', `Delete ${conv.title}`);
    delBtn.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';

    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteConversation(conv.id);
    });

    item.addEventListener('click', () => selectConversation(conv.id));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectConversation(conv.id);
      }
    });

    item.append(titleSpan, delBtn);
    els.historyList.appendChild(item);
  }
}

function createNovaAvatar() {
  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="msgNovaGrad" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#6D5DF6" />
          <stop offset="52%" stop-color="#4F8CFF" />
          <stop offset="100%" stop-color="#EC6EAD" />
        </linearGradient>
      </defs>
      <path d="M18 5L21.5 14.5L31 18L21.5 21.5L18 31L14.5 21.5L5 18L14.5 14.5L18 5Z" fill="url(#msgNovaGrad)" />
    </svg>
  `;
  return avatar;
}

function renderMessages() {
  const conv = getActiveConversation();
  const hasMessages = conv && conv.messages.length > 0;

  els.welcomeScreen.classList.toggle('hidden', Boolean(hasMessages));
  els.messagesList.classList.toggle('hidden', !hasMessages);
  els.messagesList.innerHTML = '';

  if (!hasMessages) return;

  for (const msg of conv.messages) {
    appendMessageElement(msg);
  }
  scrollToBottom();
}

function appendMessageElement(msg) {
  const row = document.createElement('div');
  row.className = `message-row ${msg.role}`;
  if (msg.id) row.dataset.msgId = msg.id;

  if (msg.role === 'model') {
    row.appendChild(createNovaAvatar());
  }

  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';

  if (Array.isArray(msg.images) && msg.images.length > 0) {
    const imgGrid = document.createElement('div');
    imgGrid.className = 'message-images';
    for (const img of msg.images) {
      const imgEl = document.createElement('img');
      imgEl.src = `data:${img.mimeType};base64,${img.data}`;
      imgEl.alt = img.name || 'Attached image';
      imgGrid.appendChild(imgEl);
    }
    bubble.appendChild(imgGrid);
  }

  if (msg.role === 'user') {
    if (msg.text) {
      const textDiv = document.createElement('div');
      textDiv.className = 'user-text';
      textDiv.textContent = msg.text;
      bubble.appendChild(textDiv);
    }
  } else {
    const contentDiv = document.createElement('div');
    contentDiv.className = 'markdown-body';
    if (msg.isError) {
      contentDiv.innerHTML = `<div class="error-card">${escapeHtml(msg.text)}</div>`;
    } else if (msg.isThinking) {
      contentDiv.innerHTML = '<div class="thinking-dots" aria-label="NOVA is thinking"><span></span><span></span><span></span></div>';
    } else {
      contentDiv.innerHTML = renderMarkdown(msg.text);
    }
    bubble.appendChild(contentDiv);

    if (!msg.isThinking && !msg.isError && msg.text) {
      bubble.appendChild(createMessageActions(msg.text));
    }
  }

  row.appendChild(bubble);
  els.messagesList.appendChild(row);
  return row;
}


let _novaActiveSpeakBtn = null;
function novaStopSpeaking() {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  if (_novaActiveSpeakBtn) {
    const lbl = _novaActiveSpeakBtn.querySelector('span');
    if (lbl) lbl.textContent = 'Listen';
    _novaActiveSpeakBtn.classList.remove('speaking');
    _novaActiveSpeakBtn = null;
  }
}
function novaSpeakText(rawText, btn) {
  if (!window.speechSynthesis) {
    alert('Read aloud is not supported on this device.');
    return;
  }
  const alreadyThis = _novaActiveSpeakBtn === btn;
  novaStopSpeaking();
  if (alreadyThis) return;

  // Clean Markdown & code blocks so NOVA speaks naturally
  const clean = String(rawText || '')
    .replace(/```[\s\S]*?```/g, ' Code block omitted. ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' equation ')
    .replace(/\$([^$\n]+)\$/g, '$1')
    .replace(/[#>*_`~]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return;

  const utter = new SpeechSynthesisUtterance(clean);
  utter.rate = 1.02;
  utter.pitch = 1.0;
  const lbl = btn.querySelector('span');
  if (lbl) lbl.textContent = 'Stop';
  btn.classList.add('speaking');
  _novaActiveSpeakBtn = btn;
  utter.onend = () => { if (_novaActiveSpeakBtn === btn) novaStopSpeaking(); };
  utter.onerror = () => { if (_novaActiveSpeakBtn === btn) novaStopSpeaking(); };
  window.speechSynthesis.speak(utter);
}

function createMessageActions(rawText) {
  const actions = document.createElement('div');
  actions.className = 'message-actions';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'msg-action-btn';
  copyBtn.innerHTML = `
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
    <span>Copy response</span>
  `;

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(rawText);
      const label = copyBtn.querySelector('span');
      label.textContent = 'Copied';
      setTimeout(() => {
        label.textContent = 'Copy response';
      }, 1500);
    } catch {
      // Clipboard fallback ignored
    }
  });

  actions.appendChild(copyBtn);

  const speakBtn = document.createElement('button');
  speakBtn.type = 'button';
  speakBtn.className = 'msg-action-btn speak-btn';
  speakBtn.innerHTML = `
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
    </svg>
    <span>Listen</span>
  `;
  speakBtn.addEventListener('click', () => novaSpeakText(rawText, speakBtn));
  actions.appendChild(speakBtn);
  return actions;
}

function scrollToBottom() {
  if (els.chatViewport.scrollHeight - els.chatViewport.scrollTop - els.chatViewport.clientHeight < 140) { els.chatViewport.scrollTop = els.chatViewport.scrollHeight; }
}

function selectConversation(id) {
  if (state.isStreaming) return;
  state.activeId = id;
  saveConversations();
  renderHistory();
  renderMessages();
  closeMobileSidebar();
}

function deleteConversation(id) {
  if (state.isStreaming && state.activeId === id) {
    state.abortController?.abort();
  }
  state.conversations = state.conversations.filter((c) => c.id !== id);
  if (state.activeId === id) {
    state.activeId = state.conversations[0]?.id || null;
  }
  saveConversations();
  renderHistory();
  renderMessages();
}

/* ==========================================================================
   Multimodal Image Handling
   ========================================================================== */

function renderAttachments() {
  els.attachmentStrip.innerHTML = '';
  els.attachmentStrip.classList.toggle('hidden', state.pendingImages.length === 0);

  state.pendingImages.forEach((img, index) => {
    const thumb = document.createElement('div');
    thumb.className = 'attachment-thumb';

    const imageEl = document.createElement('img');
    imageEl.src = `data:${img.mimeType};base64,${img.data}`;
    imageEl.alt = img.name;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'attachment-remove';
    removeBtn.setAttribute('aria-label', 'Remove image');
    removeBtn.textContent = '×';
    removeBtn.addEventListener('click', () => {
      state.pendingImages.splice(index, 1);
      renderAttachments();
      updateSendButtonState();
    });

    thumb.append(imageEl, removeBtn);
    els.attachmentStrip.appendChild(thumb);
  });
}

function handleFiles(fileList) {
  const files = Array.from(fileList || []);
  for (const file of files) {
    if (state.pendingImages.length >= MAX_PENDING_IMAGES) {
      alert(`You can attach up to ${MAX_PENDING_IMAGES} images per message.`);
      break;
    }
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      alert(`Unsupported file "${file.name}". Please use PNG, JPEG, WebP, or GIF.`);
      continue;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      alert(`"${file.name}" exceeds the 5 MB image size limit.`);
      continue;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.split(',')[1];
      if (base64) {
        state.pendingImages.push({
          name: file.name,
          mimeType: file.type,
          data: base64
        });
        renderAttachments();
        updateSendButtonState();
      }
    };
    reader.readAsDataURL(file);
  }
}

/* ==========================================================================
   Streaming Chat Request to Express Backend
   ========================================================================== */

function updateSendButtonState() {
  const hasText = els.messageInput.value.trim().length > 0;
  const hasImages = state.pendingImages.length > 0;
  els.sendBtn.disabled = state.isStreaming || (!hasText && !hasImages);
}

function setStreamingUI(streaming) {
  state.isStreaming = streaming;
  els.sendBtn.classList.toggle('hidden', streaming);
  els.stopBtn.classList.toggle('hidden', !streaming);
  els.messageInput.disabled = streaming;
  updateSendButtonState();
}


function extractImagePrompt(text) {
  const t = (text || '').trim();
  if (/^\/img\s+/i.test(t)) return t.replace(/^\/img\s+/i, '').trim();
  // Pattern A: "generate/make/create/draw (me) (an) image/picture/photo/wallpaper (of) X"
  let m = t.match(/^(?:please\s+)?(?:can you\s+|could you\s+)?(?:generate|create|make|draw|paint|render)\s+(?:me\s+)?(?:an?\s+)?(?:image|picture|photo|art|illustration|drawing|wallpaper)\s+(?:of\s+)?(.+)$/i);

  // Pattern C: Vexel smart image intent (casual English + extra nouns + Hinglish)
  if (!m) {
    const cleanT = t.replace(/^(?:hey|hi|bro|yo|vexel|please|pls|plz|can u|can you|could u|could you|just|ok|okay)[,\s]+/i, '').trim();
    const imgNouns = '(?:image|img|picture|pic|pics|photo|wallpaper|logo|poster|banner|avatar|pfp|dp|icon|thumbnail|art|artwork|illustration|drawing|sketch|portrait|sticker)';
    m = cleanT.match(new RegExp('^(?:generate|create|make|draw|paint|render|design|sketch|imagine|show me|give me|gimme)\\s+(?:me\\s+)?(?:an?\\s+|some\\s+)?' + imgNouns + '(?:\\s+(?:of|for|about|showing))?\\s+(.+)$', 'i'));
    if (!m) {
      m = cleanT.match(new RegExp('^(?:generate|create|make|draw|paint|render|design|sketch|imagine)\\s+(?:me\\s+)?(?:an?\\s+)?(.+?)\\s+' + imgNouns + '(?:\\s+(.*))?$', 'i'));
    }
    if (!m) {
      // Hinglish: "ek sports car ki photo bana do" / "neon logo banao"
      const h = cleanT.match(new RegExp('(.+?)\\s+' + imgNouns + '\\s*(?:bana\\s*do|banao|bana|dikha\\s*do|dikhao|create\\s*karo|generate\\s*karo)', 'i'));
      if (h) m = [h[0], h[1]];
    }
  }  if (m && m[1]) return m[1].trim();
  // Pattern B: "make/create/generate X image/picture/photo/wallpaper ..."
  m = t.match(/^(?:please\s+)?(?:can you\s+|could you\s+)?(?:generate|create|make|draw|paint|render)\s+(?:me\s+)?(.+?)\s+(?:image|picture|photo|art|illustration|drawing|wallpaper)(?:\s+(.*))?$/i);
  if (m && m[1]) return (m[1] + (m[2] ? ' ' + m[2] : '')).trim();
  return null;
}

async function handleImageGeneration(promptText, rawUserText) {
  let conv = getActiveConversation();
  if (!conv) conv = createConversation(deriveTitle(rawUserText, false));
  else if (conv.messages.length === 0) conv.title = deriveTitle(rawUserText, false);

  const userMsg = { id: generateId(), role: 'user', text: rawUserText, images: [] };
  conv.messages.push(userMsg);
  conv.updatedAt = Date.now();
  saveConversations();
  renderHistory();

  els.messageInput.value = '';
  els.messageInput.style.height = 'auto';
  updateSendButtonState();
  els.welcomeScreen.classList.add('hidden');
  els.messagesList.classList.remove('hidden');
  appendMessageElement(userMsg);

  const row = document.createElement('div');
  row.className = 'message-row model';
  row.appendChild(createNovaAvatar());
  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';

  const card = document.createElement('div');
  card.className = 'gen-img-card';
  const loader = document.createElement('div');
  loader.className = 'gen-img-loader';
  loader.innerHTML = '<span>Generating image...</span>';

  const seed = Math.floor(Math.random() * 1000000);
  const imgUrl = '/api/image?prompt=' + encodeURIComponent(promptText) + '&seed=' + seed;
  const img = document.createElement('img');
  img.alt = promptText;
  img.onload = () => {
    img.classList.add('loaded');
    loader.remove();
    scrollToBottom();
  };
  img.onerror = () => {
    loader.innerHTML = '<span style="color:#ff6b86;padding:12px;text-align:center;">Image service is busy right now. Try again in a moment.</span>';
  };
  img.src = imgUrl;

  card.append(loader, img);
  bubble.appendChild(card);

  const cap = document.createElement('div');
  cap.className = 'gen-img-caption';
  cap.textContent = 'Prompt: ' + promptText;
  bubble.appendChild(cap);

  const actions = document.createElement('div');
  actions.className = 'message-actions';
  const openBtn = document.createElement('a');
  openBtn.className = 'msg-action-btn';
  openBtn.href = imgUrl;
  openBtn.target = '_blank';
  openBtn.rel = 'noopener noreferrer';
  openBtn.textContent = 'Open / Save image';
  actions.appendChild(openBtn);
  bubble.appendChild(actions);

  row.appendChild(bubble);
  els.messagesList.appendChild(row);
  scrollToBottom();
}

async function sendMessage(e) {
  if (e) e.preventDefault();
  if (state.isStreaming) return;

  const text = els.messageInput.value.trim();
  const images = [...state.pendingImages];
  if (!text && images.length === 0) return;
  const imgPrompt = images.length === 0 ? extractImagePrompt(text) : null;
  if (imgPrompt) {
    handleImageGeneration(imgPrompt, text);
    return;
  }

  let conv = getActiveConversation();
  if (!conv) {
    conv = createConversation(deriveTitle(text, images.length > 0));
  } else if (conv.messages.length === 0) {
    conv.title = deriveTitle(text, images.length > 0);
  }

  // Snapshot history before appending current turn
  const historyPayload = conv.messages
    .filter((m) => !m.isError && !m.isThinking)
    .map((m) => ({
      role: m.role,
      text: m.text,
      images: m.images
    }));

  const userMsg = {
    id: generateId(),
    role: 'user',
    text,
    images
  };

  conv.messages.push(userMsg);
  conv.updatedAt = Date.now();
  saveConversations();
  renderHistory();

  // Clear composer
  els.messageInput.value = '';
  els.messageInput.style.height = 'auto';
  state.pendingImages = [];
  renderAttachments();

  // Ensure chat view is visible
  els.welcomeScreen.classList.add('hidden');
  els.messagesList.classList.remove('hidden');
  appendMessageElement(userMsg);

  // Append thinking assistant placeholder
  const assistantMsg = {
    id: generateId(),
    role: 'model',
    text: '',
    isThinking: true
  };
  const assistantRow = appendMessageElement(assistantMsg);
  const contentDiv = assistantRow.querySelector('.markdown-body');
  const bubble = assistantRow.querySelector('.message-bubble');
  scrollToBottom();

  setStreamingUI(true);
  state.abortController = new AbortController();

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: state.abortController.signal,
      body: JSON.stringify({
        message: text,
        images,
        history: historyPayload,
        model: state.settings.model,
        temperature: state.settings.temperature,
        systemInstruction: state.settings.systemInstruction
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Server responded with status ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let accumulatedText = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split('\n\n');
      buffer = events.pop() || '';

      for (const evt of events) {
        const line = evt.trim();
        if (!line.startsWith('data:')) continue;
        const jsonStr = line.slice(5).trim();
        if (!jsonStr) continue;

        let payload;
        try {
          payload = JSON.parse(jsonStr);
        } catch {
          continue;
        }

        if (payload.type === 'chunk' && payload.text) {
          accumulatedText += payload.text;
          assistantMsg.isThinking = false;
          assistantMsg.text = accumulatedText;
          contentDiv.innerHTML = renderMarkdown(accumulatedText);
          scrollToBottom();
        } else if (payload.type === 'error') {
          throw new Error(payload.error || 'Failed to generate response.');
        }
      }
    }

    if (!accumulatedText) {
      throw new Error('No response was received from Vexel.');
    }

    assistantMsg.isThinking = false;
    assistantMsg.text = accumulatedText;
    conv.messages.push(assistantMsg);
    conv.updatedAt = Date.now();
    saveConversations();

    bubble.appendChild(createMessageActions(accumulatedText));
  } catch (err) {
    if (err.name === 'AbortError') {
      if (assistantMsg.text) {
        assistantMsg.isThinking = false;
        conv.messages.push(assistantMsg);
        saveConversations();
        bubble.appendChild(createMessageActions(assistantMsg.text));
      } else {
        assistantRow.remove();
      }
    } else {
      assistantMsg.isThinking = false;
      assistantMsg.isError = true;
      assistantMsg.text = err.message || 'An unexpected error occurred.';
      contentDiv.innerHTML = `<div class="error-card">${escapeHtml(assistantMsg.text)}</div>`;
      conv.messages.push(assistantMsg);
      saveConversations();
    }
  } finally {
    state.abortController = null;
    setStreamingUI(false);
    els.messageInput.focus();
  }
}

/* ==========================================================================
   Voice Input (Web Speech API)
   ========================================================================== */

function initVoiceInput() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    els.voiceBtn.disabled = true;
    els.voiceBtn.title = 'Voice input is not supported in this browser';
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.lang = navigator.language || 'en-US';
  state.recognition = recognition;

  recognition.onstart = () => {
    state.isRecording = true;
    els.voiceBtn.classList.add('recording');
    els.voiceStatus.classList.remove('hidden');
  };

  recognition.onresult = (event) => {
    let transcript = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }
    if (event.results[event.results.length - 1].isFinal) {
      const prefix = els.messageInput.value.trim() ? `${els.messageInput.value.trim()} ` : '';
      els.messageInput.value = prefix + transcript.trim();
      autoResizeTextarea();
      updateSendButtonState();
    }
  };

  recognition.onerror = () => {
    stopVoiceInput();
  };

  recognition.onend = () => {
    stopVoiceInput();
  };

  els.voiceBtn.addEventListener('click', () => {
    if (state.isRecording) {
      recognition.stop();
    } else {
      try {
        recognition.start();
      } catch {
        stopVoiceInput();
      }
    }
  });
}

function stopVoiceInput() {
  state.isRecording = false;
  els.voiceBtn.classList.remove('recording');
  els.voiceStatus.classList.add('hidden');
}

/* ==========================================================================
   Settings & Server Health
   ========================================================================== */

async function loadServerInfo() {
  try {
    const [healthRes, modelsRes] = await Promise.all([fetch('/api/health'), fetch('/api/models')]);
    const health = await healthRes.json();
    const modelsData = await modelsRes.json();

    state.models = modelsData.models || [];
    populateModelSelect();

    if (!state.models.some((m) => m.id === state.settings.model)) {
      state.settings.model = modelsData.defaultModel || DEFAULT_SETTINGS.model;
    }
    updateActiveModelLabel();

    if (health.apiKeyConfigured) {
      els.apiStatusDot.className = 'status-dot online';
      els.modalStatusDot.className = 'status-dot online';
      els.modalStatusText.textContent = 'Connected to Vexel Cloud · Fast routing active';
      els.apiConfigBanner.classList.add('hidden');
    } else {
      els.apiStatusDot.className = 'status-dot warning';
      els.modalStatusDot.className = 'status-dot warning';
      els.modalStatusText.textContent = 'Server running, but GEMINI_API_KEY is missing in .env';
      els.apiConfigBanner.classList.remove('hidden');
    }
  } catch {
    els.apiStatusDot.className = 'status-dot offline';
    els.modalStatusDot.className = 'status-dot offline';
    els.modalStatusText.textContent = 'Unable to reach NOVA backend server.';
  }
}

function populateModelSelect() {
  els.modelSelect.innerHTML = '';
  for (const model of state.models) {
    const opt = document.createElement('option');
    opt.value = model.id;
    opt.textContent = model.name;
    els.modelSelect.appendChild(opt);
  }
}

function updateActiveModelLabel() {
  const found = state.models.find((m) => m.id === state.settings.model);
  const _vxNames = {
    'gemini-3.5-flash-lite': 'Vexel Flash Lite',
    'gemini-3.8-flash': 'Vexel Turbo',
    'gemini-4-hydrogen': 'Vexel Turbo Max',
    'gemini-helium': 'Vexel Turbo Max',
    'gemini-2.5-flash': 'Vexel Flash Lite',
    'gemini-2.5-flash-lite': 'Vexel Flash Lite'
  };
  els.activeModelLabel.textContent = found ? found.name : (_vxNames[state.settings.model] || 'Vexel Flash Lite');
}

function openSettings() {
  els.modelSelect.value = state.settings.model;
  els.temperatureRange.value = String(state.settings.temperature);
  els.temperatureValue.textContent = String(state.settings.temperature);
  els.systemPromptInput.value = state.settings.systemInstruction || '';
  updateModelDescription();
  els.settingsModal.classList.remove('hidden');
}

function updateModelDescription() {
  const found = state.models.find((m) => m.id === els.modelSelect.value);
  els.modelDescription.textContent = found ? found.description : '';
}

function closeSettings() {
  els.settingsModal.classList.add('hidden');
}

/* ==========================================================================
   Helpers & Event Listeners
   ========================================================================== */

function autoResizeTextarea() {
  els.messageInput.style.height = 'auto';
  els.messageInput.style.height = `${Math.min(els.messageInput.scrollHeight, 200)}px`;
}

function openMobileSidebar() {
  els.sidebar.classList.add('open');
  els.sidebarBackdrop.classList.add('open');
}

function closeMobileSidebar() {
  els.sidebar.classList.remove('open');
  els.sidebarBackdrop.classList.remove('open');
}

function bindEvents() {
  els.openSidebarBtn.addEventListener('click', openMobileSidebar);
  els.closeSidebarBtn.addEventListener('click', closeMobileSidebar);
  els.sidebarBackdrop.addEventListener('click', closeMobileSidebar);

  els.newChatBtn.addEventListener('click', () => {
    if (state.isStreaming) return;
    state.activeId = null;
    saveConversations();
    renderHistory();
    renderMessages();
    closeMobileSidebar();
    els.messageInput.focus();
  });

  els.clearChatBtn.addEventListener('click', () => {
    if (state.isStreaming) return;
    const conv = getActiveConversation();
    if (!conv) return;
    conv.messages = [];
    conv.title = 'New conversation';
    saveConversations();
    renderHistory();
    renderMessages();
  });

  els.clearAllBtn.addEventListener('click', () => {
    if (state.isStreaming || state.conversations.length === 0) return;
    if (confirm('Clear all saved conversations from this browser?')) {
      state.conversations = [];
      state.activeId = null;
      saveConversations();
      renderHistory();
      renderMessages();
    }
  });

  els.themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  // Starter prompt pills
  document.querySelectorAll('.starter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      els.messageInput.value = btn.dataset.prompt || '';
      autoResizeTextarea();
      updateSendButtonState();
      sendMessage();
    });
  });

  // Copy code block buttons (event delegation)
  els.messagesList.addEventListener('click', async (e) => {
    const btn = e.target.closest('.copy-code-btn');
    if (!btn) return;
    try {
      const code = decodeURIComponent(btn.dataset.code || '');
      await navigator.clipboard.writeText(code);
      btn.textContent = 'Copied!';
      setTimeout(() => {
        btn.textContent = 'Copy code';
      }, 1500);
    } catch {
      // Ignore clipboard failure
    }
  });

  // Composer input & keyboard shortcuts
  els.messageInput.addEventListener('input', () => {
    autoResizeTextarea();
    updateSendButtonState();
  });

  els.messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!els.sendBtn.disabled) {
        sendMessage();
      }
    }
  });

  els.chatForm.addEventListener('submit', sendMessage);

  els.stopBtn.addEventListener('click', () => {
    state.abortController?.abort();
  });

  // Image attachments
  els.attachBtn.addEventListener('click', () => els.imageInput.click());
  els.imageInput.addEventListener('change', (e) => {
    handleFiles(e.target.files);
    els.imageInput.value = '';
  });

  els.messageInput.addEventListener('paste', (e) => {
    const items = Array.from(e.clipboardData?.items || []);
    const imageFiles = items
      .filter((item) => item.kind === 'file' && ALLOWED_MIME_TYPES.has(item.type))
      .map((item) => item.getAsFile())
      .filter(Boolean);
    if (imageFiles.length > 0) {
      handleFiles(imageFiles);
    }
  });

  // Drag and drop on main workspace
  const mainArea = document.querySelector('.main-area');
  mainArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    els.dropOverlay.classList.remove('hidden');
  });
  mainArea.addEventListener('dragleave', (e) => {
    if (!mainArea.contains(e.relatedTarget)) {
      els.dropOverlay.classList.add('hidden');
    }
  });
  mainArea.addEventListener('drop', (e) => {
    e.preventDefault();
    els.dropOverlay.classList.add('hidden');
    if (e.dataTransfer?.files?.length) {
      handleFiles(e.dataTransfer.files);
    }
  });

  // Settings Modal
  els.openSettingsBtn.addEventListener('click', openSettings);
  els.openSettingsSidebarBtn.addEventListener('click', () => {
    closeMobileSidebar();
    openSettings();
  });
  els.modelPillBtn.addEventListener('click', openSettings);
  els.closeSettingsBtn.addEventListener('click', closeSettings);
  els.settingsModal.addEventListener('click', (e) => {
    if (e.target === els.settingsModal) closeSettings();
  });

  els.modelSelect.addEventListener('change', updateModelDescription);
  els.temperatureRange.addEventListener('input', () => {
    els.temperatureValue.textContent = els.temperatureRange.value;
  });

  els.saveSettingsBtn.addEventListener('click', () => {
    state.settings = {
      model: els.modelSelect.value || DEFAULT_SETTINGS.model,
      temperature: Number(els.temperatureRange.value),
      systemInstruction: els.systemPromptInput.value.trim()
    };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
    updateActiveModelLabel();
    closeSettings();
  });

  els.resetSettingsBtn.addEventListener('click', () => {
    state.settings = { ...DEFAULT_SETTINGS };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
    openSettings();
    updateActiveModelLabel();
  });
}

// Initialize App
initTheme();
loadFromStorage();
renderHistory();
renderMessages();
initVoiceInput();
bindEvents();
loadServerInfo();

if ("serviceWorker" in navigator) { navigator.serviceWorker.register("/sw.js").catch(() => {}); }


(function novaSupernovaIntro() {
  const splash = document.getElementById('novaSplash');
  const canvas = document.getElementById('novaCanvas');
  if (!splash || !canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0, h = 0, cx = 0, cy = 0;
  function resize() {
    w = canvas.width = window.innerWidth * dpr;
    h = canvas.height = window.innerHeight * dpr;
    cx = w / 2; cy = h / 2;
  }
  resize();
  window.addEventListener('resize', resize);

  const colors = ['#9b7cff', '#45c2ff', '#ff5eb3', '#ffffff'];
  const particles = Array.from({ length: 110 }, (_, i) => {
    const angle = Math.random() * Math.PI * 2;
    const dist = (140 + Math.random() * 420) * dpr;
    return {
      angle, dist,
      speed: (3.2 + Math.random() * 6.5) * dpr,
      size: (1 + Math.random() * 2.4) * dpr,
      color: colors[i % colors.length],
      burstSpeed: (4 + Math.random() * 14) * dpr,
      alpha: 0.4 + Math.random() * 0.6
    };
  });

  const start = performance.now();
  let bursted = false;
  let rafId = 0;

  function frame(now) {
    const t = now - start;
    ctx.fillStyle = 'rgba(3, 4, 10, 0.26)';
    ctx.fillRect(0, 0, w, h);

    if (t > 560 && !bursted) {
      bursted = true;
      for (const p of particles) {
        p.angle = Math.random() * Math.PI * 2;
        p.dist = 8 * dpr;
      }
    }

    for (const p of particles) {
      if (!bursted) {
        p.dist = Math.max(4 * dpr, p.dist - p.speed * 2.1);
      } else {
        p.dist += p.burstSpeed;
        p.burstSpeed *= 0.965;
        p.alpha *= 0.982;
      }
      const x = cx + Math.cos(p.angle) * p.dist;
      const y = cy + Math.sin(p.angle) * p.dist;
      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (t < 2650) {
      rafId = requestAnimationFrame(frame);
    }
  }
  rafId = requestAnimationFrame(frame);

  setTimeout(() => {
    splash.classList.add('hide');
    setTimeout(() => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      splash.remove();
    }, 700);
  }, 2450);
})();



window.novaKatexReady = true;
window.addEventListener('load', () => {
  if (typeof renderMessages === 'function') renderMessages();
});

(function initLandingPage() {
  const el = document.getElementById('novaLanding');
  const btn = document.getElementById('launchNovaBtn');
  if (!el || !btn) return;
  const forceHome = new URLSearchParams(window.location.search).get('home') === '1';
  const seen = localStorage.getItem('nova_seen_landing') === '1';
  if (forceHome || !seen) {
    el.classList.remove('hidden');
  }
  btn.addEventListener('click', () => {
    localStorage.setItem('nova_seen_landing', '1');
    el.classList.add('leaving');
    setTimeout(() => {
      el.classList.add('hidden');
      el.classList.remove('leaving');
      if (forceHome) history.replaceState({}, '', '/');
    }, 450);
  });
})();
