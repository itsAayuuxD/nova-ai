(() => {
  'use strict';

  const SYNC_KEYS = [
    'nova_conversations',
    'nova_active_id',
    'nova_settings',
    'nova_theme',
    'vx_memory',
    'vx_vault_notes',
    'vx_coins'
  ];

  // Cache uploaded base64 hashes in memory so we never upload the same image twice
  const uploadedCache = new Map();

  function getAllSyncKeys() {
    const keys = new Set(SYNC_KEYS);
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && /(conversation|chat|setting|theme|memory|vault|nova_|vx_)/i.test(k) && !/auth_user|seen_landing|usage/i.test(k)) {
          keys.add(k);
        }
      }
    } catch (_) {}
    return Array.from(keys);
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve();
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function uploadDataUrl(dataUrl, uid) {
    const key = dataUrl.slice(0, 64) + ':' + dataUrl.length;
    if (uploadedCache.has(key)) return uploadedCache.get(key);
    try {
      const res = await fetch('/api/upload-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl, uid })
      });
      if (!res.ok) return null;
      const json = await res.json();
      if (json && json.ok && json.url) {
        uploadedCache.set(key, json.url);
        return json.url;
      }
    } catch (_) {}
    return null;
  }

  async function offloadImages(raw, uid) {
    if (typeof raw !== 'string' || !raw.includes('data:image/')) return raw;
    const regex = /data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]{2000,}/g;
    const matches = Array.from(new Set(raw.match(regex) || []));
    let out = raw;
    for (const m of matches) {
      const url = await uploadDataUrl(m, uid);
      if (url) {
        out = out.split(m).join(url);
      } else if (m.length > 50000) {
        // Fallback safety: keep Firestore doc under 1MB if upload fails
        out = out.split(m).join('');
      }
    }
    return out;
  }

  async function collectSnapshot(uid) {
    const data = {};
    for (const k of getAllSyncKeys()) {
      const v = localStorage.getItem(k);
      if (v === null) continue;
      let clean = await offloadImages(v, uid);
      if (clean.length > 400000) continue;
      if (clean !== '') data[k] = clean;
    }
    return data;
  }

  async function init() {
    if (!window.firebase || !window.firebase.auth) {
      setTimeout(init, 600);
      return;
    }

    if (!window.firebase.firestore) {
      try {
        await loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js');
      } catch (e) {
        console.warn('[Vexel Sync] Could not load Firestore SDK:', e);
        return;
      }
    }

    const db = window.firebase.firestore();
    let currentUid = null;
    let pushTimer = null;
    let applyingRemote = false;

    async function pullFromCloud(uid) {
      try {
        const doc = await db.collection('users').doc(uid).collection('data').doc('state').get();
        if (!doc.exists) {
          await pushToCloud(uid);
          return;
        }
        const remote = doc.data() || {};
        const payload = remote.items || {};
        let updated = false;

        applyingRemote = true;
        for (const [k, v] of Object.entries(payload)) {
          if (typeof v === 'string' && !localStorage.getItem(k)) {
            localStorage.setItem(k, v);
            updated = true;
          }
        }
        applyingRemote = false;

        if (updated) {
          console.log('[Vexel Sync] Restored chats, settings & image URLs from cloud.');
        }
      } catch (e) {
        applyingRemote = false;
        console.warn('[Vexel Sync] Pull skipped:', e.message);
      }
    }

    async function pushToCloud(uid) {
      if (!uid || applyingRemote) return;
      try {
        const items = await collectSnapshot(uid);
        await db.collection('users').doc(uid).collection('data').doc('state').set({
          items,
          updatedAt: Date.now()
        }, { merge: true });
      } catch (e) {
        console.warn('[Vexel Sync] Push skipped:', e.message);
      }
    }

    function schedulePush() {
      if (!currentUid || applyingRemote) return;
      clearTimeout(pushTimer);
      pushTimer = setTimeout(() => pushToCloud(currentUid), 2500);
    }

    const origSet = localStorage.setItem.bind(localStorage);
    localStorage.setItem = (k, v) => {
      origSet(k, v);
      if (!applyingRemote && /(conversation|chat|setting|theme|memory|vault|nova_|vx_)/i.test(String(k))) {
        schedulePush();
      }
    };

    window.firebase.auth().onAuthStateChanged((user) => {
      if (user && user.uid) {
        currentUid = user.uid;
        pullFromCloud(user.uid);
      } else {
        currentUid = null;
      }
    });

    window.VexelCloudSync = {
      pushNow: () => currentUid ? pushToCloud(currentUid) : Promise.resolve(),
      pullNow: () => currentUid ? pullFromCloud(currentUid) : Promise.resolve()
    };
  }

  init();
})();
