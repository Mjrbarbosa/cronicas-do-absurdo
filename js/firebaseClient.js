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
    authDomain: 'cronicas-do-absurdo-rpg.firebaseapp.com',
    messagingSenderId: '510803391337'
  };

  let db = null;
  let presenceId = null;
  let heartbeatTimer = null;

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
    recordVisitAndStartPresence,
    recordGameStarted,
    fetchCommunityStats
  };
})(window);
