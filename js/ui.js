/* ==========================================================================
   CRÔNICAS 3.5 — Interface Web, Mapa 5x5 Interativo e Árvore Genealógica
   ========================================================================== */

(function (global) {
  'use strict';

  const els = {};
  let setupContext = {
    isHeir: false,
    ancestorId: null,
    joinRoomCode: null
  };

  function cacheDom() {
    const ids = [
      'oneshotHeader', 'topbarOnlineBadge', 'btnOpenSettings', 'settingsModal', 'settingsBackdrop', 'btnCloseSettings',
      'btnToggleNarrator', 'btnReadScene', 'selectNarratorRate', 'selectNarratorVoice',
      'btnOpenAccount', 'btnOpenAccountSettings', 'accountModal', 'accountBackdrop', 'btnCloseAccount',
      'accountLoggedOut', 'accountLoggedIn', 'btnLoginGoogle', 'authEmailForm',
      'tabAuthLogin', 'tabAuthRegister', 'authNameField', 'accountAvatarInitials',
      'authDisplayName', 'authEmail', 'authPassword', 'btnEmailLogin',
      'btnResetPassword', 'authMessage', 'authMessageIn',
      'accountUserName', 'accountUserEmail', 'accountSyncStatus',
      'btnCloudSaveNow', 'btnCloudLoadNow', 'btnSignOut',
      'btnOpenMultiplayer', 'btnOpenRanking', 'btnOpenTree', 'btnOpenBestiary', 'btnExportSave', 'btnImportSave', 'inputImportSave', 'btnOrdinaryLife', 'btnNewSetup',
      'partyStrip', 'partyRoomBadge', 'btnForceVote', 'btnCopyRoomCode', 'partyMembersList', 'mobileHud',
      'mobileTabBar', 'tabBtnScene', 'tabBtnMap', 'tabBtnSheet',
      'chatSection', 'chatOnlineCount', 'chatMessages', 'chatForm', 'chatInput',
      'mpModal', 'mpBackdrop', 'btnCloseMp', 'mpStatusText', 'btnCreateSession',
      'mpHostCodeBox', 'mpCodeDisplay', 'btnCopyRoomCodeModal', 'btnCopyInviteLink', 'joinSessionForm',
      'inputRoomCode', 'mpActiveFooter', 'btnLeaveSession',
      'setupScreen', 'setupModeBadge', 'setupTitle', 'setupDesc', 'heirBanner',
      'charForm', 'inputName', 'inputSurname', 'btnRandName', 'btnRandSurname',
      'relationRow', 'selectRelation', 'selectRace', 'raceCardGrid',
      'racePreview', 'previewRaceIcon', 'previewFullName', 'previewHouseLine', 'previewLifespan', 'folioWatermark',
      'btnStartAdventure', 'btnStartOrdinaryFromSetup',
      'gameLayout', 'sheetName', 'sheetSubtitle', 'sheetGen',
      'statHp', 'hpBar', 'statAc', 'statBab', 'statGold',
      'statLevel', 'statXpText', 'xpBar',
      'abilitiesGrid', 'savesGrid', 'resourcesBox', 'skillsList',
      'sceneBadge', 'sceneCoords', 'sceneTitle', 'roomSketch', 'monsterBox', 'monsterName',
      'monsterStats', 'monsterHpBar', 'combatTurnBanner', 'sceneNarrative', 'chronicleDetails', 'chronicleSummary', 'chronicleText', 'sceneHint', 'choiceCards',
      'diceTray', 'diceBoxFelt', 'diceBoxPlaceholder', 'diceVisual', 'diceNumber',
      'diceDmgVisual', 'diceDmgType', 'diceDmgNumber', 'diceDmgMath',
      'diceLabel', 'diceMath', 'diceVerdict',
      'btnToggleDiceOverlay', 'btnToggleMusic', 'rangeMusicVolume', 'musicTrackNow',
      'diceOverlay', 'diceStageCard', 'diceStageLabel', 'diceStageDie',
      'diceStageNumber', 'diceStageBreakdown', 'diceStageVerdict',
      'diceStageDmgDie', 'diceStageDmgType', 'diceStageDmgNumber', 'diceStageDmgBreakdown',
      'mapTitle', 'mapViewport', 'mapGrid', 'gameLog',
      'treeModal', 'treeBackdrop', 'btnCloseTree', 'btnResetLineage',
      'treeFamilySubtitle', 'treeContainer',
      'bestiaryModal', 'bestiaryBackdrop', 'btnCloseBestiary', 'bestiarySubtitle', 'bestiaryFilters', 'bestiaryGrid',
      'rankingModal', 'rankingBackdrop', 'btnCloseRanking', 'rankDeathsList', 'rankOrdinaryList',
      'statOnlineNow', 'statUniquePlayers', 'statGamesStarted',
      'maintenanceOverlay', 'maintenanceMessage', 'btnCheckMaintenance'
    ];
    ids.forEach(id => {
      els[id] = document.getElementById(id);
    });
  }

  const RACE_UI_META = {
    humano: { shortTag: '+2 Perícias' },
    anao: { shortTag: '+2 CON · Resist.' },
    elfo: { shortTag: '+2 DES · Sentidos' },
    halfling: { shortTag: '+2 DES · +1 CA' },
    meio_orc: { shortTag: '+2 FOR · Feroz' },
    gnomo: { shortTag: '+2 CON · +1 CA' }
  };

  const RACE_WATERMARKS = {
    humano: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="60" r="52" stroke-dasharray="3 4" opacity="0.7"/><circle cx="60" cy="60" r="46" opacity="0.55"/><path d="M60 18 L86 28 V58 C86 78 73 92 60 102 C47 92 34 78 34 58 V28 Z"/><path d="M60 25 L79 32.5 V57.5 C79 73 69 84.5 60 93 C51 84.5 41 73 41 57.5 V32.5 Z" opacity="0.65"/><line x1="60" y1="22" x2="60" y2="86" stroke-width="2.1"/><path d="M51 44 H69" stroke-width="2.1"/><path d="M60 22 L56 30 H64 Z"/><path d="M24 72 C20 62 21 50 28 42" opacity="0.6"/><path d="M96 72 C100 62 99 50 92 42" opacity="0.6"/></svg>`,
    anao: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="60,12 100,34 100,86 60,108 20,86 20,34" opacity="0.6"/><polygon points="60,20 92,38 92,82 60,100 28,82 28,38" opacity="0.45"/><path d="M26 78 L46 44 L60 62 L74 42 L94 78 Z"/><path d="M36 78 H84 M44 86 H76" stroke-width="2"/><line x1="40" y1="36" x2="80" y2="76" stroke-width="2.1"/><line x1="80" y1="36" x2="40" y2="76" stroke-width="2.1"/><rect x="33" y="29" width="14" height="10" rx="1.5" transform="rotate(-45 40 34)"/><rect x="73" y="29" width="14" height="10" rx="1.5" transform="rotate(45 80 34)"/></svg>`,
    elfo: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M74 20 A40 40 0 1 0 74 100 A31 31 0 1 1 74 20 Z" opacity="0.65"/><path d="M46 18 C72 34 72 86 46 102" stroke-width="2.2"/><line x1="46" y1="18" x2="46" y2="102" stroke-width="1.2" opacity="0.75"/><line x1="28" y1="60" x2="92" y2="60" stroke-width="2"/><path d="M92 60 L82 54 M92 60 L82 66"/><path d="M32 54 L24 60 L32 66" opacity="0.7"/><path d="M60 22 C66 18 72 22 70 28 C66 28 62 26 60 22 Z" opacity="0.6"/><path d="M60 98 C66 102 72 98 70 92 C66 92 62 94 60 98 Z" opacity="0.6"/></svg>`,
    halfling: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="60" r="46" stroke-dasharray="2 5" opacity="0.6"/><path d="M60 16 L67 48 L100 60 L67 72 L60 104 L53 72 L20 60 L53 48 Z" opacity="0.55"/><circle cx="60" cy="45" r="11" opacity="0.75"/><circle cx="60" cy="75" r="11" opacity="0.75"/><circle cx="45" cy="60" r="11" opacity="0.75"/><circle cx="75" cy="60" r="11" opacity="0.75"/><path d="M60 86 Q60 98 68 104" opacity="0.75"/><line x1="36" y1="84" x2="84" y2="36" stroke-width="2.1"/><path d="M84 36 L75 38 L82 45 Z"/><line x1="42" y1="70" x2="50" y2="78" stroke-width="2"/></svg>`,
    meio_orc: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="60" r="48" opacity="0.55"/><line x1="60" y1="16" x2="60" y2="104" stroke-width="2.4"/><path d="M56 36 C38 28 24 38 22 56 C24 72 38 80 56 70 Z" stroke-width="2"/><path d="M64 36 C82 28 96 38 98 56 C96 72 82 80 64 70 Z" stroke-width="2"/><path d="M40 86 C36 96 42 102 48 96" opacity="0.8"/><path d="M80 86 C84 96 78 102 72 96" opacity="0.8"/><path d="M60 12 L54 22 H66 Z"/><path d="M12 60 L20 55 V65 Z M108 60 L100 55 V65 Z" opacity="0.65"/></svg>`,
    gnomo: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="60" r="48" stroke-dasharray="4 4" opacity="0.6"/><ellipse cx="60" cy="60" rx="44" ry="19" transform="rotate(-30 60 60)" opacity="0.7"/><ellipse cx="60" cy="60" rx="44" ry="19" transform="rotate(30 60 60)" opacity="0.7"/><circle cx="60" cy="60" r="21" stroke-width="2"/><circle cx="60" cy="60" r="10"/><path d="M60 32 V39 M60 81 V88 M32 60 H39 M81 60 H88 M40 40 L45 45 M75 75 L80 80 M80 40 L75 45 M45 75 L40 80" stroke-width="2.4"/><polygon points="60,52 62.5,58 68,60 62.5,62 60,68 57.5,62 52,60 57.5,58"/></svg>`
  };

  let lastWatermarkRaceId = null;

  function renderRaceCards() {
    if (!els.raceCardGrid || !els.selectRace) return;
    const selectedId = els.selectRace.value || 'humano';
    els.raceCardGrid.innerHTML = '';
    Object.values(global.DnD35.RACES).forEach(r => {
      const meta = RACE_UI_META[r.id] || { shortTag: 'Aventureiro' };
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `race-plate${r.id === selectedId ? ' active' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', r.id === selectedId ? 'true' : 'false');
      btn.dataset.raceId = r.id;
      const nameEl = document.createElement('span');
      nameEl.className = 'race-plate-name';
      nameEl.textContent = r.name;
      const tagEl = document.createElement('span');
      tagEl.className = 'race-plate-tag';
      tagEl.textContent = meta.shortTag;
      btn.appendChild(nameEl);
      btn.appendChild(tagEl);
      const wmSvg = RACE_WATERMARKS[r.id];
      if (wmSvg) {
        const wmEl = document.createElement('span');
        wmEl.className = 'race-plate-wm';
        wmEl.setAttribute('aria-hidden', 'true');
        wmEl.innerHTML = wmSvg;
        btn.appendChild(wmEl);
      }
      btn.addEventListener('click', () => {
        els.selectRace.value = r.id;
        updateRaceClassPreviews();
      });
      els.raceCardGrid.appendChild(btn);
    });
  }

  function updateSetupPreview() {
    const r = global.DnD35.RACES[els.selectRace.value] || global.DnD35.RACES.humano;
    const name = (els.inputName && els.inputName.value.trim()) || 'Aventureiro';
    const surname = (els.inputSurname && els.inputSurname.value.trim()) || 'Errante';
    const initials = `${name.charAt(0) || 'A'}${surname.charAt(0) || 'E'}`.toUpperCase();
    if (els.previewRaceIcon) els.previewRaceIcon.textContent = initials;
    if (els.previewFullName) els.previewFullName.textContent = `${name} ${surname}`;
    if (els.previewHouseLine) els.previewHouseLine.textContent = `${r ? r.name : 'Humano'} · Casa ${surname} · Nível 0`;
    if (els.previewLifespan && r) els.previewLifespan.textContent = `Expectativa de vida: ~${r.maxAge} anos`;
    if (els.folioWatermark && r && r.id !== lastWatermarkRaceId) {
      const svg = RACE_WATERMARKS[r.id] || RACE_WATERMARKS.humano;
      if (lastWatermarkRaceId === null) {
        els.folioWatermark.innerHTML = svg;
      } else {
        els.folioWatermark.classList.add('is-switching');
        setTimeout(() => {
          if (els.folioWatermark) {
            els.folioWatermark.innerHTML = svg;
            els.folioWatermark.classList.remove('is-switching');
          }
        }, 120);
      }
      lastWatermarkRaceId = r.id;
    }
    if (els.raceCardGrid) {
      Array.from(els.raceCardGrid.querySelectorAll('.race-plate')).forEach(card => {
        const isActive = card.dataset.raceId === (r && r.id);
        card.classList.toggle('active', isActive);
        card.setAttribute('aria-checked', isActive ? 'true' : 'false');
      });
    }
  }

  function populateSelectors() {
    els.selectRace.innerHTML = '';
    Object.values(global.DnD35.RACES).forEach(r => {
      const opt = document.createElement('option');
      opt.value = r.id;
      opt.textContent = r.name;
      els.selectRace.appendChild(opt);
    });

    els.selectRelation.innerHTML = '';
    global.LineageSystem.HEIR_RELATIONS.forEach(rel => {
      const opt = document.createElement('option');
      opt.value = rel.label;
      opt.textContent = rel.label;
      els.selectRelation.appendChild(opt);
    });

    renderRaceCards();
    updateRaceClassPreviews();
  }

  function updateRaceClassPreviews() {
    const r = global.DnD35.RACES[els.selectRace.value];
    els.racePreview.textContent = r ? `${r.traitName}: ${r.traitDesc}` : '';
    updateSetupPreview();
  }

  function pickRandomName() {
    return global.StoryData.pickRandom(global.LineageSystem.SUGGESTED_NAMES);
  }

  function pickRandomSurname() {
    return global.StoryData.pickRandom(global.LineageSystem.SUGGESTED_SURNAMES);
  }

  function openSetup({ isHeir, ancestorId, joinRoomCode } = {}) {
    setupContext = {
      isHeir: Boolean(isHeir),
      ancestorId: ancestorId || null,
      joinRoomCode: joinRoomCode || null
    };

    els.setupScreen.classList.remove('hidden');
    els.gameLayout.classList.add('hidden');
    if (els.mobileTabBar) els.mobileTabBar.classList.add('hidden');

    const lineage = global.GameEngine.state.lineage;
    els.inputName.value = pickRandomName();

    if (setupContext.joinRoomCode) {
      els.setupModeBadge.textContent = `Sessão em Grupo • ${setupContext.joinRoomCode}`;
      els.setupTitle.textContent = 'Forje seu Aventureiro para o Grupo';
      els.setupDesc.textContent = 'Escolha seu Nome, Sobrenome e Raça abaixo para entrar conectado na aventura do Host.';
      els.inputSurname.value = lineage.familyName || pickRandomSurname();
      els.relationRow.classList.add('hidden');
      els.heirBanner.classList.remove('hidden');
      els.heirBanner.innerHTML = `<strong>👥 Convite de Sessão (${setupContext.joinRoomCode}):</strong> preencha seu personagem e clique no botão abaixo para entrar na mesa!`;
      els.btnStartAdventure.textContent = `Entrar na Sessão ${setupContext.joinRoomCode} →`;
    } else if (setupContext.isHeir && setupContext.ancestorId) {
      const ancestor = lineage.members.find(m => m.id === setupContext.ancestorId);
      const heritage = global.LineageSystem.computeHeritageFromAncestor(ancestor);
      els.setupModeBadge.textContent = `Sucessão Familiar • Geração ${(ancestor.generation || 1) + 1}`;
      els.setupTitle.textContent = `Herdeiro da Casa ${ancestor.surname}`;
      els.setupDesc.textContent = `Continue a árvore genealógica a partir de ${ancestor.name} ${ancestor.surname} (${ancestor.className} Nv.${ancestor.level}).`;
      els.inputSurname.value = ancestor.surname;
      els.relationRow.classList.remove('hidden');
      els.heirBanner.classList.remove('hidden');
      els.heirBanner.innerHTML = `<strong>Legado Herdado:</strong> ${heritage.label}${heritage.relic ? ` • <strong>Relíquia:</strong> ${heritage.relic.name}` : ''}`;
      els.btnStartAdventure.textContent = 'Assumir o Manto & Iniciar One-Shot →';
    } else {
      els.setupModeBadge.textContent = 'Nova Linhagem';
      els.setupTitle.textContent = 'Forje seu Aventureiro';
      els.setupDesc.textContent = 'Cada jornada gera um mapa inédito, encontros crescentes pelo seu nível e uma história moldada pelas suas cartas de escolha.';
      els.inputSurname.value = lineage.familyName || pickRandomSurname();
      els.relationRow.classList.add('hidden');
      els.heirBanner.classList.add('hidden');
      els.btnStartAdventure.textContent = 'Iniciar One-Shot 5x5 →';
    }
    updateSetupPreview();
  }

  let lastAnimatedRollId = null;
  let diceTimer = null;
  let lastTurnNotifiedKey = null;
  let narratorEnabled = false;
  let narratorRate = 1.0;
  let narratorVoiceName = '';
  let lastNarratedSignature = null;
  let narratorPauseTimer = null;
  let narratorRunToken = 0;
  let activeUtterance = null;

  const NARRATOR_KEY = 'cronicas_absurdo_narrator_v1';
  const NARRATOR_RATE_KEY = 'cronicas_absurdo_narrator_rate_v1';
  const NARRATOR_VOICE_KEY = 'cronicas_absurdo_narrator_voice_v1';

  function loadNarratorPref() {
    try {
      narratorEnabled = localStorage.getItem(NARRATOR_KEY) === 'on';
      const savedRate = parseFloat(localStorage.getItem(NARRATOR_RATE_KEY));
      if (!isNaN(savedRate) && savedRate >= 0.7 && savedRate <= 2.0) narratorRate = savedRate;
      narratorVoiceName = localStorage.getItem(NARRATOR_VOICE_KEY) || '';
    } catch (e) {
      narratorEnabled = false;
    }
    if (els.selectNarratorRate) els.selectNarratorRate.value = String(narratorRate);
    populateNarratorVoices();
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = populateNarratorVoices;
    }
    updateNarratorButton();
  }

  function scoreVoiceNaturalness(v) {
    let score = 0;
    const name = v.name || '';
    const lang = v.lang || '';
    if (/pt[-_]BR/i.test(lang)) score += 50;
    else if (/^pt/i.test(lang)) score += 20;
    else return -1;

    // Prioriza vozes Neurais / Naturais e tons masculinos de contador de história
    if (/natural|neural|online/i.test(name)) score += 110;
    if (/google/i.test(name)) score += 75;
    if (/antonio|humberto|julio|nicolau|fabio|donato|valerio/i.test(name)) score += 45;
    else if (/francisca|thalita|brenda|daniel/i.test(name)) score += 20;
    if (/espeak|eloquence/i.test(name)) score -= 40;
    return score;
  }

  function getSortedPortugueseVoices() {
    try {
      const voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
      if (!voices || !voices.length) return [];
      return voices
        .map(v => ({ voice: v, score: scoreVoiceNaturalness(v) }))
        .filter(item => item.score >= 0)
        .sort((a, b) => b.score - a.score)
        .map(item => item.voice);
    } catch (e) {
      return [];
    }
  }

  function populateNarratorVoices() {
    if (!els.selectNarratorVoice) return;
    const studioVoices = [
      { id: 'masculino', label: '🎙 Mestre de RPG (Masculino Grave — Estúdio)' },
      { id: 'feminino',  label: '🎙 Cronista Misteriosa (Feminina — Estúdio)' }
    ];
    els.selectNarratorVoice.innerHTML = '';
    studioVoices.forEach(v => {
      const opt = document.createElement('option');
      opt.value = v.id;
      opt.textContent = v.label;
      els.selectNarratorVoice.appendChild(opt);
    });
    const current = (global.NarratorEngine && global.NarratorEngine.getVoice()) || 'masculino';
    narratorVoiceName = current;
    els.selectNarratorVoice.value = current;
  }

  function updateNarratorButton() {
    if (els.btnToggleNarrator) {
      els.btnToggleNarrator.textContent = narratorEnabled ? '🔊 Narrador de Estúdio: LIGADO' : '🔇 Narrador de Estúdio: DESLIGADO';
    }
  }

  function openSettingsModal() {
    populateNarratorVoices();
    updateNarratorButton();
    if (els.selectNarratorRate && global.NarratorEngine) {
      els.selectNarratorRate.value = String(global.NarratorEngine.getRate());
    }
    if (els.settingsModal) els.settingsModal.classList.remove('hidden');
  }

  function closeSettingsModal() {
    if (els.settingsModal) els.settingsModal.classList.add('hidden');
  }

  function stopNarration() {
    narratorRunToken += 1;
    activeUtterance = null;
    if (narratorPauseTimer) {
      clearTimeout(narratorPauseTimer);
      narratorPauseTimer = null;
    }
    if (global.NarratorEngine) {
      global.NarratorEngine.stop();
    }
    if (global.MusicEngine) global.MusicEngine.setDucked(false);
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (e) { /* noop */ }
  }

  function pickPortugueseVoice(localOnly) {
    const ptVoices = getSortedPortugueseVoices();
    if (!ptVoices.length) return null;
    const desiredGender = (global.NarratorEngine && global.NarratorEngine.getVoice()) || 'masculino';
    const genderRegex = desiredGender === 'feminino'
      ? /francisca|thalita|brenda|maria|luciana|raquel|elza|leticia|yara/i
      : /antonio|humberto|julio|nicolau|fabio|donato|valerio|daniel|duarte/i;
    const pool = localOnly ? ptVoices.filter(v => v.localService) : ptVoices;
    const targetPool = pool.length ? pool : ptVoices;
    return targetPool.find(v => genderRegex.test(v.name || '')) || targetPool[0];
  }

  function cleanNarrationChunk(str) {
    return String(str || '')
      .replace(/\*\*/g, '')
      .replace(/[★✦❖☠⚔🛡🧪📖⛺🍖🔥🌑☀🌅🌙🌧⛈🌫⏳👑📜🗳▶✖✓•]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function speakText(rawText) {
    if (!rawText || !window.speechSynthesis) return;
    stopNarration();
    const myToken = narratorRunToken;

    const chunks = String(rawText)
      .split(/\n+/)
      .map(cleanNarrationChunk)
      .filter(Boolean);
    if (!chunks.length) return;
    if (global.MusicEngine) global.MusicEngine.setDucked(true);

    let voice = pickPortugueseVoice(false);
    let idx = 0;
    let usedLocalFallback = false;

    function speakNext() {
      if (myToken !== narratorRunToken || idx >= chunks.length) return;
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        const utter = new SpeechSynthesisUtterance(chunks[idx]);
        activeUtterance = utter; // Evita garbage collection prematuro no Edge
        utter.lang = (voice && voice.lang) ? voice.lang : 'pt-BR';
        utter.rate = narratorRate || 1.0;
        utter.pitch = 1.0;
        if (voice) utter.voice = voice;

        utter.onend = () => {
          if (myToken !== narratorRunToken) return;
          idx += 1;
          if (idx < chunks.length) {
            narratorPauseTimer = setTimeout(speakNext, 280);
          } else {
            activeUtterance = null;
            if (global.MusicEngine) global.MusicEngine.setDucked(false);
          }
        };

        utter.onerror = () => {
          if (myToken !== narratorRunToken) return;
          // Se uma voz Online do Edge falhar na rede, troca automaticamente para voz local pt-BR
          if (!usedLocalFallback) {
            usedLocalFallback = true;
            voice = pickPortugueseVoice(true);
            narratorPauseTimer = setTimeout(speakNext, 100);
          }
        };

        window.speechSynthesis.speak(utter);
      } catch (e) {
        // noop
      }
    }

    // Pequeno atraso após cancel() resolve o bug do Edge que engole o speak() imediato
    narratorPauseTimer = setTimeout(speakNext, 80);
  }

  function narrateCurrentScene(force) {
    const st = global.GameEngine && global.GameEngine.state;
    const sc = st && st.currentScene;
    if (!sc || !global.NarratorEngine) return;

    const cueId = global.NarratorEngine.detectCueForState(st);
    if (!cueId) {
      // Não é uma cena de história ou crônica de morte — não repete frase!
      if (!force) stopNarration();
      return;
    }

    const sig = `${cueId}|${sc.title}`;
    if (!force && (!narratorEnabled || sig === lastNarratedSignature)) return;

    lastNarratedSignature = sig;
    global.NarratorEngine.playCue(cueId, { force: Boolean(force), sceneKey: sig });
  }

  function playTurnChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14); // A5
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.36);
    } catch (e) {
      // Ignora se o navegador bloquear áudio automático
    }
  }

  function renderAll() {
    const st = global.GameEngine.state;
    // Sempre atualiza a UI do modal/status multiplayer, mesmo na tela de setup!
    renderMultiplayerUI();
    if (st.mode === 'setup') {
      els.setupScreen.classList.remove('hidden');
      els.gameLayout.classList.add('hidden');
      return;
    }

    els.setupScreen.classList.add('hidden');
    els.gameLayout.classList.remove('hidden');
    if (els.mobileTabBar) els.mobileTabBar.classList.remove('hidden');

    if (st.mode === 'ordinary') {
      els.oneshotHeader.textContent = 'Modo Vida Comum • Nível 0 (Plebeu)';
    } else if (st.theme) {
      els.oneshotHeader.textContent = `One-Shot: ${st.theme.title}${st.theme.isDark ? ' (Escuro)' : ''}`;
    }

    renderSheet();
    renderScene();
    renderRoomSketch();
    renderDiceTray();
    renderMap();
    renderLog();
    if (global.MusicEngine) {
      global.MusicEngine.syncWithGameState(global.GameEngine.state);
      updateMusicControlsUI();
    }
    if (global.GameEngine.saveActiveRun) {
      global.GameEngine.saveActiveRun();
    }
  }

  function renderMultiplayerUI() {
    if (!global.Multiplayer) return;
    const mp = global.Multiplayer.state;

    if (els.mpStatusText) els.mpStatusText.textContent = mp.statusText || 'Modo Solo';

    if (!mp.active) {
      if (els.btnOpenSettings) els.btnOpenSettings.textContent = '⚙ Configurações';
      if (els.btnOpenMultiplayer) els.btnOpenMultiplayer.textContent = '👥 Grupo (1/5)';
      if (els.partyStrip) els.partyStrip.classList.add('hidden');
      if (els.chatSection) els.chatSection.classList.add('hidden');
      if (els.mpHostCodeBox) els.mpHostCodeBox.classList.add('hidden');
      if (els.mpActiveFooter) els.mpActiveFooter.classList.add('hidden');
      return;
    }

    const onlineCount = mp.party.filter(p => p.online).length;
    if (els.btnOpenSettings) els.btnOpenSettings.textContent = `⚙ Configurações • 👥 ${onlineCount}/${global.Multiplayer.MAX_PLAYERS}`;
    if (els.btnOpenMultiplayer) els.btnOpenMultiplayer.textContent = `👥 Grupo (${onlineCount}/${global.Multiplayer.MAX_PLAYERS})`;
    if (els.partyStrip) els.partyStrip.classList.remove('hidden');
    if (els.chatSection) els.chatSection.classList.remove('hidden');
    if (els.mpActiveFooter) els.mpActiveFooter.classList.remove('hidden');

    if (mp.role === 'host' && els.mpHostCodeBox) {
      els.mpHostCodeBox.classList.remove('hidden');
      if (els.mpCodeDisplay) els.mpCodeDisplay.textContent = mp.roomCode || '';
    }

    if (els.partyRoomBadge) {
      els.partyRoomBadge.textContent = `Sala ${mp.roomCode} • ${onlineCount}/${global.Multiplayer.MAX_PLAYERS} (${mp.role === 'host' ? 'Host' : 'Convidado'})`;
    }

    // Botão de fechar votação (apenas para o Host quando há votos abertos)
    const hasVotes = Object.keys(mp.votes || {}).length > 0;
    if (els.btnForceVote) {
      if (mp.role === 'host' && hasVotes && global.GameEngine.state.mode === 'playing') {
        els.btnForceVote.classList.remove('hidden');
      } else {
        els.btnForceVote.classList.add('hidden');
      }
    }

    const combat = global.GameEngine.state.combat;
    const activeTurnId = combat ? combat.activeTurnPeerId : null;
    const voteEntries = Object.entries(mp.votes || {});
    const aliveCount = global.Multiplayer.getAliveOnlineParty().length;

    let bannerHtml = '';
    if (global.GameEngine.state.mode === 'combat' && activeTurnId) {
      const activeMember = mp.party.find(p => p.peerId === activeTurnId);
      const isMyTurn = activeTurnId === mp.myPeerId;
      bannerHtml = isMyTurn
        ? `<div class="vote-badge" style="margin-top:0;background:rgba(143,42,42,0.14);border-color:#8f2a2a;color:#8f2a2a;">⚔ É A SUA VEZ NO COMBATE! Jogue uma carta abaixo.</div>`
        : `<div class="vote-badge" style="margin-top:0;">⏳ Aguardando turno de combate de ${activeMember ? activeMember.character.name : 'aliado'}...</div>`;
    } else if (voteEntries.length > 0 && global.GameEngine.state.mode === 'playing') {
      const iVoted = Boolean(mp.votes[mp.myPeerId]);
      const summary = voteEntries.map(([pid, v]) => {
        const m = mp.party.find(p => p.peerId === pid);
        return `${m ? m.character.name : '?'}: "${v.label}"`;
      }).join(' • ');
      bannerHtml = `<div class="vote-badge" style="margin-top:0;">🗳 Votação (${voteEntries.length}/${aliveCount}): ${summary}${iVoted ? ' — aguardando os demais' : ' — CLIQUE em uma carta ou sala no mapa para votar!'}</div>`;
    }

    if (els.partyMembersList) {
      els.partyMembersList.innerHTML = bannerHtml + mp.party.map(p => {
        const ch = p.character;
        const isTurn = activeTurnId && p.peerId === activeTurnId;
        const isMe = p.peerId === mp.myPeerId;
        const isDead = ch.status === 'dead';
        const torchIcon = (ch.torchLit && ch.torchTurns > 0) ? ' 🔥' : '';
        const turnTag = isTurn ? ' ⚔' : '';
        const canKick = mp.role === 'host' && !p.isHost;
        return `
          <div class="party-chip ${isTurn ? 'active-turn' : ''} ${isDead ? 'is-dead' : ''}">
            ${isTurn ? '<span style="color:#8f2a2a;font-weight:800;">▶ VEZ</span>' : ''}
            <strong>${ch.name}${isMe ? ' (Você)' : ''}</strong>
            <span class="muted">Nv.${ch.level} • ${Math.max(0, ch.hp)}/${ch.maxHp} PV${torchIcon}${turnTag}</span>
            ${canKick ? `<button type="button" class="btn-kick-chip" data-kick-id="${p.peerId}" data-kick-name="${escapeHtml(ch.name)}" title="Expulsar ${escapeHtml(ch.name)} da sessão">✕</button>` : ''}
          </div>
        `;
      }).join('');

      els.partyMembersList.querySelectorAll('.btn-kick-chip').forEach(btn => {
        btn.addEventListener('click', () => {
          const targetId = btn.getAttribute('data-kick-id');
          const targetName = btn.getAttribute('data-kick-name') || 'este jogador';
          if (confirm(`Deseja expulsar ${targetName} da sessão?`)) {
            global.Multiplayer.kickPlayer(targetId);
          }
        });
      });
    }

    if (els.chatOnlineCount) {
      els.chatOnlineCount.textContent = `${onlineCount}/${global.Multiplayer.MAX_PLAYERS}`;
    }

    if (els.chatMessages) {
      els.chatMessages.innerHTML = (mp.chat || []).map(m => {
        if (m.kind === 'system') {
          return `<li class="chat-system">✦ ${m.text} <span class="chat-time">${m.time}</span></li>`;
        }
        return `<li><span class="chat-sender">${m.sender}:</span> ${escapeHtml(m.text)} <span class="chat-time">${m.time}</span></li>`;
      }).join('');
      els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  const DICE_OVERLAY_KEY = 'cronicas_dice_overlay_v1';
  let diceOverlayEnabled = false; // Padrão: rola direto na Caixinha de Dados (sem popup cobrindo a tela)
  let diceOverlayTimeout = null;
  let diceOverlayAutoClose = null;
  let diceTrayDmgTimer = null;
  let diceAudioCtx = null;

  function loadDiceOverlayPref() {
    try {
      const saved = localStorage.getItem(DICE_OVERLAY_KEY);
      if (saved === '1') diceOverlayEnabled = true;
      else if (saved === '0') diceOverlayEnabled = false;
    } catch (e) { /* noop */ }
    updateDiceOverlayToggleBtn();
  }

  function updateDiceOverlayToggleBtn() {
    if (!els.btnToggleDiceOverlay) return;
    els.btnToggleDiceOverlay.textContent = diceOverlayEnabled
      ? '🎲 Popup de Dados: ON'
      : '🎲 Popup de Dados: OFF';
    els.btnToggleDiceOverlay.classList.toggle('btn-primary', diceOverlayEnabled);
    els.btnToggleDiceOverlay.classList.toggle('btn-secondary', !diceOverlayEnabled);
  }

  function toggleDiceOverlayPref() {
    diceOverlayEnabled = !diceOverlayEnabled;
    try { localStorage.setItem(DICE_OVERLAY_KEY, diceOverlayEnabled ? '1' : '0'); } catch (e) { /* noop */ }
    updateDiceOverlayToggleBtn();
  }

  function getDiceAudioCtx() {
    if (diceAudioCtx) return diceAudioCtx;
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      diceAudioCtx = new AudioCtx();
    } catch (e) {
      return null;
    }
    return diceAudioCtx;
  }

  function playDiceClack(delaySec, freq, gainPeak) {
    const ctx = getDiceAudioCtx();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') ctx.resume();
      const t = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(80, freq * 0.42), t + 0.045);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(gainPeak, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.06);
    } catch (e) { /* noop */ }
  }

  function playDiceRollSound() {
    // 4 quiques curtos imitando dado de marfim/madeira rolando na mesa
    playDiceClack(0.00, 520, 0.08);
    playDiceClack(0.11, 430, 0.065);
    playDiceClack(0.24, 380, 0.055);
    playDiceClack(0.39, 310, 0.045);
  }

  function playDiceLandSound(roll) {
    if (roll.isCrit) {
      playDiceClack(0.00, 660, 0.09);
      playDiceClack(0.08, 880, 0.09);
    } else if (roll.isFumble) {
      playDiceClack(0.00, 190, 0.09);
      playDiceClack(0.10, 140, 0.08);
    } else if (roll.success) {
      playDiceClack(0.00, 540, 0.07);
    } else {
      playDiceClack(0.00, 240, 0.07);
    }
  }

  let currentMobileTab = 'scene';

  function setMobileTab(tab) {
    currentMobileTab = tab || 'scene';
    document.body.classList.remove('mobile-tab-scene', 'mobile-tab-map', 'mobile-tab-sheet');
    document.body.classList.add(`mobile-tab-${currentMobileTab}`);
    const mapBtns = {
      scene: els.tabBtnScene,
      map: els.tabBtnMap,
      sheet: els.tabBtnSheet
    };
    Object.keys(mapBtns).forEach(k => {
      const btn = mapBtns[k];
      if (!btn) return;
      btn.classList.toggle('active', k === currentMobileTab);
      if (k === currentMobileTab) btn.classList.remove('has-ping');
    });
    if (window.innerWidth <= 780) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (currentMobileTab === 'map') {
        centerMapOnPlayer(false);
      }
    }
  }

  function updateMusicControlsUI() {
    if (!global.MusicEngine) return;
    const st = global.MusicEngine.getStatus();
    if (els.btnToggleMusic) {
      els.btnToggleMusic.textContent = st.enabled ? '🎵 Música Ambiente & Batalha: LIGADA' : '🔇 Música Ambiente & Batalha: DESLIGADA';
      els.btnToggleMusic.classList.toggle('btn-primary', st.enabled);
      els.btnToggleMusic.classList.toggle('btn-secondary', !st.enabled);
    }
    if (els.rangeMusicVolume) {
      els.rangeMusicVolume.value = String(Math.round(st.volume * 100));
    }
    if (els.musicTrackNow) {
      els.musicTrackNow.textContent = st.enabled ? `(${st.trackName})` : '(Desligada)';
    }
  }

  function closeDiceOverlay() {
    if (diceOverlayTimeout) { clearTimeout(diceOverlayTimeout); diceOverlayTimeout = null; }
    if (diceOverlayAutoClose) { clearTimeout(diceOverlayAutoClose); diceOverlayAutoClose = null; }
    if (els.diceOverlay) els.diceOverlay.classList.add('hidden');
  }

  function animateDamageDieStage(dmgRoll, onDone) {
    if (!dmgRoll || !els.diceStageDmgDie) {
      if (onDone) onDone();
      return;
    }
    const dieTag = `${dmgRoll.count || 1}d${dmgRoll.die}`;
    els.diceStageDmgDie.classList.remove('hidden', 'rolling', 'landed');
    void els.diceStageDmgDie.offsetWidth;
    els.diceStageDmgDie.classList.add('rolling');
    els.diceStageDmgType.textContent = dieTag;
    els.diceStageDmgBreakdown.classList.remove('hidden');
    els.diceStageDmgBreakdown.textContent = dmgRoll.isHeal
      ? `Rolando cura (${dieTag})...`
      : `Rolando dano (${dieTag})...`;
    playDiceRollSound();

    const maxFace = Math.max(2, (dmgRoll.count || 1) * (dmgRoll.die || 6));
    const minFace = Math.max(1, dmgRoll.count || 1);
    const dmgSteps = [45, 55, 68, 85, 110];
    let idx = 0;

    function runDmgStep() {
      if (idx < dmgSteps.length) {
        const fake = Math.floor(Math.random() * (maxFace - minFace + 1)) + minFace;
        els.diceStageDmgNumber.textContent = String(fake);
        diceOverlayTimeout = setTimeout(runDmgStep, dmgSteps[idx++]);
        return;
      }
      els.diceStageDmgDie.classList.remove('rolling');
      els.diceStageDmgDie.classList.add('landed');
      els.diceStageDmgNumber.textContent = String(dmgRoll.rolled);
      playDiceLandSound({ success: true, isCrit: !!dmgRoll.isCrit, isFumble: false });

      const modHtml = dmgRoll.bonus
        ? `<span>${global.DnD35.formatMod(dmgRoll.bonus)}</span>`
        : '';
      const critHtml = dmgRoll.isCrit ? '<span>×2</span>' : '';
      const pillClass = dmgRoll.isHeal ? 'heal' : 'dmg';
      const unitLabel = dmgRoll.isHeal ? 'PV CURADOS' : 'DE DANO';
      els.diceStageDmgBreakdown.innerHTML = `
        <span class="dice-pill">${dieTag}: ${dmgRoll.rolled}</span>
        ${modHtml}${critHtml}
        <span class="dice-pill ${pillClass}">= ${dmgRoll.total} ${unitLabel}</span>
      `;
      if (onDone) onDone();
    }

    runDmgStep();
  }

  function showDiceOverlay(roll) {
    if (!diceOverlayEnabled || !els.diceOverlay || !els.diceStageCard) return;
    closeDiceOverlay();

    els.diceOverlay.classList.remove('hidden');
    els.diceStageCard.classList.remove('state-success', 'state-fail', 'state-crit');
    els.diceStageDmgDie.classList.add('hidden');
    els.diceStageDmgBreakdown.classList.add('hidden');
    els.diceStageDmgBreakdown.textContent = '';

    // Caso 1: Magia / cura / contra-golpe direto (sem d20, só dado de dano/cura!)
    if (roll.directDamageOnly && roll.damageRoll) {
      els.diceStageDie.classList.add('hidden');
      els.diceStageLabel.textContent = roll.label || 'Rolagem de Dano';
      els.diceStageBreakdown.textContent = roll.damageRoll.isHeal ? 'Efeito restaurador na mesa' : 'Acerto automático na mesa';
      els.diceStageVerdict.textContent = '';
      animateDamageDieStage(roll.damageRoll, () => {
        els.diceStageCard.classList.add(roll.damageRoll.isCrit ? 'state-crit' : 'state-success');
        els.diceStageVerdict.textContent = roll.damageRoll.isHeal
          ? `💚 +${roll.damageRoll.total} PV RECUPERADOS!`
          : `⚔ ${roll.damageRoll.total} DE DANO!`;
        diceOverlayAutoClose = setTimeout(closeDiceOverlay, 1300);
      });
      return;
    }

    // Caso 2: Rolagem d20 (com dado de dano encadeado se acertar ataque!)
    els.diceStageDie.classList.remove('hidden', 'rolling', 'landed', 'fumble');
    void els.diceStageDie.offsetWidth;
    els.diceStageDie.classList.add('rolling');

    els.diceStageLabel.textContent = roll.label || 'Rolagem d20';
    els.diceStageBreakdown.textContent = 'Rolando 1d20 na mesa...';
    els.diceStageVerdict.textContent = '';
    playDiceRollSound();

    const steps = [45, 52, 60, 74, 92, 115];
    let stepIdx = 0;

    function runStep() {
      if (stepIdx < steps.length) {
        els.diceStageNumber.textContent = String(Math.floor(Math.random() * 20) + 1);
        const wait = steps[stepIdx++];
        diceOverlayTimeout = setTimeout(runStep, wait);
        return;
      }

      // d20 pousou!
      els.diceStageDie.classList.remove('rolling');
      els.diceStageDie.classList.add(roll.isFumble ? 'fumble' : 'landed');
      els.diceStageNumber.textContent = String(roll.d20);
      playDiceLandSound(roll);

      const modStr = global.DnD35.formatMod(roll.bonus);
      els.diceStageBreakdown.innerHTML = `
        <span class="dice-pill">d20: ${roll.d20}</span>
        <span>${modStr}</span>
        <span class="dice-pill total">= ${roll.total}</span>
        <span>vs</span>
        <span class="dice-pill">CD ${roll.dc}</span>
      `;

      if (roll.isCrit) {
        els.diceStageVerdict.textContent = '✦ CRÍTICO NATURAL (20)!';
        els.diceStageCard.classList.add('state-crit');
      } else if (roll.isFumble) {
        els.diceStageVerdict.textContent = '✖ FALHA CRÍTICA (1)!';
        els.diceStageCard.classList.add('state-fail');
      } else if (roll.success) {
        els.diceStageVerdict.textContent = '✓ SUCESSO!';
        els.diceStageCard.classList.add('state-success');
      } else {
        els.diceStageVerdict.textContent = '✖ FALHA';
        els.diceStageCard.classList.add('state-fail');
      }

      // Se houve dado de dano nesse ataque, rola o dado de dano logo em seguida!
      if (roll.damageRoll) {
        diceOverlayTimeout = setTimeout(() => {
          animateDamageDieStage(roll.damageRoll, () => {
            diceOverlayAutoClose = setTimeout(closeDiceOverlay, roll.isCrit ? 1600 : 1350);
          });
        }, 320);
      } else {
        diceOverlayAutoClose = setTimeout(closeDiceOverlay, roll.isCrit || roll.isFumble ? 1500 : 1150);
      }
    }

    runStep();
  }

  function animateTrayDamageDie(dmgRoll) {
    if (!dmgRoll || !els.diceDmgVisual) return;
    if (diceTrayDmgTimer) clearInterval(diceTrayDmgTimer);

    const tag = `${dmgRoll.count || 1}d${dmgRoll.die}`;
    const maxFace = Math.max(2, (dmgRoll.count || 1) * (dmgRoll.die || 6));
    const minFace = Math.max(1, dmgRoll.count || 1);

    els.diceDmgVisual.classList.remove('hidden', 'rolling', 'landed');
    void els.diceDmgVisual.offsetWidth;
    els.diceDmgVisual.classList.add('rolling');
    if (els.diceDmgType) els.diceDmgType.textContent = tag;
    if (els.diceDmgMath) {
      els.diceDmgMath.classList.remove('hidden');
      els.diceDmgMath.textContent = dmgRoll.isHeal ? `Rolando cura (${tag})...` : `Rolando dano (${tag})...`;
    }
    playDiceRollSound();

    let dTicks = 0;
    diceTrayDmgTimer = setInterval(() => {
      dTicks += 1;
      const fake = Math.floor(Math.random() * (maxFace - minFace + 1)) + minFace;
      if (els.diceDmgNumber) els.diceDmgNumber.textContent = String(fake);
      if (dTicks >= 8) {
        clearInterval(diceTrayDmgTimer);
        diceTrayDmgTimer = null;
        els.diceDmgVisual.classList.remove('rolling');
        els.diceDmgVisual.classList.add('landed');
        if (els.diceDmgNumber) els.diceDmgNumber.textContent = String(dmgRoll.rolled);
        playDiceLandSound({ success: true, isCrit: !!dmgRoll.isCrit, isFumble: false });
        if (els.diceDmgMath) {
          const modStr = dmgRoll.bonus ? ` ${global.DnD35.formatMod(dmgRoll.bonus)}` : '';
          const critStr = dmgRoll.isCrit ? ' ×2' : '';
          const unit = dmgRoll.isHeal ? 'PV curados' : 'de dano';
          els.diceDmgMath.textContent = `${dmgRoll.isHeal ? '💚' : '⚔'} ${tag} (${dmgRoll.rolled})${modStr}${critStr} = ${dmgRoll.total} ${unit}`;
        }
      }
    }, 55);
  }

  function renderDiceTray() {
    const roll = global.GameEngine.state.lastRoll;
    if (!els.diceTray) return;

    // Sem rolagem ainda: mantém a caixinha vazia (sem dado à mostra!)
    if (!roll) {
      els.diceTray.classList.add('dice-box-empty');
      els.diceTray.classList.remove('result-success', 'result-fail', 'result-crit');
      if (els.diceBoxPlaceholder) els.diceBoxPlaceholder.classList.remove('hidden');
      if (els.diceVisual) els.diceVisual.classList.add('hidden');
      if (els.diceDmgVisual) els.diceDmgVisual.classList.add('hidden');
      if (els.diceDmgMath) els.diceDmgMath.classList.add('hidden');
      return;
    }

    if (roll.id === lastAnimatedRollId) return;
    lastAnimatedRollId = roll.id;

    if (window.innerWidth <= 780 && currentMobileTab !== 'map' && els.tabBtnMap) {
      els.tabBtnMap.classList.add('has-ping');
    }

    // Popup centralizado opcional (desligado por padrão; a rolagem principal acontece direto na Caixinha!)
    if (diceOverlayEnabled) {
      showDiceOverlay(roll);
    }

    if (diceTimer) { clearInterval(diceTimer); diceTimer = null; }
    if (diceTrayDmgTimer) { clearInterval(diceTrayDmgTimer); diceTrayDmgTimer = null; }

    els.diceTray.classList.remove('hidden', 'dice-box-empty', 'result-success', 'result-fail', 'result-crit');
    if (els.diceBoxPlaceholder) els.diceBoxPlaceholder.classList.add('hidden');
    if (els.diceDmgVisual) els.diceDmgVisual.classList.add('hidden');
    if (els.diceDmgMath) {
      els.diceDmgMath.classList.add('hidden');
      els.diceDmgMath.textContent = '';
    }

    // Caso 1: Magia / poção / efeito direto sem d20 -> joga só o dado de dano/cura na caixinha!
    if (roll.directDamageOnly && roll.damageRoll) {
      const dr = roll.damageRoll;
      if (els.diceVisual) els.diceVisual.classList.add('hidden');
      els.diceLabel.textContent = roll.label || 'Rolagem na Bandeja';
      els.diceMath.textContent = dr.isHeal ? 'Efeito de cura lançado na caixinha' : 'Acerto automático lançado na caixinha';
      els.diceVerdict.textContent = dr.isHeal ? `💚 +${dr.total} PV` : `⚔ ${dr.total} DE DANO`;
      els.diceTray.classList.add(dr.isCrit ? 'result-crit' : 'result-success');
      animateTrayDamageDie(dr);
      return;
    }

    // Caso 2: Teste ou Ataque com d20 -> joga o d20 na caixinha (e o dado de dano logo em seguida se acertou!)
    els.diceVisual.classList.remove('hidden', 'rolling', 'landed');
    void els.diceVisual.offsetWidth;
    els.diceVisual.classList.add('rolling');

    els.diceLabel.textContent = roll.label || 'Rolagem d20';
    els.diceMath.textContent = 'Jogando 1d20 na caixinha...';
    els.diceVerdict.textContent = '';
    playDiceRollSound();

    let ticks = 0;
    diceTimer = setInterval(() => {
      ticks += 1;
      els.diceNumber.textContent = String(Math.floor(Math.random() * 20) + 1);
      if (ticks >= 9) {
        clearInterval(diceTimer);
        diceTimer = null;
        els.diceVisual.classList.remove('rolling');
        els.diceVisual.classList.add('landed');
        els.diceNumber.textContent = String(roll.d20);
        playDiceLandSound(roll);
        els.diceMath.textContent = `d20 (${roll.d20}) ${global.DnD35.formatMod(roll.bonus)} = ${roll.total} vs ${roll.dc}`;
        if (roll.isCrit) {
          els.diceVerdict.textContent = '✦ CRÍTICO NATURAL (20)!';
          els.diceTray.classList.add('result-crit');
        } else if (roll.isFumble) {
          els.diceVerdict.textContent = '✖ FALHA CRÍTICA (1)!';
          els.diceTray.classList.add('result-fail');
        } else if (roll.success) {
          els.diceVerdict.textContent = '✓ SUCESSO';
          els.diceTray.classList.add('result-success');
        } else {
          els.diceVerdict.textContent = '✖ FALHA';
          els.diceTray.classList.add('result-fail');
        }

        // Se esse ataque teve dano, joga o dado de dano logo ao lado na mesma caixinha!
        if (roll.damageRoll) {
          setTimeout(() => animateTrayDamageDie(roll.damageRoll), 220);
        }
      }
    }, 55);
  }

  function getMonsterSpriteSvg(monster) {
    const id = (monster && monster.id) || '';
    const type = (monster && monster.type) || '';

    // Dragão Negro Jovem
    if (id === 'dragao_jovem' || type === 'dragao') {
      return `
        <!-- Asas abertas -->
        <path d="M0 -8 C-28 -44 -68 -42 -84 -10 C-62 -14 -46 -4 -34 12 C-22 -2 -10 2 0 4 Z" fill="#181c22" stroke="#536859" stroke-width="1.8" />
        <path d="M0 -8 C28 -44 68 -42 84 -10 C62 -14 46 -4 34 12 C22 -2 10 2 0 4 Z" fill="#181c22" stroke="#536859" stroke-width="1.8" />
        <!-- Pescoço e corpo -->
        <path d="M-20 42 C-16 14 -12 -6 0 -22 C12 -6 16 14 20 42 Z" fill="#1f252c" stroke="#62786a" stroke-width="1.6" />
        <!-- Cabeça e chifres -->
        <path d="M-12 -24 L-26 -46 L-6 -32 L0 -36 L6 -32 L26 -46 L12 -24 L16 -8 L0 4 L-16 -8 Z" fill="#171b21" stroke="#7da387" stroke-width="1.6" />
        <!-- Olhos ácidos brilhantes -->
        <polygon points="-9,-20 -3,-17 -7,-14" fill="#7dff6b" />
        <polygon points="9,-20 3,-17 7,-14" fill="#7dff6b" />
        <!-- Baforada ácida -->
        <path d="M-6 2 Q0 14 6 2" fill="none" stroke="#8dff7a" stroke-width="2" stroke-linecap="round" opacity="0.85" />
      `;
    }

    // Cavaleiro da Cinza
    if (id === 'cavaleiro_morte') {
      return `
        <!-- Capa sombria -->
        <path d="M-38 44 L-26 -16 L26 -16 L38 44 Z" fill="#1c181d" stroke="#524654" stroke-width="1.5" />
        <!-- Ombreiras e peitoral -->
        <path d="M-32 -8 Q-24 -26 -8 -18 L8 -18 Q24 -26 32 -8 L24 38 L-24 38 Z" fill="#2c2d34" stroke="#9aa0ad" stroke-width="1.8" />
        <!-- Elmo com chifres -->
        <path d="M-13 -16 L-13 -34 L0 -42 L13 -34 L13 -16 Z" fill="#23252c" stroke="#b5bcc9" stroke-width="1.6" />
        <path d="M-13 -30 L-26 -44 L-10 -34 M13 -30 L26 -44 L10 -34" fill="#3a3c45" stroke="#c7ccd6" stroke-width="1.4" />
        <!-- Visor em brasa -->
        <rect x="-8" y="-29" width="16" height="3.5" rx="1.5" fill="#ff6a2b" />
        <!-- Espada flamejante -->
        <path d="M32 34 L46 -32 L50 -26 L38 34 Z" fill="#cfd6e0" stroke="#ff7a33" stroke-width="1.5" />
        <rect x="26" y="20" width="22" height="4" rx="1" fill="#a8742a" transform="rotate(-12 37 22)" />
      `;
    }

    // Sombra Faminta
    if (id === 'sombra') {
      return `
        <path d="M-32 44 C-28 12 -24 -28 0 -42 C24 -28 28 12 32 44 C20 34 10 44 0 36 C-10 44 -20 34 -32 44 Z" fill="#14111f" stroke="#7b5cb8" stroke-width="1.8" opacity="0.92" />
        <path d="M-18 -14 C-14 -30 14 -30 18 -14 C10 -6 -10 -6 -18 -14 Z" fill="#090710" />
        <circle cx="-6" cy="-18" r="3" fill="#d5a6ff" />
        <circle cx="6" cy="-18" r="3" fill="#d5a6ff" />
        <path d="M-38 8 Q-48 -6 -34 -18 M38 8 Q48 -6 34 -18" fill="none" stroke="#9e7ce0" stroke-width="2" stroke-linecap="round" opacity="0.7" />
      `;
    }

    // Esqueleto Guerreiro / Carniçal (Ghoul)
    if (id === 'esqueleto' || id === 'ghoul' || type === 'morto-vivo') {
      const eyeCol = id === 'ghoul' ? '#90f25c' : '#7ae7ff';
      const boneCol = id === 'ghoul' ? '#7a8a6e' : '#e4dcc8';
      return `
        <!-- Costelas / Torso -->
        <path d="M-20 40 L-16 -8 L16 -8 L20 40 Z" fill="#2b2622" stroke="${boneCol}" stroke-width="1.5" />
        <line x1="-12" y1="4" x2="12" y2="4" stroke="${boneCol}" stroke-width="2.2" />
        <line x1="-13" y1="13" x2="13" y2="13" stroke="${boneCol}" stroke-width="2.2" />
        <line x1="-11" y1="22" x2="11" y2="22" stroke="${boneCol}" stroke-width="2.2" />
        <!-- Crânio -->
        <ellipse cx="0" cy="-24" rx="14" ry="15" fill="${boneCol}" stroke="#4a4035" stroke-width="1.6" />
        <rect x="-8" y="-12" width="16" height="7" rx="2" fill="${boneCol}" stroke="#4a4035" stroke-width="1.2" />
        <circle cx="-5.5" cy="-24" r="3.4" fill="#1a1614" />
        <circle cx="5.5" cy="-24" r="3.4" fill="#1a1614" />
        <circle cx="-5.5" cy="-24" r="1.7" fill="${eyeCol}" />
        <circle cx="5.5" cy="-24" r="1.7" fill="${eyeCol}" />
        <!-- Cimitarra -->
        <path d="M24 28 Q42 0 34 -30 Q30 -4 18 24 Z" fill="#b8c0c8" stroke="#474d54" stroke-width="1.3" />
      `;
    }

    // Minotauro do Labirinto
    if (id === 'minotauro') {
      return `
        <!-- Corpo musculoso -->
        <path d="M-34 42 L-28 -12 L28 -12 L34 42 Z" fill="#4f2d1f" stroke="#29140c" stroke-width="1.8" />
        <!-- Chifres largos -->
        <path d="M-14 -26 Q-42 -30 -44 -50 Q-32 -38 -12 -34 Z" fill="#e8dcc0" stroke="#5c4c36" stroke-width="1.4" />
        <path d="M14 -26 Q42 -30 44 -50 Q32 -38 12 -34 Z" fill="#e8dcc0" stroke="#5c4c36" stroke-width="1.4" />
        <!-- Cabeça taurina -->
        <path d="M-16 -34 L16 -34 L12 -8 L-12 -8 Z" fill="#5e3423" stroke="#29140c" stroke-width="1.6" />
        <circle cx="-6" cy="-23" r="2.4" fill="#ff5a36" />
        <circle cx="6" cy="-23" r="2.4" fill="#ff5a36" />
        <circle cx="0" cy="-10" r="4.5" fill="none" stroke="#e5be73" stroke-width="2" />
        <!-- Machado duplo -->
        <line x1="34" y1="40" x2="34" y2="-32" stroke="#5e3b22" stroke-width="3.5" />
        <path d="M34 -28 C50 -36 52 -12 34 -18 C18 -12 18 -36 34 -28 Z" fill="#adb5bd" stroke="#3b4046" stroke-width="1.4" />
      `;
    }

    // Gárgula de Pedra
    if (id === 'gargula') {
      return `
        <!-- Asas de granito -->
        <path d="M-6 -6 L-56 -36 L-44 8 L-16 14 Z" fill="#595e63" stroke="#2b2e33" stroke-width="1.8" />
        <path d="M6 -6 L56 -36 L44 8 L16 14 Z" fill="#595e63" stroke="#2b2e33" stroke-width="1.8" />
        <!-- Corpo de pedra -->
        <path d="M-20 40 L-16 -12 L16 -12 L20 40 Z" fill="#6d737a" stroke="#2b2e33" stroke-width="1.8" />
        <!-- Cabeça com chifres -->
        <path d="M-12 -14 L-16 -32 L-6 -28 L0 -35 L6 -28 L16 -32 L12 -14 Z" fill="#7c828a" stroke="#2b2e33" stroke-width="1.6" />
        <circle cx="-5" cy="-22" r="2.5" fill="#ffc145" />
        <circle cx="5" cy="-22" r="2.5" fill="#ffc145" />
      `;
    }

    // Mantícora
    if (id === 'manticora') {
      return `
        <!-- Asas de morcego -->
        <path d="M-8 -8 C-34 -40 -62 -32 -66 -4 C-46 -8 -30 4 -14 14 Z" fill="#4f2222" stroke="#291010" stroke-width="1.6" />
        <path d="M8 -8 C34 -40 62 -32 66 -4 C46 -8 30 4 14 14 Z" fill="#4f2222" stroke="#291010" stroke-width="1.6" />
        <!-- Cauda de escorpião -->
        <path d="M20 26 Q52 14 48 -18 Q44 -34 32 -30" fill="none" stroke="#8a3822" stroke-width="5" stroke-linecap="round" />
        <polygon points="30,-30 22,-36 26,-24" fill="#d4ff5e" />
        <!-- Juba e rosto leonino -->
        <circle cx="0" cy="-16" r="20" fill="#7a3e1a" stroke="#361909" stroke-width="1.8" />
        <circle cx="0" cy="-16" r="13" fill="#c27a34" stroke="#4f2b0f" stroke-width="1.4" />
        <circle cx="-5" cy="-19" r="2.3" fill="#ffdf4d" />
        <circle cx="5" cy="-19" r="2.3" fill="#ffdf4d" />
        <path d="M-18 40 L-14 2 L14 2 L18 40 Z" fill="#b36d2d" stroke="#4f2b0f" stroke-width="1.6" />
      `;
    }

    // Ogro / Troll (Gigantes)
    if (id === 'ogro' || id === 'troll' || type === 'gigante') {
      const skin = id === 'troll' ? '#3f6e49' : '#826952';
      return `
        <!-- Corpo maciço -->
        <path d="M-36 44 C-36 4 -28 -16 0 -16 C28 -16 36 4 36 44 Z" fill="${skin}" stroke="#261f19" stroke-width="2" />
        <!-- Cabeça brutal -->
        <ellipse cx="0" cy="-24" rx="16" ry="15" fill="${skin}" stroke="#261f19" stroke-width="1.8" />
        <circle cx="-6" cy="-26" r="2.5" fill="#ff5436" />
        <circle cx="6" cy="-26" r="2.5" fill="#ff5436" />
        <!-- Presas -->
        <polygon points="-7,-14 -4,-20 -2,-14" fill="#f5ecd8" />
        <polygon points="7,-14 4,-20 2,-14" fill="#f5ecd8" />
        <!-- Clava pesada -->
        <path d="M30 34 L46 -28 L56 -22 L40 36 Z" fill="#593a22" stroke="#26160b" stroke-width="1.6" />
      `;
    }

    // Feras (Lobo Atroz, Urso-Coruja, Ratos, Besouro-de-Fogo)
    if (type === 'fera') {
      if (id === 'besouro_fogo') {
        return `
          <ellipse cx="0" cy="8" rx="28" ry="22" fill="#3b1d14" stroke="#ff7726" stroke-width="2" />
          <line x1="0" y1="-14" x2="0" y2="30" stroke="#ff9838" stroke-width="2" />
          <circle cx="-10" cy="4" r="5" fill="#ff8f26" opacity="0.85" />
          <circle cx="10" cy="4" r="5" fill="#ff8f26" opacity="0.85" />
          <ellipse cx="0" cy="-16" rx="14" ry="10" fill="#29120c" stroke="#ff7726" stroke-width="1.5" />
          <path d="M-8 -24 L-16 -36 M8 -24 L16 -36" stroke="#ff9838" stroke-width="2.2" stroke-linecap="round" />
        `;
      }
      const fur = id === 'urso_coruja' ? '#634832' : (id === 'lobo_atroz' ? '#4a525c' : '#574a42');
      return `
        <!-- Corpo ferino -->
        <ellipse cx="0" cy="14" rx="30" ry="22" fill="${fur}" stroke="#1f1a17" stroke-width="1.8" />
        <!-- Orelhas pontudas / penachos -->
        <polygon points="-16,-24 -22,-42 -6,-30" fill="${fur}" stroke="#1f1a17" stroke-width="1.5" />
        <polygon points="16,-24 22,-42 6,-30" fill="${fur}" stroke="#1f1a17" stroke-width="1.5" />
        <!-- Cabeça -->
        <ellipse cx="0" cy="-16" rx="18" ry="15" fill="${fur}" stroke="#1f1a17" stroke-width="1.8" />
        <circle cx="-6" cy="-19" r="2.8" fill="#ffd447" />
        <circle cx="6" cy="-19" r="2.8" fill="#ffd447" />
        <!-- Presas / Bico -->
        <polygon points="-5,-8 0,-1 5,-8" fill="#f5ecd8" />
      `;
    }

    // Aberrações (Olho Tirano / Devorador de Mentes)
    if (type === 'aberracao') {
      if (id === 'olho_tirano') {
        return `
          <path d="M-24 -22 Q-42 -42 -36 -50 M-10 -28 Q-14 -48 -6 -54 M10 -28 Q14 -48 6 -54 M24 -22 Q42 -42 36 -50" fill="none" stroke="#6b3a7d" stroke-width="4" stroke-linecap="round" />
          <circle cx="-36" cy="-50" r="4" fill="#ffdf5d" /><circle cx="-6" cy="-54" r="4" fill="#ff5e5e" />
          <circle cx="6" cy="-54" r="4" fill="#7dff8a" /><circle cx="36" cy="-50" r="4" fill="#6fd6ff" />
          <circle cx="0" cy="-2" r="28" fill="#4f2961" stroke="#261030" stroke-width="2" />
          <circle cx="0" cy="-6" r="12" fill="#f7eed8" stroke="#261030" stroke-width="1.5" />
          <circle cx="0" cy="-6" r="6" fill="#d93829" /><circle cx="0" cy="-6" r="2.5" fill="#12080a" />
          <path d="M-14 14 Q0 24 14 14" fill="none" stroke="#f5ecd8" stroke-width="2.5" />
        `;
      }
      return `
        <path d="M-26 42 L-18 -8 L18 -8 L26 42 Z" fill="#2b1b3d" stroke="#5d3f82" stroke-width="1.8" />
        <ellipse cx="0" cy="-24" rx="15" ry="16" fill="#70518a" stroke="#2a1938" stroke-width="1.8" />
        <circle cx="-6" cy="-26" r="2.8" fill="#e6f7ff" /><circle cx="6" cy="-26" r="2.8" fill="#e6f7ff" />
        <path d="M-8 -12 Q-14 4 -10 14 M-2 -10 Q-4 8 0 18 M4 -10 Q8 8 4 16 M9 -12 Q16 4 12 14" fill="none" stroke="#70518a" stroke-width="3.2" stroke-linecap="round" />
      `;
    }

    // Limo (Cubo Gelatinoso)
    if (type === 'limo') {
      return `
        <rect x="-34" y="-26" width="68" height="68" rx="8" fill="rgba(72, 184, 152, 0.45)" stroke="#8ef2d4" stroke-width="2.2" />
        <circle cx="-12" cy="-6" r="6" fill="rgba(220, 255, 240, 0.35)" />
        <circle cx="14" cy="10" r="8" fill="rgba(220, 255, 240, 0.25)" />
        <ellipse cx="0" cy="14" rx="10" ry="8" fill="#e4dcc8" opacity="0.7" />
      `;
    }

    // Elementais (Fogo / Tempestade)
    if (type === 'elemental') {
      const isFire = id === 'elemental_fogo';
      const c1 = isFire ? '#ff6a1a' : '#2b7bb9';
      const c2 = isFire ? '#ffd24d' : '#9ee6ff';
      return `
        <path d="M-28 42 C-34 10 -18 -26 0 -46 C18 -26 34 10 28 42 Z" fill="${c1}" stroke="${c2}" stroke-width="2" />
        <path d="M-16 36 C-18 14 -10 -10 0 -28 C10 -10 18 14 16 36 Z" fill="${c2}" opacity="0.65" />
        <circle cx="-7" cy="-12" r="3" fill="#fffdf5" /><circle cx="7" cy="-12" r="3" fill="#fffdf5" />
      `;
    }

    // Construtos (Golens / Mímico / Titã)
    if (type === 'construto') {
      if (id === 'mimico') {
        return `
          <rect x="-32" y="-12" width="64" height="46" rx="5" fill="#5e3a1f" stroke="#d4a653" stroke-width="2.2" />
          <path d="M-32 -12 L0 -32 L32 -12 Z" fill="#4a2c16" stroke="#d4a653" stroke-width="2" />
          <polygon points="-24,-10 -18,2 -12,-10 -6,2 0,-10 6,2 12,-10 18,2 24,-10" fill="#f7eed8" />
          <path d="M-6 4 Q12 24 28 10" fill="none" stroke="#b83b5e" stroke-width="5" stroke-linecap="round" />
        `;
      }
      return `
        <path d="M-34 44 L-30 -16 L30 -16 L34 44 Z" fill="#484e57" stroke="#9aa3b0" stroke-width="2" />
        <rect x="-14" y="-36" width="28" height="22" rx="4" fill="#3a4048" stroke="#9aa3b0" stroke-width="1.8" />
        <rect x="-9" y="-28" width="18" height="4" rx="2" fill="#63d8ff" />
      `;
    }

    // Demônios (Senhor do Abismo / Demônio das Sombras)
    if (type === 'demonio') {
      return `
        <path d="M-8 -8 C-36 -46 -68 -36 -74 -4 C-50 -8 -34 6 -16 18 Z" fill="#3d0f12" stroke="#c94028" stroke-width="1.8" />
        <path d="M8 -8 C36 -46 68 -36 74 -4 C50 -8 34 6 16 18 Z" fill="#3d0f12" stroke="#c94028" stroke-width="1.8" />
        <path d="M-26 44 L-20 -12 L20 -12 L26 44 Z" fill="#5c1616" stroke="#ff6a2b" stroke-width="1.8" />
        <path d="M-12 -28 Q-28 -44 -20 -52 M12 -28 Q28 -44 20 -52" fill="none" stroke="#1f1414" stroke-width="5" stroke-linecap="round" />
        <ellipse cx="0" cy="-22" rx="14" ry="14" fill="#6b1a1a" stroke="#290808" stroke-width="1.8" />
        <circle cx="-5" cy="-24" r="2.8" fill="#ffd94a" /><circle cx="5" cy="-24" r="2.8" fill="#ffd94a" />
      `;
    }

    // Marinhos (Kraken / Sahuagin)
    if (type === 'marinho') {
      return `
        <path d="M-38 36 Q-48 4 -24 -10 M38 36 Q48 4 24 -10 M-22 42 Q-30 16 -12 4 M22 42 Q30 16 12 4" fill="none" stroke="#2b6e68" stroke-width="6" stroke-linecap="round" />
        <ellipse cx="0" cy="-14" rx="22" ry="26" fill="#235752" stroke="#78d4c8" stroke-width="1.8" />
        <circle cx="-8" cy="-12" r="3.4" fill="#ffe156" /><circle cx="8" cy="-12" r="3.4" fill="#ffe156" />
      `;
    }

    // Insetos (Aranha / Escorpião)
    if (type === 'inseto') {
      return `
        <path d="M-24 0 L-46 -14 M-26 10 L-48 14 M-22 20 L-42 34 M24 0 L46 -14 M26 10 L48 14 M22 20 L42 34" stroke="#2e241d" stroke-width="3.5" stroke-linecap="round" />
        <ellipse cx="0" cy="14" rx="24" ry="18" fill="#3a2a20" stroke="#a67c52" stroke-width="1.8" />
        <circle cx="0" cy="-12" r="14" fill="#2b1f18" stroke="#a67c52" stroke-width="1.6" />
        <circle cx="-5" cy="-15" r="2.3" fill="#ff5436" /><circle cx="5" cy="-15" r="2.3" fill="#ff5436" />
        <circle cx="-1" cy="-18" r="1.6" fill="#ff5436" /><circle cx="2" cy="-18" r="1.6" fill="#ff5436" />
      `;
    }

    // Humanoides (Goblin, Kobold, Orc, Bugbear, Gnoll, Saqueador)
    const isSmall = id === 'goblin' || id === 'goblin_covarde' || id === 'kobold';
    const skinCol = id === 'kobold' ? '#8c3b2b' : (id === 'ladrao_ferido' ? '#8a6852' : '#4a6b3e');
    const scale = isSmall ? 'scale(0.86) translate(0, 6)' : '';
    return `
      <g transform="${scale}">
        <!-- Orelhas pontudas -->
        <polygon points="-12,-24 -32,-30 -14,-16" fill="${skinCol}" stroke="#1f261b" stroke-width="1.5" />
        <polygon points="12,-24 32,-30 14,-16" fill="${skinCol}" stroke="#1f261b" stroke-width="1.5" />
        <!-- Corpo / Armadura rústica -->
        <path d="M-24 42 L-18 -8 L18 -8 L24 42 Z" fill="#4a3525" stroke="#241810" stroke-width="1.8" />
        <!-- Cabeça -->
        <ellipse cx="0" cy="-22" rx="14" ry="13" fill="${skinCol}" stroke="#1f261b" stroke-width="1.8" />
        <circle cx="-5" cy="-24" r="2.6" fill="#ffdf4d" />
        <circle cx="5" cy="-24" r="2.6" fill="#ffdf4d" />
        <path d="M-6 -15 Q0 -11 6 -15" fill="none" stroke="#f5ecd8" stroke-width="1.6" />
        <!-- Arma -->
        <path d="M24 30 L38 -24 L42 -20 L28 32 Z" fill="#b8c0c8" stroke="#3c4248" stroke-width="1.4" />
      </g>
    `;
  }

  const MONSTER_ART_MAP = {
    rato_esgoto: 'assets/monsters/rato.jpg',
    rato_atroz: 'assets/monsters/rato.jpg',
    goblin_covarde: 'assets/monsters/goblin.jpg',
    goblin: 'assets/monsters/goblin.jpg',
    besouro_fogo: 'assets/monsters/besouro_fogo.jpg',
    ladrao_ferido: 'assets/monsters/ladrao_ferido.jpg',
    morcego_gigante: 'assets/monsters/harpia.jpg',
    kobold: 'assets/monsters/kobold.jpg',
    esqueleto: 'assets/monsters/esqueleto.jpg',
    zumbi_lento: 'assets/monsters/zumbi_lento.jpg',
    aranha_cacadora: 'assets/monsters/aranha_cacadora.jpg',
    orc: 'assets/monsters/orc.jpg',
    hobgoblin: 'assets/monsters/orc.jpg',
    homem_lagarto: 'assets/monsters/homem_lagarto.jpg',
    sahuagin: 'assets/monsters/sahuagin.jpg',
    corsario_pirata: 'assets/monsters/corsario_pirata.jpg',
    capitao_pirata: 'assets/monsters/capitao_pirata.jpg',
    lider_salteadores: 'assets/monsters/lider_salteadores.jpg',
    cacador_nevoa: 'assets/monsters/cacador_nevoa.jpg',
    contrabandista_brejo: 'assets/monsters/contrabandista_brejo.jpg',
    saqueador_dunas: 'assets/monsters/saqueador_dunas.jpg',
    espectro_cortejo: 'assets/monsters/espectro_cortejo.jpg',
    cultista_eclipse: 'assets/monsters/cultista_eclipse.jpg',
    ghoul: 'assets/monsters/ghoul.jpg',
    lobo_atroz: 'assets/monsters/lobo_atroz.jpg',
    gnoll: 'assets/monsters/gnoll.jpg',
    bugbear: 'assets/monsters/bugbear.jpg',
    ogro: 'assets/monsters/ogro.jpg',
    gigante_colinas: 'assets/monsters/gigante_colinas.jpg',
    gigante_gelo: 'assets/monsters/gigante_gelo.jpg',
    sombra: 'assets/monsters/sombra.jpg',
    aparicao: 'assets/monsters/aparicao.jpg',
    harpia: 'assets/monsters/harpia.jpg',
    cubo_gelatinoso: 'assets/monsters/cubo_gelatinoso.jpg',
    escorpiao_gigante: 'assets/monsters/escorpiao_gigante.jpg',
    gargula: 'assets/monsters/gargula.jpg',
    urso_coruja: 'assets/monsters/urso_coruja.jpg',
    minotauro: 'assets/monsters/minotauro.jpg',
    mimico: 'assets/monsters/mimico.jpg',
    pantera_deslocadora: 'assets/monsters/pantera_deslocadora.jpg',
    mumia_antiga: 'assets/monsters/mumia_antiga.jpg',
    manticora: 'assets/monsters/manticora.jpg',
    troll: 'assets/monsters/troll.jpg',
    basilisco: 'assets/monsters/basilisco.jpg',
    elemental_fogo: 'assets/monsters/elemental_fogo.jpg',
    elemental_agua: 'assets/monsters/elemental_agua.jpg',
    cavaleiro_morte: 'assets/monsters/cavaleiro_morte.jpg',
    cavaleiro_abismo: 'assets/monsters/cavaleiro_abismo.jpg',
    gorgona_ferro: 'assets/monsters/gorgona_ferro.jpg',
    dragao_jovem: 'assets/monsters/dragao_jovem.jpg',
    dragao_branco: 'assets/monsters/dragao_branco.jpg',
    dragao_azul: 'assets/monsters/dragao_azul.jpg',
    dragao_verde_anciao: 'assets/monsters/dragao_verde_anciao.jpg',
    dragao_vermelho: 'assets/monsters/dragao_vermelho.jpg',
    wyvern: 'assets/monsters/wyvern.jpg',
    quimera: 'assets/monsters/quimera.jpg',
    hidra: 'assets/monsters/hidra.jpg',
    devorador_mentes: 'assets/monsters/devorador_mentes.jpg',
    vampiro_nobre: 'assets/monsters/vampiro_nobre.jpg',
    golem_pedra: 'assets/monsters/golem_pedra.jpg',
    golem_ferro: 'assets/monsters/golem_ferro.jpg',
    tita_obsidiana: 'assets/monsters/tita_obsidiana.jpg',
    olho_tirano: 'assets/monsters/olho_tirano.jpg',
    ente_corrompido: 'assets/monsters/ente_corrompido.jpg',
    demonio_sombras: 'assets/monsters/demonio_sombras.jpg',
    balor_abismo: 'assets/monsters/balor_abismo.jpg',
    lich_arcano: 'assets/monsters/lich_arcano.jpg',
    arquilich: 'assets/monsters/arquilich.jpg',
    verme_purpura: 'assets/monsters/verme_purpura.jpg',
    esfinge_guardia: 'assets/monsters/esfinge_guardia.jpg',
    kraken_jovem: 'assets/monsters/kraken_jovem.jpg',
    tarrasque: 'assets/monsters/tarrasque.jpg'
  };

  function renderCombatMonsterScene(combat, theme) {
    const enemies = (combat.enemies && combat.enemies.length) ? combat.enemies : (combat.monster ? [combat.monster] : []);
    const targetIdx = combat.targetEnemyIndex || 0;
    const hasPaintedArt = enemies.length > 0 && enemies.every(em => em && MONSTER_ART_MAP[em.id]);

    // Se temos a pintura dark-fantasy do(s) monstro(s), exibe a ilustração real na arena!
    if (hasPaintedArt) {
      els.roomSketch.classList.remove('hidden');
      const stageHeader = `
        <div class="combat-art-hud">
          <span class="combat-art-badge ${combat.isBoss ? 'boss' : ''}">
            ${combat.isBoss ? '🔥 GUARDIÃO DO ANDAR' : (enemies.length > 1 ? '⚔ DUPLA EM COMBATE' : '⚔ EM BATALHA')}
          </span>
          <span class="combat-art-meta">ND ${combat.encounterCr || (combat.monster ? combat.monster.cr : 0)} • Rodada ${combat.round || 1}</span>
        </div>
      `;
      const cardsHtml = enemies.map((em, idx) => {
        const dead = em.hp <= 0;
        const isTarget = !dead && idx === targetIdx;
        const src = MONSTER_ART_MAP[em.id];
        return `
          <div class="combat-art-slot ${isTarget && enemies.length > 1 ? 'is-target' : ''} ${dead ? 'is-dead' : ''} ${enemies.length > 1 ? 'is-clickable' : ''}" data-art-enemy-idx="${idx}">
            <img src="${src}" alt="${escapeHtml(em.name)}" class="combat-art-img" loading="eager" />
            <div class="combat-art-vignette"></div>
            ${dead ? '<span class="combat-art-dead-stamp">☠ ABATIDO</span>' : ''}
            <div class="combat-art-caption">
              <strong>${escapeHtml(em.name)}</strong>
              ${isTarget && enemies.length > 1 ? '<span class="combat-art-target-tag">🎯 Alvo</span>' : ''}
            </div>
          </div>
        `;
      }).join('');

      els.roomSketch.innerHTML = `
        <div class="combat-art-stage ${combat.isBoss ? 'is-boss' : ''} ${enemies.length > 1 ? 'is-pack' : ''}">
          ${stageHeader}
          <div class="combat-art-grid">${cardsHtml}</div>
        </div>
      `;

      if (enemies.length > 1) {
        els.roomSketch.querySelectorAll('.combat-art-slot.is-clickable:not(.is-dead)').forEach(slot => {
          slot.addEventListener('click', () => {
            const idx = parseInt(slot.getAttribute('data-art-enemy-idx'), 10);
            if (global.Multiplayer && global.Multiplayer.state.active) {
              global.Multiplayer.sendAction({ type: 'select_combat_target', enemyIndex: idx });
            } else if (global.GameEngine.selectCombatTarget) {
              global.GameEngine.selectCombatTarget(idx);
              renderAll();
            }
          });
        });
      }
      return;
    }

    const biome = (theme && theme.biome) || 'caverna';
    const bgMap = {
      floresta: ['#132418', '#0a140d'],
      estrada: ['#222b38', '#151921'],
      pantano: ['#15241e', '#0b1411'],
      navio: ['#112238', '#0a1321'],
      deserto: ['#4a2d18', '#241409'],
      cemiterio: ['#1d1829', '#0e0b16'],
      torre: ['#261838', '#120b1c'],
      forte: ['#29221d', '#14100d'],
      caverna: ['#241712', '#110a08']
    };
    const [topCol, botCol] = combat.isBoss ? ['#471414', '#160707'] : (bgMap[biome] || ['#241712', '#110a08']);
    const auraCol = combat.isBoss ? 'rgba(255, 110, 60, 0.34)' : 'rgba(229, 190, 115, 0.22)';

    const positions = enemies.length > 1 ? [130, 290] : [210];
    const spritesHtml = enemies.map((em, idx) => {
      const cx = positions[idx] || 210;
      const dead = em.hp <= 0;
      const isTarget = !dead && idx === targetIdx;
      const sprite = getMonsterSpriteSvg(em);
      return `
        <g class="monster-sprite-group ${dead ? 'is-dead' : 'is-alive'}" transform="translate(${cx}, 92)">
          <!-- Sombra no chão -->
          <ellipse cx="0" cy="44" rx="${enemies.length > 1 ? 38 : 48}" ry="9" fill="rgba(0,0,0,0.52)" />
          ${isTarget && enemies.length > 1 ? '<ellipse cx="0" cy="44" rx="44" ry="12" fill="none" stroke="#f2c96b" stroke-width="2" stroke-dasharray="5 3" />' : ''}
          <g class="monster-breathe">${sprite}</g>
          ${dead ? '<line x1="-34" y1="-34" x2="34" y2="34" stroke="#d9534f" stroke-width="4" opacity="0.85" /><line x1="34" y1="-34" x2="-34" y2="34" stroke="#d9534f" stroke-width="4" opacity="0.85" />' : ''}
        </g>
        <text x="${cx}" y="148" text-anchor="middle" fill="${dead ? '#9c8b78' : '#f7e5c0'}" font-size="10.5" font-weight="700" font-family="Georgia, serif">
          ${escapeHtml(em.name)}${isTarget && enemies.length > 1 ? ' 🎯' : (dead ? ' (Abatido)' : '')}
        </text>
      `;
    }).join('');

    els.roomSketch.classList.remove('hidden');
    els.roomSketch.innerHTML = `
      <svg viewBox="0 0 420 155" xmlns="http://www.w3.org/2000/svg" class="combat-stage-svg">
        <defs>
          <linearGradient id="combatBgGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${topCol}" />
            <stop offset="100%" stop-color="${botCol}" />
          </linearGradient>
          <radialGradient id="combatAura" cx="50%" cy="55%" r="48%">
            <stop offset="0%" stop-color="${auraCol}" />
            <stop offset="100%" stop-color="rgba(0,0,0,0)" />
          </radialGradient>
        </defs>
        <rect width="420" height="155" fill="url(#combatBgGrad)" />
        <ellipse cx="210" cy="136" rx="220" ry="34" fill="rgba(0,0,0,0.38)" />
        <rect width="420" height="155" fill="url(#combatAura)" />
        <!-- Rótulo superior de combate -->
        <text x="12" y="18" fill="#f0cd80" font-size="10" font-weight="700" font-family="Georgia, serif">
          ${combat.isBoss ? '🔥 GUARDIÃO DO ANDAR' : (enemies.length > 1 ? '⚔ DUPLA EM COMBATE' : '⚔ EM BATALHA')}
        </text>
        <text x="408" y="18" text-anchor="end" fill="#cbb79a" font-size="9.5" font-family="Georgia, serif">
          ND ${combat.encounterCr || (combat.monster ? combat.monster.cr : 0)} • Rodada ${combat.round || 1}
        </text>
        ${spritesHtml}
      </svg>
    `;
  }

  function renderRoomSketch() {
    const st = global.GameEngine.state;
    if (!els.roomSketch) return;
    if (st.mode === 'ordinary' || st.mode === 'death' || st.mode === 'victory') {
      els.roomSketch.classList.add('hidden');
      return;
    }

    // Em combate, substitui o mapa da sala pela ilustração dramática do(s) monstro(s)!
    if (st.mode === 'combat' && st.combat) {
      renderCombatMonsterScene(st.combat, st.theme);
      return;
    }

    // Ilustração exclusiva da Vila de Pedralva (Hub)
    if (st.mode === 'village') {
      els.roomSketch.classList.remove('hidden');
      els.roomSketch.innerHTML = `
        <svg viewBox="0 0 420 155" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="vilaSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#3a4c6e" />
              <stop offset="100%" stop-color="#b87e52" />
            </linearGradient>
          </defs>
          <rect width="420" height="155" fill="url(#vilaSky)" />
          <!-- Colinas ao fundo -->
          <path d="M0 112 Q100 72 210 105 T420 96 L420 155 L0 155 Z" fill="#3a4a34" />
          <!-- Estrada de terra -->
          <path d="M175 155 Q205 128 210 108 Q218 128 248 155 Z" fill="#b8986b" />
          <!-- Taverna (esquerda) -->
          <rect x="66" y="78" width="76" height="44" fill="#d9c49e" stroke="#4a3321" stroke-width="2" />
          <polygon points="58,80 104,48 150,80" fill="#7c2d26" stroke="#3d1713" stroke-width="2" />
          <rect x="94" y="98" width="18" height="24" fill="#5c3a21" />
          <rect x="74" y="88" width="12" height="12" fill="#f7c96b" />
          <!-- Forja (direita) -->
          <rect x="278" y="82" width="72" height="40" fill="#c7b290" stroke="#4a3321" stroke-width="2" />
          <polygon points="270,84 314,56 358,84" fill="#59473a" stroke="#2e241d" stroke-width="2" />
          <rect x="330" y="54" width="10" height="22" fill="#4f433b" />
          <circle cx="335" cy="46" r="5" fill="#e6ddd0" opacity="0.55" />
          <rect x="304" y="98" width="20" height="24" fill="#3b2619" />
          <!-- Fogueira central na praça -->
          <circle cx="210" cy="126" r="10" fill="#ffae42" opacity="0.35" />
          <path d="M210 116 C214 121 215 125 210 129 C205 125 206 121 210 116 Z" fill="#ffd27a" />
          <text x="16" y="22" fill="#fff2d6" font-family="Georgia, serif" font-size="11">Vila de Pedralva • Porto Seguro</text>
          <text x="404" y="22" text-anchor="end" fill="#ffe2a8" font-family="Georgia, serif" font-size="11">☀ Hub de Atividades</text>
        </svg>
      `;
      return;
    }

    if (!st.map) {
      els.roomSketch.classList.add('hidden');
      return;
    }

    const { x, y } = st.map.playerPos;
    const cell = st.map.grid[y][x];
    const dark = global.GameEngine.isInDarkness();
    const torchLit = st.character && st.character.torchLit && st.character.torchTurns > 0;
    const biome = (cell && cell.stageBiome) || (st.theme && st.theme.biome) || 'caverna';

    els.roomSketch.classList.remove('hidden');

    if (dark) {
      els.roomSketch.innerHTML = `
        <svg viewBox="0 0 420 155" xmlns="http://www.w3.org/2000/svg">
          <rect width="420" height="155" fill="#0d0a08" />
          <circle cx="210" cy="78" r="24" fill="#1d1510" />
          <circle cx="210" cy="78" r="6" fill="#7c634a" />
          <text x="210" y="128" text-anchor="middle" fill="#8b735c" font-family="Georgia, serif" font-size="12" font-style="italic">
            Escuridão absoluta — acenda uma tocha para enxergar as paredes e caminhos
          </text>
        </svg>
      `;
      return;
    }

    // Ilustração dedicada para o Navio em Alto-Mar (casco real, tábuas, mastro, espuma — sem estradas sobre a água!)
    if (biome === 'navio') {
      const titleLower = String(cell.roomTitle || '').toLowerCase();
      const isEngine = /máquina|caldeira/.test(titleLower);
      const isInterior = /interior|porão|cabine/.test(titleLower);
      const isProa = /proa/.test(titleLower);
      const isCalm = Boolean(cell.noCombat);

      const weather = global.GameEngine.getWeather ? global.GameEngine.getWeather() : { id: 'sol', label: '☀ Sol' };
      const isNight = Boolean(global.GameEngine.isNightTime && global.GameEngine.isNightTime());
      const nightTint = isNight ? `<rect width="420" height="155" fill="#070c18" opacity="0.48" />` : '';

      let weatherOverlay = '';
      if (!isInterior && !isEngine) {
        if (weather.id === 'chuva' || weather.id === 'tempestade') {
          const dropCount = weather.id === 'tempestade' ? 28 : 16;
          let drops = '';
          for (let i = 0; i < dropCount; i++) {
            const rx = ((i * 37) % 400) + 10;
            const ry = ((i * 53) % 130) + 8;
            drops += `<line x1="${rx}" y1="${ry}" x2="${rx - 5}" y2="${ry + 13}" stroke="#cce6ff" stroke-width="1.3" opacity="0.55" />`;
          }
          const bolt = weather.id === 'tempestade'
            ? `<polyline points="328,8 316,38 326,38 312,68" fill="none" stroke="#fff6b8" stroke-width="2.5" opacity="0.85" />`
            : '';
          weatherOverlay = `<g>${drops}${bolt}</g>`;
        } else if (weather.id === 'nevoa') {
          weatherOverlay = `<rect width="420" height="155" fill="#d9e2ec" opacity="0.18" />`;
        } else if (!isNight && (weather.id === 'sol' || weather.id === 'calor')) {
          weatherOverlay = `<circle cx="386" cy="30" r="13" fill="#ffe18c" opacity="0.45" />`;
        }
      }

      // Indicadores náuticos sutis de passagem (escotilhas/setas no casco, nunca estradas sobre o mar)
      const navN = cell.exits.N ? `<g opacity="0.92"><polygon points="210,30 203,40 217,40" fill="#ffe29a" stroke="#3b2310" stroke-width="1.2" /></g>` : '';
      const navS = cell.exits.S ? `<g opacity="0.92"><polygon points="210,130 203,120 217,120" fill="#ffe29a" stroke="#3b2310" stroke-width="1.2" /></g>` : '';
      const navO = cell.exits.O ? `<g opacity="0.92"><polygon points="74,80 84,73 84,87" fill="#ffe29a" stroke="#3b2310" stroke-width="1.2" /></g>` : '';
      const navL = cell.exits.L ? `<g opacity="0.92"><polygon points="354,80 344,73 344,87" fill="#ffe29a" stroke="#3b2310" stroke-width="1.2" /></g>` : '';

      // Detalhes internos conforme o setor do navio
      let shipProps = '';
      if (isEngine) {
        shipProps = `
          <circle cx="150" cy="80" r="14" fill="#594635" stroke="#c9934c" stroke-width="3" stroke-dasharray="5 3" />
          <circle cx="272" cy="80" r="12" fill="#594635" stroke="#c9934c" stroke-width="2.5" stroke-dasharray="4 3" />
          <rect x="192" y="54" width="36" height="10" rx="3" fill="#d96b27" opacity="0.85" />
          <circle cx="210" cy="59" r="18" fill="#ff9436" opacity="0.22" />
        `;
      } else if (isInterior) {
        shipProps = `
          <rect x="112" y="52" width="22" height="14" rx="2" fill="#5c3a1e" stroke="#3a2210" stroke-width="1.5" />
          <rect x="112" y="94" width="22" height="14" rx="2" fill="#5c3a1e" stroke="#3a2210" stroke-width="1.5" />
          <circle cx="282" cy="60" r="8" fill="#6b4423" stroke="#3a2210" stroke-width="1.5" />
          <circle cx="282" cy="100" r="8" fill="#6b4423" stroke="#3a2210" stroke-width="1.5" />
          <circle cx="210" cy="80" r="46" fill="#ffb85c" opacity="0.14" />
        `;
      } else if (isProa) {
        shipProps = `
          <line x1="336" y1="80" x2="394" y2="80" stroke="#52351c" stroke-width="5" stroke-linecap="round" />
          <path d="M350 64 Q374 80 350 96" fill="none" stroke="#9fd3f5" stroke-width="2.5" opacity="0.7" />
          <circle cx="290" cy="80" r="9" fill="#4f331c" stroke="#2c1a0d" stroke-width="2" />
        `;
      } else {
        // Convés Principal / Retorno Calmo: mastro central + vela estufada
        shipProps = `
          <ellipse cx="218" cy="80" rx="16" ry="36" fill="#f5ecd6" opacity="0.22" />
          <line x1="210" y1="42" x2="210" y2="118" stroke="#4a2e16" stroke-width="3.5" />
          <circle cx="210" cy="80" r="9" fill="#5c3a1e" stroke="#2e1b0d" stroke-width="2" />
        `;
      }

      const bossRing = cell.type === 'boss' ? `<circle cx="210" cy="80" r="24" fill="rgba(143,42,42,0.3)" stroke="#c94a4a" stroke-width="2" stroke-dasharray="4 3" />` : '';
      const seaBg = isInterior || isEngine ? '#1b1410' : (isCalm ? '#1a425e' : '#142f47');
      const deckColor = isEngine ? '#694a2e' : (isInterior ? '#755030' : '#8f653b');
      const seaWaves = (isInterior || isEngine)
        ? `<rect x="0" y="0" width="420" height="155" fill="#17110d" />`
        : `
          <rect width="420" height="155" fill="${seaBg}" />
          <path d="M12 28 Q42 18 72 28 T132 28" fill="none" stroke="#366c94" stroke-width="2.5" opacity="0.65" />
          <path d="M275 24 Q308 14 340 24 T404 24" fill="none" stroke="#366c94" stroke-width="2.5" opacity="0.65" />
          <path d="M18 134 Q54 124 90 134 T162 134" fill="none" stroke="#366c94" stroke-width="2.5" opacity="0.65" />
          <path d="M250 136 Q286 126 322 136 T394 136" fill="none" stroke="#366c94" stroke-width="2.5" opacity="0.65" />
          <path d="M22 72 Q46 80 22 88" fill="none" stroke="#8ec8eb" stroke-width="2" opacity="0.45" />
        `;

      const torchHaloShip = torchLit
        ? `<circle cx="210" cy="80" r="82" fill="url(#torchGlowShip)" />`
        : '';

      const stageTag = isEngine ? '⚙ Casa das Máquinas' : (isInterior ? '🪵 Interior do Navio' : (isCalm ? '⛵ Mar Calmo' : '⛵ Alto-Mar (Navio)'));

      els.roomSketch.innerHTML = `
        <svg viewBox="0 0 420 155" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="torchGlowShip">
              <stop offset="0%" stop-color="#ffb85c" stop-opacity="0.38" />
              <stop offset="100%" stop-color="#ffb85c" stop-opacity="0" />
            </radialGradient>
          </defs>
          ${seaWaves}
          <!-- Casco do navio visto de cima (Popa arredondada à esquerda, Proa pontuda à direita) -->
          <path d="M84 42 L264 42 Q324 44 358 80 Q324 116 264 118 L84 118 Q64 118 64 80 Q64 42 84 42 Z" fill="${deckColor}" stroke="#4a2d15" stroke-width="5" />
          <!-- Tábuas longitudinais do convés -->
          <line x1="74" y1="58" x2="322" y2="58" stroke="#5e3d20" stroke-width="1.2" opacity="0.55" />
          <line x1="68" y1="72" x2="344" y2="72" stroke="#5e3d20" stroke-width="1.2" opacity="0.55" />
          <line x1="68" y1="88" x2="344" y2="88" stroke="#5e3d20" stroke-width="1.2" opacity="0.55" />
          <line x1="74" y1="102" x2="322" y2="102" stroke="#5e3d20" stroke-width="1.2" opacity="0.55" />
          <!-- Amurada interna (borda de madeira) -->
          <path d="M86 47 L262 47 Q316 49 348 80 Q316 111 262 113 L86 113 Q71 113 71 80 Q71 47 86 47 Z" fill="none" stroke="#b38352" stroke-width="1.2" opacity="0.45" />
          ${shipProps}
          ${navN}${navS}${navO}${navL}
          ${bossRing}
          ${nightTint}
          ${weatherOverlay}
          ${torchHaloShip}
          <circle cx="210" cy="80" r="8" fill="#ffe29a" stroke="#2b1e16" stroke-width="2" />
          <text x="16" y="20" fill="#fff7e6" font-family="Georgia, serif" font-size="11" style="text-shadow:0 1px 2px #000">${cell.roomTitle || 'Navio'}</text>
          <text x="404" y="20" text-anchor="end" fill="#fff7e6" font-family="Georgia, serif" font-size="11">${weather.label} • ${stageTag}</text>
        </svg>
      `;
      return;
    }

    // Biomas A CÉU ABERTO (Estrada, Floresta, Pântano, Deserto, Cemitério) — sem paredes fechadas de dungeon!
    const openAirPalettes = {
      estrada: { bg: '#5a6e43', path: '#c2a472', decor: '#3c5229', accent: '#f7d68b', label: '☀ Estrada Aberta' },
      floresta: { bg: '#203824', path: '#5c4b37', decor: '#142617', accent: '#a8e6bd', label: '🌿 Mata Fechada' },
      pantano: { bg: '#243b36', path: '#6e5840', decor: '#172925', accent: '#8fd4be', label: '🌫 Pântano' },
      navio: { bg: '#1b3a54', path: '#8c6239', decor: '#2d5c82', accent: '#ffe29a', label: '⛵ Alto-Mar (Navio)' },
      deserto: { bg: '#bfa065', path: '#e0c792', decor: '#9c7c44', accent: '#fff2cc', label: '☀ Deserto de Sal' },
      cemiterio: { bg: '#21252e', path: '#4a4e59', decor: '#6b7282', accent: '#c9d6f2', label: '🪦 Cemitério Enevoado' }
    };

    if (openAirPalettes[biome]) {
      const op = openAirPalettes[biome];
      const pathN = cell.exits.N ? `<rect x="190" y="0" width="40" height="78" fill="${op.path}" />` : '';
      const pathS = cell.exits.S ? `<rect x="190" y="78" width="40" height="77" fill="${op.path}" />` : '';
      const pathO = cell.exits.O ? `<rect x="0" y="60" width="210" height="36" fill="${op.path}" />` : '';
      const pathL = cell.exits.L ? `<rect x="210" y="60" width="210" height="36" fill="${op.path}" />` : '';

      const decorShapes = biome === 'floresta'
        ? `<circle cx="52" cy="36" r="22" fill="${op.decor}" /><circle cx="365" cy="38" r="24" fill="${op.decor}" /><circle cx="64" cy="126" r="20" fill="${op.decor}" /><circle cx="352" cy="124" r="22" fill="${op.decor}" />`
        : (biome === 'pantano'
          ? `<ellipse cx="68" cy="40" rx="34" ry="14" fill="#3a6156" opacity="0.65" /><ellipse cx="348" cy="118" rx="38" ry="15" fill="#3a6156" opacity="0.65" />`
          : (biome === 'navio'
            ? `<path d="M16 36 Q48 24 80 36 T144 36" fill="none" stroke="${op.decor}" stroke-width="3" opacity="0.7" /><path d="M276 126 Q308 114 340 126 T404 126" fill="none" stroke="${op.decor}" stroke-width="3" opacity="0.7" /><rect x="112" y="34" width="196" height="88" rx="28" fill="${op.path}" stroke="#52351c" stroke-width="4" />`
            : (biome === 'cemiterio'
              ? `<rect x="52" y="24" width="18" height="24" rx="8" fill="${op.decor}" /><rect x="92" y="30" width="16" height="20" rx="7" fill="${op.decor}" opacity="0.8" /><rect x="336" y="104" width="18" height="24" rx="8" fill="${op.decor}" /><rect x="302" y="110" width="16" height="20" rx="7" fill="${op.decor}" opacity="0.8" /><circle cx="378" cy="28" r="10" fill="#dfe8ff" opacity="0.35" />`
              : (biome === 'deserto'
                ? `<path d="M18 46 Q68 26 118 46" fill="none" stroke="${op.decor}" stroke-width="3" opacity="0.6" /><path d="M295 126 Q348 106 402 126" fill="none" stroke="${op.decor}" stroke-width="3" opacity="0.6" />`
                : `<circle cx="72" cy="38" r="10" fill="${op.decor}" opacity="0.7" /><circle cx="345" cy="120" r="12" fill="${op.decor}" opacity="0.7" />`))));

      const bossIcon = cell.type === 'boss' ? `<circle cx="210" cy="78" r="22" fill="rgba(143,42,42,0.28)" stroke="#8f2a2a" stroke-width="2" />` : '';
      const nightTint = (global.GameEngine.isNightTime && global.GameEngine.isNightTime())
        ? `<rect width="420" height="155" fill="#090c18" opacity="0.45" />`
        : '';
      const weather = global.GameEngine.getWeather ? global.GameEngine.getWeather() : { id: 'sol', label: '☀ Sol' };
      let weatherOverlay = '';
      if (weather.id === 'chuva' || weather.id === 'tempestade') {
        const dropCount = weather.id === 'tempestade' ? 28 : 16;
        let drops = '';
        for (let i = 0; i < dropCount; i++) {
          const rx = ((i * 37) % 400) + 10;
          const ry = ((i * 53) % 130) + 8;
          drops += `<line x1="${rx}" y1="${ry}" x2="${rx - 5}" y2="${ry + 13}" stroke="#cce6ff" stroke-width="1.3" opacity="0.55" />`;
        }
        const bolt = weather.id === 'tempestade'
          ? `<polyline points="328,8 316,38 326,38 312,68" fill="none" stroke="#fff6b8" stroke-width="2.5" opacity="0.85" />`
          : '';
        weatherOverlay = `<g>${drops}${bolt}</g>`;
      } else if (weather.id === 'nevoa') {
        weatherOverlay = `<rect width="420" height="155" fill="#d9e2ec" opacity="0.18" />`;
      } else if (weather.id === 'sol' || weather.id === 'calor') {
        if (!(global.GameEngine.isNightTime && global.GameEngine.isNightTime())) {
          weatherOverlay = `<circle cx="386" cy="30" r="14" fill="#ffe18c" opacity="${weather.id === 'calor' ? '0.65' : '0.4'}" />`;
        }
      }
      const torchHaloOpen = torchLit
        ? `<circle cx="210" cy="78" r="84" fill="url(#torchGlowOpen)" />`
        : '';

      els.roomSketch.innerHTML = `
        <svg viewBox="0 0 420 155" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="torchGlowOpen">
              <stop offset="0%" stop-color="#ffb85c" stop-opacity="0.38" />
              <stop offset="100%" stop-color="#ffb85c" stop-opacity="0" />
            </radialGradient>
          </defs>
          <rect width="420" height="155" fill="${op.bg}" />
          ${decorShapes}
          ${pathN}${pathS}${pathO}${pathL}
          <circle cx="210" cy="78" r="28" fill="${op.path}" />
          ${bossIcon}
          ${nightTint}
          ${weatherOverlay}
          ${torchHaloOpen}
          <circle cx="210" cy="78" r="8" fill="${op.accent}" stroke="#2b1e16" stroke-width="2" />
          <text x="16" y="20" fill="#fff7e6" font-family="Georgia, serif" font-size="11" style="text-shadow:0 1px 2px #000">${cell.roomTitle || 'Bioma'}</text>
          <text x="404" y="20" text-anchor="end" fill="#fff7e6" font-family="Georgia, serif" font-size="11">${weather.label} • ${op.label}</text>
        </svg>
      `;
      return;
    }

    // Paleta de acordo com o bioma
    const palettes = {
      caverna: { bg: '#261e19', floor: '#3b3027', wall: '#5e4b3c', accent: '#c9934c' },
      floresta: { bg: '#1a261c', floor: '#2b3d2b', wall: '#476342', accent: '#9bc487' },
      torre: { bg: '#1e1c29', floor: '#2f2c40', wall: '#575073', accent: '#b7a4e6' },
      forte: { bg: '#26211d', floor: '#3c342d', wall: '#6b5b4e', accent: '#d6a45c' },
      ruinas: { bg: '#2e2418', floor: '#4a3b27', wall: '#876d49', accent: '#e3be76' }
    };
    const pal = palettes[biome] || palettes.caverna;

    // Portas reais da sala atual (N, S, L, O)
    const doorN = cell.exits.N ? `<rect x="184" y="14" width="52" height="16" fill="${pal.floor}" />` : '';
    const doorS = cell.exits.S ? `<rect x="184" y="125" width="52" height="16" fill="${pal.floor}" />` : '';
    const doorO = cell.exits.O ? `<rect x="70" y="60" width="16" height="36" fill="${pal.floor}" />` : '';
    const doorL = cell.exits.L ? `<rect x="334" y="60" width="16" height="36" fill="${pal.floor}" />` : '';

    // Detalhe central conforme o tipo de sala
    let centerProp = '';
    if (cell.type === 'boss') {
      centerProp = `<circle cx="210" cy="78" r="22" fill="none" stroke="#c94a4a" stroke-width="2" stroke-dasharray="4 3" /><text x="210" y="84" text-anchor="middle" fill="#e87a7a" font-size="18">☠</text>`;
    } else if (cell.type === 'shrine') {
      centerProp = `<circle cx="210" cy="78" r="18" fill="rgba(94,163,118,0.22)" stroke="#7cc796" stroke-width="2" /><text x="210" y="83" text-anchor="middle" fill="#a8e6bd" font-size="15">✦</text>`;
    } else if (cell.type === 'merchant') {
      centerProp = `<rect x="196" y="66" width="28" height="22" rx="3" fill="#6b4b28" stroke="#e0b25c" stroke-width="1.5" /><text x="210" y="82" text-anchor="middle" fill="#f7d68b" font-size="13">◈</text>`;
    } else if (cell.type === 'echo') {
      centerProp = `<polygon points="210,58 226,78 210,98 194,78" fill="rgba(165,132,232,0.25)" stroke="#cbb5ff" stroke-width="1.5" />`;
    } else if (cell.type === 'trap') {
      centerProp = `<path d="M196 68 L224 88 M224 68 L196 88" stroke="#c96b5b" stroke-width="2" opacity="0.7" />`;
    }

    const torchHalo = torchLit
      ? `<circle cx="210" cy="78" r="88" fill="url(#torchGlow)" />`
      : '';

    els.roomSketch.innerHTML = `
      <svg viewBox="0 0 420 155" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="torchGlow">
            <stop offset="0%" stop-color="#ffb85c" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#ffb85c" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect width="420" height="155" fill="${pal.bg}" />
        <!-- Paredes e piso da sala -->
        <rect x="78" y="22" width="264" height="111" rx="6" fill="${pal.floor}" stroke="${pal.wall}" stroke-width="8" />
        ${doorN}${doorS}${doorO}${doorL}
        <!-- Detalhes sutis de piso -->
        <line x1="120" y1="45" x2="155" y2="45" stroke="${pal.wall}" stroke-opacity="0.35" />
        <line x1="270" y1="112" x2="310" y2="112" stroke="${pal.wall}" stroke-opacity="0.35" />
        ${torchHalo}
        ${centerProp}
        <!-- Marcador do aventureiro -->
        <circle cx="210" cy="78" r="7" fill="${pal.accent}" stroke="#fff5dc" stroke-width="2" />
        <!-- Rótulos sutis -->
        <text x="16" y="22" fill="#cbb79b" font-family="Georgia, serif" font-size="11">${cell.roomTitle || 'Sala'}</text>
        <text x="404" y="22" text-anchor="end" fill="#cbb79b" font-family="Georgia, serif" font-size="11">${torchLit ? '🔥 Tocha Acesa' : (st.theme && st.theme.isDark ? '🌑 Escuro' : '☀ Visível')}</text>
      </svg>
    `;
  }

  function renderSheet() {
    const st = global.GameEngine.state;
    const char = st.character;

    if (!char || st.mode === 'ordinary') {
      els.sheetName.textContent = char ? `${char.name} ${char.surname}` : 'Cidadão Comum';
      els.sheetSubtitle.textContent = st.ordinaryState ? `${st.ordinaryState.lifeTag} • Nível 0` : 'Nível 0 • Plebeu';
      els.sheetGen.textContent = char ? `Ger. ${char.generation || 1}` : 'Em Paz';
      els.statHp.textContent = char ? `${char.hp} / ${char.maxHp}` : '6 / 6';
      els.hpBar.style.width = '100%';
      els.statAc.textContent = '10';
      els.statBab.textContent = '+0';
      els.statGold.textContent = `${char ? char.gold : 0} PO`;
      els.statLevel.textContent = '0';
      els.statXpText.textContent = 'Vida Comum';
      els.xpBar.style.width = char ? `${Math.min(100, ((char.age || 18) / (char.maxAge || 72)) * 100)}%` : '25%';
      els.abilitiesGrid.innerHTML = `<div class="ab-box"><span class="ab-name">IDADE</span><span class="ab-mod">${char ? char.age : 18}</span><span class="ab-score">/${char ? char.maxAge : 72}</span></div>`;
      els.savesGrid.innerHTML = '';
      els.resourcesBox.innerHTML = `
        <div>⏳ Idade: <strong>${char ? char.age : 18} / ${char ? char.maxAge : 72} anos</strong></div>
        <div>⚒ Ofício: <strong>${st.ordinaryState ? st.ordinaryState.lifeTag : 'Cidadão'}</strong></div>
        <div>⚔ Arma: <strong>${char && char.equippedWeapon ? char.equippedWeapon.name : 'Mãos Nuas'}</strong></div>
        <div>🍖 Rações: <strong>${char ? char.rations : 0}</strong> • 🔥 Tochas: <strong>${char ? char.torches : 0}</strong></div>
        <div class="muted small">A vida segue ano a ano até a morte — ou até você entrar na Taverna!</div>
      `;
      const dOrd = char ? global.DnD35.getDerivedStats(char) : null;
      els.skillsList.innerHTML = dOrd
        ? Object.values(global.DnD35.SKILLS).map(sk => `
            <div class="skill-item">
              <span>${sk.name}</span>
              <strong>${global.DnD35.formatMod(dOrd.skills[sk.id])}</strong>
            </div>
          `).join('')
        : '';
      if (els.mobileHud) {
        els.mobileHud.innerHTML = `
          <span><strong>${char ? char.name : 'Cidadão'}</strong></span>
          <span>⏳ ${char ? char.age : 18}a</span>
          <span>💰 ${char ? char.gold : 0} PO</span>
          <span>⚒ ${st.ordinaryState ? st.ordinaryState.lifeTag : 'Vila'}</span>
        `;
      }
      return;
    }

    const d = global.DnD35.getDerivedStats(char);
    els.sheetName.textContent = `${char.name} ${char.surname}`;
    const classSummary = global.DnD35.formatPrestigeSummary ? global.DnD35.formatPrestigeSummary(char) : d.cls.name;
    els.sheetSubtitle.textContent = `${d.race.name} • ${classSummary}`;
    els.sheetGen.textContent = `Ger. ${char.generation || 1}`;

    const hpPct = Math.max(0, Math.min(100, (char.hp / char.maxHp) * 100));
    els.statHp.textContent = `${Math.max(0, char.hp)} / ${char.maxHp}`;
    els.hpBar.style.width = `${hpPct}%`;

    els.statAc.textContent = `${d.ac}`;
    els.statBab.textContent = global.DnD35.formatMod(d.bab);
    els.statGold.textContent = `${char.gold} PO`;

    els.statLevel.textContent = `${char.level}`;
    if (char.level >= 30) {
      els.statXpText.textContent = 'NÍVEL MÁXIMO (NJ 30)';
      els.xpBar.style.width = '100%';
    } else {
      els.statXpText.textContent = `${char.xp} / ${d.nextLevelXp} XP`;
      els.xpBar.style.width = `${Math.min(100, (char.xp / d.nextLevelXp) * 100)}%`;
    }

    els.abilitiesGrid.innerHTML = global.DnD35.ABILITIES.map(ab => `
      <div class="ab-box">
        <span class="ab-name">${ab.abbr}</span>
        <span class="ab-mod">${global.DnD35.formatMod(d.mods[ab.key])}</span>
        <span class="ab-score">${char.abilities[ab.key]}</span>
      </div>
    `).join('');

    els.savesGrid.innerHTML = `
      <div class="save-pill">Fortitude<strong>${global.DnD35.formatMod(d.fort)}</strong></div>
      <div class="save-pill">Reflexos<strong>${global.DnD35.formatMod(d.ref)}</strong></div>
      <div class="save-pill">Vontade<strong>${global.DnD35.formatMod(d.will)}</strong></div>
    `;

    const isCaster = global.DnD35.isSpellcaster(char.classId);
    const availSpells = isCaster ? global.DnD35.getAvailableSpells(char) : [];
    const prepNames = (char.preparedSpells || []).map(id => {
      const s = availSpells.find(x => x.id === id);
      return s ? s.name : id;
    });

    const hungerVal = char.hunger ?? 85;
    const energyVal = char.energy ?? 90;

    const totalPots = global.GameEngine.getTotalPotions ? global.GameEngine.getTotalPotions(char) : (char.potions || 0);
    const maxPots = global.GameEngine.getMaxPotions ? global.GameEngine.getMaxPotions(char) : 10;
    const potParts = [];
    if ((char.potions || 0) > 0) potParts.push(`${char.potions} Leve`);
    const pPlus = (char.stats && char.stats.potionsPlus) || {};
    if ((pPlus.moderada || 0) > 0) potParts.push(`${pPlus.moderada} Moderada`);
    if ((pPlus.grave || 0) > 0) potParts.push(`${pPlus.grave} Grave`);
    if ((pPlus.critica || 0) > 0) potParts.push(`${pPlus.critica} Crítica`);
    const potLabel = potParts.length ? `${totalPots}/${maxPots} (${potParts.join(', ')})` : `0/${maxPots}`;

    els.resourcesBox.innerHTML = `
      <div>⏳ Idade: <strong>${char.age || 18} / ${char.maxAge || 75} anos</strong></div>
      <div>🍖 Saciedade: <strong style="color:${hungerVal <= 20 ? '#8f2a2a' : 'inherit'}">${hungerVal}%</strong> • Rações: <strong>${char.rations || 0}</strong></div>
      <div>⛺ Descanso: <strong style="color:${energyVal <= 20 ? '#8f2a2a' : 'inherit'}">${energyVal}%</strong></div>
      <div>🔥 Tochas: <strong>${char.torches || 0}</strong>${char.torchLit && char.torchTurns > 0 ? ` <span style="color:#a85c14;">(Acesa: ${char.torchTurns}t)</span>` : ''}</div>
      ${char.disease ? `<div style="color:#8f2a2a;">☣ Doença: <strong>${char.disease.name}</strong></div>` : ''}
      <div>🧪 Poções: <strong>${potLabel}</strong></div>
      ${isCaster
        ? `<div>📖 Magias (${prepNames.length}/${d.maxSpellSlots}): <strong>${prepNames.length ? prepNames.join(', ') : 'Nenhuma (descanse)'}</strong></div>`
        : `<div>✦ ${d.cls.specialName}: <strong>${char.specialUses}/${char.maxSpecialUses}</strong></div>`
      }
      <div>⚔ Arma: <strong>${d.weapon.name}</strong>${d.weapon.enchant && global.DnD35.WEAPON_ENCHANTS && global.DnD35.WEAPON_ENCHANTS[d.weapon.enchant] ? ` <span class="enchant-tag">✦ ${global.DnD35.WEAPON_ENCHANTS[d.weapon.enchant].label}</span>` : ''} (1d${d.weapon.die}, ${global.DnD35.formatMod(d.attackBonus)} atk)</div>
      <div>🛡 Proteção: <strong>${d.armor.name}</strong>${d.armor.enchant && global.DnD35.ARMOR_ENCHANTS && global.DnD35.ARMOR_ENCHANTS[d.armor.enchant] ? ` <span class="enchant-tag">✦ ${global.DnD35.ARMOR_ENCHANTS[d.armor.enchant].label}</span>` : ''} (+${d.armor.acBonus} CA)</div>
      ${(char.stats && char.stats.tactics && (char.stats.tactics.smoke > 0 || char.stats.tactics.fury > 0)) ? `<div>🎒 Táticos: <strong>${char.stats.tactics.smoke || 0} Fumaça • ${char.stats.tactics.fury || 0} Fúria</strong></div>` : ''}
      ${char.relic ? `<div>👑 Relíquia: <strong>${char.relic.name}</strong></div>` : ''}
      ${char.heritageNote ? `<div class="muted small">❖ ${char.heritageNote}</div>` : ''}
    `;

    els.skillsList.innerHTML = Object.values(global.DnD35.SKILLS).map(sk => `
      <div class="skill-item">
        <span>${sk.name}</span>
        <strong>${global.DnD35.formatMod(d.skills[sk.id])}</strong>
      </div>
    `).join('');

    if (els.mobileHud) {
      els.mobileHud.innerHTML = `
        <span><strong>${char.name}</strong> Nv.${char.level}</span>
        <span>❤ ${Math.max(0, char.hp)}/${char.maxHp}</span>
        <span>🛡 ${d.ac}</span>
        <span>💰 ${char.gold}</span>
        <span>🍖 ${hungerVal}%</span>
        <span>⛺ ${energyVal}%</span>
        <span>🔥 ${char.torches || 0}</span>
      `;
    }
  }

  function renderScene() {
    const st = global.GameEngine.state;
    const sc = st.currentScene;
    if (!sc) return;

    els.sceneBadge.textContent = sc.badge || 'Cena';
    els.sceneBadge.className = `pill pill-${sc.badgeType || 'story'}`;
    els.sceneTitle.textContent = sc.title;
    els.sceneNarrative.textContent = sc.narrative;
    els.sceneHint.textContent = sc.hint || '';
    narrateCurrentScene(false);

    // Atualiza o bloco "História até aqui" desenhado pelas escolhas
    const chronicle = st.storyChronicle || [];
    if (els.chronicleDetails && chronicle.length > 0) {
      els.chronicleDetails.classList.remove('hidden');
      els.chronicleSummary.textContent = `📜 História desenhada pelas suas escolhas (${chronicle.length} marco${chronicle.length > 1 ? 's' : ''})`;
      els.chronicleText.innerHTML = chronicle.map(line => `<p>• ${line}</p>`).join('');
    } else if (els.chronicleDetails) {
      els.chronicleDetails.classList.add('hidden');
    }

    if (st.map && st.mode !== 'ordinary' && st.mode !== 'village') {
      const p = st.map.playerPos;
      const tod = global.GameEngine.getTimeOfDay ? global.GameEngine.getTimeOfDay().label : '';
      const wLabel = global.GameEngine.getWeather ? global.GameEngine.getWeather().label : '';
      els.sceneCoords.textContent = `(${p.x + 1}, ${p.y + 1}) • Turno ${st.turnCount}${tod ? ' • ' + tod : ''}${wLabel ? ' • ' + wLabel : ''}`;
    } else if (st.mode === 'village') {
      const wLabel = global.GameEngine.getWeather ? global.GameEngine.getWeather().label : '☀ Sol';
      els.sceneCoords.textContent = `Vila de Pedralva • ${wLabel}`;
    } else {
      els.sceneCoords.textContent = 'Crônica Livre';
    }

    const enemiesList = (sc.enemies && sc.enemies.length) ? sc.enemies : (sc.monster ? [sc.monster] : []);
    if (enemiesList.length > 1) {
      els.monsterBox.classList.remove('hidden');
      const targetIdx = sc.targetEnemyIndex || 0;
      els.monsterBox.innerHTML = `
        <div class="enemies-grid">
          ${enemiesList.map((em, idx) => {
            const dead = em.hp <= 0;
            const isTarget = !dead && idx === targetIdx;
            const pct = Math.max(0, Math.min(100, (em.hp / Math.max(1, em.maxHp)) * 100));
            return `
              <button type="button" class="enemy-target-card ${isTarget ? 'is-target' : ''} ${dead ? 'is-dead' : ''}" data-enemy-idx="${idx}" ${dead ? 'disabled' : ''}>
                <div class="monster-top">
                  <strong>${escapeHtml(em.name)} ${isTarget ? '🎯' : (dead ? '☠' : '')}</strong>
                  <span>${dead ? 'Abatido' : `PV ${Math.max(0, em.hp)}/${em.maxHp} • CA ${em.ac}`}</span>
                </div>
                <div class="bar-track"><div class="bar-fill bar-danger" style="width:${pct}%"></div></div>
              </button>
            `;
          }).join('')}
        </div>
      `;
      els.monsterBox.querySelectorAll('.enemy-target-card:not(:disabled)').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-enemy-idx'), 10);
          if (global.Multiplayer && global.Multiplayer.state.active) {
            global.Multiplayer.sendAction({ type: 'select_combat_target', enemyIndex: idx });
          } else if (global.GameEngine.selectCombatTarget) {
            global.GameEngine.selectCombatTarget(idx);
            renderAll();
          }
        });
      });
    } else if (enemiesList.length === 1) {
      const m = enemiesList[0];
      els.monsterBox.classList.remove('hidden');
      const pct = Math.max(0, Math.min(100, (m.hp / Math.max(1, m.maxHp)) * 100));
      els.monsterBox.innerHTML = `
        <div class="monster-top">
          <strong id="monsterName">${escapeHtml(m.name)} (ND ${m.cr})</strong>
          <span id="monsterStats">PV ${Math.max(0, m.hp)}/${m.maxHp} • CA ${m.ac}</span>
        </div>
        <div class="bar-track"><div id="monsterHpBar" class="bar-fill bar-danger" style="width:${pct}%"></div></div>
      `;
    } else {
      els.monsterBox.classList.add('hidden');
    }

    const cardSuits = {
      combat: { icon: '⚔', label: 'Ação de Combate' },
      danger: { icon: '☠', label: 'Perigo' },
      skill: { icon: '🎲', label: 'Perícia' },
      safe: { icon: '⛺', label: 'Ação Segura' },
      heal: { icon: '✚', label: 'Vitalidade' },
      lineage: { icon: '❖', label: 'Arcano & Linhagem' },
      move: { icon: '🧭', label: 'Exploração' },
      backtrack: { icon: '↺', label: 'Retorno' },
      gold: { icon: '◈', label: 'Recurso' },
      story: { icon: '✒', label: 'Escolha' }
    };

    const mp = global.Multiplayer ? global.Multiplayer.state : null;
    const mpActive = Boolean(mp && mp.active);
    const isGroupCombat = Boolean(mpActive && st.mode === 'combat' && st.combat && st.combat.activeTurnPeerId);
    const isMyCombatTurn = Boolean(isGroupCombat && st.combat.activeTurnPeerId === mp.myPeerId);
    const waitingCombatTurn = Boolean(isGroupCombat && !isMyCombatTurn);

    // Atualiza a Régua de Prendedores de Roupa (Iniciativa Real) em TODOS os combates (Solo e Grupo!)
    const inCombatWithInit = Boolean(st.mode === 'combat' && st.combat && st.combat.initiativeQueue && st.combat.initiativeQueue.length);
    if (els.combatTurnBanner) {
      if (inCombatWithInit) {
        const c = st.combat;
        const activeEntry = c.initiativeQueue[c.initCursor || 0];
        let activeName = st.character ? st.character.name : 'Você';
        if (isGroupCombat) {
          const activeMember = mp.party.find(p => p.peerId === c.activeTurnPeerId);
          if (activeMember) activeName = activeMember.character.name;
        } else if (activeEntry && activeEntry.name) {
          activeName = activeEntry.name;
        }

        const queueHtml = c.initiativeQueue.map((entry, idx) => {
          const isEnemy = entry.kind === 'enemy';
          const enemyObj = isEnemy && c.enemies ? c.enemies[entry.enemyIndex] : null;
          const isDead = isEnemy && enemyObj && enemyObj.hp <= 0;
          const isNow = isGroupCombat
            ? (!isEnemy && entry.id === c.activeTurnPeerId)
            : (idx === (c.initCursor || 0));
          const initTxt = `Init ${entry.initVal}`;
          const roleTxt = isDead ? 'Abatido' : (isNow ? `VEZ • ${initTxt}` : initTxt);
          const prefixIcon = isDead ? '✖ ' : (isEnemy ? '☠ ' : (isNow ? '⚔ ' : ''));
          return `
            <div class="clothespin ${isEnemy ? 'enemy' : ''} ${isNow ? 'now' : ''} ${isDead ? 'dead' : ''}" title="${isDead ? 'Inimigo abatido' : (isNow ? 'Turno atual' : 'Ordem de iniciativa')}">
              <span class="pin-spring" aria-hidden="true"></span>
              <span class="pin-name">${prefixIcon}${escapeHtml(entry.name)}</span>
              <span class="pin-role">${roleTxt}</span>
            </div>
          `;
        }).join('');

        const myTurnNow = !isGroupCombat || isMyCombatTurn;
        els.combatTurnBanner.classList.remove('hidden', 'is-my-turn', 'is-other-turn');
        els.combatTurnBanner.classList.add(myTurnNow ? 'is-my-turn' : 'is-other-turn');
        els.combatTurnBanner.innerHTML = `
          <div class="turn-headline">
            <span>${myTurnNow ? `⚔ É A SUA VEZ, ${escapeHtml(activeName.toUpperCase())}!` : `⏳ Turno de ${escapeHtml(activeName)}`}</span>
            <span class="small">Rodada ${c.round || 1}</span>
          </div>
          <div class="turn-queue">${queueHtml}</div>
        `;

        if (isGroupCombat) {
          if (isMyCombatTurn) {
            document.title = '⚔ SUA VEZ! — Crônicas do Absurdo';
            const turnKey = `${c.round}_${c.activeTurnPeerId}_${c.monster ? c.monster.hp : 0}`;
            if (turnKey !== lastTurnNotifiedKey) {
              lastTurnNotifiedKey = turnKey;
              playTurnChime();
            }
          } else {
            document.title = `⏳ Vez de ${activeName} — Crônicas do Absurdo`;
          }
        }
      } else {
        els.combatTurnBanner.classList.add('hidden');
        document.title = 'Crônicas do Absurdo — Cartas, Caminhos & Legado';
        lastTurnNotifiedKey = null;
      }
    }

    if (isMyCombatTurn) {
      els.choiceCards.classList.add('your-turn-hand');
    } else {
      els.choiceCards.classList.remove('your-turn-hand');
    }

    els.choiceCards.innerHTML = '';
    (sc.cards || []).forEach((card, index) => {
      const kind = card.kind || 'story';
      const suit = cardSuits[kind] || cardSuits.story;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choice-card kind-${kind}`;
      btn.style.animationDelay = `${index * 45}ms`;

      const isDisabled = Boolean(card.disabled || waitingCombatTurn);
      if (isDisabled) btn.disabled = true;

      // Calcula votos para esta carta no modo em grupo
      let voteHtml = '';
      if (mpActive && card.action && global.GameEngine.getActionVoteKey) {
        const key = global.GameEngine.getActionVoteKey(card.action);
        const voters = Object.entries(mp.votes || {})
          .filter(([, v]) => v.key === key)
          .map(([pid]) => {
            const m = mp.party.find(p => p.peerId === pid);
            return m ? m.character.name : '?';
          });
        if (voters.length > 0) {
          voteHtml = `<span class="vote-badge">🗳 ${voters.length} voto(s): ${voters.join(', ')}</span>`;
        }
      }

      const footLabel = waitingCombatTurn
        ? 'Aguarde seu turno'
        : (card.disabled ? 'Indisponível' : (mpActive && st.mode === 'playing' && card.action && ['move', 'event_choice', 'leave_event', 'camp_rest', 'start_next_oneshot'].includes(card.action.type) ? 'Votar Carta' : 'Jogar Carta'));

      btn.innerHTML = `
        <div class="playing-card-frame">
          <div class="playing-card-head">
            <span class="card-suit-pip" aria-hidden="true">${suit.icon}</span>
            <span class="card-tag">${card.tag || suit.label}</span>
          </div>
          <div class="playing-card-emblem" aria-hidden="true">
            <span class="emblem-ring">${suit.icon}</span>
          </div>
          <div class="playing-card-body">
            <span class="card-title">${card.title}</span>
            <span class="card-divider" aria-hidden="true">— ❖ —</span>
            <span class="card-desc">${card.desc || ''}</span>
            ${voteHtml}
          </div>
          <div class="playing-card-foot">
            <span class="card-foot-label">${footLabel}</span>
            <span class="card-suit-pip small-pip" aria-hidden="true">${suit.icon}</span>
          </div>
        </div>
      `;
      btn.addEventListener('click', () => handleCardAction(card.action));
      els.choiceCards.appendChild(btn);
    });
  }

  function handleCardAction(action) {
    if (!action) return;
    const eng = global.GameEngine;

    // Em sessão em grupo, roteia ações de jogo pelo Multiplayer (votação / turno / pessoal)
    const syncedTypes = [
      'move', 'event_choice', 'leave_event', 'combat_action', 'awaken_class', 'confirm_prestige',
      'toggle_torch', 'eat_ration', 'camp_rest', 'cure_disease_potion',
      'cast_explore_spell', 'prepare_spell_slot', 'finish_spell_prep',
      'use_potion', 'start_next_oneshot', 'village_activity',
      'start_campaign_chapter', 'start_side_contract', 'return_to_village_after_victory'
    ];
    if (global.Multiplayer && global.Multiplayer.state.active && syncedTypes.includes(action.type)) {
      global.Multiplayer.sendAction(action);
      return;
    }

    if (action.type === 'move') {
      eng.moveInDirection(action.dir);
      renderAll();
      if (window.innerWidth <= 780 && currentMobileTab !== 'scene') setMobileTab('scene');
    } else if (action.type === 'village_activity') {
      eng.resolveVillageActivity(action.activity);
      renderAll();
    } else if (action.type === 'start_campaign_chapter') {
      eng.startCampaignChapter();
      renderAll();
    } else if (action.type === 'start_side_contract') {
      eng.startOneShot(false);
      renderAll();
    } else if (action.type === 'return_to_village_after_victory') {
      eng.returnToVillageAfterVictory();
      renderAll();
    } else if (action.type === 'event_choice') {
      eng.resolveEventChoice(action);
      renderAll();
    } else if (action.type === 'leave_event') {
      eng.leaveEvent(action);
      renderAll();
    } else if (action.type === 'combat_action') {
      eng.resolveCombatAction(action.move, action.spellId);
      renderAll();
    } else if (action.type === 'awaken_class') {
      eng.confirmClassAwakening(action.classId, action.cell);
      renderAll();
    } else if (action.type === 'confirm_prestige') {
      eng.confirmPrestigeLevel(action.prestigeId, action.cell);
      renderAll();
    } else if (action.type === 'toggle_torch') {
      eng.toggleTorch();
      renderAll();
    } else if (action.type === 'eat_ration') {
      eng.eatRation();
      renderAll();
    } else if (action.type === 'camp_rest') {
      eng.campAndRest();
      renderAll();
    } else if (action.type === 'cure_disease_potion') {
      eng.cureDiseaseWithPotion();
      renderAll();
    } else if (action.type === 'cast_explore_spell') {
      eng.castExploreSpell(action.spellId);
      renderAll();
    } else if (action.type === 'prepare_spell_slot') {
      eng.prepareSpellSlot(action.spellId);
      renderAll();
    } else if (action.type === 'finish_spell_prep') {
      eng.finishSpellPrep();
      renderAll();
    } else if (action.type === 'use_potion') {
      eng.usePotionExplore();
      renderAll();
    } else if (action.type === 'start_next_oneshot') {
      eng.startOneShot(true);
      renderAll();
    } else if (action.type === 'download_prologue') {
      downloadMemberPrologue(action.memberId);
    } else if (action.type === 'open_heir_creation') {
      const char = eng.state.character;
      if (action.retired && char && char.status === 'alive') {
        const ok = confirm(`Deseja mesmo aposentar ${char.name} ${char.surname} e passar o manto para um herdeiro?`);
        if (!ok) return;
        char.status = 'retired';
        global.LineageSystem.upsertMember(eng.state.lineage, char);
      }
      openSetup({ isHeir: true, ancestorId: char ? char.id : null });
    } else if (action.type === 'start_ordinary_life') {
      const char = eng.state.character;
      if (char && char.status === 'alive' && eng.state.mode !== 'ordinary') {
        const ok = confirm(`Iniciar uma Vida Comum vai aposentar ${char.name} ${char.surname}. Deseja continuar?`);
        if (!ok) return;
      }
      eng.startOrdinaryLife();
      renderAll();
    } else if (action.type === 'ordinary_choice') {
      const res = eng.resolveOrdinaryChoice(action.choice);
      if (res && res.openSetup) {
        const latest = global.LineageSystem.getLatestAncestor(eng.state.lineage);
        openSetup(latest ? { isHeir: true, ancestorId: latest.id } : {});
      } else {
        renderAll();
      }
    } else if (action.type === 'return_to_setup') {
      const latest = global.LineageSystem.getLatestAncestor(eng.state.lineage);
      openSetup(latest ? { isHeir: true, ancestorId: latest.id } : {});
    }
  }

  function renderMap() {
    const st = global.GameEngine.state;
    els.mapGrid.innerHTML = '';

    if (st.mode === 'village') {
      const char = st.character;
      const order = (char && global.GameEngine.ensureCampaignOrder)
        ? global.GameEngine.ensureCampaignOrder(char)
        : global.StoryData.CAMPAIGN_CHAPTERS.map(c => c.id);
      const curIdx = (char && char.stats && char.stats.campaignChapter) || 0;
      const cycle = (char && char.stats && char.stats.campaignCycle) || 1;
      if (els.mapTitle) els.mapTitle.textContent = `Mapa-Múndi • Era ${cycle}`;
      els.mapGrid.classList.remove('large-map');
      els.mapGrid.style.gridTemplateColumns = '1fr';
      els.mapGrid.innerHTML = order.map((_, idx) => {
        const chap = global.GameEngine.getChapterByOrderIndex
          ? global.GameEngine.getChapterByOrderIndex(char, idx)
          : global.StoryData.CAMPAIGN_CHAPTERS[idx];
        const done = idx < curIdx;
        const active = idx === curIdx;
        const icon = done ? '✓' : (active ? '★' : '🔒');
        const bg = active ? 'rgba(215,171,94,0.28)' : (done ? 'rgba(45,98,69,0.22)' : 'rgba(255,255,255,0.04)');
        const color = active ? '#f7d68b' : (done ? '#a8e6bd' : '#9c8b78');
        return `<div style="padding:7px 9px;border-radius:6px;background:${bg};color:${color};font-size:0.78rem;display:flex;justify-content:space-between;align-items:center;border:1px solid rgba(197,173,133,0.25);">
          <span>${icon} ${chap.title}</span>
          <span style="font-size:0.68rem;text-transform:uppercase;opacity:0.85;">${chap.biome}</span>
        </div>`;
      }).join('');
      return;
    }

    if (!st.map || st.mode === 'ordinary') {
      if (els.mapTitle) els.mapTitle.textContent = 'Mapa';
      els.mapGrid.classList.remove('large-map');
      els.mapGrid.style.gridTemplateColumns = '1fr';
      els.mapGrid.innerHTML = '<div style="padding:24px;text-align:center;color:#9aa3b8;font-size:0.84rem;">No Modo Vida Comum não há masmorra — apenas suas escolhas de vida.</div>';
      return;
    }

    const size = st.map.size;
    const dark = global.GameEngine.isInDarkness();
    if (els.mapTitle) els.mapTitle.textContent = `Mapa ${size}x${size}${dark ? ' • 🌑 Escuro' : ''}`;

    if (size > 5) {
      const cellPx = size >= 20 ? 28 : 32;
      els.mapGrid.classList.add('large-map');
      els.mapGrid.style.gridTemplateColumns = `repeat(${size}, ${cellPx}px)`;
    } else {
      els.mapGrid.classList.remove('large-map');
      els.mapGrid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    }

    const canWalk = st.mode === 'playing' && (!st.currentScene || !st.currentScene.locked);
    const { x: px, y: py } = st.map.playerPos;
    let currentEl = null;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const cell = st.map.grid[y][x];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'map-cell';

        const isCurrent = x === px && y === py;
        const adjDir = canWalk ? global.MapEngine.getAdjacentDirection(st.map, x, y) : null;

        if (dark && !isCurrent) {
          // No escuro sem tocha: não enxerga salas vizinhas nem caminhos!
          btn.classList.add('pitch-dark');
          btn.textContent = '';
          btn.title = adjDir ? 'Escuro — clique para tatear nesta direção' : 'Escuridão total (acenda uma tocha)';
          if (adjDir) {
            btn.classList.add('clickable');
            btn.addEventListener('click', () => {
              handleCardAction({ type: 'move', dir: adjDir });
            });
          }
        } else if (!cell.seen && !cell.visited) {
          btn.classList.add('fog');
          btn.textContent = '·';
          btn.title = 'Sala desconhecida';
        } else {
          // Aplica portas visíveis apenas se não estiver no escuro
          if (!dark && (cell.visited || isCurrent)) {
            if (cell.exits.N) btn.classList.add('exit-N');
            if (cell.exits.S) btn.classList.add('exit-S');
            if (cell.exits.L) btn.classList.add('exit-L');
            if (cell.exits.O) btn.classList.add('exit-O');
          }

          if (isCurrent) {
            btn.classList.add('current');
            btn.textContent = dark ? '🌑' : '★';
            btn.title = dark ? 'Você está no escuro — acenda uma tocha!' : `Você está aqui: ${cell.roomTitle || 'Sala'}`;
            currentEl = btn;
          } else if (cell.visited) {
            btn.classList.add('visited');
            btn.textContent = getRoomSymbol(cell);
            btn.title = `${cell.roomTitle || 'Visitada'}${adjDir ? ' (clique para voltar)' : ''}`;
          } else {
            btn.classList.add('seen');
            btn.textContent = cell.type === 'boss' ? '☠' : '?';
            btn.title = cell.type === 'boss' ? 'Presságio do Chefe Final (clique para entrar)' : 'Sala adjacente desconhecida (clique para explorar)';
          }

          if (cell.type === 'boss') {
            btn.classList.add('boss-room');
          }

          if (adjDir) {
            btn.classList.add('clickable');
            btn.addEventListener('click', () => {
              handleCardAction({ type: 'move', dir: adjDir });
            });
          }
        }

        els.mapGrid.appendChild(btn);
      }
    }

    // Trava e centraliza a câmera exatamente na sala do jogador (10x10 até 25x25)
    if (size > 5 && currentEl && els.mapViewport) {
      centerMapOnPlayer(false, currentEl);
    }
  }

  function centerMapOnPlayer(smooth, explicitEl) {
    if (!els.mapViewport) return;
    requestAnimationFrame(() => {
      const targetEl = explicitEl || els.mapGrid.querySelector('.map-cell.current');
      if (!targetEl || !els.mapViewport) return;
      const vpRect = els.mapViewport.getBoundingClientRect();
      if (vpRect.width <= 0 || vpRect.height <= 0) return;
      const elRect = targetEl.getBoundingClientRect();
      const targetLeft = els.mapViewport.scrollLeft + (elRect.left - vpRect.left) - (vpRect.width / 2) + (elRect.width / 2);
      const targetTop = els.mapViewport.scrollTop + (elRect.top - vpRect.top) - (vpRect.height / 2) + (elRect.height / 2);
      els.mapViewport.scrollTo({
        left: Math.max(0, targetLeft),
        top: Math.max(0, targetTop),
        behavior: smooth ? 'smooth' : 'auto'
      });
    });
  }

  function getRoomSymbol(cell) {
    if (cell.type === 'start') return '⌂';
    if (cell.type === 'boss') return '☠';
    if (cell.type === 'shrine') return '✦';
    if (cell.type === 'merchant') return '◈';
    if (cell.type === 'echo') return '❖';
    if (cell.cleared) return '✓';
    return '•';
  }

  function renderLog() {
    const logs = global.GameEngine.state.log;
    els.gameLog.innerHTML = logs.map(item => `
      <li class="log-${item.kind}">${item.text}</li>
    `).join('');
  }

  // ==================== MODAL ÁRVORE GENEALÓGICA ====================

  function openTreeModal() {
    const lineage = global.GameEngine.state.lineage;
    const gens = global.LineageSystem.buildGenerationsMap(lineage);

    els.treeFamilySubtitle.textContent = lineage.familyName
      ? `Casa ${lineage.familyName} • ${lineage.members.length} aventureiro(s) registrado(s)`
      : 'Nenhum membro registrado ainda — inicie sua primeira jornada!';

    if (global.LineageSystem.evaluateAchievements && global.GameEngine.state.character) {
      global.LineageSystem.evaluateAchievements(lineage, global.GameEngine.state.character);
    }
    const allAch = (global.LineageSystem.ACHIEVEMENTS) || [];
    const unlockedSet = new Set(Array.isArray(lineage.achievements) ? lineage.achievements : []);
    const achHtml = allAch.length ? `
      <div class="achievements-box">
        <div class="achievements-header">
          <h3>🏅 Conquistas &amp; Títulos da Linhagem</h3>
          <span class="small muted">${unlockedSet.size}/${allAch.length} desbloqueadas</span>
        </div>
        <div class="achievements-grid">
          ${allAch.map(a => {
            const ok = unlockedSet.has(a.id);
            return `<div class="ach-badge ${ok ? 'unlocked' : 'locked'}" title="${a.desc}">
              <span class="ach-icon">${a.icon}</span>
              <span class="ach-title">${a.title}</span>
            </div>`;
          }).join('')}
        </div>
      </div>` : '';

    if (!gens.length && (!lineage.ordinaryLives || !lineage.ordinaryLives.length)) {
      els.treeContainer.innerHTML = achHtml + '<p class="muted">Sua árvore genealógica começa assim que você criar o primeiro personagem.</p>';
    } else {
      let html = achHtml;
      gens.forEach((g, idx) => {
        if (idx > 0) {
          html += '<div class="tree-connector">↓ sucessão da linhagem ↓</div>';
        }
        html += `<div class="tree-generation">
          <div class="tree-gen-title">Geração ${g.generation}</div>
          <div class="tree-nodes">
            ${g.members.map(m => {
              const statusLabel = m.status === 'dead' ? '✝ Caído' : (m.status === 'retired' ? '★ Aposentado' : '● Ativo');
              return `
                <div class="tree-node status-${m.status}">
                  <div class="tree-node-top">
                    <h4>${m.name} ${m.surname}</h4>
                    <span class="small muted">${statusLabel}</span>
                  </div>
                  <p>${m.raceName} • ${m.className} Nv.${m.level} • ${m.relation}</p>
                  <p>One-Shots concluídos: <strong>${m.oneshotsCompleted || 0}</strong></p>
                  ${m.relic ? `<p>👑 Relíquia: <strong>${m.relic.name}</strong></p>` : ''}
                  ${m.causeOfDeath ? `<p style="color:#ff989e;">Queda: ${m.causeOfDeath}</p>` : ''}
                  ${m.deeds && m.deeds.length ? `<p class="small">Feitos: ${m.deeds.join(' • ')}</p>` : ''}
                  ${m.status === 'retired' ? `<div style="margin-top:8px;"><button type="button" class="btn btn-primary btn-sm btn-resume-retired" data-member-id="${m.id}">↺ Retomar Aventura</button></div>` : ''}
                  ${m.lifePrologue ? `<details class="prologue-details"><summary>📜 Ler Prólogo de Vida</summary><p class="prologue-text">${m.lifePrologue}</p><button type="button" class="btn btn-secondary btn-sm btn-dl-prologue" data-member-id="${m.id}" style="margin-top:8px;">📄 Baixar Prólogo (.TXT)</button></details>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>`;
      });

      if (lineage.ordinaryLives && lineage.ordinaryLives.length) {
        html += `<div class="ordinary-archive">
          <h3>☀ Registros de Vidas Comuns</h3>
          <div class="tree-nodes">
            ${lineage.ordinaryLives.map(l => `
              <div class="tree-node status-alive">
                <div class="tree-node-top">
                  <h4>${l.profession}</h4>
                  <span class="small muted">${l.timestamp}</span>
                </div>
                <p>${l.ending}</p>
              </div>
            `).join('')}
          </div>
        </div>`;
      }

      els.treeContainer.innerHTML = html;

      // Liga botões de download de prólogo dentro da Árvore Genealógica
      els.treeContainer.querySelectorAll('.btn-resume-retired').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-member-id');
          if (global.GameEngine.resumeRetiredCharacter && global.GameEngine.resumeRetiredCharacter(id)) {
            closeTreeModal();
            renderAll();
          }
        });
      });

      els.treeContainer.querySelectorAll('.btn-dl-prologue').forEach(btn => {
        btn.addEventListener('click', () => {
          downloadMemberPrologue(btn.getAttribute('data-member-id'));
        });
      });
    }

    els.treeModal.classList.remove('hidden');
  }

  function downloadTextFile(filename, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadMemberPrologue(memberId) {
    const st = global.GameEngine.state;
    const member = (st.lineage && st.lineage.members || []).find(m => m.id === memberId) || st.character;
    if (!member) return;

    const chronicleLines = (st.character && st.character.id === member.id && st.storyChronicle && st.storyChronicle.length)
      ? '\n\n--- MARCOS DA HISTÓRIA ---\n' + st.storyChronicle.map((line, i) => `${i + 1}. ${line}`).join('\n')
      : '';

    const text = [
      '==================================================',
      `CRÔNICAS DO ABSURDO — PRÓLOGO DE VIDA`,
      '==================================================',
      `Nome: ${member.name} ${member.surname}`,
      `Geração: ${member.generation || 1}ª (${member.relation || 'Aventureiro'})`,
      `Raça / Vocação: ${member.raceName || member.raceId} • ${member.className || 'Sem Classe'} (Nível ${member.level || 0})`,
      member.causeOfDeath ? `Fim da Jornada: ${member.causeOfDeath}` : '',
      '',
      '--- PRÓLOGO ---',
      member.lifePrologue || 'História ainda em andamento.',
      chronicleLines,
      '',
      '=================================================='
    ].filter(line => line !== '').join('\n');

    const safeName = `${member.name}_${member.surname}`.replace(/[^a-zA-Z0-9_-]/g, '_');
    downloadTextFile(`Prologo_${safeName}.txt`, text);
  }

  function closeTreeModal() {
    els.treeModal.classList.add('hidden');
  }

  // ==================== MODAL BESTIÁRIO & CODEX DE MONSTROS ====================

  const BESTIARY_BIOME_LABELS = {
    todos: 'Todos',
    estrada: 'Estrada',
    floresta: 'Floresta',
    pantano: 'Pântano',
    navio: 'Navio',
    deserto: 'Deserto',
    cemiterio: 'Cemitério',
    caverna: 'Caverna',
    torre: 'Torre',
    forte: 'Forte'
  };

  function openBestiaryModal(biomeFilter) {
    if (!els.bestiaryModal) return;
    const filterKey = biomeFilter || 'todos';
    const lineage = global.GameEngine.state.lineage || {};
    const bestiary = (lineage.bestiary && typeof lineage.bestiary === 'object') ? lineage.bestiary : {};
    const monsters = (global.DnD35 && global.DnD35.MONSTERS) ? global.DnD35.MONSTERS : [];

    let discoveredCount = 0;
    let totalKills = 0;
    monsters.forEach(m => {
      const entry = bestiary[m.id];
      if (entry && entry.seen > 0) {
        discoveredCount += 1;
        totalKills += (entry.defeated || 0);
      }
    });

    if (els.bestiarySubtitle) {
      els.bestiarySubtitle.textContent = `${discoveredCount} / ${monsters.length} criaturas descobertas • ${totalKills} abates totais`;
    }

    if (els.bestiaryFilters) {
      els.bestiaryFilters.innerHTML = Object.keys(BESTIARY_BIOME_LABELS).map(key => {
        const active = key === filterKey ? ' active' : '';
        return `<button type="button" class="bestiary-filter-btn${active}" data-biome="${key}">${BESTIARY_BIOME_LABELS[key]}</button>`;
      }).join('');
      els.bestiaryFilters.querySelectorAll('.bestiary-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => openBestiaryModal(btn.getAttribute('data-biome')));
      });
    }

    if (els.bestiaryGrid) {
      const filtered = filterKey === 'todos'
        ? monsters
        : monsters.filter(m => Array.isArray(m.biomes) && m.biomes.includes(filterKey));

      const sorted = filtered.slice().sort((a, b) => (a.cr - b.cr) || a.name.localeCompare(b.name, 'pt-BR'));

      els.bestiaryGrid.innerHTML = sorted.map(m => {
        const entry = bestiary[m.id];
        const discovered = Boolean(entry && entry.seen > 0);
        const biomeText = (m.biomes || []).map(b => BESTIARY_BIOME_LABELS[b] || b).join(', ');
        if (discovered) {
          const art = MONSTER_ART_MAP[m.id] || '';
          const artHtml = art
            ? `<img class="bestiary-art" src="${art}" alt="${m.name}" loading="lazy" />`
            : `<div class="bestiary-silhouette">?</div>`;
          return `
            <article class="bestiary-card discovered">
              ${artHtml}
              <div class="bestiary-body">
                <div class="bestiary-top">
                  <h4>${m.name}</h4>
                  <span class="bestiary-cr">ND ${m.cr}</span>
                </div>
                <div class="bestiary-stats">PV ${m.hp} • CA ${m.ac} • Atk +${m.atk}</div>
                <p class="bestiary-biomes">🗺 ${biomeText}</p>
                <p class="bestiary-desc">${m.desc || ''}</p>
                <div class="bestiary-counts">Encontrado ${entry.seen}x • Derrotado ${entry.defeated || 0}x</div>
              </div>
            </article>`;
        }
        return `
          <article class="bestiary-card locked">
            <div class="bestiary-silhouette">?</div>
            <div class="bestiary-body">
              <div class="bestiary-top">
                <h4>Criatura Desconhecida</h4>
                <span class="bestiary-cr">ND ${m.cr}</span>
              </div>
              <p class="bestiary-biomes">Habita: ${biomeText}</p>
              <div class="bestiary-counts muted">Enfrente-a para registrar no codex</div>
            </div>
          </article>`;
      }).join('');
    }

    els.bestiaryModal.classList.remove('hidden');
  }

  function closeBestiaryModal() {
    if (els.bestiaryModal) els.bestiaryModal.classList.add('hidden');
  }

  // ==================== CONTA & SINCRONIZAÇÃO NA NUVEM (FIREBASE AUTH) ====================

  let authMode = 'login';

  function setAuthMode(mode) {
    authMode = mode === 'register' ? 'register' : 'login';
    const isReg = authMode === 'register';
    if (els.tabAuthLogin) {
      els.tabAuthLogin.classList.toggle('active', !isReg);
      els.tabAuthLogin.setAttribute('aria-selected', String(!isReg));
    }
    if (els.tabAuthRegister) {
      els.tabAuthRegister.classList.toggle('active', isReg);
      els.tabAuthRegister.setAttribute('aria-selected', String(isReg));
    }
    if (els.authNameField) els.authNameField.classList.toggle('hidden', !isReg);
    if (els.btnResetPassword) els.btnResetPassword.classList.toggle('hidden', isReg);
    if (els.btnEmailLogin) els.btnEmailLogin.textContent = isReg ? '✦ Criar Conta na Guilda' : 'Entrar na Guilda';
    if (els.authPassword) els.authPassword.setAttribute('autocomplete', isReg ? 'new-password' : 'current-password');
    if (els.authMessage) { els.authMessage.classList.add('hidden'); els.authMessage.textContent = ''; }
  }

  function openAccountModal() {
    if (!els.accountModal) return;
    setAuthMode('login');
    if (els.authMessage) { els.authMessage.classList.add('hidden'); els.authMessage.textContent = ''; }
    if (els.authMessageIn) { els.authMessageIn.classList.add('hidden'); els.authMessageIn.textContent = ''; }
    const user = global.FirebaseClient && global.FirebaseClient.getCurrentUser ? global.FirebaseClient.getCurrentUser() : null;
    updateAccountUI(user);
    els.accountModal.classList.remove('hidden');
  }

  function closeAccountModal() {
    if (els.accountModal) els.accountModal.classList.add('hidden');
  }

  function showAuthMsg(targetEl, text, type) {
    if (!targetEl) return;
    targetEl.textContent = text;
    targetEl.classList.remove('hidden', 'is-error', 'is-success');
    targetEl.classList.add(type === 'success' ? 'is-success' : 'is-error');
  }

  function translateAuthError(err) {
    const code = (err && err.code) || '';
    if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') return 'E-mail ou senha incorretos.';
    if (code === 'auth/user-not-found') return 'Nenhuma conta encontrada com este e-mail.';
    if (code === 'auth/email-already-in-use') return 'Este e-mail já está cadastrado. Clique em "Entrar".';
    if (code === 'auth/weak-password') return 'A senha precisa ter pelo menos 6 caracteres.';
    if (code === 'auth/invalid-email') return 'Digite um endereço de e-mail válido.';
    if (code === 'auth/unauthorized-domain') return 'Domínio ainda não autorizado no Firebase Auth. Adicione mjrbarbosa.github.io em Authentication → Configurações → Domínios autorizados.';
    if (code === 'auth/file-protocol') return 'O login com Google exige abrir o jogo pelo link online (https://mjrbarbosa.github.io/cronicas-do-absurdo/), não como arquivo local.';
    if (code === 'auth/popup-closed-by-user') return 'Janela de login fechada antes de concluir.';
    return (err && err.message) || 'Não foi possível concluir a autenticação. Tente novamente.';
  }

  function updateAccountUI(user) {
    if (els.btnOpenAccount) {
      els.btnOpenAccount.innerHTML = '';
      if (user) {
        const first = (user.displayName || (user.email ? user.email.split('@')[0] : 'Conta')).split(' ')[0];
        const avatar = document.createElement('span');
        avatar.className = 'topbar-avatar';
        avatar.setAttribute('aria-hidden', 'true');
        if (user.photoURL) {
          const img = document.createElement('img');
          img.src = user.photoURL;
          img.alt = '';
          img.referrerPolicy = 'no-referrer';
          avatar.appendChild(img);
        } else {
          avatar.textContent = (first.charAt(0) || 'A').toUpperCase();
        }
        const label = document.createElement('span');
        label.className = 'account-btn-label';
        label.textContent = first;
        const dot = document.createElement('span');
        dot.className = 'topbar-sync-dot';
        dot.setAttribute('aria-hidden', 'true');
        els.btnOpenAccount.classList.add('is-connected');
        els.btnOpenAccount.appendChild(avatar);
        els.btnOpenAccount.appendChild(label);
        els.btnOpenAccount.appendChild(dot);
        els.btnOpenAccount.title = `Conectado como ${user.email || first}`;
      } else {
        els.btnOpenAccount.classList.remove('is-connected');
        els.btnOpenAccount.innerHTML = '<svg class="topbar-user-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M5 20c0-3.8 3.2-6.5 7-6.5s7 2.7 7 6.5"></path></svg><span class="account-btn-label">Entrar</span>';
        els.btnOpenAccount.title = 'Entrar para sincronizar seu save na nuvem';
      }
    }
    if (els.btnOpenAccountSettings) {
      els.btnOpenAccountSettings.textContent = user ? '☁ Conta Conectada' : '👤 Conta / Nuvem';
    }
    if (els.accountLoggedOut && els.accountLoggedIn) {
      els.accountLoggedOut.classList.toggle('hidden', Boolean(user));
      els.accountLoggedIn.classList.toggle('hidden', !user);
    }
    if (user) {
      const displayLabel = user.displayName || (user.email ? user.email.split('@')[0] : 'Aventureiro(a)');
      if (els.accountUserName) els.accountUserName.textContent = displayLabel;
      if (els.accountUserEmail) els.accountUserEmail.textContent = user.email || '';
      if (els.accountAvatarInitials) {
        const parts = String(displayLabel).trim().split(/\s+/).filter(Boolean);
        const initials = parts.length >= 2
          ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
          : String(displayLabel).slice(0, 2).toUpperCase();
        els.accountAvatarInitials.textContent = initials || 'AV';
      }
    }
  }

  async function applyCloudSaveAndReload(cloud) {
    if (!cloud || !cloud.exists || !cloud.lineageJson) return;
    localStorage.setItem('cronicas35_lineage_v1', cloud.lineageJson);
    if (cloud.activeRunJson) {
      localStorage.setItem('cronicas_absurdo_save_v1', cloud.activeRunJson);
    } else {
      localStorage.removeItem('cronicas_absurdo_save_v1');
    }
    window.location.reload();
  }

  async function handlePostLoginSync(user) {
    if (!user || !global.FirebaseClient) return;
    let alreadySyncedUid = null;
    try { alreadySyncedUid = sessionStorage.getItem('cronicas_cloud_synced_uid'); } catch (e) { /* noop */ }
    if (alreadySyncedUid === user.uid) return;
    try { sessionStorage.setItem('cronicas_cloud_synced_uid', user.uid); } catch (e) { /* noop */ }

    const localLin = (global.GameEngine && global.GameEngine.state && global.GameEngine.state.lineage) || { members: [] };
    const localCount = Array.isArray(localLin.members) ? localLin.members.length : 0;
    const cloud = await global.FirebaseClient.loadCloudProgress();

    if (cloud && cloud.exists) {
      const cloudCount = (cloud.lineage && Array.isArray(cloud.lineage.members)) ? cloud.lineage.members.length : 0;
      const cloudDate = cloud.updatedAt ? new Date(cloud.updatedAt).toLocaleString('pt-BR') : 'recente';
      if (localCount === 0 && cloudCount > 0) {
        await applyCloudSaveAndReload(cloud);
        return;
      }
      if (els.accountSyncStatus) {
        els.accountSyncStatus.textContent = `☁ Save encontrado na nuvem (${cloudCount} herói(s) • ${cloudDate})`;
      }
      if (cloudCount > localCount) {
        const ok = confirm(`Encontramos um save na sua conta na nuvem (${cloudCount} herói(s), atualizado em ${cloudDate}). Deseja restaurá-lo agora neste navegador?`);
        if (ok) {
          await applyCloudSaveAndReload(cloud);
        }
      }
    } else if (localCount > 0) {
      const res = await global.FirebaseClient.saveCloudProgress();
      if (res && res.ok && els.accountSyncStatus) {
        els.accountSyncStatus.textContent = `☁ Progresso salvo automaticamente na nuvem agora!`;
      }
    }
  }

  // ==================== EXPORTAR / IMPORTAR SAVE PORTÁTIL (.JSON) ====================

  function exportFullSave() {
    if (global.GameEngine && typeof global.GameEngine.saveActiveRun === 'function') {
      global.GameEngine.saveActiveRun();
    }
    const lineage = (global.GameEngine && global.GameEngine.state && global.GameEngine.state.lineage) || null;
    let activeRun = null;
    try {
      activeRun = JSON.parse(localStorage.getItem('cronicas_absurdo_save_v1') || 'null');
    } catch (e) {
      activeRun = null;
    }
    const payload = {
      format: 'cronicas_absurdo_backup_v1',
      exportedAt: new Date().toISOString(),
      lineage,
      activeRun
    };
    const rawFamily = (lineage && lineage.familyName) ? lineage.familyName : 'linhagem';
    const safeFamily = rawFamily.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'linhagem';
    downloadTextFile(`cronicas-save-${safeFamily}.json`, JSON.stringify(payload, null, 2));
  }

  function importFullSave(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || parsed.format !== 'cronicas_absurdo_backup_v1' || !parsed.lineage || !Array.isArray(parsed.lineage.members)) {
          alert('Arquivo de save inválido. Selecione um backup .json exportado pelo Crônicas do Absurdo.');
          return;
        }
        localStorage.setItem('cronicas35_lineage_v1', JSON.stringify(parsed.lineage));
        if (parsed.activeRun) {
          localStorage.setItem('cronicas_absurdo_save_v1', JSON.stringify(parsed.activeRun));
        } else {
          localStorage.removeItem('cronicas_absurdo_save_v1');
        }
        alert('Save importado com sucesso! A página será recarregada para retomar sua jornada.');
        window.location.reload();
      } catch (e) {
        alert('Não foi possível ler o arquivo de save. Verifique se o .json não está corrompido.');
      }
    };
    reader.readAsText(file);
  }

  // ==================== MODAL DE RANKING ====================

  async function openRankingModal() {
    els.rankingModal.classList.remove('hidden');
    els.rankDeathsList.innerHTML = '<li class="muted small">Carregando ranking...</li>';
    els.rankOrdinaryList.innerHTML = '<li class="muted small">Carregando ranking...</li>';

    if (global.FirebaseClient && global.FirebaseClient.fetchCommunityStats) {
      global.FirebaseClient.fetchCommunityStats().then(stats => {
        if (!stats) return;
        if (els.statOnlineNow) els.statOnlineNow.textContent = String(stats.onlineNow);
        if (els.statUniquePlayers) els.statUniquePlayers.textContent = String(stats.uniquePlayers);
        if (els.statGamesStarted) els.statGamesStarted.textContent = String(stats.totalGamesStarted);
      });
    }

    const list = await global.LineageSystem.fetchRanking(global.GameEngine.state.lineage);

    const byProgress = list
      .filter(item => item.bestHeroName || (item.bestLevel || 0) > 0 || (item.bestRooms || 0) > 0)
      .sort((a, b) =>
        ((b.bestLevel || 0) - (a.bestLevel || 0)) ||
        ((b.bestChapters || 0) - (a.bestChapters || 0)) ||
        ((b.bestRooms || 0) - (a.bestRooms || 0)) ||
        ((b.maxGeneration || 1) - (a.maxGeneration || 1))
      );

    const byOrdinary = list
      .filter(item => (item.ordinaryFamilySize || 0) > 0)
      .sort((a, b) => (b.ordinaryFamilySize - a.ordinaryFamilySize) || (b.totalMembers - a.totalMembers));

    const podiumRank = idx => (idx === 0 ? '🥇' : (idx === 1 ? '🥈' : (idx === 2 ? '🥉' : `#${idx + 1}`)));
    const podiumClass = idx => (idx === 0 ? 'top-1' : (idx === 1 ? 'top-2' : (idx === 2 ? 'top-3' : '')));

    if (!byProgress.length) {
      els.rankDeathsList.innerHTML = '<li class="muted small">Nenhum aventureiro registrado no Hall ainda.</li>';
    } else {
      els.rankDeathsList.innerHTML = byProgress.slice(0, 10).map((item, idx) => {
        const heroName = escapeHtml(item.bestHeroName || `Casa ${item.familyName}`);
        const heroClass = item.bestHeroClass ? escapeHtml(item.bestHeroClass) : 'Errante';
        const rooms = item.bestRooms || 1;
        const roomsLabel = `${rooms} ${rooms === 1 ? 'sala' : 'salas'}`;
        const chaps = item.bestChapters || 0;
        const chapBadge = chaps > 0 ? `<span class="rank-stat-pill">${chaps} cap.</span>` : '';
        const isAlive = item.bestKiller === 'Ainda vivo';
        const killerLabel = item.bestKiller
          ? (isAlive ? '❤ Ainda vivo em jornada' : `☠ Morto por: ${escapeHtml(item.bestKiller)}`)
          : (item.lastDeathCause ? `☠ ${escapeHtml(item.lastDeathCause)}` : '');
        return `
          <li class="ranking-item hero-card ${podiumClass(idx)}">
            <div class="ranking-top-row">
              <div class="ranking-hero-id">
                <span class="ranking-rank">${podiumRank(idx)}</span>
                <strong class="ranking-hero-name">${heroName}</strong>
              </div>
              <div class="ranking-badges">
                <span class="rank-lvl-pill">Nv. ${item.bestLevel || 0}</span>
                <span class="rank-stat-pill">${roomsLabel}</span>
                ${chapBadge}
              </div>
            </div>
            <div class="ranking-meta-row">
              <span>🌳 Linhagem <strong>${escapeHtml(item.familyName)}</strong> (Ger. ${item.bestGeneration || item.maxGeneration || 1})</span>
              <span class="rank-class-tag">${heroClass}</span>
            </div>
            ${killerLabel ? `<div class="ranking-cause ${isAlive ? 'alive' : 'dead'}">${killerLabel}</div>` : ''}
          </li>
        `;
      }).join('');
    }

    if (!byOrdinary.length) {
      els.rankOrdinaryList.innerHTML = '<li class="muted small">Nenhuma família nascida no modo Pessoa Normal ainda.</li>';
    } else {
      els.rankOrdinaryList.innerHTML = byOrdinary.slice(0, 10).map((item, idx) => {
        const count = item.ordinaryFamilySize || 0;
        const peopleLabel = `${count} ${count === 1 ? 'pessoa' : 'pessoas'}`;
        return `
          <li class="ranking-item family-card ${podiumClass(idx)}">
            <span class="ranking-rank">${podiumRank(idx)}</span>
            <div class="ranking-main">
              <strong>Casa ${escapeHtml(item.familyName)}</strong>
              <span class="muted small">Atualizado: ${escapeHtml(item.updatedAt || 'agora')}</span>
            </div>
            <span class="rank-family-pill">${peopleLabel}</span>
          </li>
        `;
      }).join('');
    }
  }

  function closeRankingModal() {
    els.rankingModal.classList.add('hidden');
  }

  // ==================== MODAL DE SESSÃO EM GRUPO ====================

  function openMpModal() {
    renderMultiplayerUI();
    els.mpModal.classList.remove('hidden');
  }

  function closeMpModal() {
    els.mpModal.classList.add('hidden');
  }

  function copyRoomCode() {
    const code = global.Multiplayer && global.Multiplayer.state.roomCode;
    if (!code) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    if (els.btnCopyRoomCode) {
      const old = els.btnCopyRoomCode.textContent;
      els.btnCopyRoomCode.textContent = '✓ Copiado!';
      setTimeout(() => { els.btnCopyRoomCode.textContent = old; }, 1400);
    }
  }

  function copyInviteLink() {
    const code = global.Multiplayer && global.Multiplayer.state.roomCode;
    if (!code) return;
    const baseUrl = window.location.href.split('?')[0];
    const inviteUrl = `${baseUrl}?sala=${encodeURIComponent(code)}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(inviteUrl).catch(() => {});
    }
    if (els.btnCopyInviteLink) {
      const old = els.btnCopyInviteLink.textContent;
      els.btnCopyInviteLink.textContent = '✓ Link Copiado!';
      setTimeout(() => { els.btnCopyInviteLink.textContent = old; }, 1600);
    }
  }

  // ==================== EVENTOS & ATALHOS ====================

  function bindEvents() {
    els.selectRace.addEventListener('change', updateRaceClassPreviews);
    els.inputName.addEventListener('input', updateSetupPreview);
    els.inputSurname.addEventListener('input', updateSetupPreview);

    els.btnRandName.addEventListener('click', () => {
      els.inputName.value = pickRandomName();
      updateSetupPreview();
    });
    els.btnRandSurname.addEventListener('click', () => {
      els.inputSurname.value = pickRandomSurname();
      updateSetupPreview();
    });

    els.charForm.addEventListener('submit', e => {
      e.preventDefault();
      if (setupContext.joinRoomCode && global.Multiplayer) {
        const guestChar = global.DnD35.createCharacter({
          name: els.inputName.value.trim() || pickRandomName(),
          surname: els.inputSurname.value.trim() || pickRandomSurname(),
          raceId: els.selectRace.value || 'humano'
        });
        global.GameEngine.state.character = guestChar;
        global.LineageSystem.upsertMember(global.GameEngine.state.lineage, guestChar);
        openMpModal();
        global.Multiplayer.joinSession(setupContext.joinRoomCode, guestChar);
        return;
      }

      if (global.Multiplayer && global.Multiplayer.state.active) {
        global.Multiplayer.disconnect();
      }
      if (global.GameEngine.clearActiveRun) {
        global.GameEngine.clearActiveRun();
      }

      global.GameEngine.startNewCharacter({
        name: els.inputName.value,
        surname: els.inputSurname.value,
        raceId: els.selectRace.value,
        isHeir: setupContext.isHeir,
        ancestorId: setupContext.ancestorId,
        relation: els.selectRelation.value
      });
      if (global.FirebaseClient && global.FirebaseClient.recordGameStarted) {
        global.FirebaseClient.recordGameStarted();
      }
      renderAll();
    });

    els.btnStartOrdinaryFromSetup.addEventListener('click', () => {
      if (global.Multiplayer && global.Multiplayer.state.active) {
        global.Multiplayer.disconnect();
      }
      if (global.GameEngine.clearActiveRun) {
        global.GameEngine.clearActiveRun();
      }
      global.GameEngine.startOrdinaryLife({
        name: els.inputName.value,
        surname: els.inputSurname.value,
        raceId: els.selectRace.value
      });
      renderAll();
    });

    if (els.btnOpenSettings) els.btnOpenSettings.addEventListener('click', openSettingsModal);
    if (els.btnCloseSettings) els.btnCloseSettings.addEventListener('click', closeSettingsModal);
    if (els.settingsBackdrop) els.settingsBackdrop.addEventListener('click', closeSettingsModal);

    els.btnOrdinaryLife.addEventListener('click', () => {
      const char = global.GameEngine.state.character;
      if (char && char.status === 'alive' && global.GameEngine.state.mode !== 'setup' && global.GameEngine.state.mode !== 'ordinary') {
        const ok = confirm(`Abrir o modo Vida Comum vai aposentar ${char.name} ${char.surname} (sua aventura atual). Deseja continuar?`);
        if (!ok) return;
      }
      closeSettingsModal();
      global.GameEngine.startOrdinaryLife();
      renderAll();
    });

    els.btnNewSetup.addEventListener('click', () => {
      closeSettingsModal();
      const latest = global.LineageSystem.getLatestAncestor(global.GameEngine.state.lineage);
      openSetup(latest && latest.status === 'dead' ? { isHeir: true, ancestorId: latest.id } : {});
    });

    if (els.btnToggleNarrator) {
      els.btnToggleNarrator.addEventListener('click', () => {
        narratorEnabled = !narratorEnabled;
        try { localStorage.setItem(NARRATOR_KEY, narratorEnabled ? 'on' : 'off'); } catch (e) { /* noop */ }
        updateNarratorButton();
        if (narratorEnabled) {
          narrateCurrentScene(true);
        } else {
          stopNarration();
        }
      });
    }

    if (els.btnReadScene) {
      els.btnReadScene.addEventListener('click', () => {
        const studioPlaying = Boolean(global.NarratorEngine && global.NarratorEngine.isPlaying());
        const synthPlaying = Boolean(window.speechSynthesis && window.speechSynthesis.speaking);
        if (studioPlaying || synthPlaying) {
          stopNarration();
        } else {
          narrateCurrentScene(true);
        }
      });
    }

    if (els.selectNarratorRate) {
      els.selectNarratorRate.addEventListener('change', () => {
        const val = parseFloat(els.selectNarratorRate.value);
        if (!isNaN(val)) {
          narratorRate = val;
          try { localStorage.setItem(NARRATOR_RATE_KEY, String(val)); } catch (e) { /* noop */ }
          if (global.NarratorEngine) {
            global.NarratorEngine.setRate(val);
          }
        }
      });
    }

    if (els.selectNarratorVoice) {
      els.selectNarratorVoice.addEventListener('change', () => {
        narratorVoiceName = els.selectNarratorVoice.value;
        try { localStorage.setItem(NARRATOR_VOICE_KEY, narratorVoiceName); } catch (e) { /* noop */ }
        if (global.NarratorEngine) {
          global.NarratorEngine.previewVoice(narratorVoiceName);
        }
      });
    }

    els.btnOpenMultiplayer.addEventListener('click', () => { closeSettingsModal(); openMpModal(); });
    els.btnCloseMp.addEventListener('click', closeMpModal);
    els.mpBackdrop.addEventListener('click', closeMpModal);

    els.btnCreateSession.addEventListener('click', () => {
      let hostChar = global.GameEngine.state.character;
      if (!hostChar || global.GameEngine.state.mode === 'setup') {
        hostChar = global.DnD35.createCharacter({
          name: (els.inputName && els.inputName.value.trim()) || pickRandomName(),
          surname: (els.inputSurname && els.inputSurname.value.trim()) || pickRandomSurname(),
          raceId: (els.selectRace && els.selectRace.value) || 'humano'
        });
      }
      global.Multiplayer.createSession(hostChar);
    });

    els.joinSessionForm.addEventListener('submit', e => {
      e.preventDefault();
      const raw = (els.inputRoomCode.value || '').trim().toUpperCase();
      if (!raw) return;
      const code = raw.startsWith('ABS-') ? raw : `ABS-${raw.replace(/^ABS/, '')}`;
      // Se ainda não tem personagem criado, leva para a tela principal de criação!
      if (!global.GameEngine.state.character || global.GameEngine.state.mode === 'setup') {
        closeMpModal();
        openSetup({ joinRoomCode: code });
        return;
      }
      global.Multiplayer.joinSession(code, global.GameEngine.state.character);
    });

    els.btnLeaveSession.addEventListener('click', () => {
      global.Multiplayer.disconnect();
      closeMpModal();
      renderAll();
    });

    els.btnCopyRoomCode.addEventListener('click', copyRoomCode);
    els.btnCopyRoomCodeModal.addEventListener('click', copyRoomCode);
    if (els.btnCopyInviteLink) els.btnCopyInviteLink.addEventListener('click', copyInviteLink);

    els.btnForceVote.addEventListener('click', () => {
      global.Multiplayer.sendAction({ type: 'force_vote' });
    });

    els.chatForm.addEventListener('submit', e => {
      e.preventDefault();
      const val = els.chatInput.value;
      if (val && val.trim()) {
        global.Multiplayer.sendChat(val);
        els.chatInput.value = '';
      }
    });

    if (els.tabBtnScene) els.tabBtnScene.addEventListener('click', () => setMobileTab('scene'));
    if (els.tabBtnMap) els.tabBtnMap.addEventListener('click', () => setMobileTab('map'));
    if (els.tabBtnSheet) els.tabBtnSheet.addEventListener('click', () => setMobileTab('sheet'));
    setMobileTab('scene');

    if (els.btnToggleMusic && global.MusicEngine) {
      els.btnToggleMusic.addEventListener('click', () => {
        const cur = global.MusicEngine.getStatus().enabled;
        global.MusicEngine.setEnabled(!cur);
        updateMusicControlsUI();
      });
    }
    if (els.rangeMusicVolume && global.MusicEngine) {
      els.rangeMusicVolume.addEventListener('input', () => {
        global.MusicEngine.setVolume(Number(els.rangeMusicVolume.value) / 100);
        updateMusicControlsUI();
      });
    }
    updateMusicControlsUI();

    if (els.btnToggleDiceOverlay) {
      els.btnToggleDiceOverlay.addEventListener('click', toggleDiceOverlayPref);
    }
    if (els.diceOverlay) {
      els.diceOverlay.addEventListener('click', closeDiceOverlay);
    }
    loadDiceOverlayPref();

    els.btnOpenRanking.addEventListener('click', () => { closeSettingsModal(); openRankingModal(); });
    els.btnCloseRanking.addEventListener('click', closeRankingModal);
    els.rankingBackdrop.addEventListener('click', closeRankingModal);

    els.btnOpenTree.addEventListener('click', () => { closeSettingsModal(); openTreeModal(); });
    els.btnCloseTree.addEventListener('click', closeTreeModal);
    els.treeBackdrop.addEventListener('click', closeTreeModal);

    // Conta & Save na Nuvem (Firebase Auth)
    if (els.btnOpenAccount) els.btnOpenAccount.addEventListener('click', openAccountModal);
    if (els.btnOpenAccountSettings) {
      els.btnOpenAccountSettings.addEventListener('click', () => { closeSettingsModal(); openAccountModal(); });
    }
    if (els.btnCloseAccount) els.btnCloseAccount.addEventListener('click', closeAccountModal);
    if (els.accountBackdrop) els.accountBackdrop.addEventListener('click', closeAccountModal);

    if (els.btnLoginGoogle) {
      els.btnLoginGoogle.addEventListener('click', async () => {
        try {
          if (els.authMessage) els.authMessage.classList.add('hidden');
          await global.FirebaseClient.signInWithGoogle();
        } catch (err) {
          showAuthMsg(els.authMessage, translateAuthError(err), 'error');
        }
      });
    }

    if (els.tabAuthLogin) els.tabAuthLogin.addEventListener('click', () => setAuthMode('login'));
    if (els.tabAuthRegister) els.tabAuthRegister.addEventListener('click', () => setAuthMode('register'));

    if (els.authEmailForm) {
      els.authEmailForm.addEventListener('submit', async e => {
        e.preventDefault();
        const email = els.authEmail ? els.authEmail.value.trim() : '';
        const pass = els.authPassword ? els.authPassword.value : '';
        if (authMode === 'register') {
          const name = els.authDisplayName ? els.authDisplayName.value.trim() : '';
          if (!email || pass.length < 6) {
            showAuthMsg(els.authMessage, 'Informe um e-mail válido e uma senha com no mínimo 6 caracteres.', 'error');
            return;
          }
          try {
            await global.FirebaseClient.registerWithEmail(email, pass, name);
            showAuthMsg(els.authMessageIn, 'Conta criada! Seu progresso agora é salvo na nuvem.', 'success');
          } catch (err) {
            showAuthMsg(els.authMessage, translateAuthError(err), 'error');
          }
          return;
        }
        try {
          await global.FirebaseClient.signInWithEmail(email, pass);
          showAuthMsg(els.authMessageIn, 'Login realizado com sucesso!', 'success');
        } catch (err) {
          showAuthMsg(els.authMessage, translateAuthError(err), 'error');
        }
      });
    }

    if (els.btnResetPassword) {
      els.btnResetPassword.addEventListener('click', async () => {
        const email = els.authEmail ? els.authEmail.value.trim() : '';
        if (!email) {
          showAuthMsg(els.authMessage, 'Digite seu e-mail acima para receber o link de redefinição.', 'error');
          return;
        }
        try {
          await global.FirebaseClient.sendPasswordReset(email);
          showAuthMsg(els.authMessage, 'Link de redefinição enviado para seu e-mail!', 'success');
        } catch (err) {
          showAuthMsg(els.authMessage, translateAuthError(err), 'error');
        }
      });
    }

    if (els.btnCloudSaveNow) {
      els.btnCloudSaveNow.addEventListener('click', async () => {
        if (global.GameEngine && global.GameEngine.saveActiveRun) global.GameEngine.saveActiveRun();
        const res = await global.FirebaseClient.saveCloudProgress();
        if (res && res.ok) {
          const ts = new Date(res.updatedAt).toLocaleString('pt-BR');
          if (els.accountSyncStatus) els.accountSyncStatus.textContent = `☁ Último backup: ${ts}`;
          showAuthMsg(els.authMessageIn, 'Progresso salvo na nuvem com sucesso!', 'success');
        } else {
          showAuthMsg(els.authMessageIn, 'Não há progresso local para salvar ou ocorreu um erro de rede.', 'error');
        }
      });
    }

    if (els.btnCloudLoadNow) {
      els.btnCloudLoadNow.addEventListener('click', async () => {
        const cloud = await global.FirebaseClient.loadCloudProgress();
        if (!cloud || !cloud.exists) {
          showAuthMsg(els.authMessageIn, 'Nenhum save encontrado na nuvem para esta conta ainda.', 'error');
          return;
        }
        const ok = confirm('Restaurar o save da nuvem? O progresso local atual deste navegador será substituído.');
        if (ok) await applyCloudSaveAndReload(cloud);
      });
    }

    if (els.btnSignOut) {
      els.btnSignOut.addEventListener('click', async () => {
        await global.FirebaseClient.signOut();
        updateAccountUI(null);
        showAuthMsg(els.authMessage, 'Você saiu da sua conta. Seu progresso continua salvo neste navegador.', 'success');
      });
    }

    if (global.FirebaseClient && global.FirebaseClient.onAuthChange) {
      global.FirebaseClient.onAuthChange(user => {
        updateAccountUI(user);
        if (user) handlePostLoginSync(user);
      });
    }

    if (els.btnOpenBestiary) {
      els.btnOpenBestiary.addEventListener('click', () => { closeSettingsModal(); openBestiaryModal('todos'); });
    }
    if (els.btnCloseBestiary) els.btnCloseBestiary.addEventListener('click', closeBestiaryModal);
    if (els.bestiaryBackdrop) els.bestiaryBackdrop.addEventListener('click', closeBestiaryModal);

    if (els.btnExportSave) {
      els.btnExportSave.addEventListener('click', exportFullSave);
    }
    if (els.btnImportSave && els.inputImportSave) {
      els.btnImportSave.addEventListener('click', () => {
        els.inputImportSave.value = '';
        els.inputImportSave.click();
      });
      els.inputImportSave.addEventListener('change', () => {
        const file = els.inputImportSave.files && els.inputImportSave.files[0];
        if (file) importFullSave(file);
      });
    }

    els.btnResetLineage.addEventListener('click', () => {
      if (confirm('Deseja apagar toda a árvore genealógica e começar uma crônica do zero?')) {
        global.GameEngine.state.lineage = global.LineageSystem.clearLineage();
        if (global.GameEngine.clearActiveRun) global.GameEngine.clearActiveRun();
        closeTreeModal();
        openSetup({});
      }
    });

    // Navegação por teclado (WASD / Setas) no mapa
    document.addEventListener('keydown', e => {
      if (els.diceOverlay && !els.diceOverlay.classList.contains('hidden')) {
        if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          closeDiceOverlay();
        }
        return;
      }
      if (els.settingsModal && !els.settingsModal.classList.contains('hidden')) {
        if (e.key === 'Escape') closeSettingsModal();
        return;
      }
      if (els.mpModal && !els.mpModal.classList.contains('hidden')) {
        if (e.key === 'Escape') closeMpModal();
        return;
      }
      if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
        if (e.key === 'Escape') closeRankingModal();
        return;
      }
      if (els.treeModal && !els.treeModal.classList.contains('hidden')) {
        if (e.key === 'Escape') closeTreeModal();
        return;
      }
      if (els.bestiaryModal && !els.bestiaryModal.classList.contains('hidden')) {
        if (e.key === 'Escape') closeBestiaryModal();
        return;
      }
      if (els.accountModal && !els.accountModal.classList.contains('hidden')) {
        if (e.key === 'Escape') closeAccountModal();
        return;
      }
      if (global.GameEngine.state.mode !== 'playing') return;
      if (document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

      const mapKeys = {
        ArrowUp: 'N', w: 'N', W: 'N',
        ArrowDown: 'S', s: 'S', S: 'S',
        ArrowRight: 'L', d: 'L', D: 'L',
        ArrowLeft: 'O', a: 'O', A: 'O'
      };
      const dir = mapKeys[e.key];
      if (dir) {
        e.preventDefault();
        handleCardAction({ type: 'move', dir });
      }
    });
  }

  const RESET_EPOCH = 'season_3_full_reset_20261216_1310';

  function enforceFreshResetIfNeeded() {
    try {
      if (localStorage.getItem('cronicas_reset_epoch_v1') !== RESET_EPOCH) {
        [
          'cronicas_absurdo_save_v1',
          'cronicas35_lineage_v1',
          'cronicas35_ranking_local_v1',
          'cronicas_counted_unique_v1',
          'cronicas_client_id_v1'
        ].forEach(k => localStorage.removeItem(k));
        localStorage.setItem('cronicas_reset_epoch_v1', RESET_EPOCH);
        if (global.GameEngine && global.GameEngine.state && global.LineageSystem) {
          global.GameEngine.state.lineage = global.LineageSystem.createEmptyLineage
            ? global.LineageSystem.createEmptyLineage()
            : global.LineageSystem.clearLineage();
        }
      }
    } catch (e) { /* noop */ }
  }

  function boot() {
    enforceFreshResetIfNeeded();
    cacheDom();
    loadNarratorPref();
    global.GameEngine.init();
    if (global.FirebaseClient && global.FirebaseClient.recordVisitAndStartPresence) {
      global.FirebaseClient.recordVisitAndStartPresence();
      const refreshOnlineBadge = () => {
        global.FirebaseClient.fetchCommunityStats().then(stats => {
          if (stats && els.topbarOnlineBadge) {
            els.topbarOnlineBadge.textContent = `🟢 ${stats.onlineNow} online`;
          }
        });
      };
      setTimeout(refreshOnlineBadge, 900);
      setInterval(refreshOnlineBadge, 45000);
    }
    if (global.Multiplayer) {
      global.Multiplayer.state.onUpdate = () => renderAll();
      global.Multiplayer.state.onConnected = () => closeMpModal();
      global.Multiplayer.state.onError = msg => {
        if (els.mpStatusText) els.mpStatusText.textContent = msg;
      };
    }
    populateSelectors();
    bindEvents();
    startAutoVersionWatcher();

    // 1. Se entrou por um link de convite (?sala=ABS-XXXX), prioriza entrar na sala
    let joinedByLink = false;
    try {
      const params = new URLSearchParams(window.location.search);
      const sala = params.get('sala');
      if (sala) {
        joinedByLink = true;
        const cleanSala = sala.trim().toUpperCase();
        if (els.inputRoomCode) els.inputRoomCode.value = cleanSala;
        openSetup({ joinRoomCode: cleanSala });
      }
    } catch (e) {
      // noop
    }

    // 2. Caso contrário, tenta restaurar automaticamente a campanha offline de onde parou!
    if (!joinedByLink) {
      const restored = global.GameEngine.loadActiveRun && global.GameEngine.loadActiveRun();
      if (restored) {
        renderAll();
      } else {
        openSetup({});
      }
    }
  }

  const APP_VERSION = 'fb88';
  let versionCheckTimer = null;
  let inMaintenanceMode = false;

  function applyMaintenanceState(isMaint, msg) {
    inMaintenanceMode = !!isMaint;
    if (!els.maintenanceOverlay) return;
    if (inMaintenanceMode) {
      if (msg && els.maintenanceMessage) els.maintenanceMessage.textContent = msg;
      els.maintenanceOverlay.classList.remove('hidden');
      stopNarration();
      if (global.MusicEngine && global.MusicEngine.setDucked) global.MusicEngine.setDucked(true);
    } else {
      els.maintenanceOverlay.classList.add('hidden');
    }
  }

  async function checkServerVersionOnce() {
    if (global.location && global.location.protocol === 'file:') return;
    try {
      const resp = await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!resp.ok) return;
      const data = await resp.json();
      if (!data) return;

      if (data.maintenance) {
        if (global.GameEngine && global.GameEngine.saveActiveRun) {
          global.GameEngine.saveActiveRun();
        }
        applyMaintenanceState(true, data.maintenanceMessage);
        return;
      }

      // Saiu da manutenção ou saiu versão nova -> recarrega automaticamente!
      if (inMaintenanceMode || (data.version && data.version !== APP_VERSION)) {
        if (versionCheckTimer) {
          clearInterval(versionCheckTimer);
          versionCheckTimer = null;
        }
        if (global.GameEngine && global.GameEngine.saveActiveRun) {
          global.GameEngine.saveActiveRun();
        }
        global.location.reload();
      }
    } catch (e) { /* offline ou rede indisponível */ }
  }

  function startAutoVersionWatcher() {
    if (els.btnCheckMaintenance) {
      els.btnCheckMaintenance.addEventListener('click', () => checkServerVersionOnce());
    }
    checkServerVersionOnce();
    if (versionCheckTimer || (global.location && global.location.protocol === 'file:')) return;
    versionCheckTimer = setInterval(checkServerVersionOnce, 20000);
  }

  document.addEventListener('DOMContentLoaded', boot);
})(window);
