import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const DAY_MS = 24 * 60 * 60 * 1000;
const CHAT_DAILY_MAX = Number(process.env.CHAT_DAILY_MAX) || 30;
const IMAGE_DAILY_MAX = Number(process.env.IMAGE_DAILY_MAX) || 5;
const USAGE_FILE = process.env.NOVA_USAGE_FILE || path.join(process.cwd(), '.nova-usage.json');

const DEV_TOKEN = (process.env.DEV_BYPASS_TOKEN || '').trim();
const UPSTASH_URL = (process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
const UPSTASH_TOKEN = (process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
const USE_UPSTASH = Boolean(UPSTASH_URL && UPSTASH_TOKEN);

function safeEqual(a, b) {
  if (!a || !b) return false;
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function getCookie(req, name) {
  const raw = req.headers?.cookie || '';
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return '';
}

function devCookieValue() {
  if (!DEV_TOKEN) return '';
  return crypto.createHash('sha256').update('nova-dev-v1:' + DEV_TOKEN).digest('hex');
}

export function isDevRequest(req) {
  if (!DEV_TOKEN) return false;
  const headerToken = req.headers?.['x-nova-dev-token'];
  if (headerToken && safeEqual(headerToken, DEV_TOKEN)) return true;
  const queryToken = req.query?.dev_token;
  if (queryToken && safeEqual(queryToken, DEV_TOKEN)) return true;
  const cookieToken = getCookie(req, 'nova_dev');
  if (cookieToken && safeEqual(cookieToken, devCookieValue())) return true;
  return false;
}

function getClientIp(req) {
  const xff = req.headers?.['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function dayBucket() {
  return new Date().toISOString().slice(0, 10);
}

// Local JSON fallback store
let memStore = null;
function loadStore() {
  if (memStore) return memStore;
  try {
    memStore = JSON.parse(fs.readFileSync(USAGE_FILE, 'utf8'));
  } catch {
    memStore = {};
  }
  return memStore;
}

let saveTimer = null;
function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      const store = loadStore();
      const today = dayBucket();
      for (const k of Object.keys(store)) {
        if (!k.startsWith(today + ':')) delete store[k];
      }
      fs.writeFileSync(USAGE_FILE, JSON.stringify(store), 'utf8');
    } catch {
      // Ignore read-only FS errors
    }
  }, 500);
}

async function incrementCount(bucket, ip) {
  const key = `${dayBucket()}:${bucket}:${ip}`;
  if (USE_UPSTASH) {
    try {
      const redisKey = `nova:limit:${key}`;
      const r1 = await fetch(`${UPSTASH_URL}/incr/${encodeURIComponent(redisKey)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` }
      });
      if (r1.ok) {
        const d1 = await r1.json();
        const count = Number(d1.result) || 1;
        if (count === 1) {
          fetch(`${UPSTASH_URL}/pexpire/${encodeURIComponent(redisKey)}/${DAY_MS}`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` }
          }).catch(() => {});
        }
        return { count, persistent: 'upstash' };
      }
    } catch {
      // Fallback to local file store on network error
    }
  }
  const store = loadStore();
  store[key] = (Number(store[key]) || 0) + 1;
  scheduleSave();
  return { count: store[key], persistent: 'file' };
}

function makeDailyLimiter(bucket, max, label) {
  return async (req, res, next) => {
    if (isDevRequest(req)) {
      res.setHeader('X-Nova-Access', 'developer');
      return next();
    }
    const ip = getClientIp(req);
    const { count } = await incrementCount(bucket, ip);
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, max - count)));
    if (count > max) {
      return res.status(429).json({
        error: `Daily ${label} limit reached (${max}/day). Try again tomorrow.`
      });
    }
    return next();
  };
}

export const chatDailyLimiter = makeDailyLimiter('chat', CHAT_DAILY_MAX, 'chat');
export const imageDailyLimiter = makeDailyLimiter('image', IMAGE_DAILY_MAX, 'image');

export function registerDevRoutes(app) {
  app.get('/api/dev-unlock', (req, res) => {
    if (req.query?.logout === '1') {
      res.setHeader('Set-Cookie', 'nova_dev=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax');
      return res.json({ ok: true, developer: false });
    }
    if (!DEV_TOKEN) {
      return res.status(503).json({ ok: false, error: 'DEV_BYPASS_TOKEN is not set on server.' });
    }
    const token = String(req.query?.token || req.headers?.['x-nova-dev-token'] || '');
    if (!safeEqual(token, DEV_TOKEN)) {
      return res.status(401).json({ ok: false, error: 'Invalid developer token.' });
    }
    const maxAge = 30 * 24 * 60 * 60;
    const secure = process.env.NODE_ENV === 'production' || req.headers?.['x-forwarded-proto'] === 'https' ? '; Secure' : '';
    res.setHeader('Set-Cookie', `nova_dev=${devCookieValue()}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secure}`);
    return res.json({ ok: true, developer: true, storage: USE_UPSTASH ? 'upstash' : 'file' });
  });

  app.get('/api/dev-status', (req, res) => {
    return res.json({
      developer: isDevRequest(req),
      storage: USE_UPSTASH ? 'upstash' : 'file',
      limits: { chatDaily: CHAT_DAILY_MAX, imageDaily: IMAGE_DAILY_MAX }
    });
  });
}
