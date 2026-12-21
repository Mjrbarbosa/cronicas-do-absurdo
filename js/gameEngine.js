/* ==========================================================================
   CRÔNICAS 3.5 — Orquestrador Principal do Jogo
   ========================================================================== */

(function (global) {
  'use strict';

  const SAVE_KEY = 'cronicas_absurdo_save_v1';

  const state = {
    mode: 'setup', // 'setup' | 'village' | 'playing' | 'combat' | 'awakening' | 'spell_prep' | 'victory' | 'death' | 'ordinary'
    lineage: null,
    character: null,
    theme: null,
    map: null,
    storyFlags: {},
    storyChronicle: [],
    classAffinities: { guerreiro: 0, ladino: 0, clerigo: 0, mago: 0, patrulheiro: 0, bardo: 0 },
    pendingAwakening: false,
    usedEventIds: new Set(),
    currentScene: null,
    combat: null,
    ordinaryState: null,
    log: [],
    lastRoll: null,
    weather: { id: 'sol', label: '☀ Sol', desc: 'Céu limpo.' },
    turnCount: 0,
    daysPassed: 0,
    prevPos: null
  };

  const WEATHERS = {
    sol: { id: 'sol', label: '☀ Sol', desc: 'Céu limpo e boa visibilidade.' },
    calor: { id: 'calor', label: '🔥 Sol Escaldante', desc: 'Calor seco que aumenta sede e fome ao caminhar.' },
    nevoa: { id: 'nevoa', label: '🌫 Névoa', desc: 'Neblina baixa que favorece Furtividade.' },
    chuva: { id: 'chuva', label: '🌧 Chuva', desc: 'Chuva constante que desgasta tochas ao ar livre.' },
    tempestade: { id: 'tempestade', label: '⛈ Tempestade', desc: 'Ventos fortes e relâmpagos que apagam tochas a céu aberto.' },
    abrigado: { id: 'abrigado', label: '⛰ Subterrâneo', desc: 'Abrigado das chuvas, mas cercado por pedra.' }
  };

  function rollWeatherForBiome(biome, isDark) {
    if (isDark || biome === 'caverna' || biome === 'torre') return Object.assign({}, WEATHERS.abrigado);
    const pools = {
      vila: ['sol', 'sol', 'chuva', 'nevoa'],
      estrada: ['sol', 'sol', 'chuva', 'nevoa'],
      floresta: ['sol', 'nevoa', 'chuva', 'chuva', 'tempestade'],
      pantano: ['nevoa', 'nevoa', 'chuva', 'tempestade'],
      navio: ['sol', 'chuva', 'tempestade', 'tempestade'],
      deserto: ['calor', 'calor', 'sol', 'chuva'],
      cemiterio: ['nevoa', 'nevoa', 'chuva', 'tempestade'],
      forte: ['sol', 'nevoa', 'chuva']
    };
    const list = pools[biome] || ['sol', 'chuva', 'nevoa'];
    const id = global.StoryData.pickRandom(list);
    return Object.assign({}, WEATHERS[id] || WEATHERS.sol);
  }

  function getWeather() {
    return state.weather || WEATHERS.sol;
  }

  function getTimeOfDay() {
    // Ciclo natural de 12 turnos: 0-4 Dia, 5-6 Entardecer, 7-11 Noite
    const phase = ((state.turnCount || 1) - 1) % 12;
    if (phase >= 7) return { id: 'noite', label: '🌙 Noite' };
    if (phase >= 5) return { id: 'entardecer', label: '🌅 Entardecer' };
    return { id: 'dia', label: '☀ Dia' };
  }

  function isNightTime() {
    if (state.theme && state.theme.biome === 'cemiterio') return true;
    return getTimeOfDay().id === 'noite';
  }

  function isInDarkness() {
    if (!state.theme) return false;
    const needsLight = Boolean(state.theme.isDark) || (state.theme.biome === 'floresta' && isNightTime());
    if (!needsLight) return false;
    if (global.Multiplayer && global.Multiplayer.state.active) {
      return !global.Multiplayer.hasAnyLitTorch();
    }
    const char = state.character;
    if (!char) return false;
    return !(char.torchLit && char.torchTurns > 0);
  }

  function init() {
    state.lineage = global.LineageSystem.loadLineage();
    return state;
  }

  function saveActiveRun() {
    try {
      if (!state.character || state.mode === 'setup') return;
      const cleanCombat = state.combat ? {
        monster: state.combat.monster,
        isBoss: state.combat.isBoss,
        round: state.combat.round,
        defending: state.combat.defending,
        inspired: state.combat.inspired,
        mageArmor: state.combat.mageArmor,
        turnOrder: [],
        turnInits: {},
        turnCursor: 0,
        activeTurnPeerId: null,
        lastExchange: state.combat.lastExchange
      } : null;

      const snapshot = {
        mode: state.mode,
        character: state.character,
        theme: state.theme,
        map: state.map,
        storyFlags: state.storyFlags,
        storyChronicle: (state.storyChronicle || []).slice(-50),
        classAffinities: state.classAffinities,
        pendingAwakening: state.pendingAwakening,
        usedEventIds: Array.from(state.usedEventIds || []),
        currentScene: state.currentScene,
        combat: cleanCombat,
        ordinaryState: state.ordinaryState,
        log: (state.log || []).slice(0, 40),
        turnCount: state.turnCount,
        daysPassed: state.daysPassed,
        prevPos: state.prevPos,
        savedAt: Date.now()
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
      if (global.FirebaseClient && global.FirebaseClient.scheduleCloudSync) {
        global.FirebaseClient.scheduleCloudSync();
      }
    } catch (e) {
      // Ignora erro de quota/storage
    }
  }

  function loadActiveRun() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const snap = JSON.parse(raw);
      if (!snap || !snap.character || !snap.mode || snap.mode === 'setup') return false;

      state.mode = snap.mode;
      state.character = snap.character;
      if (state.character && typeof state.character.potions === 'number') {
        const cap = getMaxPotions(state.character);
        if (state.character.potions > cap) state.character.potions = cap;
      }
      state.theme = snap.theme || null;
      state.map = snap.map || null;
      state.storyFlags = snap.storyFlags || {};
      state.storyChronicle = snap.storyChronicle || [];
      state.classAffinities = snap.classAffinities || { guerreiro: 0, ladino: 0, clerigo: 0, mago: 0, patrulheiro: 0, bardo: 0 };
      state.pendingAwakening = Boolean(snap.pendingAwakening);
      state.usedEventIds = new Set(snap.usedEventIds || []);
      state.currentScene = snap.currentScene || null;
      state.ordinaryState = snap.ordinaryState || null;
      state.log = snap.log || [];
      state.turnCount = snap.turnCount || 1;
      state.daysPassed = snap.daysPassed || 0;
      state.prevPos = snap.prevPos || null;

      if (snap.combat && state.map) {
        state.combat = Object.assign({}, snap.combat, {
          cell: state.map.grid[state.map.playerPos.y][state.map.playerPos.x]
        });
      } else {
        state.combat = null;
      }

      addLog('💾 Campanha restaurada exatamente de onde você parou!', 'lineage');
      return true;
    } catch (e) {
      return false;
    }
  }

  function clearActiveRun() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (e) {
      // noop
    }
  }

  function recordStoryBeat(sentence) {
    if (!sentence) return;
    if (!state.storyChronicle) state.storyChronicle = [];
    // Evita duplicata exata consecutiva
    if (state.storyChronicle[state.storyChronicle.length - 1] !== sentence) {
      state.storyChronicle.push(sentence);
    }
  }

  function weaveStoryMemory(contextType) {
    const char = state.character;
    if (!char) return '';
    const f = state.storyFlags || {};
    const fragments = [];

    if (contextType === 'boss') {
      if (f.known_weakness) {
        fragments.push('O guardião estreita os olhos ao vê-lo: "Então o prisioneiro escapou e revelou minha brecha... isso não o salvará!" (+2 ataque neste duelo)');
      }
      if (f.blood_pact) {
        fragments.push('Ele fareja o ar e sorri sombriamente: "Você carrega o cheiro do Pacto Escarlate. Sua ambição o trouxe direto às minhas mãos."');
      }
      if (f.cold_heart) {
        fragments.push('"Você passou pelos corredores sem estender a mão a ninguém", ecoa a voz dele. "Agora enfrentará o fim sozinho."');
      }
      if (char.heritageNote && char.heritageNote.includes('Vínculo de Batalha')) {
        fragments.push(`Ao seu lado, a promessa do seu ${char.heritageNote} aquece seu punho antes do primeiro golpe.`);
      }
      if (char.equippedWeapon && char.equippedWeapon.name === 'Lâmina da Bigorna') {
        fragments.push('A Lâmina da Bigorna que você mesmo forjou brilha diante do inimigo, pronta para provar seu valor.');
      }
      return fragments.length ? '\n\n' + fragments.join('\n') : '';
    }

    // Para salas normais de história/exploração, escolhe 1 eco vivo das escolhas passadas
    const echoes = [];
    if (f.known_weakness) {
      echoes.push('Pelas paredes, pequenas marcas de giz deixadas pelo cativo que você libertou indicam que você está no caminho certo.');
    }
    if (f.blood_pact) {
      echoes.push('A cicatriz do Pacto Escarlate arde levemente, como se o próprio lugar reconhecesse o preço que você pagou.');
    }
    if (f.blessed) {
      echoes.push('A serenidade das suas escolhas anteriores mantém sua mente clara mesmo entre as sombras.');
    }
    if (f.cold_heart) {
      echoes.push('O silêncio parece mais pesado desde que você deu as costas a quem pediu ajuda.');
    }
    if (char.heritageNote && char.heritageNote.includes('Vínculo de Batalha')) {
      echoes.push(`Lembrar do ${char.heritageNote} renova sua coragem para seguir adiante.`);
    }
    if (char.equippedWeapon && char.equippedWeapon.name === 'Lâmina da Bigorna') {
      echoes.push('O peso familiar da Lâmina da Bigorna em sua mão lembra de onde você veio.');
    }

    if (!echoes.length) return '';
    return '\n\n✦ ' + global.StoryData.pickRandom(echoes);
  }

  function addLog(text, kind) {
    state.log.unshift({
      id: Date.now() + Math.random(),
      text,
      kind: kind || 'info', // 'info' | 'roll' | 'combat' | 'success' | 'danger' | 'lineage'
      turn: state.turnCount
    });
    if (state.log.length > 60) {
      state.log.pop();
    }
  }

  function pickNextTheme() {
    const themes = global.StoryData.ONESHOT_THEMES;
    const played = state.lineage.playedThemeIds || [];
    const unseen = themes.filter(t => !played.includes(t.id));
    const pool = unseen.length ? unseen : themes;
    const chosen = global.StoryData.pickRandom(pool);
    if (!played.includes(chosen.id)) {
      played.push(chosen.id);
      state.lineage.playedThemeIds = played;
      global.LineageSystem.saveLineage(state.lineage);
    }
    return chosen;
  }

  function startNewCharacter({ name, surname, raceId, isHeir, ancestorId, relation }) {
    let heritageBonus = null;
    let generation = 1;
    let parentId = null;
    let relic = null;
    let relLabel = 'Fundador da Linhagem';

    if (isHeir && ancestorId) {
      const ancestor = state.lineage.members.find(m => m.id === ancestorId);
      if (ancestor) {
        heritageBonus = global.LineageSystem.computeHeritageFromAncestor(ancestor);
        generation = (ancestor.generation || 1) + 1;
        parentId = ancestor.id;
        relic = heritageBonus ? heritageBonus.relic : null;
        relLabel = relation || 'Filho(a) Herdeiro(a)';
      }
    }

    const char = global.DnD35.createCharacter({
      name: name.trim() || 'Aldric',
      surname: surname.trim() || state.lineage.familyName || 'Valken',
      raceId,
      heritageBonus,
      relic,
      generation,
      parentId,
      relation: relLabel
    });

    state.character = char;
    state.storyChronicle = [
      `${char.name} ${char.surname} chegou à Vila de Pedralva sem classe e sem equipamento, pronto(a) para traçar sua história pelos biomas do reino.`
    ];
    state.classAffinities = { guerreiro: 0, ladino: 0, clerigo: 0, mago: 0, patrulheiro: 0, bardo: 0 };
    state.pendingAwakening = false;
    global.LineageSystem.upsertMember(state.lineage, char);
    openVillageHub('Você desperta na praça da Vila de Pedralva de mãos vazias. Antes de encarar a estrada, você pode cumprir atividades na vila para se preparar ou partir direto para o Capítulo I da história!');
  }

  const ROMAN_NUMS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

  function shuffleCopy(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function ensureCampaignOrder(char) {
    if (!char.stats) {
      char.stats = { roomsExplored: 1, monstersDefeated: 0, themesVisited: [], notableFoes: [], campaignChapter: 0, campaignCycle: 1, activitiesDone: 0 };
    }
    if (!Array.isArray(char.stats.campaignOrder) || !char.stats.campaignOrder.length) {
      // Embaralha os 6 biomas de travessia + sorteia um clímax final distinto para cada Era!
      const allChaps = global.StoryData.CAMPAIGN_CHAPTERS;
      const travelIds = shuffleCopy(allChaps.filter(c => c.biome !== 'caverna').map(c => c.id));
      const climaxPool = ['cap7_catacumba', 'torre_invertida', 'forte_ecos', 'mercado_subterraneo'];
      const chosenClimax = global.StoryData.pickRandom(climaxPool);
      char.stats.campaignOrder = travelIds.concat([chosenClimax]);
    }
    return char.stats.campaignOrder;
  }

  function getChapterByOrderIndex(char, idx) {
    const order = ensureCampaignOrder(char);
    const safeIdx = ((idx || 0) % order.length + order.length) % order.length;
    const id = order[safeIdx];
    const base = global.StoryData.CAMPAIGN_CHAPTERS.find(c => c.id === id)
      || global.StoryData.ONESHOT_THEMES.find(t => t.id === id)
      || global.StoryData.CAMPAIGN_CHAPTERS[0];
    const cleanTitle = base.title.replace(/^Cap\.\s*[IVX]+\s*—\s*/i, '');
    return Object.assign({}, base, {
      chapter: safeIdx + 1,
      title: `Cap. ${ROMAN_NUMS[safeIdx] || (safeIdx + 1)} — ${cleanTitle}`
    });
  }

  // ==================== VILA DE PEDRALVA (HUB & LOOP DE ATIVIDADES) ====================

  function openVillageHub(introNote) {
    const char = state.character;
    if (!char) return;
    const order = ensureCampaignOrder(char);
    const chIdx = (char.stats.campaignChapter || 0) % order.length;
    const cycle = char.stats.campaignCycle || 1;
    const nextChap = getChapterByOrderIndex(char, chIdx);

    state.mode = 'village';
    state.theme = { id: 'vila_pedralva', title: 'Vila de Pedralva', biome: 'vila', isDark: false };
    state.weather = rollWeatherForBiome('vila', false);
    state.combat = null;

    const biomeLabelMap = {
      estrada: 'Estrada & Planície',
      floresta: 'Floresta',
      pantano: 'Pântano',
      navio: 'Navio em Alto-Mar',
      deserto: 'Deserto de Sal',
      cemiterio: 'Cemitério Enevoado',
      torre: 'Torre Arcana (leve tochas!)',
      forte: 'Fortaleza Antiga',
      caverna: 'Caverna Escura (leve tochas!)'
    };
    const biomeLabel = biomeLabelMap[nextChap.biome] || nextChap.biome;
    const maxWorkGold = getVillageWorkGoldCap(char);
    const workCount = (char.stats && char.stats.villageWorkCount) || 0;
    const workLocked = Boolean(char.stats && char.stats.villageWorkLocked);
    const workLimitReached = workCount >= 10;
    const workGoldCap = (char.gold || 0) >= maxWorkGold;
    const workDisabled = workLocked || workLimitReached || workGoldCap;

    let workTag = `Forja & Praça • ${workCount}/10 neste cap. (teto ${maxWorkGold} PO)`;
    let workTitle = 'Trabalhar na Vila';
    let workDesc = `Ajuda na forja ou no mercado local para ganhar +20 a +32 PO (até ${maxWorkGold} PO), chance de Tocha e +1 Atletismo/Diplomacia. Cuidado: se falhar no teste, o serviço fecha até o próximo capítulo!`;
    if (workLocked) {
      workTag = 'Indisponível até o próximo capítulo';
      workTitle = 'Trabalhar na Vila (Indisponível)';
      workDesc = 'Você falhou no último serviço e os mestres da vila fecharam as vagas até você concluir o próximo capítulo.';
    } else if (workLimitReached) {
      workTag = 'Limite atingido (10/10 neste capítulo)';
      workTitle = 'Trabalhar na Vila (10/10)';
      workDesc = 'Você já cumpriu todos os 10 turnos de trabalho disponíveis neste capítulo. Conclua o próximo capítulo para liberar novamente!';
    } else if (workGoldCap) {
      workTag = `Limite da Vila (${char.gold}/${maxWorkGold} PO)`;
      workTitle = 'Trabalhar na Vila (Limite de Ouro)';
      workDesc = `A vila não tem mais serviços pagos acima de ${maxWorkGold} PO no Nível ${char.level}. Explore masmorras para ganhar mais ouro e subir de nível!`;
    }

    const huntCount = (char.stats && char.stats.villageHuntCount) || 0;
    const huntLocked = Boolean(char.stats && char.stats.villageHuntLocked);
    const huntLimitReached = huntCount >= 10;
    const huntDisabled = huntLocked || huntLimitReached;

    const huntDc = 10 + Math.floor(((char && char.level) || 0) * 0.65);
    let huntTag = `Floresta Próxima • CD ${huntDc} • ${huntCount}/10 neste cap.`;
    let huntTitle = 'Caçar & Coletar Ervas';
    let huntDesc = `Teste de Sobrevivência (CD ${huntDc}) para conseguir +2 Rações, chance de Poção (máx ${getMaxPotions(char)} no Nv ${char.level}) e +1 Sobrevivência (1× por nível). Se falhar, fecha até o próximo capítulo!`;
    if (huntLocked) {
      huntTag = 'Indisponível até o próximo capítulo';
      huntTitle = 'Caçar & Coletar Ervas (Indisponível)';
      huntDesc = 'A caça espantou e os rastros se perderam após a falha. Conclua o próximo capítulo para voltar a caçar nos arredores da vila.';
    } else if (huntLimitReached) {
      huntTag = 'Limite atingido (10/10 neste capítulo)';
      huntTitle = 'Caçar & Coletar Ervas (10/10)';
      huntDesc = 'Você já realizou todas as 10 expedições de caça disponíveis neste capítulo. Conclua o próximo capítulo para liberar novamente!';
    }

    const cards = [
      {
        id: 'village_main_chapter',
        kind: 'combat',
        tag: `Era ${cycle} • ${biomeLabel}`,
        title: `Partir: ${nextChap.title}`,
        desc: nextChap.hook,
        action: { type: 'start_campaign_chapter' }
      },
      {
        id: 'village_hunt',
        kind: 'safe',
        tag: huntTag,
        title: huntTitle,
        desc: huntDesc,
        disabled: huntDisabled,
        action: { type: 'village_activity', activity: 'hunt' }
      },
      {
        id: 'village_work',
        kind: 'gold',
        tag: workTag,
        title: workTitle,
        desc: workDesc,
        disabled: workDisabled,
        action: { type: 'village_activity', activity: 'work' }
      },
      {
        id: 'village_inn',
        kind: 'heal',
        tag: global.DnD35.isSpellcaster(char.classId) ? 'Estalagem & Preparar Magias' : 'Estalagem & Taverna',
        title: 'Descansar na Estalagem',
        desc: 'Restaura 100% PV, Descanso e Saciedade, cura doenças e (para conjuradores) prepara suas magias.',
        action: { type: 'village_activity', activity: 'inn' }
      },
      {
        id: 'village_shop',
        kind: 'gold',
        tag: `Forja & Mercado • Você tem ${char.gold} PO`,
        title: 'Forja & Loja da Vila',
        desc: 'Melhore sua arma (+Ataque/Dano) e armadura (+CA), compre Poções de Cura ou Kit de Viagem.',
        action: { type: 'village_activity', activity: 'open_shop' }
      },
      {
        id: 'village_side_contract',
        kind: 'lineage',
        tag: 'Loop Livre • Outro Bioma',
        title: 'Aceitar Contrato Secundário',
        desc: 'Explora um bioma paralelo (Torre, Forte ou Caverna) para ganhar XP, ouro e equipamentos antes do capítulo principal.',
        action: { type: 'start_side_contract' }
      }
    ];

    state.currentScene = {
      badge: `Vila de Pedralva • Era ${cycle} • Cap. ${chIdx + 1}/${global.StoryData.CAMPAIGN_CHAPTERS.length}`,
      badgeType: 'safe',
      title: 'Praça da Vila de Pedralva',
      narrative: `${introNote ? introNote + '\n\n' : ''}A vila pulsa entre o som da forja, o cheiro de pão na taverna e o mural de contratos.\n\nPróximo passo da história linear: **${nextChap.title}** (${biomeLabel}). Você pode cumprir atividades na vila para se fortalecer ou partir imediatamente!`,
      hint: 'Escolha uma Carta de Atividade para se preparar ou parta para o próximo Capítulo da História Linear.',
      locked: true,
      cards
    };

    if (global.Multiplayer && global.Multiplayer.state.active && global.Multiplayer.state.role === 'host') {
      global.Multiplayer.broadcastState();
    }
  }

  const POTION_TIERS = {
    leve:     { id: 'leve',     name: 'Poção de Cura Leve',    shortName: 'Leve',     minLevel: 0,  cost: 20,  dice: 1, base: 3,  lvlMult: 1, curesDisease: false },
    moderada: { id: 'moderada', name: 'Poção de Cura Moderada', shortName: 'Moderada', minLevel: 4,  cost: 45,  dice: 2, base: 6,  lvlMult: 2, curesDisease: false },
    grave:    { id: 'grave',    name: 'Poção de Cura Grave',    shortName: 'Grave',    minLevel: 9,  cost: 85,  dice: 3, base: 12, lvlMult: 2, curesDisease: false },
    critica:  { id: 'critica',  name: 'Elixir de Cura Crítica', shortName: 'Crítica',  minLevel: 14, cost: 140, dice: 4, base: 20, lvlMult: 3, curesDisease: true }
  };

  function getMaxPotions(char) {
    const lvl = (char && char.level) || 0;
    return Math.min(20, 5 + Math.floor(lvl / 2));
  }

  function ensurePotionsPlus(char) {
    if (!char.stats) char.stats = { roomsExplored: 1, monstersDefeated: 0, themesVisited: [], notableFoes: [] };
    if (!char.stats.potionsPlus) {
      char.stats.potionsPlus = { moderada: 0, grave: 0, critica: 0 };
    }
    return char.stats.potionsPlus;
  }

  function getPotionCount(char, tierId) {
    if (!char) return 0;
    if (!tierId || tierId === 'leve') return char.potions || 0;
    const plus = (char.stats && char.stats.potionsPlus) || {};
    return plus[tierId] || 0;
  }

  function getTotalPotions(char) {
    if (!char) return 0;
    const plus = (char.stats && char.stats.potionsPlus) || {};
    return (char.potions || 0) + (plus.moderada || 0) + (plus.grave || 0) + (plus.critica || 0);
  }

  function addPotionTier(char, tierId, delta) {
    const tId = tierId || 'leve';
    if (delta > 0) {
      const space = Math.max(0, getMaxPotions(char) - getTotalPotions(char));
      const actual = Math.min(space, delta);
      if (actual <= 0) return 0;
      if (tId === 'leve') char.potions = (char.potions || 0) + actual;
      else {
        const plus = ensurePotionsPlus(char);
        plus[tId] = (plus[tId] || 0) + actual;
      }
      return actual;
    } else if (delta < 0) {
      const cur = getPotionCount(char, tId);
      const spend = Math.min(cur, Math.abs(delta));
      if (tId === 'leve') char.potions = Math.max(0, cur - spend);
      else {
        const plus = ensurePotionsPlus(char);
        plus[tId] = Math.max(0, cur - spend);
      }
      return -spend;
    }
    return 0;
  }

  function rollPotionHeal(char, tierId) {
    const tier = POTION_TIERS[tierId] || POTION_TIERS.leve;
    const lvl = (char && char.level) || 0;
    const rolled = global.DnD35.rollDice(tier.dice, 8).total;
    const bonus = tier.base + (lvl * tier.lvlMult);
    return { tier, rolled, bonus, total: rolled + bonus };
  }

  function ensureTactics(char) {
    if (!char.stats) char.stats = { roomsExplored: 1, monstersDefeated: 0, themesVisited: [], notableFoes: [] };
    if (!char.stats.tactics) char.stats.tactics = { smoke: 0, fury: 0 };
    return char.stats.tactics;
  }

  function getMaxSupplies(char) {
    return 10 + ((char && char.level) || 0);
  }

  function getVillageWorkGoldCap(char) {
    return 80 + (((char && char.level) || 0) * 40);
  }

  function addPotions(char, delta) {
    return addPotionTier(char, 'leve', delta);
  }

  function formatUpgradedItemName(baseName, levelNum) {
    const clean = String(baseName || 'Item').replace(/\s*\+\d+$/, '').trim();
    return levelNum > 0 ? `${clean} +${levelNum}` : clean;
  }

  function getWeaponUpgradeSpec(char) {
    if (!char.equippedWeapon || char.equippedWeapon.name === 'Mãos Nuas') {
      return {
        isStarter: true,
        cost: 25,
        maxed: false,
        title: 'Forjar Espada Curta (1d6)',
        tag: `Forja • 25 PO (Você tem ${char.gold} PO)`,
        desc: 'Substitui Mãos Nuas por uma Espada Curta balanceada (dano 1d6). Excelente primeiro passo!'
      };
    }
    const curBonus = char.equippedWeapon.bonus || 0;
    const maxBonus = Math.min(7, Math.max(1, (char.level || 0) + 1));
    const costs = [35, 70, 120, 180, 260, 360, 480];
    const cost = costs[Math.min(curBonus, costs.length - 1)];
    const maxed = curBonus >= maxBonus;
    const nextBonus = curBonus + 1;
    return {
      isStarter: false,
      cost,
      maxed,
      maxBonus,
      nextBonus,
      title: maxed
        ? `Arma no Limite (${char.equippedWeapon.name})`
        : `Afiar ${char.equippedWeapon.name} → +${nextBonus}`,
      tag: maxed
        ? `Limite do Nível ${char.level} (máx +${maxBonus})`
        : `Forja • ${cost} PO (Você tem ${char.gold} PO)`,
      desc: maxed
        ? (maxBonus < 5
          ? `Suba para o Nível ${(char.level || 0) + 1} para destravar melhorias até +${maxBonus + 1} na forja.`
          : 'Sua arma atingiu o ápice lendário de forja (+5 Ataque/Dano)!')
        : `Melhora sua arma atual para +${nextBonus} de Ataque e Dano permanentes (1d${char.equippedWeapon.die} +${nextBonus}).`
    };
  }

  function getArmorUpgradeSpec(char) {
    if (!char.equippedArmor || char.equippedArmor.name === 'Roupas Comuns' || (char.equippedArmor.acBonus || 0) === 0) {
      return {
        isStarter: true,
        cost: 25,
        maxed: false,
        title: 'Forjar Armadura de Couro (+2 CA)',
        tag: `Armeiro • 25 PO (Você tem ${char.gold} PO)`,
        desc: 'Substitui Roupas Comuns por Armadura de Couro reforçado (+2 CA permanente).'
      };
    }
    const curUp = char.equippedArmor.upgradeCount || 0;
    const maxUp = Math.min(6, Math.max(1, Math.floor((char.level || 0) / 2) + 1));
    const costs = [40, 80, 135, 200, 300, 420];
    const cost = costs[Math.min(curUp, costs.length - 1)];
    const maxed = curUp >= maxUp;
    const nextUp = curUp + 1;
    const nextAc = (char.equippedArmor.acBonus || 0) + 1;
    return {
      isStarter: false,
      cost,
      maxed,
      maxUp,
      nextUp,
      nextAc,
      title: maxed
        ? `Armadura no Limite (${char.equippedArmor.name})`
        : `Reforçar ${char.equippedArmor.name} → +${nextAc} CA`,
      tag: maxed
        ? `Limite do Nível ${char.level} (máx +${maxUp} reforços)`
        : `Armeiro • ${cost} PO (Você tem ${char.gold} PO)`,
      desc: maxed
        ? (maxUp < 4
          ? `Evolua de nível para destravar novos reforços de armadura na forja.`
          : 'Sua armadura atingiu o reforço máximo da forja!')
        : `Adiciona placas e costuras reforçadas (+1 CA permanente, passando para +${nextAc} CA).`
    };
  }

  function openVillageShop(introNote) {
    const char = state.character;
    if (!char) return;
    state.mode = 'village';
    const wSpec = getWeaponUpgradeSpec(char);
    const aSpec = getArmorUpgradeSpec(char);

    const totalPots = getTotalPotions(char);
    const potCap = getMaxPotions(char);
    const potFull = totalPots >= potCap;

    const potionShopCards = ['leve', 'moderada', 'grave', 'critica']
      .map(id => POTION_TIERS[id])
      .filter(t => (char.level || 0) >= t.minLevel)
      .map(t => {
        const bonusVal = t.base + ((char.level || 0) * t.lvlMult);
        return {
          id: `shop_buy_potion_${t.id}`,
          kind: 'heal',
          tag: potFull
            ? `Mochila cheia (${totalPots}/${potCap} poções no Nv ${char.level})`
            : `Boticário • ${t.cost} PO (${totalPots}/${potCap} na mochila)`,
          title: potFull ? `${t.name} (Limite ${potCap}/${potCap})` : `Comprar ${t.name}`,
          desc: potFull
            ? `No Nível ${char.level}, sua mochila suporta até ${potCap} poções no total.`
            : `Restaura ${t.dice}d8 + ${bonusVal} PV${t.curesDisease ? ' e cura doenças' : ''} em combate ou exploração.`,
          disabled: char.gold < t.cost || potFull,
          action: { type: 'village_activity', activity: `buy_potion_${t.id}` }
        };
      });

    const cards = [
      {
        id: 'shop_upgrade_weapon',
        kind: 'combat',
        tag: wSpec.tag,
        title: wSpec.title,
        desc: wSpec.desc,
        disabled: wSpec.maxed || char.gold < wSpec.cost,
        action: { type: 'village_activity', activity: 'upgrade_weapon' }
      },
      {
        id: 'shop_upgrade_armor',
        kind: 'safe',
        tag: aSpec.tag,
        title: aSpec.title,
        desc: aSpec.desc,
        disabled: aSpec.maxed || char.gold < aSpec.cost,
        action: { type: 'village_activity', activity: 'upgrade_armor' }
      },
      ...potionShopCards,
      {
        id: 'shop_buy_kit',
        kind: 'gold',
        tag: ((char.rations || 0) >= getMaxSupplies(char) && (char.torches || 0) >= getMaxSupplies(char))
          ? `Mochila cheia (${getMaxSupplies(char)}/${getMaxSupplies(char)} no Nv ${char.level})`
          : `Mercado • 12 PO (Rações ${char.rations || 0}/${getMaxSupplies(char)} • Tochas ${char.torches || 0}/${getMaxSupplies(char)})`,
        title: ((char.rations || 0) >= getMaxSupplies(char) && (char.torches || 0) >= getMaxSupplies(char))
          ? `Kit de Viagem no Limite (${getMaxSupplies(char)}/${getMaxSupplies(char)})`
          : 'Comprar Kit de Viagem',
        desc: ((char.rations || 0) >= getMaxSupplies(char) && (char.torches || 0) >= getMaxSupplies(char))
          ? `No Nível ${char.level}, sua mochila comporta até ${getMaxSupplies(char)} Rações e ${getMaxSupplies(char)} Tochas (10 + nível).`
          : `Compra +2 Rações de Viagem e +2 Tochas (máx ${getMaxSupplies(char)} de cada no Nv ${char.level}) para enfrentar biomas longos, florestas à noite e cavernas.`,
        disabled: char.gold < 12 || ((char.rations || 0) >= getMaxSupplies(char) && (char.torches || 0) >= getMaxSupplies(char)),
        action: { type: 'village_activity', activity: 'buy_kit' }
      },
      {
        id: 'shop_buy_smoke',
        kind: 'skill',
        tag: `Tático • 30 PO (${ensureTactics(char).smoke}/3 na mochila)`,
        title: ensureTactics(char).smoke >= 3 ? 'Bomba de Fumaça (Limite 3/3)' : 'Comprar Bomba de Fumaça',
        desc: 'Permite recuar em combate comum com 100% de segurança (sem teste e sem sofrer dano).',
        disabled: char.gold < 30 || ensureTactics(char).smoke >= 3,
        action: { type: 'village_activity', activity: 'buy_smoke' }
      },
      {
        id: 'shop_buy_fury',
        kind: 'combat',
        tag: `Tático • 45 PO (${ensureTactics(char).fury}/3 na mochila)`,
        title: ensureTactics(char).fury >= 3 ? 'Elixir de Fúria (Limite 3/3)' : 'Comprar Elixir de Fúria',
        desc: 'No combate, concede +3 no Ataque e +4 no Dano até o fim do encontro atual.',
        disabled: char.gold < 45 || ensureTactics(char).fury >= 3,
        action: { type: 'village_activity', activity: 'buy_fury' }
      },
      ...(((char.level || 0) >= 3 && char.equippedWeapon && char.equippedWeapon.name !== 'Mãos Nuas' && !char.equippedWeapon.enchant) ? [{
        id: 'shop_enchant_weapon',
        kind: 'lineage',
        tag: `Encantamento • 95 PO (Você tem ${char.gold} PO)`,
        title: `Encantar ${char.equippedWeapon.name}`,
        desc: 'Imbui sua arma com um encantamento aleatório raro: Flamejante, Gélida, Vampírica ou Sagrada!',
        disabled: char.gold < 95,
        action: { type: 'village_activity', activity: 'enchant_weapon' }
      }] : []),
      ...(((char.level || 0) >= 3 && char.equippedArmor && char.equippedArmor.name !== 'Roupas Comuns' && (char.equippedArmor.acBonus || 0) > 0 && !char.equippedArmor.enchant) ? [{
        id: 'shop_enchant_armor',
        kind: 'lineage',
        tag: `Encantamento • 95 PO (Você tem ${char.gold} PO)`,
        title: `Encantar ${char.equippedArmor.name}`,
        desc: 'Imbui sua proteção com um encantamento aleatório raro: Rúnica, Espinhosa ou Vital!',
        disabled: char.gold < 95,
        action: { type: 'village_activity', activity: 'enchant_armor' }
      }] : []),
      {
        id: 'shop_back_village',
        kind: 'story',
        tag: 'Vila de Pedralva',
        title: '← Voltar à Praça da Vila',
        desc: 'Retorna à praça principal para descansar na estalagem, trabalhar ou partir para o próximo capítulo.',
        action: { type: 'village_activity', activity: 'close_shop' }
      }
    ];

    const curW = char.equippedWeapon ? `${char.equippedWeapon.name} (1d${char.equippedWeapon.die}${char.equippedWeapon.bonus ? ' +' + char.equippedWeapon.bonus : ''})` : 'Mãos Nuas (1d4)';
    const curA = char.equippedArmor ? `${char.equippedArmor.name} (+${char.equippedArmor.acBonus} CA)` : 'Roupas Comuns (+0 CA)';

    state.currentScene = {
      badge: `Forja & Loja • ${char.gold} PO`,
      badgeType: 'safe',
      title: 'Forja & Mercado de Pedralva',
      narrative: `${introNote ? introNote + '\n\n' : ''}O ferreiro bate o martelo na bigorna enquanto o boticário organiza frascos vermelhos na prateleira.\n\n**Equipamento atual:** ${curW} • ${curA} • **Ouro:** ${char.gold} PO.`,
      hint: 'Invista seu ouro para melhorar arma e armadura ou estocar suprimentos antes da próxima expedição.',
      locked: true,
      cards
    };

    if (global.Multiplayer && global.Multiplayer.state.active && global.Multiplayer.state.role === 'host') {
      global.Multiplayer.broadcastState();
    }
  }

  function resolveVillageActivity(activity) {
    const char = state.character;
    if (!char || state.mode !== 'village') return;
    const derived = global.DnD35.getDerivedStats(char);
    if (!char.stats) char.stats = { roomsExplored: 1, monstersDefeated: 0, themesVisited: [], notableFoes: [], campaignChapter: 0, campaignCycle: 1, activitiesDone: 0 };

    if (activity === 'open_shop') {
      openVillageShop();
      return;
    }

    if (activity === 'close_shop') {
      openVillageHub();
      return;
    }

    if (activity === 'upgrade_weapon') {
      const spec = getWeaponUpgradeSpec(char);
      if (spec.maxed || char.gold < spec.cost) return;
      char.gold -= spec.cost;
      if (spec.isStarter) {
        char.equippedWeapon = { name: 'Espada Curta', die: 6, ability: 'str', bonus: 0, tier: 1 };
        addLog(`⚒ Forjou Espada Curta (1d6) na Vila por ${spec.cost} PO!`, 'success');
        global.LineageSystem.upsertMember(state.lineage, char);
        openVillageShop(`O ferreiro entrega uma **Espada Curta (1d6)** recém-temperada por ${spec.cost} PO!`);
      } else {
        char.equippedWeapon.bonus = spec.nextBonus;
        char.equippedWeapon.name = formatUpgradedItemName(char.equippedWeapon.name, spec.nextBonus);
        addLog(`⚒ Melhorou arma na Forja: ${char.equippedWeapon.name} (-${spec.cost} PO).`, 'success');
        global.LineageSystem.upsertMember(state.lineage, char);
        openVillageShop(`Faíscas iluminam a oficina! Sua arma foi reforjada para **${char.equippedWeapon.name}** (+${spec.nextBonus} Ataque e Dano).`);
      }
      return;
    }

    if (activity === 'upgrade_armor') {
      const spec = getArmorUpgradeSpec(char);
      if (spec.maxed || char.gold < spec.cost) return;
      char.gold -= spec.cost;
      if (spec.isStarter) {
        char.equippedArmor = { name: 'Armadura de Couro', acBonus: 2, tier: 1, upgradeCount: 0 };
        addLog(`🛡 Comprou Armadura de Couro (+2 CA) na Vila por ${spec.cost} PO!`, 'success');
        global.LineageSystem.upsertMember(state.lineage, char);
        openVillageShop(`Você veste uma **Armadura de Couro (+2 CA)** sob medida por ${spec.cost} PO!`);
      } else {
        char.equippedArmor.acBonus = spec.nextAc;
        char.equippedArmor.upgradeCount = spec.nextUp;
        char.equippedArmor.name = formatUpgradedItemName(char.equippedArmor.name, spec.nextUp);
        addLog(`🛡 Reforçou armadura na Forja: ${char.equippedArmor.name} (+${spec.nextAc} CA, -${spec.cost} PO).`, 'success');
        global.LineageSystem.upsertMember(state.lineage, char);
        openVillageShop(`Placas e fivelas reforçadas! Sua defesa agora é **${char.equippedArmor.name}** (+${spec.nextAc} CA).`);
      }
      return;
    }

    if (activity === 'buy_potion' || (typeof activity === 'string' && activity.startsWith('buy_potion_'))) {
      const tierId = activity === 'buy_potion' ? 'leve' : activity.replace('buy_potion_', '');
      const tier = POTION_TIERS[tierId] || POTION_TIERS.leve;
      const potCap = getMaxPotions(char);
      if ((char.level || 0) < tier.minLevel || char.gold < tier.cost || getTotalPotions(char) >= potCap) return;
      char.gold -= tier.cost;
      addPotionTier(char, tier.id, 1);
      addLog(`🧪 Comprou ${tier.name} no Boticário da Vila (-${tier.cost} PO • ${getTotalPotions(char)}/${potCap}).`, 'success');
      global.LineageSystem.upsertMember(state.lineage, char);
      openVillageShop(`Você guarda +1 **${tier.name}** na mochila (${getTotalPotions(char)}/${potCap} • -${tier.cost} PO).`);
      return;
    }

    if (activity === 'buy_kit') {
      const supCap = getMaxSupplies(char);
      const curR = char.rations || 0;
      const curT = char.torches || 0;
      if (char.gold < 12 || (curR >= supCap && curT >= supCap)) return;
      char.gold -= 12;
      char.rations = Math.min(supCap, curR + 2);
      char.torches = Math.min(supCap, curT + 2);
      addLog(`🛒 Comprou Kit de Viagem na Vila (Rações ${char.rations}/${supCap} • Tochas ${char.torches}/${supCap} por 12 PO).`, 'success');
      global.LineageSystem.upsertMember(state.lineage, char);
      openVillageShop(`Você abastece sua mochila no mercado da vila (Rações ${char.rations}/${supCap} e Tochas ${char.torches}/${supCap} • -12 PO).`);
      return;
    }

    if (activity === 'buy_smoke') {
      const tac = ensureTactics(char);
      if (char.gold < 30 || tac.smoke >= 3) return;
      char.gold -= 30;
      tac.smoke += 1;
      addLog(`💨 Comprou Bomba de Fumaça (${tac.smoke}/3) por 30 PO.`, 'success');
      global.LineageSystem.upsertMember(state.lineage, char);
      openVillageShop(`Você guarda uma **Bomba de Fumaça** (${tac.smoke}/3) no cinto tático (-30 PO).`);
      return;
    }

    if (activity === 'buy_fury') {
      const tac = ensureTactics(char);
      if (char.gold < 45 || tac.fury >= 3) return;
      char.gold -= 45;
      tac.fury += 1;
      addLog(`🔥 Comprou Elixir de Fúria (${tac.fury}/3) por 45 PO.`, 'success');
      global.LineageSystem.upsertMember(state.lineage, char);
      openVillageShop(`Você guarda um **Elixir de Fúria** (${tac.fury}/3) para os combates difíceis (-45 PO).`);
      return;
    }

    if (activity === 'enchant_weapon') {
      if ((char.level || 0) < 3 || char.gold < 95 || !char.equippedWeapon || char.equippedWeapon.name === 'Mãos Nuas' || char.equippedWeapon.enchant) return;
      char.gold -= 95;
      const enchId = global.DnD35.rollWeaponEnchant();
      const ench = global.DnD35.WEAPON_ENCHANTS[enchId];
      char.equippedWeapon.enchant = enchId;
      addLog(`✨ Arma encantada: ${char.equippedWeapon.name} [${ench.label}] (-95 PO)!`, 'success');
      global.LineageSystem.upsertMember(state.lineage, char);
      openVillageShop(`Runas brilham no aço! **${char.equippedWeapon.name}** agora é **${ench.label}** (${ench.desc}).`);
      return;
    }

    if (activity === 'enchant_armor') {
      if ((char.level || 0) < 3 || char.gold < 95 || !char.equippedArmor || char.equippedArmor.name === 'Roupas Comuns' || (char.equippedArmor.acBonus || 0) <= 0 || char.equippedArmor.enchant) return;
      char.gold -= 95;
      const enchId = global.DnD35.rollArmorEnchant();
      const ench = global.DnD35.ARMOR_ENCHANTS[enchId];
      char.equippedArmor.enchant = enchId;
      if (enchId === 'vital') {
        char.maxHp += 6;
        char.hp = Math.min(char.maxHp, char.hp + 6);
      }
      addLog(`✨ Armadura encantada: ${char.equippedArmor.name} [${ench.label}] (-95 PO)!`, 'success');
      global.LineageSystem.upsertMember(state.lineage, char);
      openVillageShop(`O ferreiro grava selos arcanos! **${char.equippedArmor.name}** agora é **${ench.label}** (${ench.desc}).`);
      return;
    }

    if (activity === 'inn') {
      char.hp = char.maxHp;
      char.energy = 100;
      char.hunger = 100;
      char.specialUses = char.maxSpecialUses;
      const cured = char.disease ? char.disease.name : null;
      char.disease = null;
      state.storyFlags.known_weakness = true; // Rumores na taverna!
      addLog(`🍺 Descansou na Estalagem da Vila (100% PV/Energia/Saciedade${cured ? ', curou ' + cured : ''} e ouviu rumores úteis).`, 'success');

      if (global.DnD35.isSpellcaster(char.classId)) {
        char.preparedSpells = [];
        openSpellPreparationScene('Você passa uma noite tranquila na Estalagem de Pedralva (100% PV, Energia e Saciedade). Antes de sair, prepare seus espaços de magia do dia.');
        return;
      }
      openVillageHub(`Uma noite quente na Estalagem restaurou completamente suas forças${cured ? ` e curou ${cured}` : ''}. No balcão, viajantes ainda sussurraram uma pista sobre o próximo chefe!`);
      return;
    }

    char.stats.activitiesDone = (char.stats.activitiesDone || 0) + 1;
    // A cada 12 atividades na vila, passa 1 ano de vida (ritmo fluido)
    if (char.stats.activitiesDone % 12 === 0) {
      char.age = (char.age || 18) + 1;
      if (char.age >= (char.maxAge || 80)) {
        triggerDeath(`Velhice tranquila aos ${char.age} anos na Vila de Pedralva`);
        return;
      }
    }

    if (activity === 'hunt') {
      const curHuntCount = char.stats.villageHuntCount || 0;
      if (char.stats.villageHuntLocked) {
        openVillageHub('Os rastros na mata esfriaram após sua falha anterior. Conclua o próximo capítulo para voltar a caçar nos arredores da vila.');
        return;
      }
      if (curHuntCount >= 10) {
        openVillageHub('Você já completou as 10 expedições de caça disponíveis neste capítulo. Parta para o próximo capítulo!');
        return;
      }

      char.energy = Math.max(20, (char.energy ?? 100) - 8);
      const huntDc = 10 + Math.floor((char.level || 0) * 0.65);
      const roll = global.DnD35.rollCheck(derived.skills.sobrevivencia || 0, huntDc, `Caçar & Coletar (Sobrevivência CD ${huntDc})`);
      logRoll(roll);
      char.stats.villageHuntCount = curHuntCount + 1;

      if (!roll.success) {
        char.stats.villageHuntLocked = true;
        addLog('✖ Falhou na caçada! Caçar & Coletar Ervas ficou indisponível até concluir o próximo capítulo.', 'danger');
        recordStoryBeat('Perdeu os rastros na mata perto da Vila de Pedralva e encerrou as caçadas até o próximo capítulo.');
        global.LineageSystem.upsertMember(state.lineage, char);
        openVillageHub('A caça percebeu sua aproximação e fugiu mata adentro sem deixar rastros. **Caçar & Coletar Ervas** ficará indisponível até você concluir o próximo capítulo!');
        return;
      }

      // Limite de absorção de Sobrevivência: no máximo +1 ganho via caça até subir para o próximo nível!
      const alreadyGainedAtLevel = char.stats.huntSkillGainedAtLevel === (char.level || 0);
      const maxVillageSkill = Math.max(4, (char.level || 0) + 3);
      const canGainSkill = !alreadyGainedAtLevel && (char.skillRanks.sobrevivencia || 0) < maxVillageSkill;
      if (canGainSkill) {
        char.skillRanks.sobrevivencia = (char.skillRanks.sobrevivencia || 0) + 1;
        char.stats.huntSkillGainedAtLevel = char.level || 0;
      }
      const skillText = canGainSkill
        ? ' e absorveu +1 em Sobrevivência'
        : ` (Sobrevivência já treinada no Nível ${char.level} — sobe novamente no próximo nível)`;

      char.rations = (char.rations || 0) + 2;
      const herbTier = (char.level || 0) >= 12 ? 'grave' : ((char.level || 0) >= 6 ? 'moderada' : 'leve');
      const foundPot = Math.random() < 0.45 ? addPotionTier(char, herbTier, 1) : 0;
      const foundPotName = foundPot ? POTION_TIERS[herbTier].name : '';
      const lvlMsg = grantXp(65);
      const note = `Sua caçada na borda da mata foi um sucesso (CD ${huntDc} • ${char.stats.villageHuntCount}/10)! Você voltou com +2 Rações${foundPot ? `, +1 ${foundPotName} (${getTotalPotions(char)}/${getMaxPotions(char)})` : ''}, +65 XP${skillText}.${lvlMsg ? ' ★ ' + lvlMsg : ''}`;
      recordStoryBeat(`Cumpriu uma jornada de caça nos arredores da Vila de Pedralva.`);
      global.LineageSystem.upsertMember(state.lineage, char);
      if (state.pendingAwakening) {
        presentClassAwakeningScene({ roomTitle: 'Vila de Pedralva' }, note);
        return;
      }
      openVillageHub(note);
      return;
    }

    if (activity === 'work') {
      const maxWorkGold = getVillageWorkGoldCap(char);
      const curWorkCount = char.stats.villageWorkCount || 0;
      if (char.stats.villageWorkLocked) {
        openVillageHub('Os mestres da vila encerraram suas vagas após a falha anterior. Conclua o próximo capítulo para voltar a trabalhar na vila.');
        return;
      }
      if (curWorkCount >= 10) {
        openVillageHub('Você já completou os 10 turnos de trabalho disponíveis na vila neste capítulo. Parta para o próximo capítulo!');
        return;
      }
      if ((char.gold || 0) >= maxWorkGold) {
        openVillageHub(`A vila já não tem mais trabalhos pagos para quem carrega ${char.gold} PO (teto de ${maxWorkGold} PO no Nível ${char.level}). Parta para explorar masmorras!`);
        return;
      }
      char.energy = Math.max(20, (char.energy ?? 100) - 8);
      const useStr = (derived.skills.atletismo || 0) >= (derived.skills.diplomacia || 0);
      const skKey = useStr ? 'atletismo' : 'diplomacia';
      const roll = global.DnD35.rollCheck(derived.skills[skKey] || 0, 10, useStr ? 'Trabalho na Forja (Atletismo)' : 'Comércio na Praça (Diplomacia)');
      logRoll(roll);
      char.stats.villageWorkCount = curWorkCount + 1;

      if (!roll.success) {
        char.stats.villageWorkLocked = true;
        addLog('✖ Falhou no serviço da vila! Trabalhar na Vila ficou indisponível até concluir o próximo capítulo.', 'danger');
        recordStoryBeat('Falhou em um serviço na Vila de Pedralva e perdeu as vagas temporárias até o próximo capítulo.');
        global.LineageSystem.upsertMember(state.lineage, char);
        openVillageHub('Você se atrapalhou durante o serviço e o mestre da oficina encerrou seu turno sem pagamento. **Trabalhar na Vila** ficará indisponível até você concluir o próximo capítulo!');
        return;
      }

      const maxVillageSkill = Math.max(4, (char.level || 0) + 3);
      const gainedSkill = (char.skillRanks[skKey] || 0) < maxVillageSkill;
      if (gainedSkill) {
        char.skillRanks[skKey] = (char.skillRanks[skKey] || 0) + 1;
      }
      const rawWage = 22 + global.DnD35.rollDie(12);
      const wage = Math.max(0, Math.min(rawWage, maxWorkGold - (char.gold || 0)));
      char.gold += wage;
      const gotTorch = Math.random() < 0.5 ? 1 : 0;
      if (gotTorch) char.torches = (char.torches || 0) + 1;
      const lvlMsg = grantXp(60);
      const skLabel = global.DnD35.SKILLS[skKey].name;
      const skillText = gainedSkill ? ` e absorveu +1 em ${skLabel}` : ` (${skLabel} já no teto +${maxVillageSkill} do seu nível)`;
      const capNote = char.gold >= maxWorkGold ? ` (teto da vila ${maxWorkGold} PO atingido)` : '';
      const note = `Você trabalhou bem na vila (${char.stats.villageWorkCount}/10) e recebeu +${wage} PO${capNote}${gotTorch ? ', +1 Tocha' : ''}, +60 XP${skillText}.${lvlMsg ? ' ★ ' + lvlMsg : ''}`;
      recordStoryBeat(`Trabalhou na Vila de Pedralva aprimorando ${skLabel}.`);
      global.LineageSystem.upsertMember(state.lineage, char);
      if (state.pendingAwakening) {
        presentClassAwakeningScene({ roomTitle: 'Vila de Pedralva' }, note);
        return;
      }
      openVillageHub(note);
    }
  }

  function startCampaignChapter() {
    const char = state.character;
    const order = ensureCampaignOrder(char);
    const chIdx = ((char.stats && char.stats.campaignChapter) || 0) % order.length;
    const chap = getChapterByOrderIndex(char, chIdx);
    startOneShot(false, chap);
  }

  function startOneShot(isNextFloor, forcedTheme) {
    const char = state.character;
    const race = global.DnD35.RACES[char.raceId] || global.DnD35.RACES.humano;

    // Avança o tempo de vida a cada andar / expedição concluída!
    if (isNextFloor) {
      const years = race.yearsPerFloor || 5;
      char.age = (char.age || race.startAge || 18) + years;
      addLog(`⏳ ${years} anos se passaram entre os andares. ${char.name} agora tem ${char.age} anos.`, 'lineage');
      if (char.age >= (char.maxAge || race.maxAge || 75)) {
        triggerDeath(`Velhice aos ${char.age} anos — o tempo finalmente alcançou seu corpo`);
        return state;
      }
    }

    state.theme = forcedTheme || pickNextTheme();
    state.weather = rollWeatherForBiome(state.theme.biome, state.theme.isDark);
    state.map = global.MapEngine.generateMap(state.theme, char.level);
    state.storyFlags = state.storyFlags && state.storyFlags.known_weakness ? { known_weakness: true } : {};
    state.usedEventIds = new Set();
    state.combat = null;
    state.turnCount = 1;
    state.prevPos = null;
    state.mode = 'playing';

    if (!char.stats) {
      char.stats = { roomsExplored: 0, monstersDefeated: 0, themesVisited: [], notableFoes: [] };
    }
    if (!char.stats.themesVisited.includes(state.theme.title)) {
      char.stats.themesVisited.push(state.theme.title);
    }

    // Restaura habilidades especiais no início de cada One-Shot
    char.specialUses = char.maxSpecialUses;
    char.hp = Math.max(char.hp, Math.ceil(char.maxHp * 0.8));
    char.energy = Math.max(char.energy || 0, 85);

    addLog(`Novo Andar iniciado: "${state.theme.title}" — Mapa ${state.map.size}x${state.map.size} (Nível ${char.level}, ${char.age} anos).`, 'lineage');
    recordStoryBeat(`Adentrou ${state.theme.title} aos ${char.age} anos, decidido(a) a descobrir o que o destino reservava.`);
    if (char.heritageNote) {
      addLog(`Legado ativo — ${char.heritageNote}.`, 'lineage');
    }

    const startCell = state.map.grid[state.map.start.y][state.map.start.x];
    state.currentScene = buildStartScene(startCell);
    if (global.Multiplayer && global.Multiplayer.state.active && global.Multiplayer.state.role === 'host') {
      global.Multiplayer.broadcastState();
    }
    return state;
  }

  function buildStartScene(cell) {
    const lineageHook = state.character.generation > 1
      ? ` O peso do sobrenome ${state.character.surname} acompanha cada passo seu — a ${state.character.generation}ª geração da linhagem entra em cena.`
      : '';
    const zeroHook = state.character.level === 0
      ? '\n\nVocê começa de mãos vazias, sem classe, sem ouro e sem equipamento. Explore as salas, colete o que puder e deixe suas escolhas despertarem sua verdadeira vocação.'
      : '';
    const darkHook = isInDarkness()
      ? '\n\n🌑 Este local é uma caverna/subterrâneo mergulhado na escuridão! Sem uma tocha acesa, você não enxerga as passagens no mapa — tateie no escuro ou encontre/acenda uma tocha.'
      : '';

    return {
      badge: state.character.level === 0 ? 'Início • Nível 0 (Sem Classe)' : 'Início do One-Shot',
      badgeType: 'story',
      title: cell.roomTitle,
      narrationId: state.theme ? `story_${state.theme.id}` : null,
      narrative: `${state.theme.hook}\n\n${cell.roomFlavor}${lineageHook}${zeroHook}${darkHook}`,
      hint: 'Escolha uma direção no Mapa (ou use as setas / WASD) para explorar. Você pode voltar por salas já visitadas sempre que precisar.',
      cards: buildNavigationCards()
    };
  }

  function buildNavigationCards() {
    const { x, y } = state.map.playerPos;
    const cell = state.map.grid[y][x];
    const cards = [];
    const dark = isInDarkness();

    global.MapEngine.DIRS.forEach(d => {
      if (cell.exits[d.key]) {
        const nx = x + d.dx;
        const ny = y + d.dy;
        const target = state.map.grid[ny][nx];
        const statusText = dark
          ? 'Escuridão total — você tateia a parede sem enxergar o que há adiante.'
          : (target.visited
            ? `Voltar para: ${target.roomTitle || 'Sala Explorada'}`
            : 'Caminho desconhecido (nova carta de história)');
        cards.push({
          id: `move_${d.key}`,
          kind: dark ? 'backtrack' : (target.visited ? 'backtrack' : 'move'),
          tag: dark ? `No Escuro • ${d.label}` : (target.visited ? `Retornar • ${d.label}` : `Avançar • ${d.label}`),
          title: dark ? `Tatear para o ${d.label}` : `Seguir para o ${d.label}`,
          desc: statusText,
          action: { type: 'move', dir: d.key }
        });
      }
    });

    const char = state.character;

    // Cartas de Tocha (Acender / Apagar)
    if (char.torchLit && char.torchTurns > 0) {
      cards.push({
        id: 'extinguish_torch',
        kind: 'backtrack',
        tag: `Tocha Acesa (${char.torchTurns} turnos)`,
        title: 'Apagar a Tocha',
        desc: 'Economiza a chama da tocha atual (em cavernas, você voltará a ficar no escuro).',
        action: { type: 'toggle_torch' }
      });
    } else if ((char.torches || 0) > 0 || (char.torchTurns || 0) > 0) {
      cards.push({
        id: 'light_torch',
        kind: 'gold',
        tag: `Iluminação • ${char.torches || 0} tocha(s)`,
        title: 'Acender Tocha',
        desc: 'Ilumina cavernas e revela os caminhos no mapa por 8 turnos.',
        action: { type: 'toggle_torch' }
      });
    }

    // Ações de sobrevivência & preparo disponíveis em qualquer sala livre
    if (char.rations > 0 && char.hunger < 90) {
      cards.push({
        id: 'eat_ration',
        kind: 'heal',
        tag: `Alimentação • ${char.rations} ração(ões)`,
        title: 'Comer Ração de Viagem',
        desc: 'Restaura +45% de Saciedade e +2 PV imediatamente.',
        action: { type: 'eat_ration' }
      });
    }

    cards.push({
      id: 'camp_rest',
      kind: 'safe',
      tag: global.DnD35.isSpellcaster(char.classId) ? 'Descanso & Preparar Magias' : 'Acampamento • 1 Dia',
      title: global.DnD35.isSpellcaster(char.classId) ? 'Acampar, Descansar & Preparar Magias' : 'Acampar e Descansar',
      desc: `Recupera Energia, PV e habilidades (consome 1 ração se tiver)${global.DnD35.isSpellcaster(char.classId) ? ' e permite memorizar seus slots de magia.' : '.'}`,
      action: { type: 'camp_rest' }
    });

    if (char.disease && char.potions > 0) {
      cards.push({
        id: 'cure_disease_potion',
        kind: 'heal',
        tag: `Doença: ${char.disease.name}`,
        title: 'Usar Poção como Antídoto',
        desc: `Consome 1 Poção para curar ${char.disease.name} imediatamente.`,
        action: { type: 'cure_disease_potion' }
      });
    }

    // Magias utilitárias preparadas fora de combate (Curar Ferimentos / Curar Doença)
    if (global.DnD35.isSpellcaster(char.classId) && char.preparedSpells && char.preparedSpells.length) {
      const avail = global.DnD35.getAvailableSpells(char);
      const uniqueIds = Array.from(new Set(char.preparedSpells));
      uniqueIds.forEach(spId => {
        const sp = avail.find(s => s.id === spId);
        if (sp && sp.mode === 'any') {
          const count = char.preparedSpells.filter(id => id === spId).length;
          cards.push({
            id: `cast_explore_${sp.id}`,
            kind: 'lineage',
            tag: `Magia Preparada (${count}x)`,
            title: `Conjurar ${sp.name}`,
            desc: sp.desc,
            action: { type: 'cast_explore_spell', spellId: sp.id }
          });
        }
      });
    }

    // Opção de beber poção de cura se ferido
    if (char.hp < char.maxHp && char.potions > 0) {
      const potBonus = 3 + (char.level * 2);
      cards.push({
        id: 'drink_potion_explore',
        kind: 'heal',
        tag: `Item • ${char.potions} restante(s)`,
        title: 'Beber Poção de Cura',
        desc: `Recupera 1d8 + ${potBonus} pontos de vida imediatamente antes de seguir.`,
        action: { type: 'use_potion' }
      });
    }

    return cards;
  }

  function applySurvivalStep() {
    const char = state.character;
    const w = getWeather();
    const extraHunger = w.id === 'calor' ? 1 : 0;
    char.hunger = Math.max(0, (char.hunger ?? 100) - (2 + extraHunger));
    char.energy = Math.max(0, (char.energy ?? 100) - 2);

    // Queima da tocha acesa (chuva desgasta mais rápido e tempestade ao ar livre pode apagar!)
    if (char.torchLit && char.torchTurns > 0) {
      const burn = (w.id === 'chuva' && state.theme && !state.theme.isDark) ? 2 : 1;
      char.torchTurns -= burn;
      if (w.id === 'tempestade' && state.theme && !state.theme.isDark && Math.random() < 0.45) {
        char.torchLit = false;
        addLog('⛈ Uma rajada de vento e chuva da tempestade apagou sua tocha!', 'danger');
      } else if (char.torchTurns <= 0) {
        char.torchLit = false;
        char.torchTurns = 0;
        addLog('🌑 Sua tocha se apagou! O ambiente mergulha nas sombras.', 'danger');
      }
    }

    if (char.hunger === 0) {
      char.hp -= 1;
      addLog('⚠ Fome extrema! Você perde -1 PV por inanição. Coma uma ração!', 'danger');
      if (char.hp <= 0) {
        triggerDeath('Inanição — sucumbiu à fome nas profundezas');
        return false;
      }
    } else if (char.hunger <= 15) {
      addLog('⚠ Você está faminto (-2 em ataques e perícias).', 'danger');
    }

    if (char.energy === 0) {
      char.hp -= 1;
      addLog('⚠ Exaustão severa! Você perde -1 PV e precisa descansar.', 'danger');
      if (!char.disease && Math.random() < 0.12) {
        tryInfectCharacter('febre_catacumbas');
      }
      if (char.hp <= 0) {
        triggerDeath('Exaustão extrema — seu corpo não suportou seguir sem descanso');
        return false;
      }
    }

    if (char.disease) {
      const dmg = char.disease.dmgPerStep || 1;
      char.hp -= dmg;
      addLog(`☣ ${char.disease.name} drena -${dmg} PV. Procure cura ou descanse!`, 'danger');
      if (char.hp <= 0) {
        triggerDeath(`Doença (${char.disease.name})`);
        return false;
      }
    }

    return true;
  }

  function tryInfectCharacter(preferredId) {
    const char = state.character;
    if (char.disease) return false;
    const derived = global.DnD35.getDerivedStats(char);
    const disease = preferredId
      ? (global.DnD35.DISEASES.find(d => d.id === preferredId) || global.DnD35.DISEASES[0])
      : global.StoryData.pickRandom(global.DnD35.DISEASES);
    const roll = global.DnD35.rollCheck(derived.fort, disease.dc, `Fortitude vs ${disease.name}`);
    logRoll(roll);
    if (!roll.success) {
      char.disease = Object.assign({}, disease);
      addLog(`☣ Você contraiu ${disease.name}! ${disease.desc}`, 'danger');
      return true;
    }
    return false;
  }

  function moveInDirection(dirKey) {
    if (state.mode !== 'playing') return;
    if (state.currentScene && state.currentScene.locked) return;

    const oldPos = Object.assign({}, state.map.playerPos);
    const result = global.MapEngine.movePlayer(state.map, dirKey);
    if (!result) return;

    state.prevPos = oldPos;
    const prevTime = getTimeOfDay().id;
    state.turnCount += 1;
    const newTime = getTimeOfDay().id;

    // Avisos de transição de Dia/Noite (especialmente na Floresta fechada!)
    if (prevTime !== newTime && state.theme && !state.theme.isDark) {
      if (newTime === 'entardecer' && state.theme.biome === 'floresta') {
        addLog('🌅 O sol está se pondo sobre a floresta fechada — prepare uma tocha antes de anoitecer!', 'info');
      } else if (newTime === 'noite' && state.theme.biome === 'floresta') {
        addLog('🌙 Anoiteceu dentro da floresta fechada! Sem tocha acesa, as trilhas somem na escuridão.', 'danger');
      } else if (newTime === 'dia' && prevTime === 'noite') {
        addLog('☀ O dia amanheceu, dissipando as sombras da noite.', 'success');
      }
    }

    // Mudança climática natural a cada 5 turnos em biomas a céu aberto
    if (state.theme && !state.theme.isDark && state.turnCount % 5 === 0) {
      const prevW = getWeather().id;
      const nextW = rollWeatherForBiome(state.theme.biome, false);
      state.weather = nextW;
      if (nextW.id !== prevW) {
        addLog(`Clima mudou para ${nextW.label} — ${nextW.desc}`, nextW.id === 'tempestade' ? 'danger' : 'info');
      }
    }

    // Aplica fome, cansaço e doença ao caminhar
    if (!applySurvivalStep()) return;

    const cell = result.cell;
    global.StoryData.generateRoomIdentity(state.theme, cell);

    if (result.wasVisited) {
      handleRevisitRoom(cell, result.direction);
    } else {
      handleNewRoom(cell, result.direction);
    }
  }

  function handleRevisitRoom(cell, dirLabel) {
    addLog(`Retornou para o ${dirLabel}: ${cell.roomTitle} (${cell.x + 1},${cell.y + 1}).`, 'info');

    // Se a sala ainda não foi concluída (ex: recuou de um combate), reabre o desafio!
    if (!cell.cleared && (cell.type === 'combat' || cell.type === 'boss')) {
      handleNewRoom(cell, dirLabel);
      return;
    }

    // Pequena chance (15%) de encontro errante ao vagar demais em salas comuns já limpas (exceto trechos calmos sem combate)
    if (cell.type !== 'start' && cell.type !== 'shrine' && !cell.noCombat && cell.visitCount >= 3 && Math.random() < 0.15) {
      addLog('Um patrulheiro errante surgiu nos corredores já percorridos!', 'danger');
      startCombatEncounter(cell, false, 'Enquanto você refazia seus passos, passos pesados ecoaram atrás de você — um inimigo errante bloqueou a passagem!');
      return;
    }

    const summary = cell.resolvedSummary
      ? `\n\nMemória do local: ${cell.resolvedSummary}`
      : '';

    state.currentScene = {
      badge: 'Sala Revisitada (Retorno)',
      badgeType: 'safe',
      title: cell.roomTitle,
      narrative: `Você retorna com cautela para ${cell.roomTitle}. ${cell.roomFlavor}${summary}`,
      hint: 'Este trecho já é conhecido. Escolha por onde continuar no mapa 5x5.',
      cards: buildNavigationCards()
    };
  }

  function handleNewRoom(cell, dirLabel) {
    if (state.character.stats) {
      state.character.stats.roomsExplored += 1;
    }
    addLog(`Explorou ao ${dirLabel}: ${cell.roomTitle} (${cell.x + 1},${cell.y + 1}).`, 'info');

    const activeBiome = (cell && cell.stageBiome) || (state.theme && state.theme.biome);

    // Encontro Aleatório Marcante do bioma atual (ex: Navio Pirata, Emboscada Real, Caçada Selvagem, Culto do Eclipse...)
    // Nunca dispara no trecho calmo sem batalha (noCombat), na sala inicial ou na sala do Chefe.
    if (activeBiome && !cell.noCombat && cell.type !== 'boss' && cell.type !== 'start') {
      const biomeEvents = (global.StoryData.BIOME_EVENTS && global.StoryData.BIOME_EVENTS[activeBiome]) || [];
      const sigEv = biomeEvents.find(e => e.signatureEncounter && !state.usedEventIds.has(e.id));
      if (sigEv && Math.random() < 0.28) {
        state.usedEventIds.add(sigEv.id);
        addLog(`⚠ Encontro Aleatório: ${sigEv.title}`, 'danger');
        presentEventScene(cell, sigEv, sigEv.tag || 'Encontro Aleatório', 'danger');
        return;
      }
    }

    if (cell.type === 'boss') {
      const wovenBoss = weaveStoryMemory('boss');
      recordStoryBeat(`Alcançou o coração de ${state.theme.title} para encarar o guardião final.`);
      startCombatEncounter(cell, true, `${cell.roomFlavor}${wovenBoss}`);
      return;
    }

    if (cell.type === 'combat') {
      startCombatEncounter(cell, false, `${cell.roomFlavor} Algo se move nas sombras e avança contra você!`);
      return;
    }

    if (cell.type === 'trap') {
      const trap = global.StoryData.pickRandom(global.StoryData.TRAPS);
      presentEventScene(cell, trap, 'Armadilha', 'danger');
      return;
    }

    if (cell.type === 'shrine') {
      const shrine = global.StoryData.pickRandom(global.StoryData.SHRINES);
      presentEventScene(cell, shrine, 'Refúgio / Santuário', 'safe');
      return;
    }

    if (cell.type === 'merchant') {
      const merchant = global.StoryData.pickRandom(global.StoryData.MERCHANTS);
      presentEventScene(cell, merchant, 'Comércio Errante', 'story');
      return;
    }

    if (cell.type === 'echo') {
      presentAncestralEchoScene(cell);
      return;
    }

    // Sala de História (prioriza eventos específicos do bioma/etapa atual!)
    const biomePool = (activeBiome && global.StoryData.BIOME_EVENTS && global.StoryData.BIOME_EVENTS[activeBiome]) || [];
    const availBiome = biomePool.filter(ev => !state.usedEventIds.has(ev.id) && !(cell.noCombat && ev.signatureEncounter));
    let ev;
    if (availBiome.length && Math.random() < 0.65) {
      ev = global.StoryData.pickRandom(availBiome);
    } else {
      const available = global.StoryData.STORY_EVENTS.filter(item =>
        !state.usedEventIds.has(item.id) &&
        !(cell.noCombat && Array.isArray(item.choices) && item.choices.some(c => c.type === 'combat_trigger'))
      );
      const safeFallback = cell.noCombat
        ? global.StoryData.STORY_EVENTS.filter(item => !(Array.isArray(item.choices) && item.choices.some(c => c.type === 'combat_trigger')))
        : global.StoryData.STORY_EVENTS;
      const pool = available.length ? available : (safeFallback.length ? safeFallback : global.StoryData.STORY_EVENTS);
      ev = global.StoryData.pickRandom(pool);
    }
    state.usedEventIds.add(ev.id);
    presentEventScene(cell, ev, ev.tag || 'Carta de História', 'story');
  }

  function presentAncestralEchoScene(cell) {
    const deadAncestors = global.LineageSystem.getDeadAncestors(state.lineage);
    const ancestor = deadAncestors.length ? global.StoryData.pickRandom(deadAncestors) : null;

    const text = ancestor
      ? `${cell.roomFlavor}\n\nEncostado a uma coluna há um marco de pedra com o brasão da família ${state.character.surname}. Um sussurro familiar ecoa na sala — a memória de ${ancestor.name} (${ancestor.className} Nv.${ancestor.level}), que caiu enfrentando ${ancestor.causeOfDeath || 'as sombras'}.`
      : `${cell.roomFlavor}\n\nVocê encontra um altar antigo gravado com nomes de aventureiros esquecidos. Há espaço em branco para gravar o brasão da casa ${state.character.surname}.`;

    const ev = {
      id: 'eco_ancestral',
      title: ancestor ? `Eco de ${ancestor.name} ${ancestor.surname}` : 'O Monólito das Linhagens',
      text,
      choices: [
        {
          id: 'honrar_linhagem',
          title: ancestor ? 'Honrar a memória do antecessor' : 'Gravar o nome da sua família',
          type: 'safe',
          desc: 'Recebe inspiração ancestral (+PV e +XP).',
          onSuccess: {
            text: ancestor
              ? `Você toca o brasão e promete levar o legado de ${ancestor.name} mais longe. Uma calma firme aquece seu peito.`
              : `Você entalha o nome ${state.character.name} ${state.character.surname} na pedra. A história da sua linhagem ecoará neste lugar.`,
            hpDelta: 6,
            xp: 170,
            flag: 'blessed',
            deed: ancestor ? `Honrou o eco de ${ancestor.name}` : 'Gravou o brasão da família no Monólito'
          }
        },
        {
          id: 'buscar_reliquia',
          title: 'Vasculhar oferendas ao redor',
          type: 'skill',
          skill: 'perceber',
          dcOffset: 10,
          desc: 'Procura itens úteis deixados por viajantes anteriores.',
          onSuccess: {
            text: 'Entre velas apagadas, você encontra uma poção intacta e moedas antigas.',
            potions: 1,
            gold: 25,
            xp: 140
          },
          onFail: {
            text: 'Apenas cinzas e metal corroído restam ao redor do marco.',
            xp: 60
          }
        }
      ]
    };

    presentEventScene(cell, ev, 'Eco de Linhagem', 'lineage');
  }

  function presentEventScene(cell, ev, badge, badgeType) {
    const derived = global.DnD35.getDerivedStats(state.character);
    const level = state.character.level;

    // Contexto dinâmico baseado em escolhas anteriores (a história lembra!)
    const extraContext = weaveStoryMemory('event');

    const cards = ev.choices.map(ch => {
      let tag = 'Escolha';
      let kind = 'story';
      let dc = null;

      if (ch.type === 'skill') {
        const sk = global.DnD35.SKILLS[ch.skill];
        dc = Math.max(9, (level === 0 ? ch.dcOffset - 2 : ch.dcOffset) + Math.floor(level * 0.8));
        const mod = derived.skills[ch.skill] || 0;
        tag = `${sk.name} (${global.DnD35.formatMod(mod)}) • CD ${dc}`;
        kind = 'skill';
      } else if (ch.type === 'save') {
        dc = Math.max(9, (level === 0 ? ch.dcOffset - 2 : ch.dcOffset) + Math.floor(level * 0.8));
        const saveMap = { fort: ['Fortitude', derived.fort], ref: ['Reflexos', derived.ref], will: ['Vontade', derived.will] };
        const info = saveMap[ch.save];
        tag = `${info[0]} (${global.DnD35.formatMod(info[1])}) • CD ${dc}`;
        kind = 'danger';
      } else if (ch.type === 'buy') {
        tag = `Custo: ${ch.cost} PO (Você tem ${state.character.gold} PO)`;
        kind = 'gold';
      } else if (ch.type === 'combat_trigger') {
        tag = 'Iniciar Combate';
        kind = 'combat';
      } else if (ch.type === 'risk') {
        tag = 'Sacrifício & Poder';
        kind = 'danger';
      } else {
        tag = 'Ação Segura';
        kind = 'safe';
      }

      return {
        id: ch.id,
        kind,
        tag,
        title: ch.title,
        desc: ch.desc,
        disabled: ch.type === 'buy' && state.character.gold < ch.cost,
        action: { type: 'event_choice', choice: ch, dc, evTitle: ev.title }
      };
    });

    // Em mercador ou santuário, permite também sair sem interagir
    if (cell.type === 'merchant') {
      cards.push({
        id: 'leave_merchant',
        kind: 'safe',
        tag: 'Seguir Viagem',
        title: 'Despedir-se do Mascate',
        desc: 'Guarda seu ouro e libera os caminhos da sala.',
        action: { type: 'leave_event', summary: 'Passou pelo mascate das profundezas.' }
      });
    }

    state.currentScene = {
      badge,
      badgeType,
      title: `${cell.roomTitle} — ${ev.title}`,
      narrationId: ev && ev.id ? `ev_${ev.id}` : null,
      narrative: `${cell.roomFlavor}\n\n${ev.text}${extraContext}`,
      hint: 'Escolha uma Carta de Decisão para moldar a história desta sala.',
      locked: true,
      cards
    };
  }

  function getCurrentCell() {
    if (!state.map) return null;
    return state.map.grid[state.map.playerPos.y][state.map.playerPos.x];
  }

  function resolveEventChoice(payload) {
    const { choice, dc, evTitle } = payload;
    const cell = payload.cell && state.map ? state.map.grid[state.map.playerPos.y][state.map.playerPos.x] : getCurrentCell();
    const char = state.character;
    const derived = global.DnD35.getDerivedStats(char);

    if (choice.type === 'combat_trigger') {
      startCombatEncounter(
        cell,
        false,
        choice.combatIntro || 'Você aproveita o elemento surpresa e parte para o ataque!',
        choice.forcedMonsterId || null
      );
      return;
    }

    if (choice.type === 'buy') {
      if (char.gold < choice.cost) return;
      char.gold -= choice.cost;
      applyOutcome(choice.onSuccess, cell, evTitle, null);
      return;
    }

    if (choice.type === 'skill') {
      bumpAffinityFromSkill(choice.skill);
      const sk = global.DnD35.SKILLS[choice.skill];
      const wMod = (getWeather().id === 'nevoa' && choice.skill === 'furtividade') ? 1 : 0;
      const bonus = (derived.skills[choice.skill] || 0) + (state.storyFlags.blessed ? 1 : 0) + wMod;
      const roll = global.DnD35.rollCheck(bonus, dc, sk.name);
      logRoll(roll);
      const outcome = roll.success ? choice.onSuccess : choice.onFail;
      applyOutcome(outcome, cell, evTitle, roll);
      return;
    }

    if (choice.type === 'save') {
      const saveMap = { fort: ['Fortitude', derived.fort], ref: ['Reflexos', derived.ref], will: ['Vontade', derived.will] };
      const info = saveMap[choice.save];
      const roll = global.DnD35.rollCheck(info[1], dc, info[0]);
      logRoll(roll);
      const outcome = roll.success ? choice.onSuccess : choice.onFail;
      applyOutcome(outcome, cell, evTitle, roll);
      return;
    }

    // safe / risk
    applyOutcome(choice.onSuccess, cell, evTitle, null);
  }

  function applyOutcome(outcome, cell, evTitle, roll) {
    const char = state.character;
    const effects = [];

    if (outcome.hpDelta) {
      // No Nível 0, reduz danos negativos de armadilhas/eventos pela metade para evitar morte instantânea
      const adjDelta = (outcome.hpDelta < 0 && char.level === 0)
        ? Math.max(-3, Math.ceil(outcome.hpDelta * 0.5))
        : outcome.hpDelta;
      char.hp = Math.min(char.maxHp, char.hp + adjDelta);
      effects.push(adjDelta > 0 ? `+${adjDelta} PV` : `${adjDelta} PV`);
    }
    if (outcome.healFullFraction) {
      const healAmt = Math.max(4, Math.round(char.maxHp * outcome.healFullFraction));
      char.hp = Math.min(char.maxHp, char.hp + healAmt);
      effects.push(`+${healAmt} PV`);
    }
    if (outcome.restoreSpecial) {
      char.specialUses = char.maxSpecialUses;
      effects.push('Habilidades recarregadas');
    }
    if (outcome.gold) {
      char.gold += outcome.gold;
      effects.push(`+${outcome.gold} PO`);
    }
    if (outcome.potions) {
      const addedPot = addPotions(char, outcome.potions);
      if (addedPot > 0) effects.push(`+${addedPot} Poção`);
      else if (outcome.potions > 0) effects.push(`Poções no limite (${getMaxPotions(char)}/${getMaxPotions(char)})`);
    }
    if (outcome.rations) {
      char.rations = (char.rations || 0) + outcome.rations;
      effects.push(`+${outcome.rations} Ração(ões)`);
    }
    if (outcome.torches) {
      char.torches = (char.torches || 0) + outcome.torches;
      effects.push(`+${outcome.torches} Tocha(s)`);
    }
    if (outcome.hungerDelta) {
      char.hunger = Math.min(100, Math.max(0, (char.hunger ?? 85) + outcome.hungerDelta));
    }
    if (outcome.energyDelta) {
      char.energy = Math.min(100, Math.max(0, (char.energy ?? 90) + outcome.energyDelta));
    }
    if (outcome.cureDisease && char.disease) {
      effects.push(`Curado de ${char.disease.name}`);
      char.disease = null;
    }
    if (outcome.diseaseId) {
      if (tryInfectCharacter(outcome.diseaseId)) {
        effects.push(`Contraiu doença!`);
      }
    }
    if (outcome.weaponBonus) {
      char.weaponBonus += outcome.weaponBonus;
      effects.push(`+${outcome.weaponBonus} Ataque/Dano`);
    }
    if (outcome.armorBonus) {
      char.armorBonus += outcome.armorBonus;
      effects.push(`+${outcome.armorBonus} CA`);
    }
    if (outcome.grantLoot) {
      const lootText = grantProgressiveLoot(char);
      if (lootText) effects.push(lootText);
    }
    if (outcome.flag) {
      state.storyFlags[outcome.flag] = true;
    }
    if (outcome.deed && !char.deeds.includes(outcome.deed)) {
      char.deeds.push(outcome.deed);
    }
    if (outcome.xp) {
      const lvlMsg = grantXp(outcome.xp);
      effects.push(`+${outcome.xp} XP`);
      if (lvlMsg) effects.push(lvlMsg);
    }

    cell.cleared = true;
    cell.resolvedSummary = outcome.text;
    recordStoryBeat(`Em ${cell.roomTitle}: ${outcome.text}`);

    if (char.hp <= 0) {
      triggerDeath(evTitle || 'Armadilha mortal');
      return;
    }

    global.LineageSystem.upsertMember(state.lineage, char);

    if (state.pendingAwakening) {
      presentClassAwakeningScene(cell, outcome.text);
      return;
    }

    const rollSummary = roll
      ? `[d20: ${roll.d20} ${global.DnD35.formatMod(roll.bonus)} = ${roll.total} vs CD ${roll.dc} — ${roll.success ? 'SUCESSO' : 'FALHA'}]\n\n`
      : '';
    const effText = effects.length ? `\n\nEfeitos: ${effects.join(' • ')}` : '';

    state.currentScene = {
      badge: roll ? (roll.success ? 'Sucesso no Teste' : 'Consequência') : 'Desfecho',
      badgeType: roll ? (roll.success ? 'safe' : 'danger') : 'story',
      title: cell.roomTitle,
      narrative: `${rollSummary}${outcome.text}${effText}`,
      hint: 'Sala concluída! Escolha uma direção no Mapa 5x5 ou nas cartas abaixo para continuar.',
      locked: false,
      cards: buildNavigationCards()
    };
  }

  function leaveEvent(payload) {
    const cell = getCurrentCell();
    if (cell) {
      cell.cleared = true;
      cell.resolvedSummary = payload.summary;
    }
    state.currentScene = {
      badge: 'Caminho Livre',
      badgeType: 'safe',
      title: cell ? cell.roomTitle : 'Sala',
      narrative: `${payload.summary} Os corredores adiante e atrás de você estão livres.`,
      hint: 'Escolha para onde ir no mapa.',
      locked: false,
      cards: buildNavigationCards()
    };
  }

  // ==================== COMBATE POR CARTAS D&D 3.5 ====================

  function executeEnemyTurn(enemy, lines) {
    const c = state.combat;
    if (!c || !enemy || enemy.hp <= 0) return false;
    const mpActive = Boolean(global.Multiplayer && global.Multiplayer.state.active);
    const isGroup = mpActive && global.Multiplayer.getAliveOnlineParty().length > 1;
    let targetChar = state.character;
    let targetDerived = global.DnD35.getDerivedStats(targetChar);

    if (isGroup) {
      const aliveList = global.Multiplayer.getAliveOnlineParty();
      if (aliveList.length > 0) {
        const picked = global.StoryData.pickRandom(aliveList);
        targetChar = picked.character;
        targetDerived = global.DnD35.getDerivedStats(targetChar);
      }
    }

    const isDefendingTarget = (targetChar === state.character && c.defending);
    const isMageArmorTarget = (targetChar === state.character && c.mageArmor);
    const targetAc = targetDerived.ac + (isDefendingTarget ? 4 : 0) + (isMageArmorTarget ? 4 : 0);

    // Habilidade Especial do Chefe a cada 3 rodadas!
    if (c.isBoss && c.round >= 2 && c.round % 3 === 0 && c.bossSpecialRound !== c.round) {
      c.bossSpecialRound = c.round;
      const spDc = Math.min(24, 11 + Math.floor((enemy.cr || 1) / 2));
      let spName = 'Pulso Arcano';
      let spSaveKey = 'ref';
      let spSaveLabel = 'Reflexos';
      if (enemy.type === 'dragao') {
        spName = 'Baforada Elemental';
        spSaveKey = 'ref';
        spSaveLabel = 'Reflexos';
      } else if (enemy.type === 'morto-vivo' || enemy.type === 'demonio') {
        spName = 'Grito do Abismo';
        spSaveKey = 'will';
        spSaveLabel = 'Vontade';
      } else if (enemy.type === 'gigante' || enemy.type === 'fera' || enemy.type === 'monstro') {
        spName = 'Investida Sísmica';
        spSaveKey = 'fort';
        spSaveLabel = 'Fortitude';
      }
      const spSaveVal = targetDerived[spSaveKey] || 0;
      const spRoll = global.DnD35.rollCheck(spSaveVal, spDc, `${spSaveLabel} vs ${spName}`);
      logRoll(spRoll);
      const rawSpDmg = Math.max(3, Math.round(global.DnD35.rollDie(enemy.dmgDie) + (enemy.dmgBonus || 0) * 1.15));
      const finalSpDmg = spRoll.success ? Math.max(1, Math.floor(rawSpDmg / 2)) : rawSpDmg;
      targetChar.hp -= finalSpDmg;
      addLog(`⚠ ${enemy.name} usou ${spName}! ${targetChar.name} ${spRoll.success ? 'resistiu parcialmente' : 'foi atingido em cheio'} (-${finalSpDmg} PV).`, 'danger');
      lines.push(`⚠ ${enemy.name} desencadeia **${spName}**! (${spSaveLabel}: ${spRoll.total} vs CD ${spDc}) — ${targetChar.name} sofre ${finalSpDmg} de dano${spRoll.success ? ' (metade por resistir!)' : '!'}`);
      if (targetChar.hp <= 0) {
        const prevChar = state.character;
        state.character = targetChar;
        triggerDeath(`${enemy.name} (${spName})`);
        state.character = prevChar;
        if (state.mode === 'death') return true;
      }
      return false;
    }

    const mRoll = global.DnD35.rollCheck(enemy.atk, targetAc, `${enemy.name} ataca ${targetChar.name}`);

    if (mRoll.success) {
      let mDmg = Math.max(1, global.DnD35.rollDie(enemy.dmgDie) + (enemy.dmgBonus || 0));
      if (mRoll.isCrit) mDmg = Math.round(mDmg * 1.5);
      targetChar.hp -= mDmg;
      addLog(`${enemy.name} acertou ${targetChar.name} (${mRoll.total} vs CA ${targetAc}) causando -${mDmg} PV!`, 'danger');
      lines.push(`${enemy.name} ataca ${targetChar.name} (${mRoll.total} vs CA ${targetAc}) e causa ${mDmg} de dano!`);

      if (targetChar.equippedArmor && targetChar.equippedArmor.enchant === 'espinhosa') {
        enemy.hp -= 2;
        lines.push(`✦ Armadura Espinhosa reflete 2 de dano em ${enemy.name}!`);
        addLog(`✦ Espinhos refletiram 2 de dano em ${enemy.name}.`, 'info');
      }

      if ((enemy.type === 'fera' || enemy.type === 'morto-vivo') && !targetChar.disease && Math.random() < 0.18) {
        const prevChar = state.character;
        state.character = targetChar;
        if (tryInfectCharacter()) {
          lines.push(`☣ A ferida infeccionou: ${targetChar.name} contraiu ${targetChar.disease.name}!`);
        }
        state.character = prevChar;
      }
    } else {
      addLog(`${enemy.name} errou o golpe em ${targetChar.name} (${mRoll.total} vs CA ${targetAc}).`, 'info');
      lines.push(`${enemy.name} avança contra ${targetChar.name} (${mRoll.total} vs CA ${targetAc}), mas o golpe é bloqueado!`);
    }

    if (targetChar.hp <= 0) {
      const prevChar = state.character;
      state.character = targetChar;
      triggerDeath(enemy.name);
      state.character = prevChar;
      if (state.mode === 'death') return true;
    }
    return false;
  }

  function advanceInitiativeToNextPlayer(lines) {
    const c = state.combat;
    if (!c || !c.initiativeQueue || !c.initiativeQueue.length) return false;
    const mpActive = Boolean(global.Multiplayer && global.Multiplayer.state.active);
    const maxSteps = c.initiativeQueue.length * 3;
    let steps = 0;

    while (steps < maxSteps) {
      steps += 1;
      const entry = c.initiativeQueue[c.initCursor];
      if (!entry) {
        c.initCursor = 0;
        continue;
      }

      if (entry.kind === 'enemy') {
        const enemy = c.enemies[entry.enemyIndex];
        if (enemy && enemy.hp > 0) {
          const died = executeEnemyTurn(enemy, lines);
          if (died) return true;
        }
        c.initCursor += 1;
        if (c.initCursor >= c.initiativeQueue.length) {
          c.initCursor = 0;
          c.round += 1;
        }
        continue;
      }

      // É um jogador: verifica se está vivo e online
      let isAlivePlayer = true;
      if (mpActive) {
        const member = global.Multiplayer.state.party.find(p => p.peerId === entry.id);
        isAlivePlayer = Boolean(member && member.online && member.character && member.character.status === 'alive');
      } else {
        isAlivePlayer = Boolean(state.character && state.character.status === 'alive');
      }

      if (isAlivePlayer) {
        c.activeTurnPeerId = entry.id;
        return false;
      }

      c.initCursor += 1;
      if (c.initCursor >= c.initiativeQueue.length) {
        c.initCursor = 0;
        c.round += 1;
      }
    }
    return false;
  }

  function selectCombatTarget(enemyIdx) {
    const c = state.combat;
    if (!c || !c.enemies || !c.enemies[enemyIdx]) return;
    if (c.enemies[enemyIdx].hp <= 0) return;
    c.targetEnemyIndex = enemyIdx;
    c.monster = c.enemies[enemyIdx];
    refreshCombatScene();
  }

  function startCombatEncounter(cell, isBoss, introText, forcedMonsterId) {
    const curBiome = (cell && cell.stageBiome) || (state.theme && state.theme.biome) || null;
    const picked = global.DnD35.pickMonsterForLevel(state.character.level, isBoss, curBiome, forcedMonsterId);
    const mpActive = global.Multiplayer && global.Multiplayer.state.active;
    const aliveParty = mpActive ? global.Multiplayer.getAliveOnlineParty() : [];
    const partySize = aliveParty.length || 1;

    // Monta lista de inimigos individuais (1 monstro ou 2 monstros em Dupla!)
    let enemies;
    if (picked.packMembers && picked.packMembers.length) {
      enemies = picked.packMembers.map(em => Object.assign({}, em));
    } else {
      enemies = [Object.assign({}, picked, {
        eid: 'enemy_1',
        shortName: picked.name.split(' ')[0],
        initMod: Math.max(0, Math.floor((picked.atk || 1) / 2))
      })];
    }

    if (global.LineageSystem && global.LineageSystem.recordBestiarySighting) {
      enemies.forEach(em => global.LineageSystem.recordBestiarySighting(state.lineage, em, false));
    }

    // Escalona PV dos monstros para grupos de 2 a 5 jogadores
    if (partySize > 1) {
      enemies.forEach(em => {
        em.hp = Math.round(em.hp * (1 + (partySize - 1) * 0.55));
        em.maxHp = em.hp;
        em.xp = Math.round(em.xp * (1 + (partySize - 1) * 0.25));
      });
    }

    // Rola Iniciativa (1d20 + modificador) para TODOS os participantes: jogadores + cada monstro!
    const initiativeQueue = [];
    const turnInits = {};
    if (mpActive && aliveParty.length > 0) {
      aliveParty.forEach(p => {
        const d = global.DnD35.getDerivedStats(p.character);
        const initVal = global.DnD35.rollDie(20) + d.initiative;
        turnInits[p.peerId] = initVal;
        initiativeQueue.push({ kind: 'player', id: p.peerId, name: p.character.name, initVal });
      });
    } else {
      const d = global.DnD35.getDerivedStats(state.character);
      const initVal = global.DnD35.rollDie(20) + d.initiative;
      turnInits.solo = initVal;
      initiativeQueue.push({ kind: 'player', id: 'solo', name: state.character.name, initVal });
    }

    enemies.forEach((em, idx) => {
      const initVal = global.DnD35.rollDie(20) + (em.initMod || 0);
      initiativeQueue.push({ kind: 'enemy', id: em.eid, name: em.shortName || em.name, enemyIndex: idx, initVal });
    });

    initiativeQueue.sort((a, b) => (b.initVal - a.initVal) || (a.kind === 'player' ? -1 : 1));
    const turnOrder = initiativeQueue.filter(e => e.kind === 'player').map(e => e.id);
    const orderStr = initiativeQueue.map(e => `${e.name} (${e.initVal})`).join(' → ');
    addLog(`🎲 Iniciativa: ${orderStr}`, 'roll');

    state.mode = 'combat';
    const openingLines = [introText || picked.desc];
    state.combat = {
      cell,
      monster: enemies[0],
      enemies,
      targetEnemyIndex: 0,
      encounterTitle: picked.name,
      encounterCr: picked.cr,
      isBoss,
      round: 1,
      defending: false,
      inspired: false,
      furyActive: false,
      bossSpecialRound: 0,
      initiativeQueue,
      initCursor: 0,
      turnOrder,
      turnInits,
      turnCursor: 0,
      activeTurnPeerId: turnOrder.length ? turnOrder[0] : 'solo',
      lastExchange: ''
    };

    if (mpActive) {
      global.Multiplayer.state.votes = {};
    }

    const foeSummary = enemies.length > 1
      ? `${picked.name} (${enemies.map(e => `${e.name}: PV ${e.hp}`).join(' | ')})`
      : `${enemies[0].name} (ND ${enemies[0].cr} • PV ${enemies[0].hp} • CA ${enemies[0].ac})`;
    addLog(`Combate iniciado contra ${foeSummary}!`, 'combat');

    // Se algum monstro ganhou na iniciativa antes do 1º jogador, ele age agora!
    const diedOnOpen = advanceInitiativeToNextPlayer(openingLines);
    if (diedOnOpen) return;

    state.combat.lastExchange = openingLines.join('\n');
    refreshCombatScene();
  }

  function refreshCombatScene() {
    const c = state.combat;
    const m = c.monster;
    const char = state.character;
    const derived = global.DnD35.getDerivedStats(char);
    const cls = derived.cls;

    const furyAtk = c.furyActive ? 3 : 0;
    const furyDmg = c.furyActive ? 4 : 0;
    const atkModTotal = derived.attackBonus + (c.inspired ? 2 : 0) + furyAtk + (c.isBoss && state.storyFlags.known_weakness ? 2 : 0);

    const cards = [
      {
        id: 'combat_attack',
        kind: 'combat',
        tag: `Ataque ${global.DnD35.formatMod(atkModTotal)} vs CA ${m.ac}`,
        title: `Atacar com ${derived.weapon.name}`,
        desc: `Rola 1d20 ${global.DnD35.formatMod(atkModTotal)}. Dano: 1d${derived.weapon.die} ${global.DnD35.formatMod(derived.damageBonus + (c.inspired ? 2 : 0) + furyDmg)}.`,
        action: { type: 'combat_action', move: 'attack' }
      }
    ];

    // Se for classe mágica, exibe as MAGIAS PREPARADAS como cartas individuais!
    if (global.DnD35.isSpellcaster(char.classId)) {
      const avail = global.DnD35.getAvailableSpells(char);
      const counts = {};
      (char.preparedSpells || []).forEach(id => { counts[id] = (counts[id] || 0) + 1; });
      const preparedIds = Object.keys(counts);

      if (preparedIds.length > 0) {
        preparedIds.forEach(spId => {
          const sp = avail.find(s => s.id === spId);
          if (!sp) return;
          cards.push({
            id: `combat_spell_${sp.id}`,
            kind: 'lineage',
            tag: `Magia Preparada (${counts[spId]}x)`,
            title: `Conjurar ${sp.name}`,
            desc: sp.desc,
            action: { type: 'combat_action', move: 'cast_spell', spellId: sp.id }
          });
        });
      } else {
        cards.push({
          id: 'combat_no_spells',
          kind: 'skill',
          tag: 'Sem Magias Preparadas',
          title: 'Grimório Vazio',
          desc: 'Você gastou todas as magias preparadas. Acampe e descanse fora de combate para preparar novos slots!',
          disabled: true,
          action: null
        });
      }
    } else {
      cards.push({
        id: 'combat_special',
        kind: 'skill',
        tag: `${cls.specialName} • ${char.specialUses}/${char.maxSpecialUses} usos`,
        title: cls.specialName,
        desc: cls.specialDesc,
        disabled: char.specialUses <= 0,
        action: { type: 'combat_action', move: 'special' }
      });
    }

    // Cartas de Habilidades Épicas das Classes Expandidas (Prestígio) que o personagem possuir!
    const pMap = global.DnD35.getPrestigeLevelsMap(char);
    Object.keys(pMap).forEach(pid => {
      const pLvl = pMap[pid] || 0;
      const pCls = global.DnD35.PRESTIGE_CLASSES && global.DnD35.PRESTIGE_CLASSES[pid];
      if (!pCls || pLvl <= 0) return;
      cards.push({
        id: `combat_prestige_${pid}`,
        kind: 'lineage',
        tag: `${pCls.shortName} Nv.${pLvl} • ${char.specialUses}/${char.maxSpecialUses} usos`,
        title: `★ ${pCls.specialName}`,
        desc: pCls.specialDesc,
        disabled: char.specialUses <= 0,
        action: { type: 'combat_action', move: 'prestige_special', spellId: pid }
      });
    });

    cards.push({
      id: 'combat_defend',
      kind: 'safe',
      tag: '+4 CA neste turno • Contra-ataque leve',
      title: 'Postura Defensiva Total',
      desc: 'Aumenta sua CA em +4 até o próximo turno e tenta abrir uma brecha (1d4 de dano garantido).',
      action: { type: 'combat_action', move: 'defend' }
    });

    ['leve', 'moderada', 'grave', 'critica'].forEach(tId => {
      const qty = getPotionCount(char, tId);
      if (qty <= 0) return;
      const t = POTION_TIERS[tId];
      const potBonus = t.base + ((char.level || 0) * t.lvlMult);
      cards.push({
        id: `combat_potion_${tId}`,
        kind: 'heal',
        tag: `${t.shortName} • ${qty} restante(s)`,
        title: `Beber ${t.name}`,
        desc: `Recupera ${t.dice}d8 + ${potBonus} PV${t.curesDisease ? ' e cura doenças' : ''} rapidamente durante o combate.`,
        action: { type: 'combat_action', move: 'potion', spellId: tId }
      });
    });

    const tac = ensureTactics(char);
    if (!c.furyActive && tac.fury > 0) {
      cards.push({
        id: 'combat_use_fury',
        kind: 'combat',
        tag: `Tático • ${tac.fury} restante(s)`,
        title: 'Beber Elixir de Fúria',
        desc: 'Concede +3 no Ataque e +4 no Dano até o fim deste combate!',
        action: { type: 'combat_action', move: 'use_fury' }
      });
    }
    if (state.prevPos && !c.isBoss && tac.smoke > 0) {
      cards.push({
        id: 'combat_use_smoke',
        kind: 'skill',
        tag: `Tático • ${tac.smoke} restante(s)`,
        title: 'Lançar Bomba de Fumaça',
        desc: 'Recuo imediato e 100% seguro para a sala anterior, sem sofrer dano!',
        action: { type: 'combat_action', move: 'use_smoke' }
      });
    }

    if (state.prevPos && !c.isBoss) {
      cards.push({
        id: 'combat_flee',
        kind: 'backtrack',
        tag: 'Recuar no Mapa 5x5',
        title: 'Recuar para a Sala Anterior',
        desc: 'Tenta um teste de Reflexos/Furtividade (CD 11) para voltar sem sofrer ataque de oportunidade.',
        action: { type: 'combat_action', move: 'flee' }
      });
    }

    let activeTurnName = null;
    if (c.activeTurnPeerId && global.Multiplayer && global.Multiplayer.state.active) {
      const turnMember = global.Multiplayer.state.party.find(p => p.peerId === c.activeTurnPeerId);
      if (turnMember) activeTurnName = turnMember.character.name;
    }

    state.currentScene = {
      badge: c.isBoss ? `DESAFIO FINAL • ND ${c.encounterCr || m.cr}` : `Combate • Rodada ${c.round} • ND ${c.encounterCr || m.cr}`,
      badgeType: 'danger',
      title: c.encounterTitle || m.name,
      monster: m,
      enemies: c.enemies || [m],
      targetEnemyIndex: c.targetEnemyIndex || 0,
      narrative: `${c.lastExchange}`,
      hint: activeTurnName
        ? `⚔ Turno de ${activeTurnName} — aguarde ou jogue sua carta na sua vez.`
        : (c.enemies && c.enemies.length > 1
          ? 'Clique em um inimigo acima para trocar o alvo ou jogue sua Carta Tática de Combate.'
          : 'Jogue uma Carta Tática de Combate para resolver esta rodada.'),
      locked: true,
      cards
    };
  }

  function resolveCombatAction(move, spellId) {
    const c = state.combat;
    const m = c.monster;
    const char = state.character;
    const derived = global.DnD35.getDerivedStats(char);
    const cls = derived.cls;

    c.defending = false;
    const lines = [];
    const bonusWeakness = (c.isBoss && state.storyFlags.known_weakness) ? 2 : 0;
    const bonusInsp = c.inspired ? 2 : 0;
    const bonusFuryAtk = c.furyActive ? 3 : 0;
    const bonusFuryDmg = c.furyActive ? 4 : 0;

    if (move === 'cast_spell' && spellId) {
      const idx = (char.preparedSpells || []).indexOf(spellId);
      if (idx < 0) return;
      char.preparedSpells.splice(idx, 1);

      if (spellId === 'misseis_magicos') {
        const missiles = Math.min(5, Math.max(2, char.level + 1));
        let rolledSum = 0;
        for (let i = 0; i < missiles; i++) rolledSum += global.DnD35.rollDie(4);
        const intBonus = Math.max(0, derived.mods.int);
        const totalDmg = rolledSum + missiles + intBonus;
        m.hp -= totalDmg;
        logDirectDamageRoll({ label: 'Mísseis Mágicos', count: missiles, die: 4, rolled: rolledSum, bonus: missiles + intBonus, total: totalDmg });
        addLog(`✨ Mísseis Mágicos (${missiles}x): ${totalDmg} de dano arcano automático!`, 'combat');
        lines.push(`Você conjura ${missiles} Mísseis Mágicos que atingem ${m.name} sem erro, causando ${totalDmg} de dano!`);
      } else if (spellId === 'armadura_arcana') {
        c.mageArmor = true;
        addLog('✨ Armadura Arcana ativa (+4 CA neste combate)!', 'success');
        lines.push('Um escudo invisível de força envolve seu corpo (+4 CA até o fim do combate).');
      } else if (spellId === 'toque_chocante') {
        const roll = global.DnD35.rollCheck(derived.attackBonus + 2 + bonusInsp + bonusWeakness, m.ac, 'Toque Chocante');
        logRoll(roll);
        if (roll.success) {
          const dice = Math.min(5, Math.max(1, char.level));
          const intBonus = Math.max(0, derived.mods.int);
          const rawShock = global.DnD35.rollDice(dice, 6).total;
          const dmg = rawShock + intBonus;
          m.hp -= dmg;
          attachDamageRoll({ label: 'Dano Elétrico', count: dice, die: 6, rolled: rawShock, bonus: intBonus, total: dmg, isCrit: false });
          lines.push(`TOQUE CHOCANTE! Raios azuis atravessam ${m.name} causando ${dmg} de dano elétrico!`);
        } else {
          lines.push(`A descarga elétrica se dissipa no ar (${roll.total} vs CA ${m.ac}).`);
        }
      } else if (spellId === 'bola_de_fogo') {
        const dmg = global.DnD35.rollDice(6, 6).total;
        const targets = (c.enemies || [m]).filter(em => em.hp > 0);
        targets.forEach(em => { em.hp -= dmg; });
        logDirectDamageRoll({ label: 'Bola de Fogo', count: 6, die: 6, rolled: dmg, bonus: 0, total: dmg });
        addLog(`🔥 Bola de Fogo: ${dmg} de dano flamejante em ${targets.length > 1 ? 'TODOS os inimigos' : m.name}!`, 'combat');
        lines.push(`BOLA DE FOGO! Uma esfera incandescente explode sobre ${targets.length > 1 ? 'todos os inimigos' : m.name} causando ${dmg} de dano!`);
      } else if (spellId === 'curar_ferimentos' || spellId === 'curar_bardo') {
        const statBonus = spellId === 'curar_bardo' ? derived.mods.cha : derived.mods.wis;
        const rawHeal = global.DnD35.rollDie(8);
        const heal = Math.max(5, rawHeal + char.level + statBonus);
        char.hp = Math.min(char.maxHp, char.hp + heal);
        logDirectDamageRoll({ label: 'Magia de Cura', count: 1, die: 8, rolled: rawHeal, bonus: char.level + statBonus, total: heal, isHeal: true });
        addLog(`✨ Magia de Cura: +${heal} PV.`, 'success');
        lines.push(`Energia restauradora fecha suas feridas (+${heal} PV)!`);
      } else if (spellId === 'bencao' || spellId === 'inspirar_coragem') {
        c.inspired = true;
        const chip = spellId === 'inspirar_coragem' ? global.DnD35.rollDie(4) : 0;
        if (chip > 0) {
          m.hp -= chip;
          logDirectDamageRoll({ label: 'Inspirar Coragem', count: 1, die: 4, rolled: chip, bonus: 0, total: chip });
        }
        addLog('✨ Inspiração/Bênção ativa (+2 ataque e dano)!', 'success');
        lines.push(`Você recebe +2 em ataques e danos até o fim do combate${chip ? ` e abala ${m.name} (${chip} de dano)` : ''}!`);
      } else if (spellId === 'infligir_ferimentos') {
        const rawDiv = global.DnD35.rollDie(8);
        const divBonus = char.level + Math.max(0, derived.mods.wis);
        let dmg = rawDiv + divBonus;
        if (m.type === 'morto-vivo') dmg *= 2;
        m.hp -= dmg;
        logDirectDamageRoll({ label: 'Luz Purificadora', count: 1, die: 8, rolled: rawDiv, bonus: divBonus, total: dmg, isCrit: m.type === 'morto-vivo' });
        addLog(`✨ Luz Purificadora: ${dmg} de dano divino!`, 'combat');
        lines.push(`Um feixe sagrado queima ${m.name} causando ${dmg} de dano divino!`);
      } else if (spellId === 'remover_doenca') {
        const oldDis = char.disease ? char.disease.name : null;
        char.disease = null;
        char.hp = Math.min(char.maxHp, char.hp + 4);
        lines.push(oldDis ? `Você purifica ${oldDis} do seu corpo e recupera +4 PV!` : 'Luz pura revigora seu corpo (+4 PV).');
      } else if (spellId === 'som_fantasma') {
        const rawSom = global.DnD35.rollDice(2, 6).total;
        const dmg = Math.max(3, rawSom + derived.mods.cha);
        m.hp -= dmg;
        logDirectDamageRoll({ label: 'Som Fantasma', count: 2, die: 6, rolled: rawSom, bonus: derived.mods.cha, total: dmg });
        lines.push(`Uma nota dissonante rasga o ar e atordoa ${m.name} causando ${dmg} de dano!`);
      }
    } else if (move === 'attack') {
      state.classAffinities.guerreiro += 1;
      const atkTotalBonus = derived.attackBonus + bonusInsp + bonusWeakness + bonusFuryAtk;
      const roll = global.DnD35.rollCheck(atkTotalBonus, m.ac, `Ataque (${derived.weapon.name})`);
      logRoll(roll);
      if (roll.success) {
        const rawDmg = global.DnD35.rollDie(derived.weapon.die);
        const dmgBonus = derived.damageBonus + bonusInsp + bonusFuryDmg;
        let dmg = Math.max(1, rawDmg + dmgBonus);
        if (roll.isCrit) {
          dmg *= 2;
          lines.push(`CRÍTICO! Você acerta ${m.name} (d20: 20) causando ${dmg} de dano devastador!`);
        } else {
          lines.push(`Você acerta ${m.name} (${roll.total} vs CA ${m.ac}) causando ${dmg} de dano.`);
        }
        const wEnch = derived.weapon && derived.weapon.enchant;
        if (wEnch === 'flamejante') {
          const eDmg = global.DnD35.rollDie(4);
          dmg += eDmg;
          lines.push(`✦ Chama da arma causa +${eDmg} de dano de fogo!`);
        } else if (wEnch === 'gelida') {
          const eDmg = global.DnD35.rollDie(4);
          dmg += eDmg;
          lines.push(`✦ Gelo arcano causa +${eDmg} de dano gélido!`);
        } else if (wEnch === 'vampirica') {
          char.hp = Math.min(char.maxHp, char.hp + 2);
          lines.push(`✦ Lâmina Vampírica drena e cura +2 PV!`);
        } else if (wEnch === 'sagrada' && (m.type === 'morto-vivo' || m.type === 'demonio')) {
          const eDmg = global.DnD35.rollDie(6);
          dmg += eDmg;
          lines.push(`✦ Luz Sagrada queima ${m.name} em +${eDmg} de dano extra!`);
        }
        attachDamageRoll({ label: derived.weapon.name, count: 1, die: derived.weapon.die, rolled: rawDmg, bonus: dmgBonus, total: dmg, isCrit: roll.isCrit });
        m.hp -= dmg;
      } else {
        lines.push(`Seu golpe passa raspando (${roll.total} vs CA ${m.ac}) sem ferir ${m.name}.`);
      }
    } else if (move === 'special') {
      if (char.specialUses <= 0) return;
      char.specialUses -= 1;

      if (!cls.id) {
        // Nível 0 — Improvisar!
        const roll = global.DnD35.rollCheck(derived.attackBonus + 2 + bonusInsp + bonusWeakness, m.ac, 'Improvisar');
        logRoll(roll);
        if (roll.success) {
          const rawDmg = global.DnD35.rollDie(derived.weapon.die);
          const dmgBonus = derived.damageBonus + 2;
          const dmg = Math.max(2, rawDmg + dmgBonus);
          attachDamageRoll({ label: 'Improvisar', count: 1, die: derived.weapon.die, rolled: rawDmg, bonus: dmgBonus, total: dmg, isCrit: false });
          m.hp -= dmg;
          lines.push(`IMPROVISO CERTEIRO! Você usa o terreno a seu favor e acerta ${m.name} causando ${dmg} de dano!`);
        } else {
          lines.push(`Você tenta improvisar um golpe, mas ${m.name} se esquiva (${roll.total} vs CA ${m.ac}).`);
        }
      } else if (cls.id === 'mago') {
        const missiles = Math.min(5, Math.max(2, char.level + 1));
        let rolledSum = 0;
        for (let i = 0; i < missiles; i++) {
          rolledSum += global.DnD35.rollDie(4);
        }
        const intBonus = Math.max(0, derived.mods.int);
        const totalDmg = rolledSum + missiles + intBonus;
        m.hp -= totalDmg;
        logDirectDamageRoll({ label: 'Mísseis Mágicos', count: missiles, die: 4, rolled: rolledSum, bonus: missiles + intBonus, total: totalDmg });
        addLog(`Mísseis Mágicos (${missiles}x): ${totalDmg} de dano arcano automático!`, 'combat');
        lines.push(`Você dispara ${missiles} Mísseis Mágicos que acertam automaticamente ${m.name} causando ${totalDmg} de dano arcano!`);
      } else if (cls.id === 'clerigo') {
        const rawHeal = global.DnD35.rollDie(8);
        const heal = Math.max(4, rawHeal + char.level + derived.mods.wis);
        char.hp = Math.min(char.maxHp, char.hp + heal);
        const smite = m.type === 'morto-vivo' ? global.DnD35.rollDie(8) + char.level : 0;
        logDirectDamageRoll({ label: 'Canalizar Cura', count: 1, die: 8, rolled: rawHeal, bonus: char.level + derived.mods.wis, total: heal, isHeal: true });
        if (smite > 0) {
          m.hp -= smite;
          lines.push(`Luz Divina! Você cura +${heal} PV e queima o morto-vivo em ${smite} de dano radiante!`);
        } else {
          lines.push(`Você canaliza energia divina e recupera +${heal} PV!`);
        }
        addLog(`Canalizar Cura: +${heal} PV.`, 'success');
      } else if (cls.id === 'bardo') {
        c.inspired = true;
        const rawBardo = global.DnD35.rollDie(6);
        const dmgBonusBardo = derived.mods.cha + Math.floor(char.level / 2);
        const dmg = Math.max(3, rawBardo + dmgBonusBardo);
        const healBardo = Math.max(2, 2 + Math.max(0, derived.mods.cha));
        char.hp = Math.min(char.maxHp, char.hp + healBardo);
        m.hp -= dmg;
        logDirectDamageRoll({ label: 'Melodia de Bardo', count: 1, die: 6, rolled: rawBardo, bonus: dmgBonusBardo, total: dmg });
        addLog(`Inspiração de Bardo ativada (+2 ataque/dano, +${healBardo} PV)!`, 'success');
        lines.push(`Sua melodia ressoa pela câmara! Você ganha +2 em ataques e danos, recupera +${healBardo} PV e desconcerta ${m.name} (${dmg} de dano).`);
      } else if (cls.id === 'ladino') {
        const roll = global.DnD35.rollCheck(derived.attackBonus + 2 + bonusInsp + bonusWeakness, m.ac, 'Ataque Furtivo');
        logRoll(roll);
        if (roll.success) {
          const sneakDice = Math.max(1, Math.ceil(char.level / 2));
          const sneak = global.DnD35.rollDice(sneakDice, 6).total;
          const rawW = global.DnD35.rollDie(derived.weapon.die);
          const dmgBonus = derived.damageBonus + sneak + bonusInsp;
          const dmg = Math.max(2, rawW + dmgBonus);
          attachDamageRoll({ label: `Furtivo (+${sneakDice}d6)`, count: 1, die: derived.weapon.die, rolled: rawW, bonus: dmgBonus, total: dmg, isCrit: false });
          m.hp -= dmg;
          lines.push(`ATAQUE FURTIVO! Você encontra uma brecha letal e causa ${dmg} de dano (+${sneak} furtivo)!`);
        } else {
          lines.push(`Você finta, mas ${m.name} acompanha seu movimento (${roll.total} vs CA ${m.ac}).`);
        }
      } else if (cls.id === 'patrulheiro') {
        const roll = global.DnD35.rollCheck(derived.attackBonus + 2 + bonusInsp + bonusWeakness, m.ac, 'Tiro Preciso');
        logRoll(roll);
        if (roll.success) {
          const rawW = global.DnD35.rollDie(derived.weapon.die);
          const dmgBonus = derived.damageBonus + 3 + bonusInsp;
          const dmg = Math.max(2, rawW + dmgBonus);
          attachDamageRoll({ label: 'Tiro Preciso', count: 1, die: derived.weapon.die, rolled: rawW, bonus: dmgBonus, total: dmg, isCrit: false });
          m.hp -= dmg;
          lines.push(`TIRO PRECISO! Seu disparo certeiro atravessa a guarda de ${m.name} causando ${dmg} de dano!`);
        } else {
          lines.push(`A flecha ricocheteia na pedra ao lado de ${m.name} (${roll.total} vs CA ${m.ac}).`);
        }
      } else {
        // Guerreiro — Golpe Poderoso
        const roll = global.DnD35.rollCheck(derived.attackBonus - 1 + bonusInsp + bonusWeakness, m.ac, 'Golpe Poderoso');
        logRoll(roll);
        if (roll.success) {
          const rawW = global.DnD35.rollDie(derived.weapon.die);
          const dmgBonus = derived.damageBonus + 5 + bonusInsp;
          const dmg = Math.max(3, rawW + dmgBonus);
          attachDamageRoll({ label: 'Golpe Poderoso', count: 1, die: derived.weapon.die, rolled: rawW, bonus: dmgBonus, total: dmg, isCrit: false });
          m.hp -= dmg;
          lines.push(`GOLPE PODEROSO! O impacto faz o chão vibrar e causa ${dmg} de dano brutal em ${m.name}!`);
        } else {
          lines.push(`Seu golpe pesado passa ao largo de ${m.name} (${roll.total} vs CA ${m.ac}).`);
        }
      }
    } else if (move === 'prestige_special' && spellId) {
      if (char.specialUses <= 0) return;
      const pCls = global.DnD35.PRESTIGE_CLASSES && global.DnD35.PRESTIGE_CLASSES[spellId];
      const pLvl = (global.DnD35.getPrestigeLevelsMap(char) || {})[spellId] || 0;
      if (!pCls || pLvl <= 0) return;
      char.specialUses -= 1;

      const aliveTargets = (c.enemies || [m]).filter(em => em.hp > 0);
      if (spellId === 'paladino') {
        const roll = global.DnD35.rollCheck(derived.attackBonus + 3 + bonusInsp + bonusWeakness, m.ac, pCls.specialName);
        logRoll(roll);
        if (roll.success) {
          const rad = global.DnD35.rollDice(pLvl, 8).total;
          const rawW = global.DnD35.rollDie(derived.weapon.die);
          const dmg = Math.max(4, rawW + derived.damageBonus + rad + bonusInsp);
          const heal = Math.max(4, Math.floor(dmg * 0.5));
          m.hp -= dmg;
          char.hp = Math.min(char.maxHp, char.hp + heal);
          attachDamageRoll({ label: pCls.specialName, count: pLvl, die: 8, rolled: rad, bonus: rawW + derived.damageBonus, total: dmg, isCrit: roll.isCrit });
          lines.push(`★ GOLPE RADIANTE! Você desfere ${dmg} de dano sagrado em ${m.name} e recupera +${heal} PV!`);
        } else {
          lines.push(`A lâmina radiante passa raspando em ${m.name} (${roll.total} vs CA ${m.ac}).`);
        }
      } else if (spellId === 'barbaro_feroz') {
        const roll = global.DnD35.rollCheck(derived.attackBonus + 2 + bonusInsp + bonusWeakness, m.ac, pCls.specialName);
        logRoll(roll);
        if (roll.success) {
          const fury = global.DnD35.rollDice(2, 6).total;
          const rawW = global.DnD35.rollDie(derived.weapon.die);
          const dmg = Math.max(6, rawW + derived.damageBonus + fury + (pLvl * 2) + bonusInsp);
          m.hp -= dmg;
          attachDamageRoll({ label: pCls.specialName, count: 2, die: 6, rolled: fury, bonus: rawW + derived.damageBonus + (pLvl * 2), total: dmg, isCrit: roll.isCrit });
          lines.push(`★ FÚRIA DE BATALHA! Um golpe devastador parte a guarda de ${m.name} causando ${dmg} de dano!`);
        } else {
          lines.push(`Seu golpe furioso erra por pouco (${roll.total} vs CA ${m.ac}).`);
        }
      } else if (spellId === 'assassino') {
        const roll = global.DnD35.rollCheck(derived.attackBonus + 4 + bonusInsp + bonusWeakness, m.ac, pCls.specialName);
        logRoll(roll);
        if (roll.success) {
          const ven = global.DnD35.rollDice(pLvl, 8).total;
          const rawW = global.DnD35.rollDie(derived.weapon.die);
          const dmg = Math.max(5, rawW + derived.damageBonus + ven + bonusInsp);
          m.hp -= dmg;
          attachDamageRoll({ label: pCls.specialName, count: pLvl, die: 8, rolled: ven, bonus: rawW + derived.damageBonus, total: dmg, isCrit: roll.isCrit });
          lines.push(`★ GOLPE MORTAL! Veneno sombrio rasga ${m.name} causando ${dmg} de dano letal!`);
        } else {
          lines.push(`${m.name} percebe a emboscada no último instante (${roll.total} vs CA ${m.ac}).`);
        }
      } else if (spellId === 'duelista') {
        c.defending = true;
        const roll = global.DnD35.rollCheck(derived.attackBonus + 4 + bonusInsp + bonusWeakness, m.ac, pCls.specialName);
        logRoll(roll);
        if (roll.success) {
          const rawW = global.DnD35.rollDie(derived.weapon.die);
          const dmg = Math.max(4, rawW + derived.damageBonus + (pLvl * 2) + bonusInsp);
          m.hp -= dmg;
          attachDamageRoll({ label: pCls.specialName, count: 1, die: derived.weapon.die, rolled: rawW, bonus: derived.damageBonus + (pLvl * 2), total: dmg, isCrit: roll.isCrit });
          lines.push(`★ ESTOCADA RELÂMPAGO! Causa ${dmg} de dano em ${m.name} e ergue guarda perfeita (+4 CA)!`);
        } else {
          lines.push(`A estocada falha (${roll.total} vs CA ${m.ac}), mas você mantém postura defensiva (+4 CA)!`);
        }
      } else if (spellId === 'arquimago') {
        const raw = global.DnD35.rollDice(2, 6).total;
        const dmg = raw + (pLvl * 3);
        aliveTargets.forEach(em => { em.hp -= dmg; });
        logDirectDamageRoll({ label: pCls.specialName, count: 2, die: 6, rolled: raw, bonus: pLvl * 3, total: dmg });
        lines.push(`★ TEMPESTADE ARCANA! Energia pura varre ${aliveTargets.length > 1 ? 'todos os inimigos' : m.name} causando ${dmg} de dano!`);
      } else if (spellId === 'necromante') {
        const raw = global.DnD35.rollDice(2, 6).total;
        const dmg = raw + (pLvl * 3);
        const heal = Math.max(5, Math.floor(dmg * 0.6));
        m.hp -= dmg;
        char.hp = Math.min(char.maxHp, char.hp + heal);
        logDirectDamageRoll({ label: pCls.specialName, count: 2, die: 6, rolled: raw, bonus: pLvl * 3, total: dmg });
        lines.push(`★ DRENO VITAL! Drena ${dmg} de dano sombrio de ${m.name} e restaura +${heal} PV!`);
      } else if (spellId === 'inquisidor') {
        const raw = global.DnD35.rollDice(2, 8).total;
        let dmg = raw + (pLvl * 3);
        const isUnholy = m.type === 'morto-vivo' || m.type === 'demonio';
        if (isUnholy) dmg *= 2;
        m.hp -= dmg;
        logDirectDamageRoll({ label: pCls.specialName, count: 2, die: 8, rolled: raw, bonus: pLvl * 3, total: dmg, isCrit: isUnholy });
        lines.push(`★ JULGAMENTO DIVINO! Chamas puras causam ${dmg} de dano sagrado em ${m.name}!`);
      } else if (spellId === 'druida') {
        const raw = global.DnD35.rollDice(2, 6).total;
        const dmg = raw + (pLvl * 2);
        aliveTargets.forEach(em => { em.hp -= dmg; });
        char.hp = Math.min(char.maxHp, char.hp + 10);
        logDirectDamageRoll({ label: pCls.specialName, count: 2, die: 6, rolled: raw, bonus: pLvl * 2, total: dmg });
        lines.push(`★ FÚRIA DA NATUREZA! Relâmpagos e raízes causam ${dmg} de dano e regeneram +10 PV!`);
      } else if (spellId === 'arqueiro_arcano') {
        const raw = global.DnD35.rollDice(pLvl, 8).total;
        const dmg = raw + global.DnD35.rollDie(derived.weapon.die) + derived.damageBonus;
        m.hp -= dmg;
        logDirectDamageRoll({ label: pCls.specialName, count: pLvl, die: 8, rolled: raw, bonus: derived.damageBonus, total: dmg });
        lines.push(`★ FLECHA ELEMENTAL! Disparo encantado acerta ${m.name} automaticamente causando ${dmg} de dano!`);
      } else if (spellId === 'cacador_monstros') {
        const roll = global.DnD35.rollCheck(derived.attackBonus + 4 + bonusInsp + bonusWeakness, m.ac, pCls.specialName);
        logRoll(roll);
        if (roll.success) {
          const extra = global.DnD35.rollDice(2, 6).total + (pLvl * 3) + ((c.isBoss || m.type === 'dragao') ? 8 : 0);
          const rawW = global.DnD35.rollDie(derived.weapon.die);
          const dmg = Math.max(6, rawW + derived.damageBonus + extra + bonusInsp);
          m.hp -= dmg;
          attachDamageRoll({ label: pCls.specialName, count: 2, die: 6, rolled: extra, bonus: rawW + derived.damageBonus, total: dmg, isCrit: roll.isCrit });
          lines.push(`★ ABATE DE COLOSSO! Golpe cirúrgico causa ${dmg} de dano em ${m.name}!`);
        } else {
          lines.push(`${m.name} desvia do seu golpe cirúrgico (${roll.total} vs CA ${m.ac}).`);
        }
      } else if (spellId === 'lamina_cantante') {
        c.inspired = true;
        const roll = global.DnD35.rollCheck(derived.attackBonus + 3 + bonusInsp + bonusWeakness, m.ac, pCls.specialName);
        logRoll(roll);
        if (roll.success) {
          const harm = global.DnD35.rollDice(pLvl, 8).total;
          const rawW = global.DnD35.rollDie(derived.weapon.die);
          const dmg = Math.max(5, rawW + derived.damageBonus + harm + bonusInsp);
          m.hp -= dmg;
          attachDamageRoll({ label: pCls.specialName, count: pLvl, die: 8, rolled: harm, bonus: rawW + derived.damageBonus, total: dmg, isCrit: roll.isCrit });
          lines.push(`★ CORTE HARMÔNICO! Causa ${dmg} de dano em ${m.name} e ativa Inspiração (+2 atk/dano)!`);
        } else {
          lines.push(`O golpe falha (${roll.total} vs CA ${m.ac}), mas sua melodia ativa Inspiração (+2 atk/dano)!`);
        }
      } else {
        // Trovador Lendário — Hino Épico
        c.inspired = true;
        const raw = global.DnD35.rollDice(2, 6).total;
        const heal = 12 + (pLvl * 2);
        aliveTargets.forEach(em => { em.hp -= raw; });
        char.hp = Math.min(char.maxHp, char.hp + heal);
        logDirectDamageRoll({ label: pCls.specialName, count: 2, die: 6, rolled: raw, bonus: 0, total: raw });
        lines.push(`★ HINO ÉPICO! Inspira (+2 atk/dano), restaura +${heal} PV e abala os inimigos (${raw} de dano)!`);
      }
    } else if (move === 'defend') {
      c.defending = true;
      const rawChip = global.DnD35.rollDie(4);
      const chipBonus = Math.floor(char.level / 2);
      const chip = rawChip + chipBonus;
      m.hp -= chip;
      logDirectDamageRoll({ label: 'Contra-Golpe Defensivo', count: 1, die: 4, rolled: rawChip, bonus: chipBonus, total: chip });
      lines.push(`Você ergue sua guarda (+4 CA neste turno) e desfere um contra-golpe rápido (${chip} de dano).`);
    } else if (move === 'potion') {
      const tierId = (spellId && POTION_TIERS[spellId]) ? spellId : 'leve';
      if (getPotionCount(char, tierId) <= 0) return;
      addPotionTier(char, tierId, -1);
      const res = rollPotionHeal(char, tierId);
      char.hp = Math.min(char.maxHp, char.hp + res.total);
      let curedNote = '';
      if (res.tier.curesDisease && char.disease) {
        curedNote = ` e curou ${char.disease.name}`;
        char.disease = null;
      }
      logDirectDamageRoll({ label: res.tier.name, count: res.tier.dice, die: 8, rolled: res.rolled, bonus: res.bonus, total: res.total, isHeal: true });
      addLog(`Bebeu ${res.tier.name}: +${res.total} PV${curedNote}.`, 'success');
      lines.push(`Você bebe uma ${res.tier.name} no calor da batalha (+${res.total} PV${curedNote}).`);
    } else if (move === 'use_fury') {
      const tac = ensureTactics(char);
      if (tac.fury <= 0 || c.furyActive) return;
      tac.fury -= 1;
      c.furyActive = true;
      addLog('🔥 Bebeu Elixir de Fúria (+3 Ataque e +4 Dano neste combate)!', 'success');
      lines.push('Você bebe o **Elixir de Fúria**! Seus músculos ardem com força brutal (+3 Ataque / +4 Dano até o fim do combate).');
    } else if (move === 'use_smoke') {
      const tac = ensureTactics(char);
      if (tac.smoke <= 0 || !state.prevPos || c.isBoss) return;
      tac.smoke -= 1;
      state.map.playerPos = Object.assign({}, state.prevPos);
      state.mode = 'playing';
      state.combat = null;
      const backCell = state.map.grid[state.map.playerPos.y][state.map.playerPos.x];
      addLog(`💨 Usou Bomba de Fumaça e recuou com segurança para ${backCell.roomTitle}.`, 'success');
      state.currentScene = {
        badge: 'Fuga pela Fumaça',
        badgeType: 'safe',
        title: backCell.roomTitle,
        narrative: `Uma densa nuvem cinza cobre a sala enquanto você desliza para trás sem sofrer um arranhão, retornando a ${backCell.roomTitle}.`,
        hint: 'Você está em segurança. Escolha outro caminho ou descanse antes de voltar.',
        locked: false,
        cards: buildNavigationCards()
      };
      return;
    } else if (move === 'flee') {
      const roll = global.DnD35.rollCheck(derived.ref, 11, 'Recuo Tático (Reflexos)');
      logRoll(roll);
      if (!roll.success) {
        const oppDmg = Math.max(1, global.DnD35.rollDie(m.dmgDie) + m.dmgBonus - 1);
        char.hp -= oppDmg;
        addLog(`Sofreu ataque de oportunidade ao recuar (-${oppDmg} PV)!`, 'danger');
        if (char.hp <= 0) {
          triggerDeath(`${m.name} (ao tentar recuar)`);
          return;
        }
      }
      // Volta para a sala anterior no mapa 5x5!
      state.map.playerPos = Object.assign({}, state.prevPos);
      state.mode = 'playing';
      state.combat = null;
      const backCell = state.map.grid[state.map.playerPos.y][state.map.playerPos.x];
      addLog(`Recuou estrategicamente para ${backCell.roomTitle}.`, 'info');
      state.currentScene = {
        badge: 'Recuo Tático',
        badgeType: 'safe',
        title: backCell.roomTitle,
        narrative: roll.success
          ? `Você salta para trás sem dar abertura e fecha a passagem atrás de si, retornando em segurança para ${backCell.roomTitle}.`
          : `Você consegue recuar para ${backCell.roomTitle}, mas ${m.name} acertou um golpe de raspão durante sua retirada.`,
        hint: 'Você pode se curar, explorar outro caminho no mapa 5x5 ou voltar quando estiver pronto.',
        locked: false,
        cards: buildNavigationCards()
      };
      return;
    }

    // Verifica se o alvo atual caiu e se ainda restam inimigos vivos na dupla
    const aliveEnemies = (c.enemies || [m]).filter(em => em.hp > 0);
    if (aliveEnemies.length === 0) {
      handleCombatVictory();
      return;
    }

    if (m.hp <= 0) {
      lines.push(`☠ ${m.name} foi derrotado!`);
      addLog(`☠ ${m.name} foi abatido!`, 'success');
      const nextIdx = (c.enemies || []).findIndex(em => em.hp > 0);
      if (nextIdx >= 0) {
        c.targetEnemyIndex = nextIdx;
        c.monster = c.enemies[nextIdx];
      }
    }

    const isGroupCombat = Boolean(c.turnOrder && c.turnOrder.length > 1 && global.Multiplayer && global.Multiplayer.state.active);

    // Avança o cursor da régua de iniciativa para além do jogador atual e executa os monstros cuja vez chegou!
    c.initCursor = (c.initCursor || 0) + 1;
    if (c.initiativeQueue && c.initCursor >= c.initiativeQueue.length) {
      c.initCursor = 0;
      c.round += 1;
    }

    const diedOnEnemyTurn = advanceInitiativeToNextPlayer(lines);
    if (diedOnEnemyTurn) return;

    const prefix = isGroupCombat ? `[${char.name}] ` : '';
    c.lastExchange = prefix + lines.join('\n');
    refreshCombatScene();
  }

  function handleCombatVictory() {
    const c = state.combat;
    const m = c.monster;
    const cell = c.cell;
    const char = state.character;

    cell.cleared = true;
    cell.resolvedSummary = `Derrotou ${m.name} neste local.`;

    if (char.stats) {
      char.stats.monstersDefeated += 1;
      if (char.stats.notableFoes.length < 5 && !char.stats.notableFoes.includes(m.name)) {
        char.stats.notableFoes.push(m.name);
      }
    }

    if (global.LineageSystem && global.LineageSystem.recordBestiarySighting) {
      (c.enemies || [c.monster]).forEach(em => {
        if (em) global.LineageSystem.recordBestiarySighting(state.lineage, em, true);
      });
    }

    const mpActive = Boolean(global.Multiplayer && global.Multiplayer.state.active);
    const recipients = mpActive
      ? global.Multiplayer.getAliveOnlineParty().map(p => p.character)
      : [char];
    const partyCount = Math.max(1, recipients.length);

    const totalXp = (c.enemies && c.enemies.length)
      ? c.enemies.reduce((acc, em) => acc + (em.xp || 0), 0)
      : (m.xp || 0);
    const victoryName = c.encounterTitle || m.name;
    const goldLoot = 6 + global.DnD35.rollDice(Math.max(1, c.encounterCr || m.cr), 8).total;
    const xpShare = Math.max(15, Math.round(totalXp / partyCount));
    const goldShare = Math.max(2, Math.round(goldLoot / partyCount));

    const foundRation = Math.random() < 0.45 ? 1 : 0;
    if (foundRation) char.rations = (char.rations || 0) + foundRation;
    const foundTorch = Math.random() < 0.4 ? 1 : 0;
    if (foundTorch) char.torches = (char.torches || 0) + foundTorch;
    const lootNote = (char.level === 0 || Math.random() < 0.45) ? grantProgressiveLoot(char) : null;

    let lvlMsg = null;
    recipients.forEach(rChar => {
      if (rChar.stats && rChar !== char) {
        rChar.stats.monstersDefeated += 1;
      }
      rChar.gold += goldShare;
      const prev = state.character;
      state.character = rChar;
      const msg = grantXp(xpShare);
      if (rChar === char) lvlMsg = msg;
      state.character = prev;
      global.LineageSystem.upsertMember(state.lineage, rChar);
    });

    const rewardSummary = partyCount > 1
      ? `${m.xp} XP divididos (${xpShare} XP e ${goldShare} PO para cada um dos ${partyCount} integrantes)`
      : `+${xpShare} XP e +${goldShare} PO`;
    addLog(`Vitória contra ${m.name}! ${rewardSummary}${foundRation ? ', +1 Ração' : ''}${foundTorch ? ', +1 Tocha' : ''}.${lootNote ? ' ' + lootNote : ''}`, 'success');

    state.combat = null;

    if (c.isBoss) {
      const relic = state.theme.bossRelic;
      const isMainChapter = Boolean(state.theme && state.theme.chapter);
      let eraCompletedNote = '';

      recipients.forEach(rChar => {
        rChar.oneshotsCompleted += 1;
        rChar.relic = relic;
        if (relic.type === 'weapon') rChar.weaponBonus += 1;
        if (relic.type === 'armor') rChar.armorBonus += 1;
        if (!rChar.deeds.includes(`Venceu "${state.theme.title}"`)) {
          rChar.deeds.push(`Venceu "${state.theme.title}"`);
        }
        if (isMainChapter && rChar.stats) {
          const order = ensureCampaignOrder(rChar);
          rChar.stats.campaignChapter = (rChar.stats.campaignChapter || 0) + 1;
          if (rChar.stats.campaignChapter >= order.length) {
            rChar.stats.campaignChapter = 0;
            rChar.stats.campaignCycle = (rChar.stats.campaignCycle || 1) + 1;
            // Embaralha uma nova sequência inédita de biomas para a próxima Era!
            rChar.stats.campaignOrder = null;
            ensureCampaignOrder(rChar);
            eraCompletedNote = `\n\n👑 CICLO CONCLUÍDO! Você encerrou esta Era e desbloqueou a Era ${rChar.stats.campaignCycle} com uma nova ordem de biomas!`;
            rChar.deeds.push(`Concluiu a Era ${rChar.stats.campaignCycle - 1}`);
          }
        }
        global.LineageSystem.upsertMember(state.lineage, rChar);
      });

      state.mode = 'victory';
      state.currentScene = {
        badge: isMainChapter ? `Capítulo ${state.theme.chapter} Concluído!` : 'Expedição Concluída!',
        badgeType: 'lineage',
        title: `Vitória em ${state.theme.title}`,
        narrationId: 'chapter_victory_ballad',
        narrative: `O guardião ${m.name} cai derrotado! A paz retorna a ${state.theme.title}.\n\nConquista da relíquia de linhagem: **${relic.name}** (${relic.desc}), além de ${rewardSummary}.${lvlMsg ? '\n\n★ ' + lvlMsg : ''}${eraCompletedNote}\n\nQual será o próximo passo da sua jornada?`,
        hint: 'Retorne à Vila de Pedralva para descansar, cumprir atividades e destravar o próximo bioma da história linear!',
        locked: true,
        cards: [
          {
            id: 'return_village_next',
            kind: 'move',
            tag: 'História Linear • Próximo Bioma',
            title: 'Retornar à Vila de Pedralva',
            desc: 'Volta à vila (avança alguns anos de viagem) para fazer atividades, descansar e iniciar o próximo Capítulo da história.',
            action: { type: 'return_to_village_after_victory' }
          },
          {
            id: 'retire_heir',
            kind: 'lineage',
            tag: 'Árvore Genealógica',
            title: 'Aposentar-se e Passar o Manto a um Herdeiro',
            desc: `${char.name} encerra sua carreira com honra e um descendente assume a relíquia ${relic.name}.`,
            action: { type: 'open_heir_creation', retired: true }
          },
          {
            id: 'retire_ordinary',
            kind: 'safe',
            tag: 'Modo Vida Comum',
            title: 'Acordar como uma Pessoa Comum',
            desc: 'Deixa as armas de lado e vive uma história tranquila decidindo o que fazer na vida.',
            action: { type: 'start_ordinary_life' }
          }
        ]
      };
      return;
    }

    global.LineageSystem.upsertMember(state.lineage, char);
    if (state.pendingAwakening) {
      presentClassAwakeningScene(cell, `${m.name} tomba derrotado! Você recupera +${goldLoot} PO e +${m.xp} XP.${lootNote ? '\n' + lootNote : ''}`);
      return;
    }
    if (state.pendingPrestige) {
      presentPrestigeChoiceScene(cell, `${m.name} tomba derrotado! Você recupera +${goldLoot} PO e +${m.xp} XP.${lootNote ? '\n' + lootNote : ''}`);
      return;
    }
    state.mode = 'playing';
    state.currentScene = {
      badge: 'Vitória em Combate',
      badgeType: 'safe',
      title: `${cell.roomTitle} — Caminho Liberado`,
      narrative: `${m.name} tomba sem forças! ${rewardSummary}.${lootNote ? '\n\n⚔ Equipamento encontrado: ' + lootNote : ''}${lvlMsg ? '\n\n★ ' + lvlMsg : ''}`,
      hint: 'A sala está segura. Escolha para onde avançar ou retornar no mapa 5x5.',
      locked: false,
      cards: buildNavigationCards()
    };
  }

  function bumpAffinityFromSkill(skillId) {
    const map = {
      atletismo: 'guerreiro',
      furtividade: 'ladino',
      ladinagem: 'ladino',
      arcano: 'mago',
      cura: 'clerigo',
      sobrevivencia: 'patrulheiro',
      perceber: 'patrulheiro',
      diplomacia: 'bardo'
    };
    const clsKey = map[skillId];
    if (clsKey && state.classAffinities[clsKey] !== undefined) {
      state.classAffinities[clsKey] += 2;
    }
  }

  function grantProgressiveLoot(char) {
    const drop = global.DnD35.pickUpgradeLoot(char);
    if (!drop) return null;
    if (drop.slot === 'weapon') {
      if ((drop.item.tier || 1) >= 3 && Math.random() < 0.35 && global.DnD35.rollWeaponEnchant) {
        drop.item.enchant = global.DnD35.rollWeaponEnchant();
      }
      char.equippedWeapon = drop.item;
      const enchLabel = drop.item.enchant && global.DnD35.WEAPON_ENCHANTS[drop.item.enchant]
        ? ` [${global.DnD35.WEAPON_ENCHANTS[drop.item.enchant].label}]`
        : '';
      addLog(`Equipou nova arma: ${drop.item.name}${enchLabel} (1d${drop.item.die}${drop.item.bonus ? ' +' + drop.item.bonus : ''}).`, 'success');
      return `Equipou ${drop.item.name}${enchLabel} (1d${drop.item.die})`;
    }
    if (drop.slot === 'armor') {
      if ((drop.item.tier || 1) >= 3 && Math.random() < 0.35 && global.DnD35.rollArmorEnchant) {
        drop.item.enchant = global.DnD35.rollArmorEnchant();
        if (drop.item.enchant === 'vital') {
          char.maxHp += 6;
          char.hp = Math.min(char.maxHp, char.hp + 6);
        }
      }
      char.equippedArmor = drop.item;
      const enchLabel = drop.item.enchant && global.DnD35.ARMOR_ENCHANTS[drop.item.enchant]
        ? ` [${global.DnD35.ARMOR_ENCHANTS[drop.item.enchant].label}]`
        : '';
      addLog(`Equipou nova proteção: ${drop.item.name}${enchLabel} (+${drop.item.acBonus} CA).`, 'success');
      return `Equipou ${drop.item.name}${enchLabel} (+${drop.item.acBonus} CA)`;
    }
    return null;
  }

  function presentPrestigeChoiceScene(cell, priorText) {
    const char = state.character;
    if (!char || char.level >= 30) {
      state.pendingPrestige = false;
      return;
    }
    state.mode = 'prestige';
    const options = global.DnD35.getPrestigeOptionsForClass(char.classId);
    const pMap = global.DnD35.getPrestigeLevelsMap(char);
    const nextNj = (char.level || 20) + 1;
    const cards = options.map(p => {
      const curLv = pMap[p.id] || 0;
      return {
        id: `prestige_${p.id}`,
        kind: 'lineage',
        tag: `Classe Expandida • Nv atual: ${curLv}/10 → ${curLv + 1}`,
        title: `★ Evoluir ${p.name}`,
        desc: `Dado de Vida d${p.hitDie} • Poder Épico: ${p.specialName} — ${p.specialDesc}`,
        disabled: curLv >= 10,
        action: { type: 'confirm_prestige', prestigeId: p.id, cell }
      };
    });

    state.currentScene = {
      badge: `Ascensão Épica • NJ ${nextNj} / 30`,
      badgeType: 'lineage',
      title: 'Escolha sua Classe Expandida (+1 Nível)',
      narrative: `${priorText ? priorText + '\n\n' : ''}Você dominou os 20 níveis da sua classe primária! Agora pode evoluir **1 nível por vez** em qualquer uma das suas **Classes Expandidas** (podendo combinar níveis entre elas até atingir o NJ 30).`,
      hint: 'Escolha qual Classe Expandida receberá este novo nível épico.',
      locked: true,
      cards
    };
  }

  function confirmPrestigeLevel(prestigeId, cell) {
    const char = state.character;
    const res = global.DnD35.applyPrestigeLevel(char, prestigeId);
    state.pendingPrestige = false;
    if (!res) {
      state.mode = 'playing';
      return;
    }
    global.LineageSystem.upsertMember(state.lineage, char);
    const summary = global.DnD35.formatPrestigeSummary(char);
    addLog(`★ ASCENSÃO ÉPICA (NJ ${res.newLevel}/30): ${res.prestigeClass.name} Nv.${res.prestigeLevel}! (+${res.hpGain} PV máx • ${summary})`, 'lineage');
    recordStoryBeat(`Alcançou NJ ${res.newLevel} evoluindo ${res.prestigeClass.name} Nv.${res.prestigeLevel}.`);

    if (state.theme && state.theme.biome === 'vila') {
      openVillageHub(`★ **${res.prestigeClass.name} Nv.${res.prestigeLevel}** conquistado! (NJ ${res.newLevel}/30 • ${summary} • +${res.hpGain} PV máx)`);
      return;
    }
    state.mode = 'playing';
    state.currentScene = {
      badge: `NJ ${res.newLevel}/30 • ${res.prestigeClass.shortName} ${res.prestigeLevel}`,
      badgeType: 'lineage',
      title: `Ascensão: ${res.prestigeClass.name}`,
      narrative: `Você alcançou **NJ ${res.newLevel}/30** (${summary})!\n\n+${res.hpGain} PV máx e poder épico **${res.prestigeClass.specialName}** aprimorado!`,
      hint: 'Continue sua exploração pelo mapa.',
      locked: false,
      cards: buildNavigationCards()
    };
  }

  function presentClassAwakeningScene(cell, priorText) {
    state.mode = 'awakening';
    const affinities = state.classAffinities || {};
    let bestClassId = 'guerreiro';
    let bestScore = -1;
    Object.keys(affinities).forEach(k => {
      if (affinities[k] > bestScore) {
        bestScore = affinities[k];
        bestClassId = k;
      }
    });

    const cards = Object.values(global.DnD35.CLASSES).map(cls => {
      const isRecommended = cls.id === bestClassId && bestScore > 0;
      return {
        id: `awaken_${cls.id}`,
        kind: isRecommended ? 'lineage' : 'skill',
        tag: isRecommended ? `★ Afinidade das suas escolhas • DV d${cls.hitDie}` : `Vocação • DV d${cls.hitDie}`,
        title: `Despertar como ${cls.name}`,
        desc: `${cls.specialName}: ${cls.specialDesc}`,
        action: { type: 'awaken_class', classId: cls.id, cell }
      };
    });

    state.currentScene = {
      badge: 'Despertar de Vocação • Nível 1',
      badgeType: 'lineage',
      title: 'Sua Primeira Vocação',
      narrative: `${priorText ? priorText + '\n\n' : ''}As provações vividas de mãos vazias moldaram seu espírito. Você não é mais apenas um errante sem destino — chegou a hora de despertar sua primeira Classe e subir ao Nível 1!`,
      hint: 'Escolha qual vocação despertar. Você ganhará PV, BBA, Perícias de Classe e sua Habilidade Especial.',
      locked: true,
      cards
    };
  }

  function confirmClassAwakening(classId, cell) {
    const char = state.character;
    const res = global.DnD35.awakenClass(char, classId);
    state.pendingAwakening = false;
    global.LineageSystem.upsertMember(state.lineage, char);
    recordStoryBeat(`Despertou sua vocação como ${res.cls.name}, deixando para trás a vida de errante sem classe.`);
    addLog(`★ DESPERTOU COMO ${res.cls.name.toUpperCase()} (Nível 1)! +${res.hpGain} PV e perícias de classe desbloqueadas.`, 'lineage');

    // Se despertou uma classe mágica, já abre a preparação inicial de magias!
    if (global.DnD35.isSpellcaster(char.classId)) {
      openSpellPreparationScene(`${res.cls.awakenFlavor}\n\nComo ${res.cls.name}, você precisa preparar suas magias antes de conjurá-las.`);
      return;
    }

    // Se despertou durante uma atividade na Vila, volta para a Vila de Pedralva!
    if (state.theme && state.theme.biome === 'vila') {
      openVillageHub(`${res.cls.awakenFlavor}\n\nVocê sobe ao Nível 1 (+${res.hpGain} PV máx, +2 no atributo principal, graduações nas perícias de classe e acesso a **${res.cls.specialName}**).`);
      return;
    }

    state.mode = 'playing';
    state.currentScene = {
      badge: `${res.cls.name} • Nível 1`,
      badgeType: 'lineage',
      title: `Vocação Desperta: ${res.cls.name}`,
      narrative: `${res.cls.awakenFlavor}\n\nVocê sobe ao Nível 1 (+${res.hpGain} PV máx, +2 no atributo principal, graduações nas perícias de classe e acesso a **${res.cls.specialName}**).`,
      hint: 'Sua jornada crescente continua! Escolha o próximo caminho no mapa.',
      locked: false,
      cards: buildNavigationCards()
    };
  }

  // ==================== ALIMENTAÇÃO, DESCANSO & PREPARAÇÃO DE MAGIAS ====================

  function toggleTorch() {
    const char = state.character;
    if (!char || state.mode !== 'playing') return;
    const cell = state.map.grid[state.map.playerPos.y][state.map.playerPos.x];

    if (char.torchLit && char.torchTurns > 0) {
      char.torchLit = false;
      addLog('🌑 Você apagou a tocha para economizar chama.', 'info');
      state.currentScene = {
        badge: 'Tocha Apagada',
        badgeType: 'safe',
        title: cell.roomTitle,
        narrative: isInDarkness()
          ? 'Você abafa a chama. A caverna mergulha no breu absoluto — sem luz, os caminhos desaparecem do seu campo de visão.'
          : 'Você apaga a tocha e guarda o restante da chama para locais escuros.',
        hint: 'Escolha sua próxima ação.',
        locked: false,
        cards: buildNavigationCards()
      };
      return;
    }

    if ((char.torchTurns || 0) > 0) {
      char.torchLit = true;
      addLog(`🔥 Reacendeu a tocha (${char.torchTurns} turnos restantes).`, 'success');
    } else if ((char.torches || 0) > 0) {
      char.torches -= 1;
      char.torchLit = true;
      char.torchTurns = 8;
      addLog('🔥 Acendeu uma nova tocha! Os caminhos da caverna se revelam por 8 turnos.', 'success');
    } else {
      return;
    }

    state.currentScene = {
      badge: 'Tocha Acesa',
      badgeType: 'story',
      title: cell.roomTitle,
      narrative: 'A chama crepita em âmbar quente, afastando a escuridão das paredes. Agora você consegue enxergar claramente os corredores e saídas no mapa!',
      hint: 'Aproveite a luz para explorar ou retornar pelo mapa.',
      locked: false,
      cards: buildNavigationCards()
    };
  }

  function eatRation() {
    const char = state.character;
    if (!char || char.rations <= 0 || state.mode !== 'playing') return;
    char.rations -= 1;
    char.hunger = Math.min(100, (char.hunger ?? 0) + 50);
    char.hp = Math.min(char.maxHp, char.hp + 3);
    addLog(`🍖 Comeu uma Ração de Viagem (+50% Saciedade, +3 PV).`, 'success');
    const cell = state.map.grid[state.map.playerPos.y][state.map.playerPos.x];
    state.currentScene = {
      badge: 'Alimentação',
      badgeType: 'safe',
      title: cell.roomTitle,
      narrative: `Você faz uma pausa breve para comer uma Ração de Viagem. Sua saciedade sobe para ${char.hunger}% e você recupera +3 PV.`,
      hint: 'Escolha sua próxima ação ou direção no mapa.',
      locked: false,
      cards: buildNavigationCards()
    };
  }

  function cureDiseaseWithPotion() {
    const char = state.character;
    if (!char || !char.disease || char.potions <= 0 || state.mode !== 'playing') return;
    const oldName = char.disease.name;
    char.potions -= 1;
    char.disease = null;
    addLog(`🧪 Usou Poção como antídoto e curou ${oldName}!`, 'success');
    const cell = state.map.grid[state.map.playerPos.y][state.map.playerPos.x];
    state.currentScene = {
      badge: 'Doença Curada',
      badgeType: 'safe',
      title: cell.roomTitle,
      narrative: `O tônico alquímico neutraliza rapidamente os sintomas de ${oldName}. Seu corpo volta a responder normalmente.`,
      hint: 'Continue sua exploração pelo mapa.',
      locked: false,
      cards: buildNavigationCards()
    };
  }

  function castExploreSpell(spellId) {
    const char = state.character;
    const idx = (char.preparedSpells || []).indexOf(spellId);
    if (idx < 0 || state.mode !== 'playing') return;
    char.preparedSpells.splice(idx, 1);

    const derived = global.DnD35.getDerivedStats(char);
    let msg = '';
    if (spellId === 'curar_ferimentos' || spellId === 'curar_bardo') {
      const mod = spellId === 'curar_bardo' ? derived.mods.cha : derived.mods.wis;
      const heal = Math.max(5, global.DnD35.rollDie(8) + char.level + mod);
      char.hp = Math.min(char.maxHp, char.hp + heal);
      msg = `Você conjura magia de cura e recupera +${heal} PV (${char.hp}/${char.maxHp} PV).`;
    } else if (spellId === 'remover_doenca') {
      const old = char.disease ? char.disease.name : null;
      char.disease = null;
      char.hp = Math.min(char.maxHp, char.hp + 4);
      msg = old ? `Você invoca Curar Doença e purifica ${old} completamente (+4 PV)!` : 'Energia divina revigora seu corpo (+4 PV).';
    }
    addLog(`✨ ${msg}`, 'success');
    const cell = state.map.grid[state.map.playerPos.y][state.map.playerPos.x];
    state.currentScene = {
      badge: 'Magia Conjurada',
      badgeType: 'lineage',
      title: cell.roomTitle,
      narrative: msg,
      hint: 'Escolha sua próxima ação ou direção no mapa.',
      locked: false,
      cards: buildNavigationCards()
    };
  }

  function campAndRest() {
    if (state.mode !== 'playing') return;
    const char = state.character;
    const cell = state.map.grid[state.map.playerPos.y][state.map.playerPos.x];
    const derived = global.DnD35.getDerivedStats(char);
    const notes = [];

    // Avança até o amanhecer do dia seguinte (alinha ciclo para ☀ Dia)
    const rem = ((state.turnCount || 1) - 1) % 12;
    if (rem >= 5) {
      state.turnCount += (12 - rem);
      notes.push('Você dormiu até o amanhecer (☀ Dia).');
    }

    // Avança 1 dia de vida (a cada 40 dias acumulados, +1 ano!)
    state.daysPassed += 1;
    if (state.daysPassed >= 40) {
      state.daysPassed = 0;
      char.age = (char.age || 18) + 1;
      notes.push(`O tempo passa — você completa ${char.age} anos.`);
      if (char.age >= (char.maxAge || 80)) {
        triggerDeath(`Velhice aos ${char.age} anos durante o sono em acampamento`);
        return;
      }
    }

    // Consome 1 ração se tiver; se não tiver, a fome aperta suavemente
    if (char.rations > 0) {
      char.rations -= 1;
      char.hunger = Math.min(100, (char.hunger ?? 50) + 50);
      notes.push('Consumiu 1 Ração de Viagem (+50% Saciedade).');
    } else {
      char.hunger = Math.max(0, (char.hunger ?? 50) - 8);
      notes.push('Acampou sem comida (-8% Saciedade).');
    }

    char.energy = 100;
    const heal = Math.max(3, Math.round(char.maxHp * 0.4));
    char.hp = Math.min(char.maxHp, char.hp + heal);
    char.specialUses = char.maxSpecialUses;
    notes.push(`Descanso completo: Energia 100% e +${heal} PV.`);

    // Chance de recuperar doença naturalmente ao descansar (teste de Fortitude)
    if (char.disease) {
      const roll = global.DnD35.rollCheck(derived.fort + 2, char.disease.dc, `Recuperação de ${char.disease.name}`);
      logRoll(roll);
      if (roll.success) {
        notes.push(`Seu corpo venceu ${char.disease.name} durante o repouso!`);
        char.disease = null;
      } else {
        notes.push(`${char.disease.name} ainda persiste — procure um antídoto, santuário ou magia.`);
      }
    }

    addLog(`⛺ Acampou em ${cell.roomTitle}. ${notes.join(' ')}`, 'safe');

    // Se for classe mágica, abre a preparação de magias (regra D&D 3.5)!
    if (global.DnD35.isSpellcaster(char.classId)) {
      char.preparedSpells = [];
      openSpellPreparationScene(`Você acampa em ${cell.roomTitle}.\n${notes.join(' ')}\n\nCom a mente descansada, abra seu grimório/preces e prepare seus espaços de magia do dia.`);
      return;
    }

    state.currentScene = {
      badge: 'Acampamento Concluído',
      badgeType: 'safe',
      title: `${cell.roomTitle} — Novo Dia`,
      narrative: `Você monta um acampamento discreto e descansa.\n\n${notes.join('\n')}`,
      hint: 'Revigorado, escolha para onde seguir no mapa.',
      locked: false,
      cards: buildNavigationCards()
    };
  }

  function openSpellPreparationScene(introText) {
    const char = state.character;
    const maxSlots = global.DnD35.getMaxSpellSlots(char);
    const prepared = char.preparedSpells || [];
    const avail = global.DnD35.getAvailableSpells(char);

    state.mode = 'spell_prep';

    const cards = avail.map(sp => {
      const count = prepared.filter(id => id === sp.id).length;
      return {
        id: `prep_${sp.id}`,
        kind: 'lineage',
        tag: `Preparada: ${count}x • Restam ${maxSlots - prepared.length} slot(s)`,
        title: `+ Memorizar ${sp.name}`,
        desc: sp.desc,
        disabled: prepared.length >= maxSlots,
        action: { type: 'prepare_spell_slot', spellId: sp.id }
      };
    });

    cards.push({
      id: 'finish_spell_prep',
      kind: 'safe',
      tag: `${prepared.length} / ${maxSlots} slots prontos`,
      title: 'Concluir Preparação de Magias',
      desc: 'Fecha o grimório e retorna à exploração com as magias memorizadas.',
      action: { type: 'finish_spell_prep' }
    });

    state.currentScene = {
      badge: `Preparar Magias • ${prepared.length}/${maxSlots} Slots`,
      badgeType: 'lineage',
      title: 'Preparação de Magias',
      narrative: introText || `Escolha até ${maxSlots} magia(s) para preparar nos seus espaços arcanos/divinos. Você pode preparar a mesma magia mais de uma vez.`,
      hint: 'Clique nas magias desejadas até preencher seus slots e depois clique em "Concluir Preparação".',
      locked: true,
      cards
    };
  }

  function prepareSpellSlot(spellId) {
    const char = state.character;
    const maxSlots = global.DnD35.getMaxSpellSlots(char);
    if (!char.preparedSpells) char.preparedSpells = [];
    if (char.preparedSpells.length >= maxSlots) return;
    char.preparedSpells.push(spellId);

    if (char.preparedSpells.length >= maxSlots) {
      finishSpellPrep();
    } else {
      openSpellPreparationScene();
    }
  }

  function finishSpellPrep() {
    const char = state.character;
    const avail = global.DnD35.getAvailableSpells(char);
    const names = (char.preparedSpells || []).map(id => {
      const sp = avail.find(s => s.id === id);
      return sp ? sp.name : id;
    });
    addLog(`📖 Magias preparadas (${names.length}): ${names.length ? names.join(', ') : 'nenhuma'}.`, 'lineage');

    // Se estava preparando magias na Estalagem da Vila, volta para a Vila!
    if (state.theme && state.theme.biome === 'vila') {
      openVillageHub(`Você encerra sua meditação na Estalagem com ${names.length} magia(s) pronta(s): ${names.length ? names.join(', ') : 'nenhuma'}.`);
      return;
    }

    state.mode = 'playing';
    const cell = state.map.grid[state.map.playerPos.y][state.map.playerPos.x];

    state.currentScene = {
      badge: 'Magias Preparadas',
      badgeType: 'lineage',
      title: cell.roomTitle,
      narrative: `Você encerra sua meditação com ${names.length} magia(s) pronta(s) na mente: ${names.length ? names.join(', ') : 'nenhuma'}.`,
      hint: 'Você está pronto para continuar explorando o mapa.',
      locked: false,
      cards: buildNavigationCards()
    };
  }

  function returnToVillageAfterVictory() {
    const char = state.character;
    const race = global.DnD35.RACES[char.raceId] || global.DnD35.RACES.humano;
    const years = Math.max(1, race.yearsPerFloor || 1);
    char.age = (char.age || race.startAge || 18) + years;
    addLog(`⏳ ${years} ano(s) se passaram na viagem de retorno à Vila de Pedralva (${char.age} anos).`, 'lineage');
    if (char.age >= (char.maxAge || race.maxAge || 80)) {
      triggerDeath(`Velhice honrada aos ${char.age} anos retornando vitorioso para a Vila de Pedralva`);
      return;
    }
    if (char.stats) {
      char.stats.villageWorkCount = 0;
      char.stats.villageWorkLocked = false;
      char.stats.villageHuntCount = 0;
      char.stats.villageHuntLocked = false;
    }
    openVillageHub(`Você retorna vitorioso(a) à Vila de Pedralva após ${years} ano(s) de jornada! Passe na **Forja & Loja da Vila** para melhorar sua arma/armadura e reabastecer poções, rações e tochas antes do próximo capítulo.`);
  }

  function grantXp(amount) {
    const char = state.character;
    char.xp += amount;
    let levelMsg = null;

    if (char.level === 0 && !char.classId) {
      const needed = global.DnD35.xpForNextLevel(0);
      if (char.xp >= needed) {
        char.xp -= needed;
        state.pendingAwakening = true;
        levelMsg = 'VOCAÇÃO PRONTA! Escolha sua primeira Classe!';
        addLog(levelMsg, 'lineage');
      }
      return levelMsg;
    }

    if (char.level >= 30) {
      char.level = 30;
      char.xp = 0;
      return null;
    }

    // Níveis 1 a 20: Classe Primária sobe automaticamente
    while (char.level < 20 && char.xp >= global.DnD35.xpForNextLevel(char.level)) {
      char.xp -= global.DnD35.xpForNextLevel(char.level);
      const prevMapSize = global.MapEngine.getMapSizeForLevel(char.level);
      const res = global.DnD35.levelUpCharacter(char);
      if (!res) break;
      const newMapSize = global.MapEngine.getMapSizeForLevel(char.level);
      const mapExpansionNote = newMapSize > prevMapSize
        ? ` 🗺 Mundo expandido: próximos mapas serão ${newMapSize}x${newMapSize}!`
        : '';
      const prestigeHint = res.newLevel === 20 ? ' 👑 Classe Primária concluída! Próximo nível libera Classes Expandidas (NJ 21–30)!' : '';
      levelMsg = `SUBIU PARA O NÍVEL ${res.newLevel}! (+${res.hpGain} PV máx, BBA e perícias atualizados)${mapExpansionNote}${prestigeHint}`;
      addLog(levelMsg, 'lineage');
    }

    // Níveis 20 a 29 -> NJ 21 a 30: escolhe 1 nível de Classe Expandida por vez!
    if (char.level >= 20 && char.level < 30 && char.xp >= global.DnD35.xpForNextLevel(char.level)) {
      char.xp -= global.DnD35.xpForNextLevel(char.level);
      state.pendingPrestige = true;
      levelMsg = `ASCENSÃO ÉPICA PRONTA (NJ ${char.level + 1}/30)! Escolha sua Classe Expandida!`;
      addLog(levelMsg, 'lineage');
    }
    return levelMsg;
  }

  function usePotionExplore(tierId) {
    const char = state.character;
    if (!char || state.mode !== 'playing') return;
    let chosenTier = tierId;
    if (!chosenTier || getPotionCount(char, chosenTier) <= 0) {
      chosenTier = ['critica', 'grave', 'moderada', 'leve'].find(t => getPotionCount(char, t) > 0);
    }
    if (!chosenTier) return;
    addPotionTier(char, chosenTier, -1);
    const res = rollPotionHeal(char, chosenTier);
    char.hp = Math.min(char.maxHp, char.hp + res.total);
    let curedNote = '';
    if (res.tier.curesDisease && char.disease) {
      curedNote = ` e curou ${char.disease.name}`;
      char.disease = null;
    }
    logDirectDamageRoll({ label: res.tier.name, count: res.tier.dice, die: 8, rolled: res.rolled, bonus: res.bonus, total: res.total, isHeal: true });
    addLog(`Bebeu ${res.tier.name} fora de combate (+${res.total} PV${curedNote}).`, 'success');
    const cell = state.map.grid[state.map.playerPos.y][state.map.playerPos.x];
    state.currentScene = {
      badge: 'Recuperação',
      badgeType: 'safe',
      title: cell.roomTitle,
      narrative: `Você bebe uma **${res.tier.name}** e sente suas feridas fecharem (+${res.total} PV${curedNote}). Agora está com ${char.hp}/${char.maxHp} PV.`,
      hint: 'Escolha sua próxima direção no mapa.',
      locked: false,
      cards: buildNavigationCards()
    };
  }

  // ==================== MORTE, SUCESSÃO E VIDA COMUM ====================

  function buildLifePrologue(char, cause) {
    const race = global.DnD35.RACES[char.raceId];
    const cls = global.DnD35.getClassProfile(char.classId);
    const stats = char.stats || { roomsExplored: 1, monstersDefeated: 0, themesVisited: [], notableFoes: [] };

    const originLine = char.generation > 1
      ? `${char.name} ${char.surname}, ${race ? race.name : 'viajante'} da ${char.generation}ª geração (${char.relation}), entrou no mundo de mãos vazias carregando apenas o peso do sobrenome de sua casa.`
      : `${char.name} ${char.surname}, ${race ? race.name : 'viajante'} e fundador(a) de sua linhagem, partiu sem classe, sem ouro e sem armas, guiado(a) apenas pela própria coragem.`;

    const growthLine = char.classId
      ? `Ao longo das provações, despertou sua vocação como ${cls.name} e alcançou o Nível ${char.level}, empunhando ${char.equippedWeapon ? char.equippedWeapon.name : 'sua arma'} e vestindo ${char.equippedArmor ? char.equippedArmor.name : 'suas vestes'}.`
      : `Mesmo sem ter chegado a despertar uma classe formal (Nível 0), enfrentou o desconhecido apenas com improviso e determinação.`;

    const placesText = stats.themesVisited.length
      ? `Seus passos cruzaram ${stats.themesVisited.join(', ')}, desbravando ${stats.roomsExplored} sala(s) e superando ${stats.monstersDefeated} inimigo(s)`
      : `Desbravou ${stats.roomsExplored} sala(s) e enfrentou ${stats.monstersDefeated} inimigo(s)`;
    const oneshotText = char.oneshotsCompleted > 0
      ? `, concluindo com glória ${char.oneshotsCompleted} One-Shot(s)`
      : '';
    const journeyLine = `${placesText}${oneshotText}.`;

    const deedsLine = (char.deeds && char.deeds.length)
      ? `Entre seus feitos lembrados: ${char.deeds.join('; ')}.`
      : (stats.notableFoes.length ? `Ficou conhecido(a) por enfrentar ${stats.notableFoes.join(', ')}.` : '');

    const relicLine = char.relic
      ? `Deixa para trás a relíquia "${char.relic.name}", pronta para ser herdada pela próxima geração.`
      : '';

    const endLine = `Sua jornada chegou ao fim diante de ${cause}, mas sua história permanece gravada para sempre na crônica da família ${char.surname}.`;

    return [originLine, growthLine, journeyLine, deedsLine, relicLine, endLine]
      .filter(Boolean)
      .join('\n\n');
  }

  function triggerDeath(cause) {
    const char = state.character;
    char.hp = 0;
    char.status = 'dead';
    char.causeOfDeath = cause;
    char.lifePrologue = buildLifePrologue(char, cause);
    global.LineageSystem.upsertMember(state.lineage, char);
    global.LineageSystem.syncRanking(state.lineage);

    // Em grupo: se ainda há aliados vivos, a aventura continua para os sobreviventes!
    if (global.Multiplayer && global.Multiplayer.state.active) {
      const survivors = global.Multiplayer.getAliveOnlineParty();
      if (survivors.length > 0) {
        addLog(`✝ ${char.name} ${char.surname} caiu diante de ${cause}! Os sobreviventes seguem na luta.`, 'danger');
        global.Multiplayer.pushChatLocal('Mesa', `✝ ${char.name} ${char.surname} tombou diante de ${cause}! Prólogo registrado.`, 'system');
        advanceCombatTurnIfNeeded();
        return;
      }
    }

    state.mode = 'death';
    state.combat = null;
    addLog(`✝ ${char.name} ${char.surname} caiu em batalha contra: ${cause}. Prólogo de vida registrado.`, 'danger');

    state.currentScene = {
      badge: 'Prólogo de Vida • Fim de um Capítulo',
      badgeType: 'danger',
      title: `A Crônica de ${char.name} ${char.surname}`,
      narrative: char.lifePrologue,
      hint: 'O prólogo de vida foi salvo na Árvore Genealógica. Agora escolha: suceder a história da família ou acordar como uma pessoa normal.',
      locked: true,
      cards: [
        {
          id: 'download_prologue_death',
          kind: 'gold',
          tag: 'Exportar História (.TXT)',
          title: 'Baixar Prólogo de Vida (.TXT)',
          desc: `Salva a crônica completa de ${char.name} ${char.surname} em um arquivo de texto no seu dispositivo.`,
          action: { type: 'download_prologue', memberId: char.id }
        },
        {
          id: 'succeed_family',
          kind: 'lineage',
          tag: `Geração ${(char.generation || 1) + 1} • Árvore Genealógica`,
          title: `Suceder a Linhagem dos ${char.surname}`,
          desc: `Cria um herdeiro conectado a ${char.name} na árvore genealógica, herdando bônus de sangue, memória da casa e relíquias.`,
          action: { type: 'open_heir_creation', retired: false }
        },
        {
          id: 'wake_ordinary',
          kind: 'safe',
          tag: 'Modo Vida Comum • Nível 0',
          title: 'Acordar como uma Pessoa Normal',
          desc: 'Esquece masmorras e monstros por enquanto: acorde em uma manhã tranquila e decida que profissão e destino seguir na vida.',
          action: { type: 'start_ordinary_life' }
        }
      ]
    };
  }

  function resumeRetiredCharacter(memberId) {
    const members = (state.lineage && state.lineage.members) || [];
    const rec = members.find(m => m.id === memberId && m.status === 'retired');
    if (!rec) return false;

    // Se houver um personagem atual vivo diferente, aposenta-o preservando snapshot
    if (state.character && state.character.id !== rec.id && state.character.status === 'alive') {
      state.character.status = 'retired';
      global.LineageSystem.upsertMember(state.lineage, state.character);
    }

    let restoredChar;
    if (rec.charSnapshot) {
      restoredChar = JSON.parse(JSON.stringify(rec.charSnapshot));
      restoredChar.status = 'alive';
      if (restoredChar.hp <= 0) restoredChar.hp = restoredChar.maxHp || 10;
    } else {
      // Reconstrói fielmente personagem aposentado antes do snapshot (como Talia Onezo!)
      restoredChar = global.DnD35.createCharacter({
        name: rec.name,
        surname: rec.surname,
        raceId: rec.raceId || 'humano',
        generation: rec.generation || 1,
        parentId: rec.parentId || null,
        relation: rec.relation || 'Fundador da Linhagem'
      });
      restoredChar.id = rec.id;
      if (rec.classId && (rec.level || 0) >= 1) {
        global.DnD35.awakenClass(restoredChar, rec.classId);
        for (let lv = 2; lv <= (rec.level || 1); lv++) {
          global.DnD35.levelUpCharacter(restoredChar);
        }
      }
      restoredChar.hp = restoredChar.maxHp;
      restoredChar.status = 'alive';
      restoredChar.deeds = (rec.deeds || []).slice();
      restoredChar.oneshotsCompleted = rec.oneshotsCompleted || 0;
      restoredChar.relic = rec.relic || null;
      if (rec.stats) restoredChar.stats = Object.assign({}, restoredChar.stats, rec.stats);
      // Dá equipamento coerente com o nível restaurado
      if (restoredChar.level >= 2 && (!restoredChar.equippedArmor || restoredChar.equippedArmor.acBonus < 2)) {
        restoredChar.equippedArmor = { name: 'Armadura de Couro', acBonus: 2, tier: 1, upgradeCount: 0 };
      }
      restoredChar.potions = Math.max(restoredChar.potions || 0, 2);
      restoredChar.rations = Math.max(restoredChar.rations || 0, 3);
      restoredChar.torches = Math.max(restoredChar.torches || 0, 3);
    }

    state.character = restoredChar;
    state.combat = null;
    state.pendingAwakening = false;
    state.storyChronicle = [
      `${restoredChar.name} ${restoredChar.surname} saiu da aposentadoria para retomar sua jornada na Vila de Pedralva!`
    ];
    global.LineageSystem.upsertMember(state.lineage, restoredChar);
    addLog(`↺ ${restoredChar.name} ${restoredChar.surname} retomou a aventura (Nv. ${restoredChar.level})!`, 'lineage');
    openVillageHub(`**${restoredChar.name} ${restoredChar.surname}** deixou a aposentadoria de lado e retornou à Vila de Pedralva pronto(a) para continuar de onde parou!`);
    saveActiveRun();
    return true;
  }

  function startOrdinaryLife(customInfo) {
    if (state.character && state.character.status === 'alive') {
      state.character.status = 'retired';
      global.LineageSystem.upsertMember(state.lineage, state.character);
    }
    state.mode = 'ordinary';
    const first = global.StoryData.ORDINARY_LIFE_CHAPTERS[0];
    const chosenName = (customInfo && customInfo.name && customInfo.name.trim())
      || global.StoryData.pickRandom(global.LineageSystem.SUGGESTED_NAMES);
    const chosenSurname = (customInfo && customInfo.surname && customInfo.surname.trim())
      || state.lineage.familyName
      || global.StoryData.pickRandom(global.LineageSystem.SUGGESTED_SURNAMES);
    const chosenRaceId = (customInfo && customInfo.raceId) || 'humano';

    // Cria uma pessoa viva no Nível 0 com o Nome, Sobrenome e Raça escolhidos!
    const citizen = global.DnD35.createCharacter({
      name: chosenName,
      surname: chosenSurname,
      raceId: chosenRaceId,
      generation: state.lineage.members.length ? (Math.max(...state.lineage.members.map(m => m.generation || 1)) + 1) : 1,
      relation: 'Cidadão Comum'
    });
    state.character = citizen;
    state.lineage.ordinaryFamilySize = (state.lineage.ordinaryFamilySize || 0) + 1;
    global.LineageSystem.upsertMember(state.lineage, citizen);
    global.LineageSystem.syncRanking(state.lineage);
    state.storyChronicle = [
      `${citizen.name} ${citizen.surname} despertou em uma manhã tranquila aos ${citizen.age} anos, livre para decidir o próprio caminho na vida.`
    ];

    state.ordinaryState = {
      chapterId: first.id,
      lifeTag: 'Cidadão Comum',
      originBonus: null,
      lastEventId: null
    };
    addLog(`☀ ${citizen.name} ${citizen.surname} iniciou uma Vida Comum (${citizen.age} anos). A vida segue até a morte!`, 'lineage');
    renderOrdinaryChapter(first);
  }

  function renderOrdinaryChapter(chapter) {
    const char = state.character;
    const ageTag = char ? ` • ${char.age} / ${char.maxAge} anos` : '';
    state.currentScene = {
      badge: `${chapter.subtitle || 'Vida Comum'}${ageTag}`,
      badgeType: 'safe',
      title: chapter.title,
      narrationId: chapter && chapter.id ? `ord_${chapter.id}` : null,
      narrative: chapter.text,
      hint: 'Suas escolhas desenham a sua história — a vida continua ano após ano até o fim natural ou até você partir em aventura.',
      locked: true,
      cards: chapter.choices.map(ch => ({
        id: ch.id,
        kind: (ch.action || ch.next === 'taverna_chamado' || ch.nextChapterId === 'taverna_chamado') ? 'lineage' : 'story',
        tag: (ch.action || ch.next === 'taverna_chamado' || ch.nextChapterId === 'taverna_chamado')
          ? 'Taverna & Aventura'
          : (ch.years ? `+${ch.years} anos de vida` : 'Escolha de Vida'),
        title: ch.title,
        desc: ch.desc,
        action: { type: 'ordinary_choice', choice: ch }
      }))
    };
  }

  function drawNextOrdinaryLifeEvent(notePrefix) {
    const char = state.character;
    const pool = global.StoryData.ORDINARY_LIFE_EVENTS.filter(ev => ev.id !== state.ordinaryState.lastEventId);
    const nextEv = global.StoryData.pickRandom(pool.length ? pool : global.StoryData.ORDINARY_LIFE_EVENTS);
    state.ordinaryState.lastEventId = nextEv.id;

    const chapter = {
      id: nextEv.id,
      title: nextEv.title,
      subtitle: `${state.ordinaryState.lifeTag || 'Vida Comum'}`,
      text: `${notePrefix ? notePrefix + '\n\n' : ''}${nextEv.text}`,
      choices: nextEv.choices
    };
    renderOrdinaryChapter(chapter);
  }

  function resolveOrdinaryChoice(choice) {
    const char = state.character;

    if (choice.lifeTag) {
      state.ordinaryState.lifeTag = choice.lifeTag;
      if (char) {
        char.relation = choice.lifeTag;
        recordStoryBeat(`Escolheu seguir o caminho de ${choice.lifeTag} na vila.`);
      }
    }
    if (choice.originBonus) {
      state.ordinaryState.originBonus = choice.originBonus;
      if (char) {
        if (choice.originBonus.weapon) char.equippedWeapon = Object.assign({}, choice.originBonus.weapon);
        if (choice.originBonus.gold) char.gold += choice.originBonus.gold;
        if (choice.originBonus.rations) char.rations += choice.originBonus.rations;
        if (choice.originBonus.torches) char.torches += choice.originBonus.torches;
        if (choice.originBonus.potions) addPotions(char, choice.originBonus.potions);
        if (choice.originBonus.skillBoost) {
          char.skillRanks[choice.originBonus.skillBoost] = (char.skillRanks[choice.originBonus.skillBoost] || 0) + 2;
        }
      }
    }

    if (
      choice.action === 'launch_adventure_from_tavern' ||
      choice.action === 'launch_adventure_with_rumor' ||
      choice.action === 'launch_adventure_with_bond'
    ) {
      const originLabel = (state.ordinaryState.originBonus && state.ordinaryState.originBonus.label)
        || state.ordinaryState.lifeTag
        || 'Aventureiro da Taverna';

      char.deeds.push(`Partiu da Taverna como ${originLabel}`);
      recordStoryBeat(`Aos ${char.age} anos, deixou a vida pacata para trás e saiu da Taverna da Fronteira como ${originLabel}.`);

      if (choice.action === 'launch_adventure_with_bond') {
        const allyPool = global.LineageSystem.SUGGESTED_NAMES.filter(n => n !== char.name);
        const allyName = global.StoryData.pickRandom(allyPool);
        char.weaponBonus += 1;
        addPotions(char, 1);
        char.deeds.push(`Firmou vínculo de batalha com ${allyName}`);
        char.heritageNote = `Vínculo de Batalha com ${allyName} (+1 Ataque/Dano)`;
        recordStoryBeat(`Firmou um vínculo de batalha com ${allyName} antes de erguer sua arma para a luta.`);
      }

      state.classAffinities = { guerreiro: 0, ladino: 0, clerigo: 0, mago: 0, patrulheiro: 0, bardo: 0 };
      state.pendingAwakening = false;
      global.LineageSystem.upsertMember(state.lineage, char);
      startOneShot(false);

      if (choice.action === 'launch_adventure_with_rumor') {
        state.storyFlags.known_weakness = true;
        addLog('🍺 Os rumores da Taverna revelaram o ponto fraco do guardião final!', 'success');
      }
      if (choice.action === 'launch_adventure_with_bond') {
        addLog(`🤝 ${char.name} firmou um vínculo de batalha na Taverna (+1 Ataque/Dano e +1 Poção) e partiu para a luta!`, 'lineage');
      }
      addLog(`⚔ ${char.name} ${char.surname} (${originLabel}) saiu da Taverna e entrou na aventura!`, 'lineage');
      return {};
    }

    if (choice.action === 'return_to_adventure') {
      state.mode = 'setup';
      addLog('Sentiu o chamado da aventura novamente!', 'lineage');
      return { openSetup: true };
    }

    // Se a escolha leva à Taverna da Fronteira
    if (choice.next === 'taverna_chamado' || choice.nextChapterId === 'taverna_chamado') {
      recordStoryBeat(`Sentindo o chamado da estrada aos ${char.age} anos, seguiu até a Taverna da Fronteira.`);
      const tav = global.StoryData.ORDINARY_LIFE_CHAPTERS.find(c => c.id === 'taverna_chamado');
      if (tav) renderOrdinaryChapter(tav);
      return {};
    }

    // Em vez de encerrar a vida precocemente, avança os anos de forma fluida e continua vivendo até morrer!
    if (choice.next === 'epilogo_paz') {
      char.age += 3;
      recordStoryBeat(choice.endingText || 'Viveu anos tranquilos dedicados ao seu ofício.');
      if (char.age >= char.maxAge) {
        triggerDeath(`Velhice serena aos ${char.age} anos como ${state.ordinaryState.lifeTag}`);
        return {};
      }
      drawNextOrdinaryLifeEvent(`${choice.endingText}\n\n(Você agora tem ${char.age} anos — sua vida continua.)`);
      return {};
    }

    // Aplica efeitos dos eventos contínuos de Vida Comum com teto nivelado (evita acúmulo infinito apenas envelhecendo)
    if (choice.years) {
      const fluidYears = Math.max(2, Math.round(choice.years * 0.6));
      char.age += fluidYears;

      // Tetos equilibrados para recursos acumulados vivendo como cidadão comum
      const MAX_ORDINARY_GOLD = 60;
      const MAX_ORDINARY_POTIONS = 2;
      const MAX_ORDINARY_RATIONS = 4;
      const MAX_ORDINARY_TORCHES = 4;
      const MAX_ORDINARY_SKILL = 4; // teto justo para Nível 0 (equivalente a veterano de vila, sem quebrar testes)

      if (choice.goldDelta) {
        if (choice.goldDelta > 0) {
          char.gold = Math.min(MAX_ORDINARY_GOLD, (char.gold || 0) + choice.goldDelta);
        } else {
          char.gold = Math.max(0, (char.gold || 0) + choice.goldDelta);
        }
      }
      if (choice.potions) char.potions = Math.min(MAX_ORDINARY_POTIONS, (char.potions || 0) + choice.potions);
      if (choice.rations) char.rations = Math.min(MAX_ORDINARY_RATIONS, (char.rations || 0) + choice.rations);
      if (choice.torches) char.torches = Math.min(MAX_ORDINARY_TORCHES, (char.torches || 0) + choice.torches);

      if (choice.skillBoost) {
        const curBoost = char.skillRanks[choice.skillBoost] || 0;
        char.skillRanks[choice.skillBoost] = Math.min(MAX_ORDINARY_SKILL, curBoost + 2);
      }

      const absorbedNotes = [];
      const cappedNotes = [];
      [choice.skillGain, choice.skillGain2].forEach(sg => {
        if (sg && sg.id) {
          const cur = char.skillRanks[sg.id] || 0;
          const skObj = global.DnD35.SKILLS[sg.id];
          const skName = skObj ? skObj.name : sg.id;
          if (cur < MAX_ORDINARY_SKILL) {
            const nextVal = Math.min(MAX_ORDINARY_SKILL, cur + (sg.amount || 1));
            const gained = nextVal - cur;
            char.skillRanks[sg.id] = nextVal;
            absorbedNotes.push(`+${gained} ${skName} (${nextVal}/${MAX_ORDINARY_SKILL})`);
          } else {
            cappedNotes.push(skName);
          }
        }
      });
      if (absorbedNotes.length) {
        addLog(`📚 Com o passar dos anos, ${char.name} absorveu: ${absorbedNotes.join(', ')}.`, 'success');
      } else if (cappedNotes.length) {
        addLog(`📚 ${char.name} já atingiu o teto de experiência de vila (+${MAX_ORDINARY_SKILL}) em ${cappedNotes.join(', ')}.`, 'system');
      }

      if (choice.deed && !char.deeds.includes(choice.deed)) {
        char.deeds.push(choice.deed);
      }

      // Quando constrói família na vila, nascem novos filhos para o Ranking de Maior Família!
      let birthNote = '';
      if (choice.id === 'criar_laco_amor') {
        const childrenBorn = global.DnD35.rollDie(3);
        state.lineage.ordinaryFamilySize = (state.lineage.ordinaryFamilySize || 0) + childrenBorn;
        global.LineageSystem.saveLineage(state.lineage);
        global.LineageSystem.syncRanking(state.lineage);
        birthNote = ` Nasceram ${childrenBorn} filho(s) na casa ${char.surname} (Família no modo Pessoa Normal: ${state.lineage.ordinaryFamilySize})!`;
        addLog(`👶 ${birthNote.trim()}`, 'lineage');
      }

      if (choice.storyBeat) {
        recordStoryBeat(`Aos ${char.age} anos: ${choice.storyBeat}${birthNote}`);
      }

      // Chance de doença em eventos de inverno/praga
      if (choice.riskDisease && Math.random() < choice.riskDisease) {
        const derived = global.DnD35.getDerivedStats(char);
        const roll = global.DnD35.rollCheck(derived.fort, 12, 'Fortitude (Saúde na Vila)');
        logRoll(roll);
        if (!roll.success) {
          triggerDeath(`Febre grave aos ${char.age} anos enquanto vivia como ${state.ordinaryState.lifeTag}`);
          return {};
        }
      }

      // Checa morte natural por velhice!
      if (char.age >= char.maxAge) {
        global.LineageSystem.recordOrdinaryLife(state.lineage, {
          name: `${char.name} ${char.surname}`,
          profession: state.ordinaryState.lifeTag,
          ending: `Viveu até os ${char.age} anos como ${state.ordinaryState.lifeTag}.`
        });
        triggerDeath(`Velhice tranquila aos ${char.age} anos após uma longa vida como ${state.ordinaryState.lifeTag}`);
        return {};
      }

      const skillLine = absorbedNotes.length ? `\n\n✦ Perícias absorvidas com o tempo: ${absorbedNotes.join(' • ')}` : '';
      drawNextOrdinaryLifeEvent(`${choice.storyBeat || 'Os anos passam tranquilamente.'}${birthNote}${skillLine}\n\n(Você agora tem ${char.age} anos.)`);
      return {};
    }

    const nextChapter = global.StoryData.ORDINARY_LIFE_CHAPTERS.find(c => c.id === choice.next);
    if (nextChapter) {
      renderOrdinaryChapter(nextChapter);
    }
    return {};
  }

  function logRoll(roll) {
    state.lastRoll = Object.assign({ id: Date.now() + Math.random() }, roll);
    const critTag = roll.isCrit ? ' [CRÍTICO!]' : (roll.isFumble ? ' [FALHA CRÍTICA!]' : '');
    addLog(
      `🎲 ${roll.label}: d20(${roll.d20}) ${global.DnD35.formatMod(roll.bonus)} = ${roll.total} vs ${roll.dc} → ${roll.success ? 'Sucesso' : 'Falha'}${critTag}`,
      roll.success ? 'roll' : 'danger'
    );
  }

  function attachDamageRoll(dmgInfo) {
    if (!state.lastRoll) return;
    state.lastRoll.damageRoll = dmgInfo;
    const tag = `${dmgInfo.count || 1}d${dmgInfo.die}`;
    const modTxt = dmgInfo.bonus ? ` ${global.DnD35.formatMod(dmgInfo.bonus)}` : '';
    addLog(
      `⚔ Dano (${dmgInfo.label || tag}): ${tag}(${dmgInfo.rolled})${modTxt}${dmgInfo.isCrit ? ' ×2' : ''} = ${dmgInfo.total}`,
      'combat'
    );
  }

  function logDirectDamageRoll(dmgInfo) {
    state.lastRoll = {
      id: Date.now() + Math.random(),
      directDamageOnly: true,
      label: dmgInfo.label || 'Rolagem de Dano',
      success: true,
      isCrit: !!dmgInfo.isCrit,
      isFumble: false,
      damageRoll: dmgInfo
    };
  }

  function advanceCombatTurnIfNeeded() {
    const c = state.combat;
    if (!c || !global.Multiplayer || !global.Multiplayer.state.active) return;
    const alive = global.Multiplayer.getAliveOnlineParty();
    if (!alive.length) return;
    c.turnOrder = alive.map(p => p.peerId);
    if (!c.turnOrder.includes(c.activeTurnPeerId)) {
      c.turnCursor = 0;
      c.activeTurnPeerId = c.turnOrder[0];
      refreshCombatScene();
    }
  }

  function getActionVoteKey(action) {
    if (!action) return '';
    if (action.type === 'move') return `move_${action.dir}`;
    if (action.type === 'event_choice') return `event_${action.choice && action.choice.id}`;
    if (action.type === 'leave_event') return 'leave_event';
    if (action.type === 'camp_rest') return 'camp_rest';
    if (action.type === 'start_next_oneshot') return 'start_next_oneshot';
    if (action.type === 'start_campaign_chapter') return 'start_campaign_chapter';
    if (action.type === 'start_side_contract') return 'start_side_contract';
    if (action.type === 'return_to_village_after_victory') return 'return_to_village_after_victory';
    return action.type;
  }

  function getActionVoteLabel(action) {
    if (!action) return 'Ação';
    if (action.type === 'move') return `Seguir (${action.dir})`;
    if (action.type === 'event_choice' && action.choice) return action.choice.title;
    if (action.type === 'camp_rest') return 'Acampar e Descansar';
    if (action.type === 'start_next_oneshot') return 'Próximo Andar';
    return action.type;
  }

  function applyIndividualEffects(char, outcome, partyCount) {
    const effects = [];
    if (!outcome) return effects;
    const divisor = Math.max(1, partyCount || 1);

    if (outcome.hpDelta) {
      // No Nível 0, reduz danos negativos de armadilhas/eventos pela metade para evitar morte instantânea
      const adjDelta = (outcome.hpDelta < 0 && char.level === 0)
        ? Math.max(-3, Math.ceil(outcome.hpDelta * 0.5))
        : outcome.hpDelta;
      char.hp = Math.min(char.maxHp, char.hp + adjDelta);
      effects.push(adjDelta > 0 ? `+${adjDelta} PV` : `${adjDelta} PV`);
    }
    if (outcome.healFullFraction) {
      const healAmt = Math.max(4, Math.round(char.maxHp * outcome.healFullFraction));
      char.hp = Math.min(char.maxHp, char.hp + healAmt);
      effects.push(`+${healAmt} PV`);
    }
    if (outcome.restoreSpecial) {
      char.specialUses = char.maxSpecialUses;
      effects.push('Habilidades recarregadas');
    }
    if (outcome.gold) {
      char.gold += outcome.gold;
      effects.push(`+${outcome.gold} PO`);
    }
    if (outcome.potions) {
      const addedPot = addPotions(char, outcome.potions);
      if (addedPot > 0) effects.push(`+${addedPot} Poção`);
      else if (outcome.potions > 0) effects.push(`Poções no limite (${getMaxPotions(char)}/${getMaxPotions(char)})`);
    }
    if (outcome.rations) {
      char.rations = (char.rations || 0) + outcome.rations;
      effects.push(`+${outcome.rations} Ração(ões)`);
    }
    if (outcome.torches) {
      char.torches = (char.torches || 0) + outcome.torches;
      effects.push(`+${outcome.torches} Tocha(s)`);
    }
    if (outcome.hungerDelta) {
      char.hunger = Math.min(100, Math.max(0, (char.hunger ?? 85) + outcome.hungerDelta));
    }
    if (outcome.energyDelta) {
      char.energy = Math.min(100, Math.max(0, (char.energy ?? 90) + outcome.energyDelta));
    }
    if (outcome.cureDisease && char.disease) {
      effects.push(`Curado de ${char.disease.name}`);
      char.disease = null;
    }
    if (outcome.weaponBonus) {
      char.weaponBonus += outcome.weaponBonus;
      effects.push(`+${outcome.weaponBonus} Ataque/Dano`);
    }
    if (outcome.armorBonus) {
      char.armorBonus += outcome.armorBonus;
      effects.push(`+${outcome.armorBonus} CA`);
    }
    if (outcome.grantLoot) {
      const lootText = grantProgressiveLoot(char);
      if (lootText) effects.push(lootText);
    }
    if (outcome.flag) {
      state.storyFlags[outcome.flag] = true;
    }
    if (outcome.deed && !char.deeds.includes(outcome.deed)) {
      char.deeds.push(outcome.deed);
    }
    if (outcome.xp) {
      const xpEarned = Math.max(10, Math.round(outcome.xp / divisor));
      const savedChar = state.character;
      state.character = char;
      const lvlMsg = grantXp(xpEarned);
      state.character = savedChar;
      effects.push(`+${xpEarned} XP`);
      if (lvlMsg) effects.push(lvlMsg);
    }
    return effects;
  }

  function resolveGroupEventChoice(payload) {
    const { choice, dc, evTitle } = payload;
    const cell = getCurrentCell();
    const alive = global.Multiplayer.getAliveOnlineParty();
    if (!alive.length) return;

    if (choice.type === 'combat_trigger') {
      startCombatEncounter(cell, false, 'O grupo aproveita o elemento surpresa e parte para o ataque!');
      return;
    }

    const lines = [];
    let anySuccess = false;

    alive.forEach(member => {
      const ch = member.character;
      const derived = global.DnD35.getDerivedStats(ch);
      let roll = null;
      let outcome = choice.onSuccess;

      if (choice.type === 'buy') {
        if (ch.gold < choice.cost) {
          lines.push(`• ${ch.name}: ouro insuficiente (${ch.gold}/${choice.cost} PO).`);
          return;
        }
        ch.gold -= choice.cost;
      } else if (choice.type === 'skill') {
        bumpAffinityFromSkill(choice.skill);
        const sk = global.DnD35.SKILLS[choice.skill];
        const bonus = (derived.skills[choice.skill] || 0) + (state.storyFlags.blessed ? 1 : 0);
        roll = global.DnD35.rollCheck(bonus, dc, `${ch.name} (${sk.name})`);
        logRoll(roll);
        outcome = roll.success ? choice.onSuccess : choice.onFail;
      } else if (choice.type === 'save') {
        const saveMap = { fort: ['Fortitude', derived.fort], ref: ['Reflexos', derived.ref], will: ['Vontade', derived.will] };
        const info = saveMap[choice.save];
        roll = global.DnD35.rollCheck(info[1], dc, `${ch.name} (${info[0]})`);
        logRoll(roll);
        outcome = roll.success ? choice.onSuccess : choice.onFail;
      }

      if (!roll || roll.success) anySuccess = true;

      const effs = applyIndividualEffects(ch, outcome, alive.length);
      if (outcome && outcome.diseaseId) {
        const prevChar = state.character;
        state.character = ch;
        if (tryInfectCharacter(outcome.diseaseId)) effs.push('Contraiu doença!');
        state.character = prevChar;
      }

      if (ch.hp <= 0) {
        const prevChar = state.character;
        state.character = ch;
        triggerDeath(evTitle || 'Armadilha mortal');
        state.character = prevChar;
        const rTxt = roll ? `d20(${roll.d20}) ${global.DnD35.formatMod(roll.bonus)} = ${roll.total} vs CD ${roll.dc} — ` : '';
        lines.push(`• ${ch.name}: ${rTxt}✝ CAIU!`);
        return;
      }

      const rollTxt = roll
        ? `d20(${roll.d20}) ${global.DnD35.formatMod(roll.bonus)} = ${roll.total} vs CD ${roll.dc} → ${roll.success ? '✓ SUCESSO' : '✖ FALHA'}`
        : '✓ Concluído';
      lines.push(`• ${ch.name}: ${rollTxt}${effs.length ? ` (${effs.join(', ')})` : ''}`);
    });

    if (cell) {
      cell.cleared = true;
      cell.resolvedSummary = anySuccess ? choice.onSuccess.text : (choice.onFail ? choice.onFail.text : choice.onSuccess.text);
      recordStoryBeat(`Em ${cell.roomTitle}: ${cell.resolvedSummary}`);
    }

    if (state.mode !== 'death') {
      const mainStory = anySuccess ? choice.onSuccess.text : (choice.onFail ? choice.onFail.text : choice.onSuccess.text);
      state.currentScene = {
        badge: anySuccess ? 'Testes Individuais do Grupo' : 'Consequência do Grupo',
        badgeType: anySuccess ? 'safe' : 'danger',
        title: cell ? cell.roomTitle : 'Resultado',
        narrative: `Cada aventureiro rolou o próprio teste:\n${lines.join('\n')}\n\n${mainStory}`,
        hint: 'Sala concluída! Votem na próxima direção no mapa ou nas cartas abaixo.',
        locked: false,
        cards: buildNavigationCards()
      };
    }
  }

  function executeGroupActionDirect(actorMember, action) {
    const mp = global.Multiplayer.state;
    const hostMember = mp.party.find(p => p.isHost);
    const savedHostChar = hostMember ? hostMember.character : state.character;

    // Executa usando o personagem do jogador que agiu/venceu o voto
    if (actorMember && actorMember.character) {
      state.character = actorMember.character;
    }

    mp.votes = {};

    if (action.type === 'move') {
      moveInDirection(action.dir);
    } else if (action.type === 'event_choice') {
      // Em grupo com 2+ jogadores, cada um faz o SEU próprio teste individual!
      if (global.Multiplayer.getAliveOnlineParty().length > 1) {
        resolveGroupEventChoice(action);
      } else {
        resolveEventChoice(action);
      }
    } else if (action.type === 'leave_event') {
      leaveEvent(action);
    } else if (action.type === 'camp_rest') {
      // Descansa todos os jogadores vivos do grupo!
      global.Multiplayer.getAliveOnlineParty().forEach(p => {
        p.character.energy = 100;
        const heal = Math.max(3, Math.round(p.character.maxHp * 0.4));
        p.character.hp = Math.min(p.character.maxHp, p.character.hp + heal);
        p.character.specialUses = p.character.maxSpecialUses;
      });
      campAndRest();
    } else if (action.type === 'start_next_oneshot') {
      startOneShot(true);
    } else if (action.type === 'start_campaign_chapter') {
      startCampaignChapter();
    } else if (action.type === 'start_side_contract') {
      startOneShot(false);
    } else if (action.type === 'return_to_village_after_victory') {
      returnToVillageAfterVictory();
    }

    // Restaura referência local do Host para a ficha do Host
    if (hostMember) {
      state.character = savedHostChar;
    }
  }

  function handleMultiplayerAction(peerId, action) {
    if (!action || !global.Multiplayer || !global.Multiplayer.state.active) return;
    const mp = global.Multiplayer.state;
    const member = mp.party.find(p => p.peerId === peerId);
    if (!member || !member.character) return;

    const hostMember = mp.party.find(p => p.isHost);
    const savedHostChar = hostMember ? hostMember.character : state.character;

    // 1. Host força execução da carta mais votada
    if (action.type === 'force_vote' && member.isHost) {
      const counts = {};
      Object.values(mp.votes).forEach(v => {
        counts[v.key] = (counts[v.key] || 0) + 1;
      });
      let bestKey = null;
      let bestCount = 0;
      Object.keys(counts).forEach(k => {
        if (counts[k] > bestCount) { bestCount = counts[k]; bestKey = k; }
      });
      if (bestKey) {
        const winnerEntry = Object.entries(mp.votes).find(([, v]) => v.key === bestKey);
        const winnerMember = mp.party.find(p => p.peerId === winnerEntry[0]) || member;
        global.Multiplayer.pushChatLocal('Mesa', `Votação encerrada: "${winnerEntry[1].label}" escolhida!`, 'system');
        executeGroupActionDirect(winnerMember, winnerEntry[1].action);
      }
      return;
    }

    // 2. Ações pessoais (não precisam de votação!)
    const personalTypes = ['use_potion', 'eat_ration', 'toggle_torch', 'cure_disease_potion', 'cast_explore_spell', 'prepare_spell_slot', 'finish_spell_prep', 'awaken_class', 'confirm_prestige', 'village_activity'];
    if (personalTypes.includes(action.type)) {
      state.character = member.character;
      if (action.type === 'use_potion') usePotionExplore();
      else if (action.type === 'eat_ration') eatRation();
      else if (action.type === 'toggle_torch') toggleTorch();
      else if (action.type === 'cure_disease_potion') cureDiseaseWithPotion();
      else if (action.type === 'cast_explore_spell') castExploreSpell(action.spellId);
      else if (action.type === 'prepare_spell_slot') prepareSpellSlot(action.spellId);
      else if (action.type === 'finish_spell_prep') finishSpellPrep();
      else if (action.type === 'awaken_class') confirmClassAwakening(action.classId, action.cell);
      else if (action.type === 'confirm_prestige') confirmPrestigeLevel(action.prestigeId, action.cell);
      else if (action.type === 'village_activity') resolveVillageActivity(action.activity);
      if (hostMember) state.character = savedHostChar;
      return;
    }

    // 3. Combate por turno individual de cada jogador (com iniciativa real unificada)!
    if (action.type === 'select_combat_target' && state.mode === 'combat' && state.combat) {
      selectCombatTarget(action.enemyIndex);
      return;
    }

    if (action.type === 'combat_action' && state.mode === 'combat' && state.combat) {
      const alive = global.Multiplayer.getAliveOnlineParty();
      const c = state.combat;
      if (alive.length > 1 && c.activeTurnPeerId && c.activeTurnPeerId !== peerId) {
        return; // Ainda não é o turno deste jogador
      }

      state.character = member.character;
      const beforeMode = state.mode;
      resolveCombatAction(action.move, action.spellId);

      // Se o combate acabou em vitória, a XP e o ouro já foram divididos igualmente em handleCombatVictory
      if (beforeMode === 'combat' && state.mode !== 'combat' && state.mode !== 'death') {
        global.Multiplayer.pushChatLocal('Mesa', `Vitória do grupo! XP e saque divididos igualmente entre todos os sobreviventes.`, 'system');
      } else if (state.mode === 'combat' && state.combat) {
        // advanceInitiativeToNextPlayer já colocou activeTurnPeerId no próximo jogador vivo na ordem de iniciativa!
        const stillAlive = global.Multiplayer.getAliveOnlineParty();
        const nextMember = stillAlive.find(p => p.peerId === c.activeTurnPeerId) || stillAlive[0];
        if (nextMember) {
          c.activeTurnPeerId = nextMember.peerId;
          state.character = nextMember.character;
          refreshCombatScene();
        }
      }

      if (hostMember) state.character = savedHostChar;
      return;
    }

    // 4. Exploração & Cartas de História por Votação do Grupo
    const alive = global.Multiplayer.getAliveOnlineParty();
    if (alive.length <= 1) {
      executeGroupActionDirect(member, action);
      return;
    }

    const key = getActionVoteKey(action);
    const label = getActionVoteLabel(action);
    mp.votes[peerId] = { key, label, action };

    const counts = {};
    Object.values(mp.votes).forEach(v => {
      counts[v.key] = (counts[v.key] || 0) + 1;
    });

    const totalVotes = Object.keys(mp.votes).length;
    const majority = Math.floor(alive.length / 2) + 1;

    if (counts[key] >= majority || totalVotes >= alive.length) {
      // Escolhe a opção com mais votos
      let winKey = key;
      let maxV = 0;
      Object.keys(counts).forEach(k => {
        if (counts[k] > maxV) { maxV = counts[k]; winKey = k; }
      });
      const winEntry = Object.entries(mp.votes).find(([, v]) => v.key === winKey);
      const winMember = mp.party.find(p => p.peerId === winEntry[0]) || member;
      global.Multiplayer.pushChatLocal('Mesa', `Grupo decidiu: "${winEntry[1].label}" (${maxV}/${alive.length} votos).`, 'system');
      executeGroupActionDirect(winMember, winEntry[1].action);
    }
  }

  global.GameEngine = {
    state,
    init,
    saveActiveRun,
    loadActiveRun,
    clearActiveRun,
    getTimeOfDay,
    isNightTime,
    getWeather,
    isInDarkness,
    startNewCharacter,
    openVillageHub,
    resolveVillageActivity,
    startCampaignChapter,
    getChapterByOrderIndex,
    ensureCampaignOrder,
    returnToVillageAfterVictory,
    startOneShot,
    moveInDirection,
    resolveEventChoice,
    leaveEvent,
    resolveCombatAction,
    selectCombatTarget,
    confirmClassAwakening,
    confirmPrestigeLevel,
    presentPrestigeChoiceScene,
    toggleTorch,
    eatRation,
    cureDiseaseWithPotion,
    castExploreSpell,
    campAndRest,
    prepareSpellSlot,
    finishSpellPrep,
    usePotionExplore,
    getTotalPotions,
    getMaxPotions,
    getPotionCount,
    POTION_TIERS,
    startOrdinaryLife,
    resumeRetiredCharacter,
    resolveOrdinaryChoice,
    handleMultiplayerAction,
    advanceCombatTurnIfNeeded,
    getActionVoteKey
  };
})(window);
