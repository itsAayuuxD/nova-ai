import { WebSocketServer, WebSocket } from 'ws';

const MAX_SLOTS = 5;
const VALID_VOICES = new Set(['Kore', 'Puck', 'Zephyr', 'Aoede', 'Charon', 'Fenrir', 'Leda', 'Orus']);
let activeSlots = 0;

export default function mountVexelLiveWS(httpServer) {
  const wss = new WebSocketServer({ server: httpServer, path: '/ws/live' });

  wss.on('connection', (client, req) => {
    const gemKey = process.env.GEMINI_API_KEY;
    if (!gemKey) {
      client.send(JSON.stringify({ type: 'fallback', reason: 'no_key' }));
      return client.close();
    }
    if (activeSlots >= MAX_SLOTS) {
      client.send(JSON.stringify({ type: 'fallback', reason: 'busy' }));
      return client.close();
    }

    activeSlots++;
    const u = new URL(req.url || '/ws/live', 'http://localhost');
    const reqVoice = u.searchParams.get('voice') || 'Kore';
    const voice = VALID_VOICES.has(reqVoice) ? reqVoice : 'Kore';
    const isHinglish = u.searchParams.get('lang') === 'hi-IN';

    const sys = isHinglish
      ? 'You are Vexel by Aayuxd, a fast friendly voice assistant for students in India. Reply naturally in Roman Hinglish (English letters only) in 1 to 2 crisp spoken sentences unless asked for detail. Understand Indian English accents and school terms like Matrices, Calculus, Physics, NCERT accurately.'
      : 'You are Vexel by Aayuxd, a fast friendly voice assistant. Reply naturally in 1 to 2 crisp spoken sentences unless asked for detail. Understand Indian English accents and school terms like Matrices, Calculus, Physics, NCERT accurately.';

    const upstreamUrl =
      'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=' +
      encodeURIComponent(gemKey);

    const upstream = new WebSocket(upstreamUrl);
    let cleaned = false;

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      activeSlots = Math.max(0, activeSlots - 1);
      try { if (upstream.readyState === WebSocket.OPEN) upstream.close(); } catch (_) {}
      try { if (client.readyState === WebSocket.OPEN) client.close(); } catch (_) {}
    };

    upstream.on('open', () => {
      upstream.send(JSON.stringify({
        setup: {
          model: 'models/gemini-live-1',
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } }
            }
          },
          systemInstruction: { parts: [{ text: sys }] },
          inputAudioTranscription: {},
          outputAudioTranscription: {}
        }
      }));
    });

    upstream.on('message', (raw) => {
      if (client.readyState !== WebSocket.OPEN) return;
      try {
        const msg = JSON.parse(raw.toString());
        if (msg.setupComplete) {
          client.send(JSON.stringify({ type: 'ready', voice, model: 'gemini-live-1' }));
          return;
        }
        const sc = msg.serverContent;
        if (!sc) return;
        if (sc.interrupted) client.send(JSON.stringify({ type: 'interrupted' }));
        if (sc.inputTranscription?.text) {
          client.send(JSON.stringify({ type: 'user_text', text: sc.inputTranscription.text }));
        }
        if (sc.outputTranscription?.text) {
          client.send(JSON.stringify({ type: 'ai_text', text: sc.outputTranscription.text }));
        }
        const parts = sc.modelTurn?.parts || [];
        for (const p of parts) {
          if (p.inlineData?.data && String(p.inlineData.mimeType || '').includes('pcm')) {
            client.send(JSON.stringify({ type: 'audio', pcm24: p.inlineData.data }));
          }
        }
        if (sc.turnComplete) client.send(JSON.stringify({ type: 'turn_done' }));
      } catch (_) {}
    });

    upstream.on('error', () => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({ type: 'fallback', reason: 'upstream_error' }));
      }
      cleanup();
    });
    upstream.on('close', (code) => {
      if (client.readyState === WebSocket.OPEN && code !== 1000) {
        client.send(JSON.stringify({ type: 'fallback', reason: 'upstream_closed_' + code }));
      }
      cleanup();
    });

    client.on('message', (raw) => {
      if (upstream.readyState !== WebSocket.OPEN) return;
      try {
        const msg = JSON.parse(raw.toString());
        if (msg.type === 'audio' && msg.pcm16) {
          upstream.send(JSON.stringify({
            realtimeInput: {
              audio: { mimeType: 'audio/pcm;rate=16000', data: msg.pcm16 }
            }
          }));
        } else if (msg.type === 'text' && msg.text) {
          upstream.send(JSON.stringify({
            clientContent: {
              turns: [{ role: 'user', parts: [{ text: String(msg.text).slice(0, 600) }] }],
              turnComplete: true
            }
          }));
        }
      } catch (_) {}
    });

    client.on('close', cleanup);
    client.on('error', cleanup);
  });
}
