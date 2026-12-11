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

  global.FirebaseClient = {
    getDb: initFirebase
  };
})(window);
