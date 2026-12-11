/* ==========================================================================
   CRÔNICAS DO ABSURDO — Sessão em Grupo P2P (PeerJS / WebRTC, até 5 players)
   ========================================================================== */

(function (global) {
  'use strict';

  const MAX_PLAYERS = 5;
  const PEER_PREFIX = 'cronicas-absurdo-';
  const PEER_OPTIONS = {
    debug: 1,
    pingInterval: 5000,
    config: {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
        { urls: 'stun:stun3.l.google.com:19302' },
        { urls: 'stun:stun4.l.google.com:19302' },
        { urls: 'stun:stun.cloudflare.com:3478' }
      ]
    }
  };
  let joinTimeout = null;
  let retryTimer = null;

  const mp = {
    active: false,
    role: null, // 'host' | 'guest'
    roomCode: null,
    peer: null,
    myPeerId: null,
    hostConn: null,
    guestConns: {}, // { peerId: DataConnection }
    party: [],      // [{ peerId, isHost, character, online }]
    votes: {},      // { peerId: { actionKey, label, action } }
    chat: [],       // [{ id, sender, text, time, kind }]
    statusText: 'Modo Solo',
    onUpdate: null,
    onError: null
  };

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

  function pushChatLocal(sender, text, kind) {
    mp.chat.push({
      id: Date.now() + Math.random(),
      sender,
      text,
      time: formatTime(),
      kind: kind || 'msg' // 'msg' | 'system'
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

  function ensurePeerJsAvailable() {
    if (typeof global.Peer === 'undefined') {
      notifyError('PeerJS não carregou (verifique sua conexão com a internet para jogar em grupo).');
      return false;
    }
    return true;
  }

  function buildMyCharacterForLobby(char) {
    if (char) return JSON.parse(JSON.stringify(char));
    // Fallback caso abra a sessão antes de iniciar o personagem
    return global.DnD35.createCharacter({
      name: global.StoryData.pickRandom(global.LineageSystem.SUGGESTED_NAMES),
      surname: global.StoryData.pickRandom(global.LineageSystem.SUGGESTED_SURNAMES),
      raceId: 'humano'
    });
  }

  // ==================== HOST: CRIAR SESSÃO ====================

  function createSession(hostCharacter) {
    if (!ensurePeerJsAvailable()) return;
    disconnect();

    const code = generateRoomCode();
    const peerId = `${PEER_PREFIX}${code}`;
    mp.role = 'host';
    mp.roomCode = code;
    mp.statusText = '1/2 Conectando ao servidor P2P para abrir a sala...';
    notifyUpdate();

    const peer = new global.Peer(peerId, PEER_OPTIONS);
    mp.peer = peer;

    peer.on('open', id => {
      mp.active = true;
      mp.myPeerId = id;
      mp.statusText = `Sala ativa (${code}) — aguardando até ${MAX_PLAYERS - 1} amigo(s)`;
      const charObj = buildMyCharacterForLobby(hostCharacter);
      mp.party = [{
        peerId: id,
        isHost: true,
        online: true,
        character: charObj
      }];
      mp.votes = {};
      mp.chat = [];
      pushChatLocal('Mesa', `Sessão ${code} criada por ${charObj.name} ${charObj.surname}! Compartilhe o código com até 4 amigos.`, 'system');

      // Garante que o Host tenha uma aventura ativa se ainda estiver no setup
      if (global.GameEngine.state.mode === 'setup' || !global.GameEngine.state.character) {
        global.GameEngine.state.character = charObj;
        global.LineageSystem.upsertMember(global.GameEngine.state.lineage, charObj);
        global.GameEngine.startOneShot(false);
      } else {
        mp.party[0].character = global.GameEngine.state.character;
      }

      notifyUpdate();
    });

    peer.on('connection', conn => {
      // Registra imediatamente para nunca perder um broadcastState
      mp.guestConns[conn.peer] = conn;

      conn.on('open', () => {
        if (mp.party.length >= MAX_PLAYERS && !mp.party.some(p => p.peerId === conn.peer)) {
          conn.send({ type: 'rejected', reason: `Sala cheia (máximo de ${MAX_PLAYERS} jogadores).` });
          setTimeout(() => conn.close(), 300);
          return;
        }
        mp.guestConns[conn.peer] = conn;
      });

      conn.on('data', msg => handleHostIncoming(conn, msg));

      conn.on('close', () => {
        delete mp.guestConns[conn.peer];
        const member = mp.party.find(p => p.peerId === conn.peer);
        if (member) {
          member.online = false;
          delete mp.votes[conn.peer];
          pushChatLocal('Mesa', `${member.character.name} desconectou da sessão.`, 'system');
          // Se era o turno de combate de quem saiu, avança turno
          if (global.GameEngine.advanceCombatTurnIfNeeded) {
            global.GameEngine.advanceCombatTurnIfNeeded();
          }
          broadcastState();
          notifyUpdate();
        }
      });
    });

    peer.on('disconnected', () => {
      // Mantém a sala do Host viva caso a aba fique em segundo plano
      if (mp.active && mp.role === 'host' && !peer.destroyed) {
        try { peer.reconnect(); } catch (e) { /* noop */ }
      }
    });

    peer.on('error', err => {
      if (err.type === 'network' && mp.active && !peer.destroyed) {
        try { peer.reconnect(); } catch (e) { /* noop */ }
        return;
      }
      notifyError(`Erro na sessão P2P: ${err.type || err.message}`);
    });
  }

  function handleHostIncoming(conn, msg) {
    if (!msg || typeof msg !== 'object') return;
    mp.guestConns[conn.peer] = conn;

    if (msg.type === 'join') {
      const existing = mp.party.find(p => p.peerId === conn.peer);
      if (existing) {
        existing.online = true;
        existing.character = msg.character || existing.character;
      } else {
        if (mp.party.length >= MAX_PLAYERS) {
          conn.send({ type: 'rejected', reason: `Sala cheia (${MAX_PLAYERS} jogadores).` });
          return;
        }
        const guestChar = buildMyCharacterForLobby(msg.character);
        mp.party.push({
          peerId: conn.peer,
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
      const member = mp.party.find(p => p.peerId === conn.peer);
      const sender = member ? member.character.name : 'Aventureiro';
      const clean = String(msg.text || '').trim().slice(0, 220);
      if (clean) {
        pushChatLocal(sender, clean, 'msg');
        broadcastState();
        notifyUpdate();
      }
      return;
    }

    if (msg.type === 'player_action') {
      global.GameEngine.handleMultiplayerAction(conn.peer, msg.action);
      broadcastState();
      notifyUpdate();
    }
  }

  // ==================== CONVIDADO: ENTRAR NA SESSÃO ====================

  function joinSession(rawCode, guestCharacter) {
    if (!ensurePeerJsAvailable()) return;
    const code = normalizeCode(rawCode);
    if (!code) {
      notifyError('Digite um código de sala válido (ex.: ABS-4821).');
      return;
    }

    disconnect();
    mp.role = 'guest';
    mp.roomCode = code;
    mp.statusText = `1/3 Conectando ao servidor P2P...`;
    notifyUpdate();

    const peer = new global.Peer(PEER_OPTIONS);
    mp.peer = peer;

    if (joinTimeout) clearTimeout(joinTimeout);
    if (retryTimer) clearTimeout(retryTimer);

    joinTimeout = setTimeout(() => {
      if (!mp.active) {
        notifyError(`Tempo esgotado ao conectar em ${code}. Peça para o Host manter a aba visível e tente clicar novamente em Entrar.`);
      }
    }, 22000);

    function attemptConnect(isRetry) {
      if (!peer || peer.destroyed || mp.active) return;
      mp.statusText = isRetry
        ? `2/3 Tentando reconectar à sala ${code}...`
        : `2/3 Localizando sala ${code}...`;
      notifyUpdate();

      const targetId = `${PEER_PREFIX}${code}`;
      const conn = peer.connect(targetId, { reliable: true, serialization: 'json' });
      mp.hostConn = conn;

      if (!isRetry) {
        retryTimer = setTimeout(() => {
          if (!mp.active && mp.role === 'guest' && peer && !peer.destroyed) {
            try { conn.close(); } catch (e) { /* noop */ }
            attemptConnect(true);
          }
        }, 8500);
      }

      conn.on('open', () => {
        if (joinTimeout) { clearTimeout(joinTimeout); joinTimeout = null; }
        if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
        mp.active = true;
        mp.statusText = `3/3 Conectado à sala ${code}! Sincronizando mesa...`;
        const charObj = buildMyCharacterForLobby(guestCharacter);
        conn.send({ type: 'join', character: charObj });
        notifyUpdate();
      });

      conn.on('data', msg => handleGuestIncoming(msg));

      conn.on('close', () => {
        if (mp.active) {
          mp.active = false;
          mp.statusText = 'Conexão encerrada pelo Host.';
          pushChatLocal('Mesa', 'A sessão foi encerrada pelo Host.', 'system');
          notifyUpdate();
        }
      });

      conn.on('error', err => {
        if (mp.active) {
          notifyError(`Falha na conexão com a sala ${code}: ${err.message || err.type}`);
        }
      });
    }

    peer.on('open', id => {
      mp.myPeerId = id;
      attemptConnect(false);
    });

    peer.on('error', err => {
      if (joinTimeout) { clearTimeout(joinTimeout); joinTimeout = null; }
      if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
      const friendly = err.type === 'peer-unavailable'
        ? `Sala ${code} não encontrada. Confira se o código está correto e se o Host está com a sala aberta.`
        : `Erro de conexão P2P (${err.type || err.message}).`;
      notifyError(friendly);
    });
  }

  function handleGuestIncoming(msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'rejected') {
      notifyError(msg.reason || 'Entrada recusada.');
      disconnect();
      return;
    }
    if (msg.type === 'state_sync' && msg.payload) {
      mp.statusText = `Conectado à sala ${mp.roomCode}`;
      applySyncedState(msg.payload);
      if (typeof mp.onConnected === 'function') mp.onConnected();
      notifyUpdate();
    }
  }

  // ==================== SINCRONIZAÇÃO DE ESTADO ====================

  function buildSyncPayload() {
    const st = global.GameEngine.state;
    // Atualiza referência do personagem do Host na lista do grupo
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
      turnOrder: st.combat.turnOrder,
      turnInits: st.combat.turnInits || {},
      turnCursor: st.combat.turnCursor,
      activeTurnPeerId: st.combat.activeTurnPeerId,
      lastExchange: st.combat.lastExchange
    } : null;

    const rawPayload = {
      roomCode: mp.roomCode,
      party: mp.party,
      votes: mp.votes,
      chat: mp.chat,
      game: {
        mode: st.mode,
        theme: st.theme,
        map: st.map,
        storyFlags: st.storyFlags,
        storyChronicle: st.storyChronicle,
        currentScene: st.currentScene,
        combat: cleanCombat,
        lastRoll: st.lastRoll,
        log: st.log.slice(0, 35),
        turnCount: st.turnCount
      }
    };

    return JSON.parse(JSON.stringify(rawPayload));
  }

  function broadcastState() {
    if (!mp.active || mp.role !== 'host') return;
    const payload = buildSyncPayload();
    Object.values(mp.guestConns).forEach(conn => {
      if (conn && conn.open) {
        try {
          conn.send({ type: 'state_sync', payload });
        } catch (e) {
          console.warn('Falha ao sincronizar com convidado:', e);
        }
      }
    });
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
      st.map = g.map;
      st.storyFlags = g.storyFlags || {};
      st.storyChronicle = g.storyChronicle || [];
      st.currentScene = g.currentScene;
      st.combat = g.combat;
      st.lastRoll = g.lastRoll;
      st.log = g.log || [];
      st.turnCount = g.turnCount || 1;
    }

    // Define o personagem local do convidado na ficha esquerda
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
    } else if (mp.hostConn && mp.hostConn.open) {
      mp.hostConn.send({ type: 'chat', text: clean });
    }
  }

  function sendAction(action) {
    if (!mp.active) return false;
    if (mp.role === 'host') {
      global.GameEngine.handleMultiplayerAction(mp.myPeerId, action);
      broadcastState();
      notifyUpdate();
      return true;
    }
    if (mp.hostConn && mp.hostConn.open) {
      mp.hostConn.send({ type: 'player_action', action });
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

  function disconnect() {
    if (joinTimeout) { clearTimeout(joinTimeout); joinTimeout = null; }
    if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
    Object.values(mp.guestConns).forEach(c => {
      try { c.close(); } catch (e) { /* noop */ }
    });
    if (mp.hostConn) {
      try { mp.hostConn.close(); } catch (e) { /* noop */ }
    }
    if (mp.peer) {
      try { mp.peer.destroy(); } catch (e) { /* noop */ }
    }
    mp.active = false;
    mp.role = null;
    mp.roomCode = null;
    mp.peer = null;
    mp.myPeerId = null;
    mp.hostConn = null;
    mp.guestConns = {};
    mp.party = [];
    mp.votes = {};
    mp.chat = [];
    mp.statusText = 'Modo Solo';
    notifyUpdate();
  }

  global.Multiplayer = {
    MAX_PLAYERS,
    state: mp,
    createSession,
    joinSession,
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
