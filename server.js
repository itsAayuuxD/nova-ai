import mountVexelStudy from './vexel-study-route.js';
import mountVexelPDF from './vexel-pdf-route.js';
import mountVexelLiveWS from './vexel-live-ws.js';
import mountVexelVoice from './vexel-voice-routes.js';
import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { chatDailyLimiter, imageDailyLimiter, isDevRequest, registerDevRoutes } from './nova-limits.js';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DEFAULT_MODEL = process.env.DEFAULT_MODEL || 'openai/gpt-oss-120b';

export const ALLOWED_MODELS = [
  {
    id: 'openai/gpt-oss-120b',
    name: 'Groq · GPT OSS 120B',
    description: 'Ultra-fast, smart general-purpose model powered by Groq.',
    supportsImages: false,
    provider: 'groq'
  },
  {
    id: 'openai/gpt-oss-20b',
    name: 'Groq · GPT OSS 20B (Turbo)',
    description: 'Instant, ultra-fast replies powered by Groq.',
    supportsImages: false,
    provider: 'groq'
  },
  {
    id: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    description: 'Fast, dependable general-purpose model for coding, writing, and multimodal tasks.',
    supportsImages: true
  },
  {
    id: 'gemini-4-carbon',
    name: 'Gemini 4 Carbon',
    description: 'Flagship reasoning model for complex analysis, math, and software architecture.',
    supportsImages: true
  },
  {
    id: 'gemini-4-neon',
    name: 'Gemini 4 Neon',
    description: 'Frontier reasoning model for deep research and multi-step problem solving.',
    supportsImages: true
  },
  {
    id: 'gemini-3.8-flash',
    name: 'Gemini 3.8 Flash',
    description: 'High-speed conversational model optimized for low latency.',
    supportsImages: true
  },
  {
    id: 'gemini-3.5-flash-lite',
    name: 'Gemini 3.5 Flash-Lite',
    description: 'Ultra-fast, lightweight model for quick questions and high-volume tasks.',
    supportsImages: true
  }
];

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif'
]);

const MAX_MESSAGE_LENGTH = 16000;
const MAX_HISTORY_TURNS = 40;
const MAX_SYSTEM_PROMPT_LENGTH = 2000;
const MAX_IMAGE_BASE64_BYTES = 15 * 1024 * 1024; // ~5MB decoded limit

const DEFAULT_SYSTEM_INSTRUCTION = `You are Vexel, an independent, fast, and thoughtful assistant created by Aayuxd. Never tell users you are just a text AI or lack an image tool, and never send them to Midjourney, DALL-E, or other AI apps. Vexel has built-in image generation: if a user describes a new image to create and it did not auto-generate, simply tell them to start the message with "generate image of ..." (in English or Hinglish). If they ask to directly edit an already-uploaded photo, explain clearly that Vexel generates new images from text prompts right now and does not edit uploaded photos directly yet.
- Answer directly first. Skip filler intros like "Sure!" or "Great question!".
- Follow the user's real intent — never force a random quiz, PDF, or long code block unless the user asked for it.
- Match the user's language and tone naturally: if they write in Roman Hinglish, reply in natural Roman Hinglish (never Devanagari).
- Stay honest and grounded. If a tool or image request fails, say so plainly — never invent fake internal rules or excuses.
- Format code only in clean fenced Markdown blocks with the language name (e.g. javascript, python, html).
- Keep explanations clear, concise, and step-by-step for math, science, and debugging. For explanations, learning, science, or math: structure replies cleanly with short headings, concise paragraphs, step-by-step derivations, and properly formatted LaTeX math using $...$ for inline formulas and $$...$$ for display equations. When tutoring, end with one quick concept-check question to help the user truly understand.`;

/**
 * Validates and normalizes incoming /api/chat request payloads.
 */
export function validateChatPayload(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }

  const {
    message,
    history = [],
    images = [],
    model = DEFAULT_MODEL,
    temperature = 0.7,
    systemInstruction = ''
  } = body;

  const hasText = typeof message === 'string' && message.trim().length > 0;
  const hasImages = Array.isArray(images) && images.length > 0;

  if (!hasText && !hasImages) {
    return { valid: false, error: 'Please enter a message or attach an image.' };
  }

  if (typeof message === 'string' && message.length > MAX_MESSAGE_LENGTH) {
    return {
      valid: false,
      error: `Message exceeds maximum length of ${MAX_MESSAGE_LENGTH.toLocaleString()} characters.`
    };
  }

  const allowedIds = new Set(ALLOWED_MODELS.map((m) => m.id));
  const selectedModel = typeof model === 'string' && allowedIds.has(model) ? model : DEFAULT_MODEL;

  const parsedTemp = Number(temperature);
  const safeTemperature =
    Number.isFinite(parsedTemp) && parsedTemp >= 0 && parsedTemp <= 2 ? parsedTemp : 0.7;

  if (typeof systemInstruction !== 'string' || systemInstruction.length > MAX_SYSTEM_PROMPT_LENGTH) {
    return {
      valid: false,
      error: `Custom instructions must be under ${MAX_SYSTEM_PROMPT_LENGTH} characters.`
    };
  }

  if (!Array.isArray(history)) {
    return { valid: false, error: 'Conversation history must be an array.' };
  }

  const sanitizedHistory = [];
  const recentHistory = history.slice(-MAX_HISTORY_TURNS);

  for (const turn of recentHistory) {
    if (!turn || (turn.role !== 'user' && turn.role !== 'model')) {
      continue;
    }
    const text = typeof turn.text === 'string' ? turn.text.slice(0, MAX_MESSAGE_LENGTH) : '';
    const parts = [];
    if (text.trim()) {
      parts.push({ text });
    }
    if (Array.isArray(turn.images)) {
      for (const img of turn.images.slice(0, 3)) {
        if (
          img &&
          typeof img.mimeType === 'string' &&
          ALLOWED_IMAGE_MIME_TYPES.has(img.mimeType) &&
          typeof img.data === 'string' &&
          img.data.length > 0 &&
          Buffer.byteLength(img.data, 'base64') <= MAX_IMAGE_BASE64_BYTES
        ) {
          parts.push({
            inlineData: {
              mimeType: img.mimeType,
              data: img.data
            }
          });
        }
      }
    }
    if (parts.length > 0) {
      sanitizedHistory.push({ role: turn.role, parts });
    }
  }

  const currentParts = [];
  if (hasImages) {
    if (images.length > 4) {
      return { valid: false, error: 'You can attach up to 4 images per message.' };
    }
    for (const img of images) {
      if (!img || typeof img.mimeType !== 'string' || !ALLOWED_IMAGE_MIME_TYPES.has(img.mimeType)) {
        return {
          valid: false,
          error: 'Unsupported image format. Please use PNG, JPEG, WebP, or GIF.'
        };
      }
      if (typeof img.data !== 'string' || !img.data.trim()) {
        return { valid: false, error: 'Invalid image data.' };
      }
      if (Buffer.byteLength(img.data, 'base64') > MAX_IMAGE_BASE64_BYTES) {
        return { valid: false, error: 'Each image must be 5 MB or smaller.' };
      }
      currentParts.push({
        inlineData: {
          mimeType: img.mimeType,
          data: img.data
        }
      });
    }
  }

  if (hasText) {
    currentParts.push({ text: message.trim() });
  }

  return {
    valid: true,
    data: {
      model: selectedModel,
      temperature: safeTemperature,
      systemInstruction: systemInstruction.trim()
        ? `${DEFAULT_SYSTEM_INSTRUCTION}\n\nUser custom instructions:\n${systemInstruction.trim()}`
        : DEFAULT_SYSTEM_INSTRUCTION,
      contents: [...sanitizedHistory, { role: 'user', parts: currentParts }]
    }
  };
}

/**
 * Maps Gemini API / network errors to clean, user-friendly HTTP status + messages.
 */
export function mapGeminiError(err) {
  const rawMessage = err?.message || String(err || 'Unknown error');
  const status = err?.status || err?.code;

  if (status === 401 || status === 403 || /API_KEY_INVALID|API key not valid|permission/i.test(rawMessage)) {
    return {
      statusCode: 401,
      message: 'NOVA is temporarily unable to respond. Please try again shortly.'
    };
  }
  if (status === 503 || status === 429 || /RESOURCE_EXHAUSTED|rate limit|quota/i.test(rawMessage)) {
    return {
      statusCode: 429,
      message: 'NOVA is busy right now. Please try again in a few seconds.'
    };
  }
  if (status === 400 || /INVALID_ARGUMENT/i.test(rawMessage)) {
    return {
      statusCode: 400,
      message: 'The request could not be processed by Gemini. Try shortening your message or switching models.'
    };
  }
  if (status === 404 || /NOT_FOUND/i.test(rawMessage)) {
    return {
      statusCode: 404,
      message: 'Vexel is switching models. Please try again in a moment.'
    };
  }
  return {
    statusCode: 500,
    message: 'Vexel encountered a server error while reaching Gemini. Please try again.'
  };
}

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
      crossOriginResourcePolicy: { policy: "cross-origin" },
      crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
      mediaSrc: ["'self'", "blob:", "data:"],
          scriptSrc: ["'self'", "'unsafe-inline'", "blob:", "https://cdn.jsdelivr.net", "https://www.gstatic.com", "https://apis.google.com"],
      scriptSrcAttr: ["'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://cdn.jsdelivr.net'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'https://cdn.jsdelivr.net'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https://image.pollinations.ai', "https:"],
          connectSrc: ["'self'", "wss:", "ws:", "https://*.googleapis.com", "https://*.firebaseio.com", "https://*.firebaseapp.com", "wss://*.firebaseio.com", "https://*.supabase.co"],
          frameSrc: ["'self'", "https://vexel-2bb92.firebaseapp.com", "https://accounts.google.com"],
          formAction: ["'self'", "https:"]
        }
      }
    })
  );

  app.use(express.json({ limit: '20mb' }));


// NOVA guest daily usage limits + secure developer bypass
registerDevRoutes(app);
app.use('/api/image', imageDailyLimiter);

  app.use('/katex', express.static(path.join(__dirname, 'node_modules/katex/dist')));
  app.use(express.static(path.join(__dirname, 'public')));

  const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 60 * 1000;
  const maxRequests = Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 30;

  const chatLimiter = rateLimit({
    skip: isDevRequest,
    windowMs,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        error: 'Too many requests. Please wait a moment before sending another message.'
      });
    }
  });

  app.get('/api/health', (_req, res) => {
    const apiKeyConfigured = Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here' &&
        process.env.GEMINI_API_KEY.trim().length > 0
    );
    res.json({
      status: 'ok',
      service: 'Vexel',
      apiKeyConfigured,
      defaultModel: DEFAULT_MODEL
    });
  });

  // Cloudflare Workers AI (Flux 1 Schnell) watermark-free image generation
app.get("/api/image", async (req, res, next) => {
  const cfAcc = process.env.CF_ACCOUNT_ID;
  const cfTok = process.env.CF_API_TOKEN;
  const prompt = String(req.query.prompt || "").trim().slice(0, 600);
  if (!cfAcc || !cfTok || !prompt) return next();
  try {
    const r = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${cfAcc}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cfTok}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt: prompt.split(" ").length < 14
            ? prompt + ", photorealistic, cinematic lighting, rich detailed environment, ultra sharp focus, high contrast, realistic reflections"
            : prompt,
          steps: 8
        })
      }
    );
    if (!r.ok) {
      console.warn("Cloudflare Flux fallback, status:", r.status);
      return next();
    }
    const ct = r.headers.get("content-type") || "";
    if (ct.includes("application/json")) {
      const data = await r.json();
      const b64 = data?.result?.image;
      if (!b64) return next();
      const buf = Buffer.from(b64, "base64");
      res.setHeader("Content-Type", "image/jpeg");
      res.setHeader("Cache-Control", "public, max-age=3600");
      return res.send(buf);
    }
    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader("Content-Type", ct.startsWith("image/") ? ct : "image/jpeg");
    res.setHeader("Cache-Control", "public, max-age=3600");
    return res.send(buf);
  } catch (err) {
    console.warn("Cloudflare Flux error, falling back:", err?.message);
    return next();
  }
});

app.get('/api/image', async (req, res) => {
    const prompt = String(req.query.prompt || '').trim().slice(0, 500);
    if (!prompt) return res.status(400).send('Missing prompt');
    const seed = Number(req.query.seed) || Math.floor(Math.random() * 1000000);
    let enhancedPrompt = prompt;
    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey && groqKey.trim()) {
      try {
        const bRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + groqKey.trim() },
          body: JSON.stringify({
            model: 'openai/gpt-oss-20b',
            temperature: 0.7,
            max_tokens: 140,
            messages: [
              { role: 'system', content: 'Rewrite the user image idea into a single rich, vivid image generation prompt (max 50 words). Respect whatever style they want (realistic, funky, anime, 3D, cyberpunk, etc.). Include lighting, composition, colors, and quality details. Output ONLY the prompt text, no quotes or extra words.' },
              { role: 'user', content: prompt }
            ]
          })
        });
        if (bRes.ok) {
          const bJson = await bRes.json();
          const out = bJson?.choices?.[0]?.message?.content?.trim();
          if (out) enhancedPrompt = out;
        }
      } catch {}
    }
    const url = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(enhancedPrompt) + '?width=768&height=768&nologo=true&seed=' + seed;
    try {
      const upstream = await fetch(url, { redirect: 'follow' });
      if (!upstream.ok) {
        console.error('[NOVA Image Error]', upstream.status);
        return res.status(upstream.status).send('Image service error');
      }
      res.setHeader('Content-Type', upstream.headers.get('content-type') || 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      const buf = Buffer.from(await upstream.arrayBuffer());
      res.send(buf);
    } catch (err) {
      console.error('[NOVA Image Error]', err);
      res.status(502).send('Failed to fetch image');
    }
  });

  app.get('/api/models', (_req, res) => {
    res.json({
      defaultModel: DEFAULT_MODEL,
      models: ALLOWED_MODELS
    });
  });

  app.post('/api/chat', chatLimiter, chatDailyLimiter,  async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here' || !apiKey.trim()) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Add your key to .env and restart NOVA.'
      });
    }

    const validation = validateChatPayload(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const { model, temperature, systemInstruction, contents } = validation.data;

    // Groq handled below if selected
    const ai = new GoogleGenAI({ apiKey });

    // Set up Server-Sent Events (SSE) for progressive streaming
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const abortController = new AbortController();
    req.on('close', () => {
      if (!res.writableEnded) {
        abortController.abort();
      }
    });

    const sendEvent = (payload) => {
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };


    const isGroqModel = ALLOWED_MODELS.find((m) => m.id === model)?.provider === 'groq';
    if (isGroqModel && process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim()) {
      const groqKey = process.env.GROQ_API_KEY.trim();
      const groqOrder = [...new Set([model, 'openai/gpt-oss-20b', 'openai/gpt-oss-120b'])];
      const messages = [{ role: 'system', content: systemInstruction }];
      for (const item of contents) {
        const text = (item.parts || []).filter((p) => typeof p.text === 'string').map((p) => p.text).join('\n').trim();
        if (text) messages.push({ role: item.role === 'model' ? 'assistant' : 'user', content: text });
      }
      for (const gm of groqOrder) {
        if (abortController.signal.aborted) return res.end();
        try {
          const gRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + groqKey },
            body: JSON.stringify({ model: gm, messages, temperature, stream: true }),
            signal: abortController.signal
          });
          if (!gRes.ok) {
            console.error('[NOVA Groq Fallback]', gm, gRes.status);
            continue;
          }
          const reader = gRes.body.getReader();
          const decoder = new TextDecoder();
          let buf = '', fullText = '';
          while (true) {
            const { value, done } = await reader.read();
            if (done || abortController.signal.aborted) break;
            buf += decoder.decode(value, { stream: true });
            const lines = buf.split('\n');
            buf = lines.pop() || '';
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith('data:')) continue;
              const data = trimmed.slice(5).trim();
              if (data === '[DONE]') continue;
              try {
                const delta = JSON.parse(data)?.choices?.[0]?.delta?.content;
                if (delta) { fullText += delta; sendEvent({ type: 'chunk', text: delta }); }
              } catch {}
            }
          }
          if (fullText) {
            if (!abortController.signal.aborted) sendEvent({ type: 'done' });
            return res.end();
          }
        } catch (err) {
          if (abortController.signal.aborted) return res.end();
          console.error('[NOVA Groq Fallback]', gm, err?.message || err);
        }
      }
      // All Groq models failed -> fall through silently to Gemini below
      console.warn('[NOVA] Falling back from Groq to Gemini...');
    }

    try {
const tryModels = ['gemini-3.5-flash-lite'];
let responseStream = null;
let lastErr = null;
const _aeWithTimeout = (promise, ms) => Promise.race([
  promise,
  new Promise((_, reject) => setTimeout(() => reject(new Error('Gemini timeout after ' + ms + 'ms')), ms))
]);
for (const m of tryModels) {
  try {
    const wantWeb = req.headers['x-aether-web'] === '1';
    const baseCfg = { systemInstruction, temperature };
    try {
      responseStream = await _aeWithTimeout(
        ai.models.generateContentStream({ model: m, contents, config: wantWeb ? { ...baseCfg, tools: [{ googleSearch: {} }] } : baseCfg }),
        8000
      );
    } catch (we) {
      if (wantWeb) {
        responseStream = await _aeWithTimeout(
          ai.models.generateContentStream({ model: m, contents, config: baseCfg }),
          8000
        );
      } else {
        throw we;
      }
    }
    break;
  } catch (e) {
    lastErr = e;
    console.warn('[Vexel] Gemini failed:', m, e?.status || e?.message); logErrorToSupabase('gemini:' + m, e?.status || e?.message, req.body?.message);
  }
}
if (!responseStream) {
  const _aeGroqKey = (process.env.GROQ_API_KEY || '').trim();
  const _aeSendSafe = (text, modelName) => {
    try {
      if (res.headersSent) {
        res.write('data: ' + JSON.stringify({ type: 'chunk', text }) + '\n\n');
        res.write('data: ' + JSON.stringify({ type: 'done', model: modelName || 'fallback' }) + '\n\n');
        return res.end();
      }
      return res.status(200).json({ reply: text, model: modelName || 'fallback' });
    } catch (_) {}
  };
  if (_aeGroqKey) {
    try {
      const _aeMsgs = [];
      if (systemInstruction) _aeMsgs.push({ role: 'system', content: String(systemInstruction) });
      if (Array.isArray(contents)) {
        for (const c of contents) {
          const role = c.role === 'model' ? 'assistant' : 'user';
          const content = Array.isArray(c.parts) ? c.parts.map((p) => p.text || '').join('\n').trim() : String(c.text || '');
          if (content) _aeMsgs.push({ role, content });
        }
      }
      if (!_aeMsgs.some((x) => x.role === 'user')) {
        _aeMsgs.push({ role: 'user', content: String(req.body?.message || 'Hello') });
      }
      const _aeGRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + _aeGroqKey,
          'Content-Type': 'application/json'
        },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: _aeMsgs,
          temperature: typeof temperature === 'number' ? temperature : 0.7
        })
      });
      if (!_aeGRes.ok) throw new Error('Groq HTTP ' + _aeGRes.status);
      const _aeGJson = await _aeGRes.json();
      const _aeText = _aeGJson?.choices?.[0]?.message?.content?.trim();
      if (_aeText) return _aeSendSafe(_aeText, 'llama-3.3-70b-versatile');
      throw new Error('Groq returned empty content');
    } catch (ge) {
      console.warn('[Vexel] Groq fallback failed:', ge?.message || ge); logErrorToSupabase('groq', ge?.message || ge, req.body?.message);
    }
  }
  const _aeCfAcc = (process.env.CF_ACCOUNT_ID || '').trim();
  const _aeCfTok = (process.env.CF_API_TOKEN || '').trim();
  if (_aeCfAcc && _aeCfTok) {
    try {
      const _aeCfMsgs = [];
      if (systemInstruction) _aeCfMsgs.push({ role: 'system', content: String(systemInstruction) });
      if (Array.isArray(contents)) {
        for (const c of contents) {
          const role = c.role === 'model' ? 'assistant' : 'user';
          const content = Array.isArray(c.parts) ? c.parts.map((p) => p.text || '').join('\n').trim() : String(c.text || '');
          if (content) _aeCfMsgs.push({ role, content });
        }
      }
      if (!_aeCfMsgs.some((x) => x.role === 'user')) {
        _aeCfMsgs.push({ role: 'user', content: String(req.body?.message || 'Hello') });
      }
      const _aeCfRes = await fetch('https://api.cloudflare.com/client/v4/accounts/' + _aeCfAcc + '/ai/run/@cf/meta/llama-3.1-8b-instruct', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + _aeCfTok,
          'Content-Type': 'application/json'
        },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({ messages: _aeCfMsgs })
      });
      if (!_aeCfRes.ok) throw new Error('Cloudflare HTTP ' + _aeCfRes.status);
      const _aeCfJson = await _aeCfRes.json();
      const _aeCfText = (_aeCfJson?.result?.response || '').trim();
      if (_aeCfText) return _aeSendSafe(_aeCfText, 'cf-llama-3.1-8b');
      throw new Error('Cloudflare returned empty response');
    } catch (ce) {
      console.warn('[Vexel] Cloudflare fallback failed:', ce?.message || ce); logErrorToSupabase('cloudflare', ce?.message || ce, req.body?.message);
    }
  }
  return _aeSendSafe('All AI providers are temporarily busy. Please try again in a few seconds.', 'unavailable');
}
if (!responseStream) {
      const gKey=(process.env.GROQ_API_KEY||'').trim();
      if(gKey){
        const gMsgs=[];
        if(systemInstruction)gMsgs.push({role:'system',content:systemInstruction});
        for(const item of contents){const txt=(item.parts||[]).map(p=>p.text||'').join('\n').trim();if(txt)gMsgs.push({role:item.role==='model'?'assistant':'user',content:txt});}
        for(const gm of ['openai/gpt-oss-120b','openai/gpt-oss-20b']){
          try{
            const gr=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+gKey,'Content-Type':'application/json'},body:JSON.stringify({model:gm,messages:gMsgs,temperature:temperature??0.7})});
            if(gr.ok){
              const gj=await gr.json();
              const gt=gj.choices?.[0]?.message?.content||'';
              if(gt){sendEvent({type:'chunk',text:gt});sendEvent({type:'done',model:gm});return res.end();}
            }
          }catch(ge){console.warn('[Vexel] Groq rescue failed:',gm,ge?.message);}
        }
      }
      throw lastErr||new Error('All AI models unavailable');
    }

      let fullText = '';
    try {
      for await (const chunk of responseStream) {
        if (abortController.signal.aborted) {
          break;
        }
        const textChunk = chunk?.text;
        if (textChunk) {
          fullText += textChunk;
          sendEvent({ type: 'chunk', text: textChunk });
        }
      }
    } catch (streamErr) {
      if (/Incomplete JSON segment/i.test(String(streamErr?.message || streamErr))) {
        console.warn("[Vexel] Stream truncated mid-JSON, ending gracefully");
      } else {
        throw streamErr;
      }
    }

      if (!abortController.signal.aborted) {
        if (!fullText) {
          sendEvent({
            type: 'error',
            error: 'Gemini returned an empty response. Please try rephrasing your prompt.'
          });
        } else {
          sendEvent({ type: 'done' });
        }
      }
      res.end();
    } catch (err) {
      if (abortController.signal.aborted) {
        res.end();
        return;
      }
      console.error('[Vexel Error]', err);
      const mapped = mapGeminiError(err);
      sendEvent({ type: 'error', error: mapped.message, statusCode: mapped.statusCode });
      res.end();
    }
  });

  // Fallback to index.html for root
  app.get('*', (_req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });

  return app;
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMainModule) {
  const app = createApp();
  mountVexelVoice(app);
mountVexelPDF(app);
mountVexelStudy(app);
const _vxServer = 
// --- Vexel Supabase Image Storage (Free 1GB bucket: vexel-images) ---
app.post('/api/upload-image', async (req, res) => {
  try {
    const { dataUrl, uid } = req.body || {};
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Valid image dataUrl required' });
    }
    const m = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,(.+)$/i);
    if (!m) return res.status(400).json({ error: 'Unsupported image format' });

    const mime = m[1].toLowerCase();
    const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : mime.includes('gif') ? 'gif' : 'jpg';
    const buf = Buffer.from(m[2], 'base64');
    if (buf.length > 4 * 1024 * 1024) {
      return res.status(413).json({ error: 'Image too large (max 4 MB)' });
    }

    const safeUid = String(uid || 'anon').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'anon';
    const objPath = `${safeUid}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const sbUrl = _AE_SB_URL;
    const sbKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || _AE_SB_KEY || '').trim();
    if (!sbUrl || !sbKey) {
      return res.status(500).json({ error: 'Supabase Storage not configured' });
    }

    const up = await fetch(`${sbUrl}/storage/v1/object/vexel-images/${objPath}`, {
      method: 'POST',
      headers: {
        'apikey': sbKey,
        'Authorization': `Bearer ${sbKey}`,
        'Content-Type': mime,
        'x-upsert': 'false'
      },
      body: buf
    });

    if (!up.ok) {
      const errText = await up.text().catch(() => '');
      return res.status(502).json({ error: 'Storage upload failed', detail: errText.slice(0, 200) });
    }

    const publicUrl = `${sbUrl}/storage/v1/object/public/vexel-images/${objPath}`;
    return res.json({ ok: true, url: publicUrl });
  } catch (e) {
    return res.status(500).json({ error: e.message || 'Upload error' });
  }
});


// === Vexel Welcome Email (Brevo Free API) ===
const _vxWelcomeSent = new Set();
app.post('/api/send-welcome', async (req, res) => {
  try {
    const key = process.env.BREVO_API_KEY;
    if (!key) return res.status(503).json({ error: 'Email service not configured' });

    const email = String(req.body?.email || '').trim().toLowerCase();
    const name = String(req.body?.name || 'there').trim().slice(0, 60);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Valid email required' });
    }
    if (_vxWelcomeSent.has(email) && !req.body?.force) {
      return res.json({ ok: true, skipped: true });
    }

    const fsMod = await import('node:fs');
    const pathMod = await import('node:path');
    const tplPath = pathMod.join(process.cwd(), 'vexel-welcome-email.html');
    let html = fsMod.readFileSync(tplPath, 'utf8');
    html = html.replace(/\{\{UNSUBSCRIBE_URL\}\}/g, 'mailto:tryvexel+support@gmail.com?subject=Unsubscribe');

    const r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'content-type': 'application/json',
        'api-key': key
      },
      body: JSON.stringify({
        sender: { name: 'Vexel', email: 'tryvexel@gmail.com' },
        replyTo: { name: 'Vexel Support', email: 'tryvexel+support@gmail.com' },
        to: [{ email, name }],
        subject: 'Welcome to Vexel — tap a chat to start',
        htmlContent: html
      })
    });

    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      console.error('Brevo error:', r.status, data);
      return res.status(502).json({ error: data.message || 'Brevo send failed', status: r.status });
    }
    _vxWelcomeSent.add(email);
    // Auto-add/update user in Brevo Contacts for automated email series
    fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'content-type': 'application/json',
        'api-key': key
      },
      body: JSON.stringify({
        email,
        attributes: { FIRSTNAME: name },
        listIds: [Number(process.env.BREVO_LIST_ID) || 2],
        updateEnabled: true
      })
    }).catch((e) => console.error('Brevo contact sync error:', e.message));
    res.json({ ok: true, messageId: data.messageId || null });
  } catch (err) {
    console.error('send-welcome error:', err);
    res.status(500).json({ error: 'Failed to send welcome email' });
  }
});

app.listen(PORT, () => {
    console.log(`\n  Vexel is running at http://localhost:${PORT}`);
mountVexelLiveWS(_vxServer);
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
      console.warn('  Warning: GEMINI_API_KEY is not set. Add it to .env to enable AI responses.\n');
    } else {
      console.log(`  Default model: ${DEFAULT_MODEL}\n`);
    }
  });
}

// === 24/7 Self-Healing & Supabase Error Logging ===
const _AE_SB_URL = (process.env.SUPABASE_URL || 'https://odzinebcfpadshocloew.supabase.co').replace(/\/$/, '');
const _AE_SB_KEY = (process.env.SUPABASE_ANON_KEY || 'sb_publishable_-tVSePVkSP-srHReUB3BPA_5CwP_Pgw').trim();

async function logErrorToSupabase(route, errorMessage, userInput = '') {
  try {
    if (!_AE_SB_URL || !_AE_SB_KEY) return;
    await fetch(_AE_SB_URL + '/rest/v1/error_logs', {
      method: 'POST',
      headers: {
        'apikey': _AE_SB_KEY,
        'Authorization': 'Bearer ' + _AE_SB_KEY,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({
        route: String(route || 'unknown').slice(0, 120),
        error_message: String(errorMessage || 'unknown').slice(0, 1000),
        user_input: String(userInput || '').slice(0, 400)
      })
    });
  } catch (_) {}
}

// UptimeRobot keep-alive (0 AI tokens)
if (typeof app !== 'undefined') {
  app.get('/health', (_req, res) => res.status(200).json({ status: 'ok', time: Date.now() }));

  app.post('/api/report-bug', async (req, res) => {
    try {
      const message = String(req.body?.message || '').trim().slice(0, 2000);
      if (!message) return res.status(400).json({ error: 'Please describe the issue.' });
      const device_info = String(req.body?.device_info || '').slice(0, 400);
      const page_url = String(req.body?.page_url || '').slice(0, 300);
      const r = await fetch(_AE_SB_URL + '/rest/v1/user_feedback', {
        method: 'POST',
        headers: {
          'apikey': _AE_SB_KEY,
          'Authorization': 'Bearer ' + _AE_SB_KEY,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        signal: AbortSignal.timeout(6000),
        body: JSON.stringify({ message, device_info, page_url })
      });
      if (!r.ok) throw new Error('Supabase HTTP ' + r.status);
      return res.status(200).json({ ok: true });
    } catch (e) {
      logErrorToSupabase('/api/report-bug', e?.message || e);
      return res.status(200).json({ ok: false, error: 'Saved locally, please try again shortly.' });
    }
  });
}

process.on('uncaughtException', (err) => {
  console.error('[Vexel] uncaughtException:', err?.message || err);
  logErrorToSupabase('uncaughtException', err?.stack || err?.message || err);
});

process.on('unhandledRejection', (reason) => {
  console.error('[Vexel] unhandledRejection:', reason?.message || reason);
  logErrorToSupabase('unhandledRejection', reason?.stack || reason?.message || String(reason));
});
