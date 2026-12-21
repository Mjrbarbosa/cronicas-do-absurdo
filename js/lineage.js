/* ==========================================================================
   CRÔNICAS 3.5 — Sistema de Linhagem e Árvore Genealógica
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'cronicas35_lineage_v1';
  const LOCAL_RANKING_KEY = 'cronicas35_ranking_local_v1';

  const HEIR_RELATIONS = [
    { id: 'filho', label: 'Filho(a) Herdeiro(a)' },
    { id: 'irmao', label: 'Irmão / Irmã Mais Novo(a)' },
    { id: 'sobrinho', label: 'Sobrinho(a) da Casa' },
    { id: 'descendente', label: 'Descendente Distante' }
  ];

  const SUGGESTED_NAMES = [
    'Aldric', 'Lyra', 'Rowan', 'Seraphina', 'Kaelen', 'Isolde',
    'Garrick', 'Mira', 'Theron', 'Elara', 'Dorian', 'Freya',
    'Cedric', 'Nadia', 'Bram', 'Talia'
  ];

  const SUGGESTED_SURNAMES = [
    'Valken', 'Montenegro', 'Corvinal', 'Ferroforte', 'Alvorada',
    'Sombrio', 'Valeforte', 'Cinzenta', 'Lâmina-Alta', 'Pedralva'
  ];

  function loadLineage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyLineage();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.members)) return createEmptyLineage();
      return parsed;
    } catch (e) {
      return createEmptyLineage();
    }
  }

  const ACHIEVEMENTS = [
    {
      id: 'primeiro_sangue', icon: '⚔', title: 'Primeiro Sangue', desc: 'Derrotou seu primeiro monstro.',
      check: (lin, ch) => (ch && ch.stats && (ch.stats.monstersDefeated || 0) >= 1) || (lin.members || []).some(m => m.stats && (m.stats.monstersDefeated || 0) >= 1)
    },
    {
      id: 'despertar_heroi', icon: '✦', title: 'Vocação Desperta', desc: 'Atingiu o Nível 1+ e despertou uma classe.',
      check: (lin, ch) => (ch && (ch.level || 0) >= 1) || (lin.members || []).some(m => (m.level || 0) >= 1)
    },
    {
      id: 'conquistador_cap', icon: '🗺', title: 'Conquistador de Capítulos', desc: 'Concluiu pelo menos 1 capítulo ou expedição.',
      check: (lin, ch) => (ch && (ch.oneshotsCompleted || 0) >= 1) || (lin.members || []).some(m => (m.oneshotsCompleted || 0) >= 1)
    },
    {
      id: 'matador_dragoes', icon: '🐉', title: 'Caçador de Dragões', desc: 'Enfrentou ou abateu um Dragão ou Wyvern.',
      check: (lin, ch) => {
        const has = rec => rec && rec.stats && Array.isArray(rec.stats.notableFoes) && rec.stats.notableFoes.some(f => /drag[ãa]o|wyvern/i.test(f));
        return has(ch) || (lin.members || []).some(has);
      }
    },
    {
      id: 'terror_piratas', icon: '☠', title: 'Terror dos Sete Mares', desc: 'Enfrentou o Navio Pirata ou concluiu o Cap. IV.',
      check: (lin, ch) => {
        const has = rec => rec && (
          (Array.isArray(rec.deeds) && rec.deeds.some(d => /pirata|navio|travessia/i.test(d))) ||
          (rec.stats && Array.isArray(rec.stats.notableFoes) && rec.stats.notableFoes.some(f => /pirata|kraken/i.test(f)))
        );
        return has(ch) || (lin.members || []).some(has);
      }
    },
    {
      id: 'mestre_forja', icon: '⚒', title: 'Mestre da Forja', desc: 'Possui item encantado ou aprimorado até +3.',
      check: (lin, ch) => {
        const has = ch && (
          (ch.equippedWeapon && (ch.equippedWeapon.enchant || (ch.equippedWeapon.bonus || 0) >= 3)) ||
          (ch.equippedArmor && (ch.equippedArmor.enchant || (ch.equippedArmor.upgradeCount || 0) >= 3))
        );
        return Boolean(has);
      }
    },
    {
      id: 'veterano_nv10', icon: '🛡', title: 'Veterano das Sombras', desc: 'Atingiu o Nível 10 ou superior.',
      check: (lin, ch) => (ch && (ch.level || 0) >= 10) || (lin.members || []).some(m => (m.level || 0) >= 10)
    },
    {
      id: 'lenda_nv20', icon: '👑', title: 'Lenda da Linhagem', desc: 'Atingiu o Nível 20.',
      check: (lin, ch) => (ch && (ch.level || 0) >= 20) || (lin.members || []).some(m => (m.level || 0) >= 20)
    },
    {
      id: 'ascensao_prestigio', icon: '★', title: 'Ascensão Expandida', desc: 'Evoluiu uma Classe Expandida (NJ 21+).',
      check: (lin, ch) => (ch && (ch.level || 0) >= 21) || (lin.members || []).some(m => (m.level || 0) >= 21)
    },
    {
      id: 'patriarca_vila', icon: '☀', title: 'Patriarca da Linhagem', desc: 'Registrou 5+ membros na linhagem ou família normal.',
      check: lin => ((lin.members || []).length >= 5) || ((lin.ordinaryFamilySize || 0) >= 5)
    }
  ];

  function evaluateAchievements(lineage, char) {
    if (!lineage) return [];
    if (!Array.isArray(lineage.achievements)) lineage.achievements = [];
    const unlocked = new Set(lineage.achievements);
    const newlyUnlocked = [];
    ACHIEVEMENTS.forEach(a => {
      if (!unlocked.has(a.id)) {
        try {
          if (a.check(lineage, char)) {
            unlocked.add(a.id);
            lineage.achievements.push(a.id);
            newlyUnlocked.push(a);
          }
        } catch (e) { /* noop */ }
      }
    });
    if (newlyUnlocked.length) saveLineage(lineage);
    return newlyUnlocked;
  }

  function createEmptyLineage() {
    return {
      familyName: '',
      members: [],
      playedThemeIds: [],
      ordinaryLives: [],
      ordinaryFamilySize: 0,
      achievements: [],
      bestiary: {}
    };
  }

  function saveLineage(lineage) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lineage));
      if (global.FirebaseClient && global.FirebaseClient.scheduleCloudSync) {
        global.FirebaseClient.scheduleCloudSync();
      }
    } catch (e) {
      // Ignora erro de storage se em modo restrito
    }
  }

  function clearLineage() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // noop
    }
    return createEmptyLineage();
  }

  function recordBestiarySighting(lineage, monster, defeated) {
    if (!lineage || !monster || !monster.id) return;
    if (!lineage.bestiary || typeof lineage.bestiary !== 'object') {
      lineage.bestiary = {};
    }
    const id = monster.id;
    if (!lineage.bestiary[id] || typeof lineage.bestiary[id] !== 'object') {
      lineage.bestiary[id] = { seen: 0, defeated: 0 };
    }
    const entry = lineage.bestiary[id];
    if (defeated) {
      entry.defeated = (entry.defeated || 0) + 1;
      entry.seen = Math.max(entry.seen || 0, entry.defeated);
    } else {
      entry.seen = (entry.seen || 0) + 1;
    }
    saveLineage(lineage);
  }

  function upsertMember(lineage, char) {
    if (!lineage.familyName && char.surname) {
      lineage.familyName = char.surname;
    }
    const cls = global.DnD35.getClassProfile(char.classId);
    const race = global.DnD35.RACES[char.raceId];

    const record = {
      id: char.id,
      name: char.name,
      surname: char.surname,
      raceId: char.raceId,
      raceName: race ? race.name : char.raceId,
      classId: char.classId,
      className: cls ? cls.name : 'Sem Classe',
      level: char.level,
      generation: char.generation || 1,
      parentId: char.parentId || null,
      relation: char.relation || 'Fundador da Linhagem',
      status: char.status || 'alive',
      causeOfDeath: char.causeOfDeath || null,
      lifePrologue: char.lifePrologue || null,
      relic: char.relic || null,
      deeds: (char.deeds || []).slice(0, 6),
      oneshotsCompleted: char.oneshotsCompleted || 0,
      stats: char.stats ? Object.assign({}, char.stats) : null,
      primaryAbility: cls ? cls.primaryAbility : 'str',
      topSkill: (cls && cls.classSkills && cls.classSkills[0]) ? cls.classSkills[0] : 'perceber',
      // Snapshot completo quando aposentado para permitir retomar exatamente de onde parou!
      charSnapshot: char.status === 'retired' ? JSON.parse(JSON.stringify(char)) : null
    };

    const idx = lineage.members.findIndex(m => m.id === char.id);
    if (idx >= 0) {
      lineage.members[idx] = record;
    } else {
      lineage.members.push(record);
    }
    evaluateAchievements(lineage, char);
    saveLineage(lineage);
    return record;
  }

  function recordOrdinaryLife(lineage, entry) {
    lineage.ordinaryLives.push({
      id: 'life_' + Date.now(),
      name: entry.name,
      profession: entry.profession,
      ending: entry.ending,
      timestamp: new Date().toLocaleDateString('pt-BR')
    });
    saveLineage(lineage);
  }

  function computeHeritageFromAncestor(ancestor) {
    if (!ancestor) return null;
    const abilityObj = global.DnD35.ABILITIES.find(a => a.key === ancestor.primaryAbility);
    const skillObj = global.DnD35.SKILLS[ancestor.topSkill];
    return {
      ability: ancestor.primaryAbility,
      amount: 1,
      skill: ancestor.topSkill,
      hpBonus: ancestor.level >= 3 ? 2 : 1,
      relic: ancestor.relic || null,
      label: `Herança de ${ancestor.name}: +1 ${abilityObj ? abilityObj.abbr : 'FOR'}, +2 ${skillObj ? skillObj.name : 'Perícia'} e +${ancestor.level >= 3 ? 2 : 1} PV`
    };
  }

  function getLatestAncestor(lineage) {
    if (!lineage || !lineage.members.length) return null;
    return lineage.members[lineage.members.length - 1];
  }

  function getDeadAncestors(lineage) {
    if (!lineage || !lineage.members.length) return [];
    return lineage.members.filter(m => m.status === 'dead');
  }

  function buildGenerationsMap(lineage) {
    const gens = {};
    (lineage.members || []).forEach(m => {
      const g = m.generation || 1;
      if (!gens[g]) gens[g] = [];
      gens[g].push(m);
    });
    return Object.keys(gens)
      .map(Number)
      .sort((a, b) => a - b)
      .map(genNum => ({
        generation: genNum,
        members: gens[genNum]
      }));
  }

  function scoreMemberProgress(m) {
    if (!m) return -1;
    const lvl = m.level || 0;
    const chaps = m.oneshotsCompleted || 0;
    const rooms = (m.stats && m.stats.roomsExplored) ? m.stats.roomsExplored : 0;
    const kills = (m.stats && m.stats.monstersDefeated) ? m.stats.monstersDefeated : 0;
    return (lvl * 100000) + (chaps * 10000) + (rooms * 100) + kills;
  }

  function buildFamilyRankingSnapshot(lineage) {
    if (!lineage || !lineage.familyName) return null;
    const members = lineage.members || [];
    const dead = members.filter(m => m.status === 'dead');
    const lastDead = dead.length ? dead[dead.length - 1] : null;
    const maxGen = members.reduce((acc, m) => Math.max(acc, m.generation || 1), 1);

    // Identifica o personagem da linhagem que chegou mais longe
    let bestHero = null;
    members.forEach(m => {
      if (!bestHero || scoreMemberProgress(m) > scoreMemberProgress(bestHero)) {
        bestHero = m;
      }
    });

    const bestHeroName = bestHero
      ? `${bestHero.name || 'Aventureiro'} ${bestHero.surname || lineage.familyName}`.trim()
      : '';
    const bestHeroClass = bestHero ? (bestHero.className || 'Errante') : '';
    const bestLevel = bestHero ? (bestHero.level || 0) : 0;
    const bestRooms = bestHero && bestHero.stats ? (bestHero.stats.roomsExplored || 1) : 1;
    const bestChapters = bestHero ? (bestHero.oneshotsCompleted || 0) : 0;
    const bestKiller = bestHero
      ? (bestHero.status === 'dead'
        ? (bestHero.causeOfDeath || 'Causa desconhecida')
        : 'Ainda vivo')
      : '';
    const bestGeneration = bestHero ? (bestHero.generation || 1) : 1;

    return {
      familyName: lineage.familyName,
      deaths: dead.length,
      ordinaryFamilySize: lineage.ordinaryFamilySize || 0,
      maxGeneration: maxGen,
      totalMembers: members.length,
      lastDeathCause: lastDead ? (lastDead.causeOfDeath || '') : '',
      bestHeroName,
      bestHeroClass,
      bestLevel,
      bestRooms,
      bestChapters,
      bestKiller,
      bestGeneration,
      updatedAt: new Date().toLocaleString('pt-BR')
    };
  }

  function loadLocalRanking() {
    try {
      const raw = localStorage.getItem(LOCAL_RANKING_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveLocalRanking(list) {
    try {
      localStorage.setItem(LOCAL_RANKING_KEY, JSON.stringify(list));
    } catch (e) {
      // noop
    }
  }

  function scoreRankingEntry(item) {
    if (!item) return -1;
    return ((item.bestLevel || 0) * 100000) + ((item.bestChapters || 0) * 10000) + ((item.bestRooms || 0) * 100);
  }

  function mergeBestHeroFields(prev, snap) {
    const prevScore = scoreRankingEntry(prev);
    const snapScore = scoreRankingEntry(snap);
    // Se o registro atual é melhor (ou é o mesmo herói que agora morreu/avançou), atualiza os dados do campeão
    const sameHero = prev && prev.bestHeroName && snap && snap.bestHeroName && prev.bestHeroName === snap.bestHeroName;
    const useSnap = snap && snap.bestHeroName && (snapScore > prevScore || (sameHero && snapScore >= prevScore));
    const src = useSnap ? snap : (prev && prev.bestHeroName ? prev : snap);
    return {
      bestHeroName: String((src && src.bestHeroName) || '').slice(0, 80),
      bestHeroClass: String((src && src.bestHeroClass) || '').slice(0, 40),
      bestLevel: Math.max(0, Math.min(100, parseInt((src && src.bestLevel) || 0, 10) || 0)),
      bestRooms: Math.max(0, Math.min(100000, parseInt((src && src.bestRooms) || 0, 10) || 0)),
      bestChapters: Math.max(0, Math.min(10000, parseInt((src && src.bestChapters) || 0, 10) || 0)),
      bestKiller: String((src && src.bestKiller) || '').slice(0, 160),
      bestGeneration: Math.max(1, Math.min(10000, parseInt((src && src.bestGeneration) || 1, 10) || 1))
    };
  }

  function mergeIntoLocalRanking(snapshot) {
    if (!snapshot || !snapshot.familyName) return loadLocalRanking();
    const list = loadLocalRanking();
    const key = snapshot.familyName.trim().toLowerCase();
    const idx = list.findIndex(item => String(item.familyName).trim().toLowerCase() === key);
    if (idx >= 0) {
      const heroFields = mergeBestHeroFields(list[idx], snapshot);
      list[idx] = Object.assign({
        familyName: snapshot.familyName,
        deaths: Math.max(list[idx].deaths || 0, snapshot.deaths),
        ordinaryFamilySize: Math.max(list[idx].ordinaryFamilySize || 0, snapshot.ordinaryFamilySize),
        maxGeneration: Math.max(list[idx].maxGeneration || 1, snapshot.maxGeneration),
        totalMembers: Math.max(list[idx].totalMembers || 1, snapshot.totalMembers),
        lastDeathCause: snapshot.lastDeathCause || list[idx].lastDeathCause || '',
        updatedAt: snapshot.updatedAt
      }, heroFields);
    } else {
      list.push(snapshot);
    }
    saveLocalRanking(list);
    return list;
  }

  async function syncRanking(lineage) {
    const snap = buildFamilyRankingSnapshot(lineage);
    if (!snap) return loadLocalRanking();
    const localList = mergeIntoLocalRanking(snap);

    // 1. Tenta sincronizar com o Cloud Firestore (Ranking Global online!)
    const db = global.FirebaseClient && global.FirebaseClient.getDb();
    if (db) {
      try {
        const key = snap.familyName.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_').slice(0, 40) || 'casa';
        const ref = db.collection('rankings').doc(key);
        const existing = await ref.get();
        const prev = existing.exists ? existing.data() : {};
        const heroFields = mergeBestHeroFields(prev, snap);
        await ref.set(Object.assign({
          familyName: snap.familyName.slice(0, 40),
          deaths: Math.max(prev.deaths || 0, snap.deaths || 0),
          ordinaryFamilySize: Math.max(prev.ordinaryFamilySize || 0, snap.ordinaryFamilySize || 0),
          maxGeneration: Math.max(prev.maxGeneration || 1, snap.maxGeneration || 1),
          totalMembers: Math.max(prev.totalMembers || 1, snap.totalMembers || 1),
          lastDeathCause: String(snap.lastDeathCause || prev.lastDeathCause || '').slice(0, 160),
          updatedAt: String(snap.updatedAt || '').slice(0, 40)
        }, heroFields));
        return await fetchRankingFromFirestore(db);
      } catch (e) {
        // Fallback silencioso
      }
    }

    // 2. Fallback para servidor local Node (se rodando localmente)
    if (typeof fetch === 'function' && global.location && global.location.hostname === 'localhost') {
      try {
        const resp = await fetch('/api/ranking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(snap)
        });
        if (resp.ok) {
          const remoteList = await resp.json();
          if (Array.isArray(remoteList)) {
            saveLocalRanking(remoteList);
            return remoteList;
          }
        }
      } catch (e) {
        // noop
      }
    }
    return localList;
  }

  async function fetchRankingFromFirestore(db) {
    const qSnap = await db.collection('rankings').limit(50).get();
    const list = [];
    qSnap.forEach(doc => list.push(doc.data()));
    saveLocalRanking(list);
    return list;
  }

  async function fetchRanking(lineage) {
    if (lineage && lineage.familyName) {
      await syncRanking(lineage);
    }
    const db = global.FirebaseClient && global.FirebaseClient.getDb();
    if (db) {
      try {
        return await fetchRankingFromFirestore(db);
      } catch (e) {
        // Fallback
      }
    }
    if (typeof fetch === 'function' && global.location && global.location.hostname === 'localhost') {
      try {
        const resp = await fetch('/api/ranking');
        if (resp.ok) {
          const remoteList = await resp.json();
          if (Array.isArray(remoteList)) {
            saveLocalRanking(remoteList);
            return remoteList;
          }
        }
      } catch (e) {
        // noop
      }
    }
    return loadLocalRanking();
  }

  global.LineageSystem = {
    HEIR_RELATIONS,
    SUGGESTED_NAMES,
    SUGGESTED_SURNAMES,
    ACHIEVEMENTS,
    evaluateAchievements,
    recordBestiarySighting,
    loadLineage,
    saveLineage,
    clearLineage,
    upsertMember,
    recordOrdinaryLife,
    computeHeritageFromAncestor,
    getLatestAncestor,
    getDeadAncestors,
    buildGenerationsMap,
    syncRanking,
    fetchRanking
  };
})(window);
