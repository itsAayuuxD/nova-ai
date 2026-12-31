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

  // Auto-detect any extra localStorage keys holding chats/settings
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

  function sanitizeForCloud(raw) {
    if (typeof raw !== 'string') return '';
    // Keep Firestore doc under 1MB: strip huge inline base64 images from cloud snapshot
    if (raw.length > 120000 && raw.includes('data:image/')) {
      return raw.replace(/data:image\/[a-zA-Z+]+;base64,[A-Za-z0-9+/=]{20000,}/g, '');
    }
    return raw.length > 300000 ? '' : raw;
  }

  function collectSnapshot() {
    const data = {};
    for (const k of getAllSyncKeys()) {
      const v = localStorage.getItem(k);
      if (v !== null) {
        const clean = sanitizeForCloud(v);
        if (clean !== '') data[k] = clean;
      }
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
          // First login on this account: seed cloud with local data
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
          console.log('[Vexel Sync] Restored account data from cloud.');
        }
      } catch (e) {
        applyingRemote = false;
        console.warn('[Vexel Sync] Pull skipped:', e.message);
      }
    }

    async function pushToCloud(uid) {
      if (!uid || applyingRemote) return;
      try {
        const items = collectSnapshot();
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

    // Hook localStorage.setItem cleanly (debounced)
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

    // Expose manual trigger if needed
    window.VexelCloudSync = {
      pushNow: () => currentUid ? pushToCloud(currentUid) : Promise.resolve(),
      pullNow: () => currentUid ? pullFromCloud(currentUid) : Promise.resolve()
    };
  }

  init();
})();
