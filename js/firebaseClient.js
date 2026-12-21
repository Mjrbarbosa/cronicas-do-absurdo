/* ==========================================================================
   CRÔNICAS DO ABSURDO — Inicialização do Firebase (Cloud Firestore)
   ========================================================================== */

(function (global) {
  'use strict';

  const FIREBASE_CONFIG = {
    projectId: 'cronicas-do-absurdo-rpg',
    appId: '1:510803391337:web:35d0ceeb1dead649c943f8',
    storageBucket: 'cronicas-do-absurdo-rpg.firebasestorage.app',
    apiKey: 'AIzaSyA4mVeL8f0IDdPvs02E453kqiETLbAGJm4',
    authDomain: (global.location && (global.location.hostname === 'cronicas-do-absurdo-rpg.web.app' || global.location.hostname === 'cronicas-do-absurdo-rpg.firebaseapp.com'))
      ? global.location.hostname
      : 'cronicas-do-absurdo-rpg.firebaseapp.com',
    messagingSenderId: '510803391337'
  };

  let db = null;
  let auth = null;
  let presenceId = null;
  let heartbeatTimer = null;
  let syncTimer = null;
  const authListeners = [];

  function initFirebase() {
    if (db) return db;
    if (typeof global.firebase === 'undefined') return null;
    try {
      if (!global.firebase.apps || !global.firebase.apps.length) {
        global.firebase.initializeApp(FIREBASE_CONFIG);
      }
      db = global.firebase.firestore();
      return db;
    } catch (e) {
      console.warn('Firebase não inicializado:', e);
      return null;
    }
  }

  function getAuth() {
    if (auth) return auth;
    if (typeof global.firebase === 'undefined' || typeof global.firebase.auth !== 'function') return null;
    try {
      if (!global.firebase.apps || !global.firebase.apps.length) {
        global.firebase.initializeApp(FIREBASE_CONFIG);
      }
      auth = global.firebase.auth();
      auth.getRedirectResult().catch(() => {});
      auth.onAuthStateChanged(user => {
        authListeners.forEach(cb => {
          try { cb(user || null); } catch (e) { /* noop */ }
        });
      });
      return auth;
    } catch (e) {
      console.warn('Firebase Auth não inicializado:', e);
      return null;
    }
  }

  function getCurrentUser() {
    const a = getAuth();
    return a ? a.currentUser : null;
  }

  function onAuthChange(cb) {
    if (typeof cb !== 'function') return;
    authListeners.push(cb);
    const a = getAuth();
    if (a && a.currentUser) {
      try { cb(a.currentUser); } catch (e) { /* noop */ }
    }
  }

  async function signInWithGoogle() {
    if (global.location && global.location.protocol === 'file:') {
      const err = new Error('auth/file-protocol');
      err.code = 'auth/file-protocol';
      throw err;
    }
    const a = getAuth();
    if (!a) throw new Error('auth/unavailable');
    const provider = new global.firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      return await a.signInWithPopup(provider);
    } catch (err) {
      if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
        await a.signInWithRedirect(provider);
        return null;
      }
      throw err;
    }
  }

  async function signInWithEmail(email, password) {
    const a = getAuth();
    if (!a) throw new Error('auth/unavailable');
    return a.signInWithEmailAndPassword(email, password);
  }

  async function registerWithEmail(email, password, displayName) {
    const a = getAuth();
    if (!a) throw new Error('auth/unavailable');
    const cred = await a.createUserWithEmailAndPassword(email, password);
    if (displayName && cred && cred.user && typeof cred.user.updateProfile === 'function') {
      await cred.user.updateProfile({ displayName: String(displayName).trim().slice(0, 80) });
    }
    return cred;
  }

  async function sendPasswordReset(email) {
    const a = getAuth();
    if (!a) throw new Error('auth/unavailable');
    return a.sendPasswordResetEmail(email);
  }

  async function signOut() {
    const a = getAuth();
    if (!a) return;
    try { sessionStorage.removeItem('cronicas_cloud_synced_uid'); } catch (e) { /* noop */ }
    return a.signOut();
  }

  async function saveCloudProgress() {
    const a = getAuth();
    const database = initFirebase();
    const user = a && a.currentUser;
    if (!user || !database) return { ok: false, error: 'not-signed-in' };
    try {
      const lineageRaw = localStorage.getItem('cronicas35_lineage_v1');
      if (!lineageRaw) return { ok: false, error: 'no-lineage' };
      const activeRunRaw = localStorage.getItem('cronicas_absurdo_save_v1');
      const updatedAt = Date.now();
      const payload = {
        lineageJson: lineageRaw,
        activeRunJson: activeRunRaw || null,
        displayName: (user.displayName || '').slice(0, 80),
        updatedAt
      };
      await database.collection('users').doc(user.uid).set(payload);
      return { ok: true, updatedAt };
    } catch (e) {
      return { ok: false, error: (e && e.message) || 'save-failed' };
    }
  }

  async function loadCloudProgress() {
    const a = getAuth();
    const database = initFirebase();
    const user = a && a.currentUser;
    if (!user || !database) return { exists: false };
    try {
      const snap = await database.collection('users').doc(user.uid).get();
      if (!snap.exists) return { exists: false };
      const data = snap.data() || {};
      let lineage = null;
      let activeRun = null;
      try { lineage = data.lineageJson ? JSON.parse(data.lineageJson) : null; } catch (e) { lineage = null; }
      try { activeRun = data.activeRunJson ? JSON.parse(data.activeRunJson) : null; } catch (e) { activeRun = null; }
      return {
        exists: Boolean(lineage && Array.isArray(lineage.members)),
        lineage,
        activeRun,
        lineageJson: data.lineageJson || null,
        activeRunJson: data.activeRunJson || null,
        updatedAt: data.updatedAt || 0
      };
    } catch (e) {
      return { exists: false, error: (e && e.message) || 'load-failed' };
    }
  }

  function scheduleCloudSync() {
    const user = getCurrentUser();
    if (!user) return;
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      syncTimer = null;
      saveCloudProgress().catch(() => {});
    }, 2500);
  }

  function getPresenceId() {
    if (presenceId) return presenceId;
    try {
      let id = sessionStorage.getItem('cronicas_presence_id');
      if (!id) {
        id = 'u_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
        sessionStorage.setItem('cronicas_presence_id', id);
      }
      presenceId = id;
      return id;
    } catch (e) {
      presenceId = 'u_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
      return presenceId;
    }
  }

  async function recordVisitAndStartPresence() {
    const database = initFirebase();
    if (!database || typeof global.firebase === 'undefined') return;
    const pid = getPresenceId();
    const presRef = database.collection('presence').doc(pid);

    // 1. Batimento de presença online (a cada 45s)
    const sendBeat = () => {
      presRef.set({ lastSeen: Date.now() }).catch(() => {});
    };
    sendBeat();
    if (heartbeatTimer) clearInterval(heartbeatTimer);
    heartbeatTimer = setInterval(sendBeat, 45000);

    global.addEventListener('beforeunload', () => {
      presRef.delete().catch(() => {});
    });

    // 2. Contabiliza visita e testador único (1x por navegador)
    try {
      const alreadyCounted = localStorage.getItem('cronicas_unique_tester_v1') === '1';
      const metricsRef = database.collection('metrics').doc('global');
      const snap = await metricsRef.get();
      const inc = global.firebase.firestore.FieldValue.increment;

      if (!snap.exists) {
        await metricsRef.set({
          uniquePlayers: 1,
          totalVisits: 1,
          totalGamesStarted: 0,
          updatedAt: Date.now()
        });
      } else {
        const updateObj = {
          totalVisits: inc(1),
          updatedAt: Date.now()
        };
        if (!alreadyCounted) {
          updateObj.uniquePlayers = inc(1);
        }
        await metricsRef.update(updateObj);
      }
      if (!alreadyCounted) {
        localStorage.setItem('cronicas_unique_tester_v1', '1');
      }
    } catch (e) {
      // Silencioso se offline
    }
  }

  function recordGameStarted() {
    const database = initFirebase();
    if (!database || typeof global.firebase === 'undefined') return;
    const inc = global.firebase.firestore.FieldValue.increment;
    database.collection('metrics').doc('global').update({
      totalGamesStarted: inc(1),
      updatedAt: Date.now()
    }).catch(() => {});
  }

  async function fetchCommunityStats() {
    const database = initFirebase();
    if (!database) return null;
    try {
      const cutoff = Date.now() - 120000; // Ativos nos últimos 2 minutos
      const [presSnap, metricsSnap] = await Promise.all([
        database.collection('presence').where('lastSeen', '>=', cutoff).get(),
        database.collection('metrics').doc('global').get()
      ]);
      const m = metricsSnap.exists ? metricsSnap.data() : {};
      return {
        onlineNow: Math.max(1, presSnap.size || 0),
        uniquePlayers: m.uniquePlayers || 1,
        totalVisits: m.totalVisits || 1,
        totalGamesStarted: m.totalGamesStarted || 0
      };
    } catch (e) {
      return null;
    }
  }

  global.FirebaseClient = {
    getDb: initFirebase,
    getAuth,
    getCurrentUser,
    onAuthChange,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    sendPasswordReset,
    signOut,
    saveCloudProgress,
    loadCloudProgress,
    scheduleCloudSync,
    recordVisitAndStartPresence,
    recordGameStarted,
    fetchCommunityStats
  };
})(window);
