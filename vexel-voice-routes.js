const VOICE_MAP = {
  Kore:   { groq: 'diana',  label: 'Kore',   desc: 'Clear & balanced' },
  Puck:   { groq: 'troy',   label: 'Puck',   desc: 'Upbeat & energetic' },
  Zephyr: { groq: 'autumn', label: 'Zephyr', desc: 'Bright & friendly' },
  Aoede:  { groq: 'hannah', label: 'Aoede',  desc: 'Warm & natural' },
  Charon: { groq: 'daniel', label: 'Charon', desc: 'Calm & thoughtful' },
  Fenrir: { groq: 'austin', label: 'Fenrir', desc: 'Bold & expressive' },
  Leda:   { groq: 'autumn', label: 'Leda',   desc: 'Soft & youthful' },
  Orus:   { groq: 'daniel', label: 'Orus',   desc: 'Deep & confident' },
};

function cleanForSpeech(text) {
  return String(text || '')
    .replace(/```[\s\S]*?```/g, ' Code snippet omitted. ')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[*_#`>~|]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 800);
}

function pcmToWav(pcmBuf, sampleRate = 24000, channels = 1, bits = 16) {
  const byteRate = (sampleRate * channels * bits) / 8;
  const blockAlign = (channels * bits) / 8;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuf.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bits, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuf.length, 40);
  return Buffer.concat([header, pcmBuf]);
}

async function fetchWithTimeout(url, opts, ms) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), ms);
  try { return await fetch(url, { ...opts, signal: ac.signal }); }
  finally { clearTimeout(t); }
}

async function synthesizeBuffer(text, voiceId) {
  const clean = cleanForSpeech(text);
  if (!clean) return null;
  const v = VOICE_MAP[voiceId] ? voiceId : 'Kore';

  const gemKey = process.env.GEMINI_API_KEY;
  if (gemKey) {
    try {
      const r = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-lite-tts:generateContent?key=${gemKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: clean }] }],
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: v } } }
            }
          })
        },
        7500
      );
      if (r.ok) {
        const data = await r.json();
        const part = data?.candidates?.[0]?.content?.parts?.find(p => p.inlineData?.data);
        if (part) {
          const raw = Buffer.from(part.inlineData.data, 'base64');
          const mime = String(part.inlineData.mimeType || '').toLowerCase();
          const isWav = mime.includes('wav') || raw.slice(0, 4).toString() === 'RIFF';
          return { buf: isWav ? raw : pcmToWav(raw, 24000, 1, 16), provider: 'gemini' };
        }
      }
    } catch (e) { console.warn('Gemini TTS fallback:', e.message); }
  }

  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey) {
    try {
      const r = await fetchWithTimeout(
        'https://api.groq.com/openai/v1/audio/speech',
        {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${groqKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: 'canopylabs/orpheus-v1-english',
            input: clean.slice(0, 400),
            voice: VOICE_MAP[v].groq,
            response_format: 'wav'
          })
        },
        8000
      );
      if (r.ok) {
        return { buf: Buffer.from(await r.arrayBuffer()), provider: 'groq' };
      }
    } catch (e) { console.warn('Groq Orpheus fallback:', e.message); }
  }
  return null;
}

export default function mountVexelVoice(app) {
  app.get('/api/voices', (req, res) => {
    res.json(Object.entries(VOICE_MAP).map(([id, v]) => ({ id, label: v.label, desc: v.desc })));
  });

  app.post('/api/tts', async (req, res) => {
    const out = await synthesizeBuffer(req.body?.text, req.body?.voice);
    if (!out) return res.status(503).json({ error: 'fallback_browser' });
    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('X-Voice-Provider', out.provider);
    return res.send(out.buf);
  });

  app.post('/api/stt', async (req, res) => {
    const audioBase64 = String(req.body?.audioBase64 || '');
    const mimeType = String(req.body?.mimeType || 'audio/webm').split(';')[0];
    if (!audioBase64 || audioBase64.length > 8 * 1024 * 1024) {
      return res.status(400).json({ error: 'Invalid audio' });
    }

    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey) {
      try {
        const buf = Buffer.from(audioBase64, 'base64');
        const ext = mimeType.includes('mp4') ? 'm4a' : mimeType.includes('ogg') ? 'ogg' : 'webm';
        const form = new FormData();
        form.append('file', new Blob([buf], { type: mimeType }), 'voice.' + ext);
        form.append('model', 'whisper-large-v3-turbo');
        form.append('language', 'en');
        form.append('temperature', '0');
        form.append('prompt', 'Indian English or Roman Hinglish conversation about studies, maths, matrices, physics, chemistry, coding, and daily life.');
        form.append('response_format', 'json');
        const resp = await fetchWithTimeout(
          'https://api.groq.com/openai/v1/audio/transcriptions',
          { method: 'POST', headers: { 'Authorization': 'Bearer ' + groqKey }, body: form },
          6000
        );
        if (resp.ok) {
          const data = await resp.json();
          if (data?.text?.trim()) return res.json({ text: data.text.trim(), provider: 'groq-whisper' });
        }
      } catch (e) { console.warn('Groq Whisper fallback:', e.message); }
    }

    const gemKey = process.env.GEMINI_API_KEY;
    if (gemKey) {
      try {
        const resp = await fetchWithTimeout(
          'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + gemKey,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{
                parts: [
                  { text: 'Transcribe this audio verbatim. Speaker may use Indian English or Roman Hinglish (including school/math terms like Matrices, Calculus, Physics). Return ONLY the transcript, no quotes or extra words.' },
                  { inlineData: { mimeType, data: audioBase64 } }
                ]
              }]
            })
          },
          8000
        );
        if (resp.ok) {
          const data = await resp.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (text) return res.json({ text, provider: 'gemini' });
        }
      } catch (e) { console.warn('Gemini STT fallback:', e.message); }
    }

    return res.status(503).json({ error: 'fallback_browser' });
  });

  // Fast sentence-by-sentence SSE pipeline: Groq stream LLM -> Gemini TTS -> Groq Orpheus
  app.post('/api/voice-stream', async (req, res) => {
    const message = String(req.body?.message || '').trim().slice(0, 600);
    const voiceId = VOICE_MAP[req.body?.voice] ? req.body.voice : 'Kore';
    const isHinglish = req.body?.lang === 'hi-IN';
    if (!message) return res.status(400).json({ error: 'Empty message' });

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    let closed = false;
    res.on('close', () => { if (!res.writableEnded) closed = true; });
    const send = (obj) => { if (!closed) res.write('data: ' + JSON.stringify(obj) + '\n\n'); };

    const sys = isHinglish
      ? 'You are Vexel by Aayuxd in live voice mode. Reply naturally in 1 to 2 very short spoken sentences in Roman Hinglish (English letters only). No markdown, no emojis, no lists.'
      : 'You are Vexel by Aayuxd in live voice mode. Reply naturally in 1 to 2 very short spoken sentences. No markdown, no emojis, no lists.';

    let fullText = '';
    let buf = '';
    let sentCount = 0;
    const MAX_SENTENCES = 2;
    let ttsChain = Promise.resolve();
    let usedLlm = '';

    const queueSentence = (s) => {
      const clean = cleanForSpeech(s);
      if (!clean || sentCount >= MAX_SENTENCES || closed) return;
      const idx = sentCount++;
      ttsChain = ttsChain.then(async () => {
        if (closed) return;
        const out = await synthesizeBuffer(clean, voiceId);
        if (out && !closed) {
          send({ type: 'audio', idx, text: clean, provider: out.provider, audioBase64: out.buf.toString('base64') });
        } else if (!closed) {
          send({ type: 'audio_fallback', idx, text: clean });
        }
      });
    };

    const flushSentences = (forceAll) => {
      while (sentCount < MAX_SENTENCES) {
        const m = buf.match(/^([\s\S]*?[.!?])(?:\s+|$)/);
        if (m) {
          const s = m[1].trim();
          buf = buf.slice(m[0].length);
          if (s.length > 2) queueSentence(s);
        } else if (forceAll && buf.trim().length > 1) {
          queueSentence(buf.trim());
          buf = '';
          break;
        } else {
          break;
        }
      }
    };

    // 1. Primary: Groq streaming LLM (instant first token)
    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey) {
      try {
        const r = await fetchWithTimeout(
          'https://api.groq.com/openai/v1/chat/completions',
          {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${groqKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model: 'llama-3.1-8b-instant',
              stream: true,
              max_tokens: 110,
              temperature: 0.6,
              messages: [
                { role: 'system', content: sys },
                { role: 'user', content: message }
              ]
            })
          },
          10000
        );
        if (r.ok && r.body) {
          usedLlm = 'groq';
          const reader = r.body.getReader();
          const dec = new TextDecoder();
          let carry = '';
          while (!closed) {
            const { value, done } = await reader.read();
            if (done) break;
            carry += dec.decode(value, { stream: true });
            const lines = carry.split('\n');
            carry = lines.pop() || '';
            for (const line of lines) {
              const t = line.trim();
              if (!t.startsWith('data:')) continue;
              const payload = t.slice(5).trim();
              if (payload === '[DONE]') continue;
              try {
                const j = JSON.parse(payload);
                const delta = j?.choices?.[0]?.delta?.content || '';
                if (delta) {
                  fullText += delta;
                  buf += delta;
                  send({ type: 'text', text: fullText });
                  flushSentences(false);
                }
              } catch (_) {}
            }
          }
        }
      } catch (e) { console.warn('Groq voice-stream fallback:', e.message); }
    }

    // 2. Fallback: Gemini Flash if Groq failed/empty
    if (!fullText.trim() && process.env.GEMINI_API_KEY) {
      try {
        const r = await fetchWithTimeout(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: sys }] },
              contents: [{ parts: [{ text: message }] }],
              generationConfig: { maxOutputTokens: 110, temperature: 0.6 }
            })
          },
          9000
        );
        if (r.ok) {
          const data = await r.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (text) {
            usedLlm = 'gemini';
            fullText = text;
            buf = text;
            send({ type: 'text', text: fullText });
          }
        }
      } catch (e) { console.warn('Gemini voice-stream fallback:', e.message); }
    }

    if (fullText.trim()) flushSentences(true);
    await ttsChain;
    send({ type: 'done', text: fullText.trim(), llm: usedLlm });
    if (!closed) res.end();
  });
}
