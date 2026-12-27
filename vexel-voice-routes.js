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
    .slice(0, 1000);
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

export default function mountVexelVoice(app) {
  app.get('/api/voices', (req, res) => {
    res.json(Object.entries(VOICE_MAP).map(([id, v]) => ({ id, label: v.label, desc: v.desc })));
  });

  app.post('/api/tts', async (req, res) => {
    const text = cleanForSpeech(req.body?.text);
    const voiceId = VOICE_MAP[req.body?.voice] ? req.body.voice : 'Kore';
    if (!text) return res.status(400).json({ error: 'Empty text' });

    const gemKey = process.env.GEMINI_API_KEY;
    if (gemKey) {
      try {
        const r = await fetchWithTimeout(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-lite-tts:generateContent?key=${gemKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text }] }],
              generationConfig: {
                responseModalities: ['AUDIO'],
                speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceId } } }
              }
            })
          },
          9000
        );
        if (r.ok) {
          const data = await r.json();
          const part = data?.candidates?.[0]?.content?.parts?.find(p => p.inlineData?.data);
          if (part) {
            const raw = Buffer.from(part.inlineData.data, 'base64');
            const mime = String(part.inlineData.mimeType || '').toLowerCase();
            const isWav = mime.includes('wav') || raw.slice(0, 4).toString() === 'RIFF';
            const out = isWav ? raw : pcmToWav(raw, 24000, 1, 16);
            res.setHeader('Content-Type', 'audio/wav');
            res.setHeader('X-Voice-Provider', 'gemini');
            return res.send(out);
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
            headers: {
              'Authorization': `Bearer ${groqKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              model: 'canopylabs/orpheus-v1-english',
              input: text.slice(0, 500),
              voice: VOICE_MAP[voiceId].groq,
              response_format: 'wav'
            })
          },
          10000
        );
        if (r.ok) {
          const buf = Buffer.from(await r.arrayBuffer());
          res.setHeader('Content-Type', 'audio/wav');
          res.setHeader('X-Voice-Provider', 'groq');
          return res.send(buf);
        }
      } catch (e) { console.warn('Groq Orpheus fallback:', e.message); }
    }

    return res.status(503).json({ error: 'fallback_browser' });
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
          {
            method: 'POST',
            headers: { 'Authorization': 'Bearer ' + groqKey },
            body: form
          },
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
};
