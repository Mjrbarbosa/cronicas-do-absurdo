/* ==========================================================================
   CRÔNICAS DO ABSURDO — Sessão em Grupo via Cloud Firestore (até 5 players)
   ========================================================================== */

(function (global) {
  'use strict';

  const MAX_PLAYERS = 5;

  const mp = {
    active: false,
    role: null, // 'host' | 'guest'
    roomCode: null,
    myPeerId: null,
    party: [],  // [{ peerId, isHost, character, online }]
    votes: {},  // { peerId: { key, label, action } }
    chat: [],   // [{ id, sender, text, time, kind }]
    statusText: 'Modo Solo',
    onUpdate: null,
    onConnected: null,
    onError: null
  };

  let unsubSession = null;
  let unsubInbox = null;
  let processedInboxIds = new Set();
  let syncQueue = Promise.resolve();

  function generateClientId() {
    return 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return `ABS-${code}`;
  }

  function normalizeCode(raw) {
    const cleaned = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
    if (!cleaned) return '';
    return cleaned.startsWith('ABS-') ? cleaned : `ABS-${cleaned.replace(/^ABS/, '')}`;
  }

  function formatTime() {
    const d = new Date();
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  function sanitize(obj) {
    return JSON.parse(JSON.stringify(obj === undefined ? null : obj));
  }

  function pushChatLocal(sender, text, kind) {
    mp.chat.push({
      id: Date.now() + Math.random(),
      sender: String(sender || 'Mesa').slice(0, 32),
      text: String(text || '').slice(0, 220),
      time: formatTime(),
      kind: kind || 'msg'
    });
    if (mp.chat.length > 80) mp.chat.shift();
  }

  function notifyUpdate() {
    if (typeof mp.onUpdate === 'function') mp.onUpdate();
  }

  function notifyError(msg) {
    mp.statusText = msg;
    if (typeof mp.onError === 'function') mp.onError(msg);
    notifyUpdate();
  }

  function getDb() {
    const db = global.FirebaseClient && global.FirebaseClient.getDb();
    if (!db) {
      notifyError('Firebase não carregou. Verifique sua conexão com a internet.');
      return null;
    }
    return db;
  }

  function buildMyCharacterForLobby(char) {
    if (char) return sanitize(char);
    return global.DnD35.createCharacter({
      name: global.StoryData.pickRandom(global.LineageSystem.SUGGESTED_NAMES),
      surname: global.StoryData.pickRandom(global.LineageSystem.SUGGESTED_SURNAMES),
      raceId: 'humano'
    });
  }

  function buildSessionDocument() {
    const st = global.GameEngine.state;
    const hostMember = mp.party.find(p => p.isHost);
    if (hostMember && st.character) {
      hostMember.character = st.character;
    }

    const cleanCombat = st.combat ? {
      monster: st.combat.monster,
      isBoss: st.combat.isBoss,
      round: st.combat.round,
      defending: st.combat.defending,
      inspired: st.combat.inspired,
      turnOrder: st.combat.turnOrder || [],
      turnInits: st.combat.turnInits || {},
      turnCursor: st.combat.turnCursor || 0,
      activeTurnPeerId: st.combat.activeTurnPeerId || null,
      lastExchange: st.combat.lastExchange || ''
    } : null;

    return sanitize({
      roomCode: mp.roomCode,
      hostId: mp.myPeerId,
      party: mp.party.slice(0, MAX_PLAYERS),
      votes: mp.votes || {},
      chat: mp.chat.slice(-80),
      game: {
        mode: st.mode,
        theme: st.theme,
        mapJson: st.map ? JSON.stringify(st.map) : '',
        sceneJson: st.currentScene ? JSON.stringify(st.currentScene) : '',
        storyFlags: st.storyFlags || {},
        storyChronicle: (st.storyChronicle || []).slice(-40),
        combat: cleanCombat,
        lastRoll: st.lastRoll,
        weather: st.weather || null,
        log: (st.log || []).slice(0, 35),
        turnCount: st.turnCount || 1
      },
      updatedAt: Date.now()
    });
  }

  // ==================== HOST: CRIAR SESSÃO NO FIRESTORE ====================

  async function createSession(hostCharacter) {
    const db = getDb();
    if (!db) return;
    disconnect();

    const code = generateRoomCode();
    const clientId = generateClientId();
    mp.role = 'host';
    mp.roomCode = code;
    mp.myPeerId = clientId;
    mp.statusText = `Criando sala ${code} na nuvem...`;
    notifyUpdate();

    const charObj = buildMyCharacterForLobby(hostCharacter);
    mp.party = [{
      peerId: clientId,
      isHost: true,
      online: true,
      character: charObj
    }];
    mp.votes = {};
    mp.chat = [];
    pushChatLocal('Mesa', `Sessão ${code} criada por ${charObj.name} ${charObj.surname}! Compartilhe o código ou link com até 4 amigos.`, 'system');

    if (global.GameEngine.state.mode === 'setup' || !global.GameEngine.state.character) {
      global.GameEngine.state.character = charObj;
      global.LineageSystem.upsertMember(global.GameEngine.state.lineage, charObj);
      global.GameEngine.startOneShot(false);
    } else {
      mp.party[0].character = global.GameEngine.state.character;
    }

    try {
      const sessionRef = db.collection('sessions').doc(code);
      await sessionRef.set(buildSessionDocument());

      mp.active = true;
      mp.statusText = `Sala ativa na nuvem (${code}) — aguardando até ${MAX_PLAYERS - 1} amigo(s)`;
      processedInboxIds = new Set();

      // Host escuta a caixa de entrada (inbox) para processar joins, chat e ações dos convidados
      unsubInbox = sessionRef.collection('inbox')
        .orderBy('createdAt', 'asc')
        .onSnapshot(snapshot => {
          snapshot.docChanges().forEach(change => {
            if (change.type !== 'added') return;
            const docId = change.doc.id;
            if (processedInboxIds.has(docId)) return;
            processedInboxIds.add(docId);

            const msg = change.doc.data();
            handleHostInboxMessage(msg);
            change.doc.ref.delete().catch(() => {});
          });
        }, err => {
          console.warn('Erro no listener de inbox:', err);
        });

      notifyUpdate();
    } catch (err) {
      mp.active = false;
      notifyError(`Erro ao criar sala no Firebase: ${err.message || err.code}`);
    }
  }

  function handleHostInboxMessage(msg) {
    if (!msg || !mp.active || mp.role !== 'host') return;
    const senderId = msg.senderId;
    if (!senderId) return;

    if (msg.type === 'join') {
      const existing = mp.party.find(p => p.peerId === senderId);
      if (existing) {
        existing.online = true;
        if (msg.character) existing.character = msg.character;
      } else {
        if (mp.party.length >= MAX_PLAYERS) return;
        const guestChar = buildMyCharacterForLobby(msg.character);
        mp.party.push({
          peerId: senderId,
          isHost: false,
          online: true,
          character: guestChar
        });
        pushChatLocal('Mesa', `${guestChar.name} ${guestChar.surname} entrou no grupo! (${mp.party.length}/${MAX_PLAYERS})`, 'system');
      }
      broadcastState();
      notifyUpdate();
      return;
    }

    if (msg.type === 'chat') {
      const member = mp.party.find(p => p.peerId === senderId);
      const senderName = member ? member.character.name : 'Aventureiro';
      const clean = String(msg.text || '').trim().slice(0, 220);
      if (clean) {
        pushChatLocal(senderName, clean, 'msg');
        broadcastState();
        notifyUpdate();
      }
      return;
    }

    if (msg.type === 'player_action' && msg.action) {
      global.GameEngine.handleMultiplayerAction(senderId, msg.action);
      broadcastState();
      notifyUpdate();
    }
  }

  // ==================== CONVIDADO: ENTRAR NA SESSÃO ====================

  async function joinSession(rawCode, guestCharacter) {
    const db = getDb();
    if (!db) return;
    const code = normalizeCode(rawCode);
    if (!code || !/^ABS-[A-Z0-9]{4}$/.test(code)) {
      notifyError('Digite um código de sala válido (ex.: ABS-4821).');
      return;
    }

    disconnect();
    const clientId = generateClientId();
    mp.role = 'guest';
    mp.roomCode = code;
    mp.myPeerId = clientId;
    mp.statusText = `Buscando sala ${code} na nuvem...`;
    notifyUpdate();

    try {
      const sessionRef = db.collection('sessions').doc(code);
      const snap = await sessionRef.get();
      if (!snap.exists) {
        notifyError(`Sala ${code} não encontrada. Confira o código com o Host.`);
        return;
      }

      const data = snap.data();
      if (Array.isArray(data.party) && data.party.length >= MAX_PLAYERS) {
        notifyError(`Sala ${code} está cheia (máximo de ${MAX_PLAYERS} jogadores).`);
        return;
      }

      mp.statusText = `Entrando na sala ${code}...`;
      notifyUpdate();

      const charObj = buildMyCharacterForLobby(guestCharacter);
      await sessionRef.collection('inbox').add(sanitize({
        type: 'join',
        senderId: clientId,
        character: charObj,
        createdAt: Date.now()
      }));

      mp.active = true;
      let firstSyncDone = false;
      let wasInParty = false;

      // Escuta atualizações em tempo real da sessão
      unsubSession = sessionRef.onSnapshot(docSnap => {
        if (!docSnap.exists) {
          mp.active = false;
          mp.statusText = 'A sala foi encerrada.';
          notifyUpdate();
          return;
        }
        const payload = docSnap.data();
        const inPartyNow = Array.isArray(payload.party) && payload.party.some(p => p.peerId === clientId);
        if (inPartyNow) wasInParty = true;

        // Se o convidado já estava na sala e foi removido pelo Host, desconecta imediatamente!
        if (wasInParty && !inPartyNow) {
          disconnect();
          notifyError('Você foi removido(a) da sessão pelo Host.');
          return;
        }

        applySyncedState(payload);
        mp.statusText = `Conectado à sala ${code}`;
        if (!firstSyncDone) {
          firstSyncDone = true;
          if (typeof mp.onConnected === 'function') mp.onConnected();
        }
        notifyUpdate();
      }, err => {
        notifyError(`Erro na sincronização com ${code}: ${err.message || err.code}`);
      });
    } catch (err) {
      notifyError(`Não foi possível entrar na sala ${code}: ${err.message || err.code}`);
    }
  }

  // ==================== SINCRONIZAÇÃO DE ESTADO ====================

  function broadcastState() {
    if (!mp.active || mp.role !== 'host' || !mp.roomCode) return;
    const db = global.FirebaseClient && global.FirebaseClient.getDb();
    if (!db) return;

    const docPayload = buildSessionDocument();
    const sessionRef = db.collection('sessions').doc(mp.roomCode);

    // Enfileira escritas sequencialmente para evitar corrida de estado
    syncQueue = syncQueue
      .then(() => sessionRef.set(docPayload))
      .catch(err => console.warn('Erro ao salvar estado no Firestore:', err));
  }

  function applySyncedState(payload) {
    mp.roomCode = payload.roomCode || mp.roomCode;
    mp.party = payload.party || [];
    mp.votes = payload.votes || {};
    mp.chat = payload.chat || [];

    const st = global.GameEngine.state;
    const g = payload.game;
    if (g) {
      st.mode = g.mode;
      st.theme = g.theme;
      st.map = g.mapJson ? JSON.parse(g.mapJson) : (g.map || null);
      st.currentScene = g.sceneJson ? JSON.parse(g.sceneJson) : (g.currentScene || null);
      st.storyFlags = g.storyFlags || {};
      st.storyChronicle = g.storyChronicle || [];
      st.combat = g.combat;
      st.lastRoll = g.lastRoll;
      if (g.weather) st.weather = g.weather;
      st.log = g.log || [];
      st.turnCount = g.turnCount || 1;
    }

    const me = mp.party.find(p => p.peerId === mp.myPeerId);
    if (me && me.character) {
      st.character = me.character;
    }
  }

  // ==================== ENVIO DE AÇÕES & CHAT ====================

  function sendChat(text) {
    const clean = String(text || '').trim().slice(0, 220);
    if (!clean || !mp.active) return;

    if (mp.role === 'host') {
      const me = getMyMember();
      pushChatLocal(me ? me.character.name : 'Host', clean, 'msg');
      broadcastState();
      notifyUpdate();
      return;
    }

    const db = global.FirebaseClient && global.FirebaseClient.getDb();
    if (db && mp.roomCode) {
      db.collection('sessions').doc(mp.roomCode).collection('inbox').add({
        type: 'chat',
        senderId: mp.myPeerId,
        text: clean,
        createdAt: Date.now()
      }).catch(err => console.warn('Erro ao enviar chat:', err));
    }
  }

  function sendAction(action) {
    if (!mp.active || !action) return false;

    if (mp.role === 'host') {
      global.GameEngine.handleMultiplayerAction(mp.myPeerId, action);
      broadcastState();
      notifyUpdate();
      return true;
    }

    const db = global.FirebaseClient && global.FirebaseClient.getDb();
    if (db && mp.roomCode) {
      db.collection('sessions').doc(mp.roomCode).collection('inbox').add(sanitize({
        type: 'player_action',
        senderId: mp.myPeerId,
        action,
        createdAt: Date.now()
      })).catch(err => console.warn('Erro ao enviar ação:', err));
      return true;
    }
    return false;
  }

  function getMyMember() {
    return mp.party.find(p => p.peerId === mp.myPeerId) || null;
  }

  function getAliveOnlineParty() {
    return mp.party.filter(p => p.online && p.character && p.character.status === 'alive');
  }

  function hasAnyLitTorch() {
    if (!mp.active) return false;
    return getAliveOnlineParty().some(p => p.character.torchLit && p.character.torchTurns > 0);
  }

  function kickPlayer(targetPeerId) {
    if (!mp.active || mp.role !== 'host' || !targetPeerId || targetPeerId === mp.myPeerId) return false;
    const idx = mp.party.findIndex(p => p.peerId === targetPeerId && !p.isHost);
    if (idx < 0) return false;

    const removed = mp.party[idx];
    const removedName = (removed.character && removed.character.name) || 'Aventureiro';
    mp.party.splice(idx, 1);
    delete mp.votes[targetPeerId];
    pushChatLocal('Mesa', `🚪 ${removedName} foi removido(a) da sessão pelo Host.`, 'system');

    if (global.GameEngine.advanceCombatTurnIfNeeded) {
      global.GameEngine.advanceCombatTurnIfNeeded();
    }

    broadcastState();
    notifyUpdate();
    return true;
  }

  function disconnect() {
    if (typeof unsubSession === 'function') {
      unsubSession();
      unsubSession = null;
    }
    if (typeof unsubInbox === 'function') {
      unsubInbox();
      unsubInbox = null;
    }

    // Ao sair da sessão em grupo, mantém a campanha atual jogável no modo Solo/Offline!
    const st = global.GameEngine && global.GameEngine.state;
    if (st && st.combat) {
      st.combat.turnOrder = [];
      st.combat.activeTurnPeerId = null;
      if (st.map && !st.combat.cell) {
        st.combat.cell = st.map.grid[st.map.playerPos.y][st.map.playerPos.x];
      }
    }
    if (st && st.character && global.GameEngine.saveActiveRun) {
      global.GameEngine.saveActiveRun();
    }

    processedInboxIds = new Set();
    mp.active = false;
    mp.role = null;
    mp.roomCode = null;
    mp.myPeerId = null;
    mp.party = [];
    mp.votes = {};
    mp.chat = [];
    mp.statusText = 'Modo Solo (você continuou sua campanha offline de onde parou)';
    notifyUpdate();
  }

  global.Multiplayer = {
    MAX_PLAYERS,
    state: mp,
    createSession,
    joinSession,
    kickPlayer,
    sendChat,
    sendAction,
    broadcastState,
    pushChatLocal,
    getMyMember,
    getAliveOnlineParty,
    hasAnyLitTorch,
    disconnect
  };
})(window);
