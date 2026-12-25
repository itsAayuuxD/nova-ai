(() => {
  'use strict';

  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyAFd52Dw0XiO22vPviDejAgjv-MJ2fVr0M",
    authDomain: "nova-ai-aayuxd.firebaseapp.com",
    projectId: "nova-ai-aayuxd",
    storageBucket: "nova-ai-aayuxd.firebasestorage.app",
    messagingSenderId: "444664646784",
    appId: "1:444664646784:web:72322bc1b6ce3fc4e82a65"
  };

  const CONV_KEY = 'nova_ai_conversations_v1';
  let currentUser = null;
  let authInstance = null;
  let db = null;
  let lastSyncedJson = '';
  let syncTimer = null;
  let retries = 0;

  function toast(msg) {
    let t = document.getElementById('novaToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'novaToast';
      t.className = 'nova-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 3500);
  }

  function sanitizeForCloud(convs) {
    return (Array.isArray(convs) ? convs : []).slice(0, 60).map((c) => ({
      id: c.id,
      title: c.title || 'New conversation',
      updatedAt: c.updatedAt || Date.now(),
      messages: (Array.isArray(c.messages) ? c.messages : []).slice(-80).map((m) => ({
        id: m.id,
        role: m.role,
        text: String(m.text || '').slice(0, 12000),
        isError: Boolean(m.isError)
      }))
    }));
  }

  function mergeConvs(localArr, cloudArr) {
    const map = new Map();
    for (const c of (Array.isArray(cloudArr) ? cloudArr : [])) {
      if (c && c.id) map.set(c.id, c);
    }
    for (const c of (Array.isArray(localArr) ? localArr : [])) {
      if (!c || !c.id) continue;
      const existing = map.get(c.id);
      if (!existing || (c.updatedAt || 0) >= (existing.updatedAt || 0)) map.set(c.id, c);
    }
    return Array.from(map.values()).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }

  function setSyncLabel(text) {
    const el = document.getElementById('novaSyncStatus');
    if (el) el.textContent = text;
  }

  async function pullAndMerge(user) {
    if (!db || !user) return;
    try {
      const ref = db.collection('users').doc(user.uid).collection('meta').doc('chats');
      const snap = await ref.get();
      const cloudConvs = snap.exists ? (snap.data().conversations || []) : [];
      const localConvs = (typeof state !== 'undefined' && Array.isArray(state.conversations))
        ? state.conversations
        : JSON.parse(localStorage.getItem(CONV_KEY) || '[]');
      const merged = mergeConvs(localConvs, cloudConvs);
      if (typeof state !== 'undefined') {
        state.conversations = merged;
        if (!state.activeId && merged[0]) state.activeId = merged[0].id;
      }
      localStorage.setItem(CONV_KEY, JSON.stringify(merged));
      if (typeof renderHistory === 'function') renderHistory();
      if (typeof renderMessages === 'function') renderMessages();
      const clean = sanitizeForCloud(merged);
      lastSyncedJson = JSON.stringify(clean);
      await ref.set({ conversations: clean, updatedAt: Date.now() }, { merge: true });
      setSyncLabel('Cloud synced');
    } catch {
      setSyncLabel('Sync paused');
    }
  }

  async function pushToCloud() {
    if (!db || !currentUser) return;
    try {
      const clean = sanitizeForCloud(JSON.parse(localStorage.getItem(CONV_KEY) || '[]'));
      const json = JSON.stringify(clean);
      if (json === lastSyncedJson) return;
      lastSyncedJson = json;
      setSyncLabel('Syncing…');
      await db.collection('users').doc(currentUser.uid).collection('meta').doc('chats').set({
        conversations: clean, updatedAt: Date.now()
      }, { merge: true });
      setSyncLabel('Cloud synced');
    } catch {
      setSyncLabel('Sync retry pending');
    }
  }

  function renderAuthCard(auth) {
    const actions = document.querySelector('.sidebar-actions');
    if (!actions) return;
    let card = document.getElementById('novaAuthCard');
    if (!card) {
      card = document.createElement('div');
      card.id = 'novaAuthCard';
      card.className = 'nova-auth-card';
      actions.parentNode.insertBefore(card, actions.nextSibling);
    }

    if (!currentUser) {
      card.innerHTML = `
        <button type="button" class="nova-google-btn" id="novaGoogleSignIn">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12S6.6 21.8 12 21.8c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.3H12z"/>
          </svg>
          <span>Sign in with Google</span>
        </button>
        <div class="nova-auth-hint">Sync chats across all devices</div>
      `;
      card.querySelector("#novaGoogleSignIn").addEventListener("click", async () => {
        try {
          if (!window.firebase || !window.firebase.auth) {
            toast("Missing Firebase: app=" + !!window.firebase + " auth=" + !!(window.firebase && window.firebase.auth));
            return;
          }
          if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
          if (!authInstance) authInstance = firebase.auth();
          if (!db && firebase.firestore) db = firebase.firestore();
          const provider = new firebase.auth.GoogleAuthProvider();
          provider.setCustomParameters({ prompt: "select_account" });
          toast("Opening Google Sign-In…");
          await authInstance.signInWithRedirect(provider);
        } catch (err) {
          toast("Error: " + (err?.code || err?.message || "Sign-in failed"));
        }
      });
        try {
          toast('Opening Google Sign-In…');
          await auth.signInWithRedirect(provider);
        } catch (err) {
          toast('Error: ' + (err?.code || err?.message || 'Sign-in failed'));
        }
      });
    } else {
      const pic = currentUser.photoURL
        ? `<img src="${currentUser.photoURL}" alt="" class="nova-auth-avatar" referrerpolicy="no-referrer" />`
        : `<div class="nova-auth-avatar fallback">${(currentUser.displayName || 'U')[0].toUpperCase()}</div>`;
      card.innerHTML = `
        <div class="nova-auth-user">
          ${pic}
          <div class="nova-auth-meta">
            <div class="nova-auth-name">${(currentUser.displayName || 'User').replace(/</g, '&lt;')}</div>
            <div class="nova-auth-sync" id="novaSyncStatus">Cloud synced</div>
          </div>
          <button type="button" class="nova-signout-btn" id="novaSignOut">Out</button>
        </div>
      `;
      card.querySelector('#novaSignOut').addEventListener('click', async () => {
        await auth.signOut();
        toast('Signed out (local chats kept)');
      });
    }
  }

  function initFirebase() {
    renderAuthCard(null);
    if (!window.firebase || !window.firebase.auth) {
      if (retries++ < 30) setTimeout(initFirebase, 400);
      return;
    }
    if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
    try {
      authInstance = firebase.auth();
      if (firebase.firestore) db = firebase.firestore();
    } catch (e) {
      toast("Init error: " + (e?.message || e));
      return;
    }
    const auth = authInstance;

    auth.getRedirectResult().catch((err) => {
      if (err?.code) toast('Error: ' + err.code);
    });

    auth.onAuthStateChanged(async (user) => {
      currentUser = user || null;
      renderAuthCard(auth);
      if (currentUser) {
        toast('Welcome, ' + (currentUser.displayName?.split(' ')[0] || 'friend') + '!');
        await pullAndMerge(currentUser);
      } else {
        lastSyncedJson = '';
      }
    });

    clearInterval(syncTimer);
    syncTimer = setInterval(() => { if (currentUser) pushToCloud(); }, 3000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFirebase);
  } else {
    initFirebase();
  }
})();
