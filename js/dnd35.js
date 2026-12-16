/* ==========================================================================
   CRÔNICAS 3.5 — Motor de Regras D&D 3.5 (Progressão Crescente: Nível 0+)
   ========================================================================== */

(function (global) {
  'use strict';

  const ABILITIES = [
    { key: 'str', label: 'Força', abbr: 'FOR' },
    { key: 'dex', label: 'Destreza', abbr: 'DES' },
    { key: 'con', label: 'Constituição', abbr: 'CON' },
    { key: 'int', label: 'Inteligência', abbr: 'INT' },
    { key: 'wis', label: 'Sabedoria', abbr: 'SAB' },
    { key: 'cha', label: 'Carisma', abbr: 'CAR' }
  ];

  const RACES = {
    humano: {
      id: 'humano',
      name: 'Humano',
      mods: {},
      sizeAcBonus: 0,
      saveBonus: 0,
      extraSkillBonus: 2,
      startAge: 18,
      maxAge: 80,
      yearsPerFloor: 1,
      traitName: 'Versatilidade Humana',
      traitDesc: '+2 em perícias da sua futura classe. Expectativa de vida: ~80 anos.'
    },
    anao: {
      id: 'anao',
      name: 'Anão',
      mods: { con: 2, cha: -2 },
      sizeAcBonus: 0,
      saveBonus: 1,
      extraSkillBonus: 0,
      startAge: 40,
      maxAge: 220,
      yearsPerFloor: 3,
      traitName: 'Estabilidade da Montanha',
      traitDesc: '+2 CON, -2 CAR, +1 contra venenos/doenças/magias. Expectativa: ~220 anos.'
    },
    elfo: {
      id: 'elfo',
      name: 'Elfo',
      mods: { dex: 2, con: -2 },
      sizeAcBonus: 0,
      saveBonus: 0,
      extraSkillBonus: 0,
      skillBonuses: { perceber: 2, arcano: 2 },
      startAge: 110,
      maxAge: 400,
      yearsPerFloor: 4,
      traitName: 'Sentidos Élficos',
      traitDesc: '+2 DES, -2 CON, +2 Observar/Ouvir e Arcano. Expectativa: ~400 anos.'
    },
    halfling: {
      id: 'halfling',
      name: 'Halfling',
      mods: { dex: 2, str: -2 },
      sizeAcBonus: 1,
      saveBonus: 1,
      extraSkillBonus: 0,
      skillBonuses: { furtividade: 2 },
      startAge: 22,
      maxAge: 120,
      yearsPerFloor: 2,
      traitName: 'Sorte dos Pequeninos',
      traitDesc: '+2 DES, -2 FOR, +1 CA, +1 Resistências e +2 Furtividade. Expectativa: ~120 anos.'
    },
    meio_orc: {
      id: 'meio_orc',
      name: 'Meio-Orc',
      mods: { str: 2, int: -2, cha: -2 },
      sizeAcBonus: 0,
      saveBonus: 0,
      extraSkillBonus: 0,
      startAge: 15,
      maxAge: 65,
      yearsPerFloor: 1,
      traitName: 'Sangue Feroz',
      traitDesc: '+2 FOR, -2 INT, -2 CAR, +1 dano corpo a corpo. Expectativa: ~65 anos.'
    },
    gnomo: {
      id: 'gnomo',
      name: 'Gnomo',
      mods: { con: 2, str: -2 },
      sizeAcBonus: 1,
      saveBonus: 0,
      extraSkillBonus: 0,
      skillBonuses: { arcano: 2, ladinagem: 2 },
      startAge: 40,
      maxAge: 250,
      yearsPerFloor: 3,
      traitName: 'Engenhosidade Gnômica',
      traitDesc: '+2 CON, -2 FOR, +1 CA, +2 Arcano e Mecanismos. Expectativa: ~250 anos.'
    }
  };

  // Perfil base antes de despertar uma classe (Nível 0)
  const CLASSLESS_PROFILE = {
    id: null,
    name: 'Sem Classe (Errante)',
    hitDie: 6,
    babRate: 'none',
    goodSaves: [],
    classSkills: [],
    specialName: 'Improvisar',
    specialDesc: 'Usa o ambiente e instinto puro (+2 no ataque e +2 de dano uma vez por descanso).',
    primaryAbility: 'str'
  };

  const CLASSES = {
    guerreiro: {
      id: 'guerreiro',
      name: 'Guerreiro',
      hitDie: 10,
      babRate: 'full',
      goodSaves: ['fort'],
      classSkills: ['atletismo', 'sobrevivencia', 'perceber'],
      specialName: 'Golpe Poderoso',
      specialDesc: 'Concentra força total para causar +5 de dano devastador.',
      primaryAbility: 'str',
      starterWeapon: { name: 'Espada Longa de Treino', die: 8, ability: 'str', bonus: 0 },
      awakenFlavor: 'O peso do aço parece natural em suas mãos. Você desperta como Guerreiro!'
    },
    ladino: {
      id: 'ladino',
      name: 'Ladino',
      hitDie: 6,
      babRate: 'med',
      goodSaves: ['ref'],
      classSkills: ['furtividade', 'ladinagem', 'perceber', 'diplomacia'],
      specialName: 'Ataque Furtivo',
      specialDesc: 'Causa +1d6 de dano extra por cada 2 níveis em ataques precisos.',
      primaryAbility: 'dex',
      starterWeapon: { name: 'Adaga Afiada', die: 6, ability: 'dex', bonus: 0 },
      awakenFlavor: 'Você aprende a ler sombras, fechaduras e brechas. Você desperta como Ladino!'
    },
    clerigo: {
      id: 'clerigo',
      name: 'Clérigo',
      hitDie: 8,
      babRate: 'med',
      goodSaves: ['fort', 'will'],
      classSkills: ['cura', 'diplomacia', 'arcano'],
      specialName: 'Canalizar Cura',
      specialDesc: 'Usa energia divina para curar 1d8 + nível + SAB de PV (e ferir mortos-vivos).',
      primaryAbility: 'wis',
      starterWeapon: { name: 'Maça Consagrada', die: 8, ability: 'str', bonus: 0 },
      awakenFlavor: 'Uma fé silenciosa responde ao seu chamado. Você desperta como Clérigo!'
    },
    mago: {
      id: 'mago',
      name: 'Mago',
      hitDie: 4,
      babRate: 'low',
      goodSaves: ['will'],
      classSkills: ['arcano', 'perceber', 'diplomacia'],
      specialName: 'Mísseis Mágicos',
      specialDesc: 'Dispara energia arcana que acerta automaticamente (1d4+1 por nível).',
      primaryAbility: 'int',
      starterWeapon: { name: 'Cajado Arcano', die: 6, ability: 'int', bonus: 0 },
      awakenFlavor: 'As runas finalmente fazem sentido diante dos seus olhos. Você desperta como Mago!'
    },
    patrulheiro: {
      id: 'patrulheiro',
      name: 'Patrulheiro',
      hitDie: 8,
      babRate: 'full',
      goodSaves: ['fort', 'ref'],
      classSkills: ['sobrevivencia', 'furtividade', 'perceber', 'atletismo'],
      specialName: 'Tiro Preciso',
      specialDesc: '+2 no ataque e +3 de dano certeiro contra monstros e feras.',
      primaryAbility: 'dex',
      starterWeapon: { name: 'Arco de Caça', die: 8, ability: 'dex', bonus: 0 },
      awakenFlavor: 'Cada rastro e som revela a presa antes que ela ataque. Você desperta como Patrulheiro!'
    },
    bardo: {
      id: 'bardo',
      name: 'Bardo',
      hitDie: 6,
      babRate: 'med',
      goodSaves: ['ref', 'will'],
      classSkills: ['diplomacia', 'arcano', 'perceber', 'furtividade'],
      specialName: 'Inspiração de Bardo',
      specialDesc: 'Concede +2 em ataques e danos até o fim do encontro.',
      primaryAbility: 'cha',
      starterWeapon: { name: 'Florete Leve', die: 6, ability: 'dex', bonus: 0 },
      awakenFlavor: 'Suas palavras e ritmo dobram a sorte ao seu redor. Você desperta como Bardo!'
    }
  };

  const SKILLS = {
    atletismo: { id: 'atletismo', name: 'Atletismo / Escalar', ability: 'str' },
    furtividade: { id: 'furtividade', name: 'Esconder-se / Furtividade', ability: 'dex' },
    ladinagem: { id: 'ladinagem', name: 'Abrir Fechaduras / Armadilhas', ability: 'dex' },
    arcano: { id: 'arcano', name: 'Conhecimento Arcano', ability: 'int' },
    perceber: { id: 'perceber', name: 'Observar & Ouvir', ability: 'wis' },
    sobrevivencia: { id: 'sobrevivencia', name: 'Sobrevivência', ability: 'wis' },
    cura: { id: 'cura', name: 'Cura', ability: 'wis' },
    diplomacia: { id: 'diplomacia', name: 'Diplomacia & Blefar', ability: 'cha' }
  };

  // Doenças D&D 3.5 (exigem Fortitude para resistir e Cura/Magia/Santuário para tratar)
  const DISEASES = [
    { id: 'febre_catacumbas', name: 'Febre das Catacumbas', dc: 12, dmgPerStep: 2, desc: 'Calafrios intensos que drenam -2 PV e -1 em testes até ser curada.' },
    { id: 'praga_esporos', name: 'Praga dos Esporos', dc: 13, dmgPerStep: 2, desc: 'Tosse persistente que enfraquece os pulmões (-2 PV por turno de viagem).' },
    { id: 'tremor_palido', name: 'Tremor Pálido', dc: 12, dmgPerStep: 1, desc: 'Febre fria que reduz precisão (-2 em ataques e -1 PV ao caminhar).' }
  ];

  // Magias D&D 3.5 preparáveis durante o Descanso (Mago, Clérigo, Bardo)
  const SPELLS = {
    mago: [
      { id: 'misseis_magicos', name: 'Mísseis Mágicos', minLevel: 1, mode: 'combat', desc: 'Acerta automaticamente causando 1d4+1 por nível (máx 5 mísseis).' },
      { id: 'armadura_arcana', name: 'Armadura Arcana', minLevel: 1, mode: 'combat', desc: 'Concede +4 na CA até o fim do combate atual.' },
      { id: 'toque_chocante', name: 'Toque Chocante', minLevel: 1, mode: 'combat', desc: 'Ataque arcano (+2 acerto) causando 1d6 por nível (máx 5d6).' },
      { id: 'bola_de_fogo', name: 'Bola de Fogo', minLevel: 5, mode: 'combat', desc: 'Explosão flamejante que causa 6d6 de dano imediato.' }
    ],
    clerigo: [
      { id: 'curar_ferimentos', name: 'Curar Ferimentos', minLevel: 1, mode: 'any', desc: 'Recupera 1d8 + nível + SAB de PV (em combate ou exploração).' },
      { id: 'bencao', name: 'Bênção Divina', minLevel: 1, mode: 'combat', desc: 'Concede +2 em ataques e danos até o fim do combate.' },
      { id: 'infligir_ferimentos', name: 'Luz Purificadora', minLevel: 1, mode: 'combat', desc: 'Causa 1d8 + nível de dano divino (dobrado contra mortos-vivos).' },
      { id: 'remover_doenca', name: 'Curar Doença', minLevel: 1, mode: 'any', desc: 'Elimina imediatamente qualquer doença ativa e restaura +4 PV.' }
    ],
    bardo: [
      { id: 'inspirar_coragem', name: 'Inspirar Coragem', minLevel: 1, mode: 'combat', desc: 'Concede +2 em ataques e danos até o fim do combate + 1d4 de dano sônico.' },
      { id: 'curar_bardo', name: 'Canção de Cura', minLevel: 1, mode: 'any', desc: 'Recupera 1d8 + CAR de PV com uma melodia suave.' },
      { id: 'som_fantasma', name: 'Nota Dissonante', minLevel: 1, mode: 'combat', desc: 'Desconcerta o inimigo causando 2d6 + CAR de dano.' }
    ]
  };

  function isSpellcaster(classId) {
    return Boolean(classId && SPELLS[classId]);
  }

  function getMaxSpellSlots(char) {
    if (!isSpellcaster(char.classId) || char.level <= 0) return 0;
    const cls = CLASSES[char.classId];
    const mod = Math.max(0, getMod(char.abilities[cls.primaryAbility]));
    return Math.min(8, 2 + Math.floor(char.level / 2) + Math.floor(mod / 2));
  }

  function getAvailableSpells(char) {
    if (!isSpellcaster(char.classId)) return [];
    return SPELLS[char.classId].filter(sp => char.level >= sp.minLevel);
  }

  // Equipamentos progressivos encontrados ao longo da jornada
  const LOOT_WEAPONS = [
    { tier: 1, name: 'Porrete de Carvalho', die: 6, ability: 'str', bonus: 0 },
    { tier: 1, name: 'Adaga Enferrujada', die: 6, ability: 'dex', bonus: 0 },
    { tier: 2, name: 'Espada Curta de Ferro', die: 6, ability: 'dex', bonus: 1 },
    { tier: 2, name: 'Machadinha de Fronteira', die: 8, ability: 'str', bonus: 0 },
    { tier: 3, name: 'Espada Longa Obra-Prima', die: 8, ability: 'str', bonus: 1 },
    { tier: 3, name: 'Arco Longo Recurvo', die: 8, ability: 'dex', bonus: 1 },
    { tier: 4, name: 'Lâmina Rúnica +2', die: 10, ability: 'str', bonus: 2 }
  ];

  const LOOT_ARMORS = [
    { tier: 1, name: 'Túnica Acolchoada', acBonus: 1 },
    { tier: 1, name: 'Armadura de Couro Gasta', acBonus: 2 },
    { tier: 2, name: 'Couro Batido Reforçado', acBonus: 3 },
    { tier: 3, name: 'Camisão de Malha', acBonus: 4 },
    { tier: 4, name: 'Cota de Malha Obra-Prima', acBonus: 5 }
  ];

  // Bestiário D&D 3.5 escalonado por ND (incluindo ND 0 calibrado para iniciantes de mãos vazias)
  const MONSTERS = [
    // ND 0 (para Nível 0 sem classe/armas)
    { id: 'rato_esgoto', name: 'Rato de Esgoto', cr: 0, hp: 5, ac: 10, atk: 1, dmgDie: 3, dmgBonus: 0, xp: 95, type: 'fera', desc: 'Um roedor agressivo que disputa os restos do corredor.' },
    { id: 'goblin_covarde', name: 'Goblin Desgarrado', cr: 0, hp: 6, ac: 11, atk: 1, dmgDie: 3, dmgBonus: 0, xp: 110, type: 'humanoide', desc: 'Pequeno, assustado e armado apenas com um caco de metal.' },
    { id: 'besouro_fogo', name: 'Besouro-de-Fogo', cr: 0, hp: 6, ac: 10, atk: 1, dmgDie: 3, dmgBonus: 0, xp: 105, type: 'fera', desc: 'Inseto do tamanho de um gato cujas glândulas brilham em brasa.' },
    { id: 'ladrao_ferido', name: 'Saqueador Exausto', cr: 0, hp: 7, ac: 11, atk: 1, dmgDie: 4, dmgBonus: 0, xp: 120, type: 'humanoide', desc: 'Um vagabundo desesperado tentando tomar qualquer coisa que você carregue.' },
    // ND 1
    { id: 'kobold', name: 'Batedor Kobold', cr: 1, hp: 9, ac: 14, atk: 2, dmgDie: 6, dmgBonus: 0, xp: 250, type: 'humanoide', desc: 'Um reptiliano astuto empunhando uma lança enferrujada e armadilhas improvisadas.' },
    { id: 'goblin', name: 'Saqueador Goblin', cr: 1, hp: 11, ac: 15, atk: 3, dmgDie: 6, dmgBonus: 1, xp: 300, type: 'humanoide', desc: 'Pequeno, traiçoeiro e ágil, com olhos amarelados brilhando na penumbra.' },
    { id: 'esqueleto', name: 'Esqueleto Guerreiro', cr: 1, hp: 12, ac: 15, atk: 2, dmgDie: 6, dmgBonus: 1, xp: 300, type: 'morto-vivo', desc: 'Ossos amarelados presos por runas necromânticas, brandindo uma cimitarra lascada.' },
    { id: 'rato_atroz', name: 'Rato Atroz', cr: 1, hp: 10, ac: 14, atk: 4, dmgDie: 4, dmgBonus: 1, xp: 275, type: 'fera', desc: 'Do tamanho de um cão de caça, com presas sujas e guinchos famintos.' },
    // ND 2
    { id: 'orc', name: 'Bárbaro Orc', cr: 2, hp: 18, ac: 14, atk: 5, dmgDie: 8, dmgBonus: 3, xp: 500, type: 'humanoide', desc: 'Musculoso e brutal, avança com um machado grande entalhado em osso.' },
    { id: 'ghoul', name: 'Carniçal (Ghoul)', cr: 2, hp: 19, ac: 15, atk: 4, dmgDie: 6, dmgBonus: 2, xp: 550, type: 'morto-vivo', desc: 'Uma criatura cadavérica cujas garras exalam um veneno paralisante.' },
    { id: 'lobo_atroz', name: 'Lobo Atroz', cr: 2, hp: 22, ac: 14, atk: 5, dmgDie: 8, dmgBonus: 2, xp: 550, type: 'fera', desc: 'Um predador ancestral de pelagem cinzenta e mandíbulas capazes de partir ferro.' },
    { id: 'gnoll', name: 'Caçador Gnoll', cr: 2, hp: 20, ac: 15, atk: 4, dmgDie: 8, dmgBonus: 2, xp: 500, type: 'humanoide', desc: 'Hiena humanoide que ri de forma gutural enquanto prepara sua alabarda.' },
    // ND 3
    { id: 'bugbear', name: 'Emboscador Bugbear', cr: 3, hp: 25, ac: 16, atk: 6, dmgDie: 8, dmgBonus: 3, xp: 800, type: 'humanoide', desc: 'Apesar do porte gigantesco, move-se em silêncio absoluto antes do golpe.' },
    { id: 'ogro', name: 'Ogro Errante', cr: 3, hp: 28, ac: 15, atk: 7, dmgDie: 10, dmgBonus: 4, xp: 900, type: 'gigante', desc: 'Um gigante grotesco arrastando uma clava pesada que faz o chão tremer.' },
    { id: 'sombra', name: 'Sombra Faminta', cr: 3, hp: 22, ac: 15, atk: 5, dmgDie: 6, dmgBonus: 3, xp: 850, type: 'morto-vivo', desc: 'Silhueta incorpórea que drena o calor e a força vital de quem toca.' },
    // ND 4
    { id: 'gargula', name: 'Gárgula de Pedra', cr: 4, hp: 32, ac: 17, atk: 7, dmgDie: 8, dmgBonus: 3, xp: 1200, type: 'monstro', desc: 'Estátua viva que desprende do teto com asas de granito e garras afiadas.' },
    { id: 'urso_coruja', name: 'Urso-Coruja', cr: 4, hp: 36, ac: 16, atk: 8, dmgDie: 8, dmgBonus: 4, xp: 1300, type: 'fera', desc: 'Híbrido feroz de penas e garras enormes, conhecido por nunca recuar.' },
    { id: 'minotauro', name: 'Minotauro do Labirinto', cr: 4, hp: 35, ac: 16, atk: 8, dmgDie: 10, dmgBonus: 4, xp: 1350, type: 'monstro', desc: 'Guardião de chifres negros que conhece cada corredor pelo faro.' },
    // ND 5+
    { id: 'manticora', name: 'Mantícora', cr: 5, hp: 42, ac: 17, atk: 9, dmgDie: 10, dmgBonus: 4, xp: 1700, type: 'monstro', desc: 'Corpo de leão, asas de morcego e cauda repleta de espinhos venenosos.' },
    { id: 'troll', name: 'Troll Regenerador', cr: 5, hp: 45, ac: 16, atk: 9, dmgDie: 8, dmgBonus: 5, xp: 1800, type: 'gigante', desc: 'Alto, esguio e de pele esverdeada que fecha cortes diante dos seus olhos.' },
    { id: 'cavaleiro_morte', name: 'Cavaleiro da Cinza', cr: 6, hp: 50, ac: 19, atk: 11, dmgDie: 10, dmgBonus: 5, xp: 2400, type: 'morto-vivo', desc: 'Armadura negra vazia por dentro, onde ardem brasas de juramentos quebrados.' },
    { id: 'dragao_jovem', name: 'Dragão Negro Jovem', cr: 7, hp: 58, ac: 20, atk: 12, dmgDie: 12, dmgBonus: 5, xp: 3200, type: 'dragao', desc: 'Escamas cor de piche e hálito ácido que corrói pedra e aço.' }
  ];

  function rollDie(sides) {
    return Math.floor(Math.random() * sides) + 1;
  }

  function rollDice(count, sides) {
    const rolls = [];
    let total = 0;
    for (let i = 0; i < count; i++) {
      const r = rollDie(sides);
      rolls.push(r);
      total += r;
    }
    return { rolls, total };
  }

  function roll3d6Modest() {
    // Atributos orgânicos de quem está começando do zero (entre 9 e 15)
    return Math.max(9, Math.min(15, rollDice(3, 6).total + 1));
  }

  function getMod(score) {
    return Math.floor((score - 10) / 2);
  }

  function formatMod(mod) {
    return mod >= 0 ? `+${mod}` : `${mod}`;
  }

  function calcBab(babRate, level) {
    if (level <= 0 || babRate === 'none') return 0;
    if (babRate === 'full') return level;
    if (babRate === 'med') return Math.floor((level * 3) / 4);
    return Math.floor(level / 2);
  }

  function calcSave(isGood, level, abilityMod, raceSaveBonus) {
    if (level <= 0) return abilityMod + (raceSaveBonus || 0);
    const base = isGood ? 2 + Math.floor(level / 2) : Math.floor(level / 3);
    return base + abilityMod + (raceSaveBonus || 0);
  }

  function xpForNextLevel(level) {
    if (level === 0) return 200; // Despertar fluido da primeira classe!
    return Math.round(level * 850);
  }

  function getClassProfile(classId) {
    return (classId && CLASSES[classId]) ? CLASSES[classId] : CLASSLESS_PROFILE;
  }

  function createCharacter({ name, surname, raceId, heritageBonus, relic, generation, parentId, relation }) {
    const race = RACES[raceId] || RACES.humano;
    const abilities = {};

    ABILITIES.forEach(ab => {
      let val = roll3d6Modest() + (race.mods[ab.key] || 0);
      if (heritageBonus && heritageBonus.ability === ab.key) {
        val += heritageBonus.amount || 1;
      }
      abilities[ab.key] = Math.max(6, Math.min(18, val));
    });

    const conMod = getMod(abilities.con);
    // Começa no Nível 0 sem classe/equipamento, mas com vitalidade justa para não morrer em 1 golpe
    const maxHp = Math.max(9, 10 + Math.max(0, conMod) + (heritageBonus && heritageBonus.hpBonus ? heritageBonus.hpBonus : 0));

    // Sem treinamento inicial em perícias (0 graduações)
    const skillRanks = {};
    Object.keys(SKILLS).forEach(sk => {
      skillRanks[sk] = (heritageBonus && heritageBonus.skill === sk) ? 1 : 0;
    });

    return {
      id: 'char_' + Date.now() + '_' + Math.floor(Math.random() * 9999),
      name: name || 'Aldric',
      surname: surname || 'Valken',
      raceId: race.id,
      classId: null, // Inicia SEM CLASSE!
      level: 0,      // Inicia no Nível 0!
      xp: 0,
      gold: 0,       // Inicia SEM OURO!
      abilities,
      hp: maxHp,
      maxHp,
      age: race.startAge || 18,
      maxAge: race.maxAge || 75,
      hunger: 100,  // Saciedade: 100 = satisfeito, 0 = inanição
      energy: 100,  // Descanso: 100 = descansado, 0 = exausto
      rations: 0,   // Começa SEM rações! Precisa encontrar/caçar/comprar
      torches: 0,   // Começa SEM tochas! Precisa encontrar/comprar
      torchLit: false,
      torchTurns: 0,
      disease: null, // { id, name, dc, dmgPerStep, desc }
      preparedSpells: [], // Lista de IDs de magias preparadas para conjuradores
      potions: 0,    // Inicia SEM POÇÕES!
      specialUses: 1,
      maxSpecialUses: 1,
      skillRanks,
      equippedWeapon: { name: 'Mãos Nuas', die: 4, ability: 'str', bonus: 0 },
      equippedArmor: { name: 'Roupas Comuns', acBonus: 0 },
      weaponBonus: relic && relic.type === 'weapon' ? 1 : 0,
      armorBonus: relic && relic.type === 'armor' ? 1 : 0,
      relic: relic || null,
      heritageNote: heritageBonus ? heritageBonus.label : null,
      generation: generation || 1,
      parentId: parentId || null,
      relation: relation || 'Fundador da Linhagem',
      deeds: [],
      oneshotsCompleted: 0,
      stats: {
        roomsExplored: 1,
        monstersDefeated: 0,
        themesVisited: [],
        notableFoes: [],
        campaignChapter: 0,
        campaignCycle: 1,
        activitiesDone: 0
      },
      lifePrologue: null,
      status: 'alive',
      causeOfDeath: null
    };
  }

  function awakenClass(char, classId) {
    const cls = CLASSES[classId] || CLASSES.guerreiro;
    const conMod = getMod(char.abilities.con);

    char.classId = cls.id;
    char.level = 1;

    // Ganha bônus de atributo principal (+2) ao despertar vocação
    char.abilities[cls.primaryAbility] = Math.min(20, char.abilities[cls.primaryAbility] + 2);

    // Sobe PV com o Dado de Vida da classe escolhida
    const hpGain = Math.max(3, Math.ceil(cls.hitDie * 0.75) + Math.max(0, conMod));
    char.maxHp += hpGain;
    char.hp = Math.min(char.maxHp, char.hp + hpGain + 3);

    // Ganha graduações nas perícias da classe (regra 3.5)
    cls.classSkills.forEach(sk => {
      char.skillRanks[sk] = (char.skillRanks[sk] || 0) + 3;
    });

    // Se ainda estiver de mãos nuas, improvisa/recebe a arma inicial da vocação
    if (!char.equippedWeapon || char.equippedWeapon.name === 'Mãos Nuas') {
      char.equippedWeapon = Object.assign({}, cls.starterWeapon);
    }

    char.maxSpecialUses = cls.id === 'mago' ? 3 : 2;
    char.specialUses = char.maxSpecialUses;

    if (!char.deeds.includes(`Despertou como ${cls.name}`)) {
      char.deeds.push(`Despertou como ${cls.name}`);
    }

    return { cls, hpGain };
  }

  function getDerivedStats(char) {
    const race = RACES[char.raceId] || RACES.humano;
    const cls = getClassProfile(char.classId);
    const weapon = char.equippedWeapon || { name: 'Mãos Nuas', die: 4, ability: 'str', bonus: 0 };
    const armor = char.equippedArmor || { name: 'Roupas Comuns', acBonus: 0 };

    const mods = {};
    ABILITIES.forEach(ab => {
      mods[ab.key] = getMod(char.abilities[ab.key]);
    });

    const bab = calcBab(cls.babRate, char.level);
    const maxDexFromArmor = armor.acBonus >= 5 ? 2 : 5;
    const ac = 10 + armor.acBonus + (char.armorBonus || 0) + Math.min(mods.dex, maxDexFromArmor) + (race.sizeAcBonus || 0);
    const fort = calcSave(cls.goodSaves.includes('fort'), char.level, mods.con, race.saveBonus);
    const ref = calcSave(cls.goodSaves.includes('ref'), char.level, mods.dex, race.saveBonus);
    const will = calcSave(cls.goodSaves.includes('will'), char.level, mods.wis, race.saveBonus);

    const atkAbilityMod = mods[weapon.ability || 'str'];
    const hungerPenalty = (char.hunger !== undefined && char.hunger <= 15) ? -2 : 0;
    const fatiguePenalty = (char.energy !== undefined && char.energy <= 15) ? -2 : 0;
    const diseasePenalty = char.disease ? -1 : 0;
    const agePenalty = (char.age >= Math.round((char.maxAge || 75) * 0.85)) ? -1 : 0;
    const conditionPenalty = hungerPenalty + fatiguePenalty + diseasePenalty + agePenalty;

    const attackBonus = bab + atkAbilityMod + (weapon.bonus || 0) + (char.weaponBonus || 0) + conditionPenalty;
    const damageBonus = atkAbilityMod + (weapon.bonus || 0) + (char.weaponBonus || 0) + (race.id === 'meio_orc' && (weapon.ability || 'str') === 'str' ? 1 : 0);

    const skills = {};
    Object.values(SKILLS).forEach(sk => {
      const rank = char.skillRanks[sk.id] || 0;
      const raceExtra = (race.skillBonuses && race.skillBonuses[sk.id]) || 0;
      const humanExtra = (char.classId && race.extraSkillBonus && cls.classSkills.includes(sk.id)) ? race.extraSkillBonus : 0;
      const rawSkill = rank + mods[sk.ability] + raceExtra + humanExtra;
      // Limitador universal de perícia: modificador do atributo + nível atual do personagem
      const skillCap = mods[sk.ability] + (char.level || 0);
      skills[sk.id] = Math.min(rawSkill, skillCap) + conditionPenalty;
    });

    return {
      race,
      cls,
      weapon,
      armor,
      mods,
      bab,
      ac,
      fort,
      ref,
      will,
      initiative: mods.dex,
      attackBonus,
      damageBonus,
      conditionPenalty,
      maxSpellSlots: getMaxSpellSlots(char),
      skills,
      nextLevelXp: xpForNextLevel(char.level)
    };
  }

  function rollCheck(bonus, dc, label) {
    const d20 = rollDie(20);
    const total = d20 + bonus;
    const isCrit = d20 === 20;
    const isFumble = d20 === 1;
    const success = isCrit ? true : (isFumble ? false : total >= dc);
    return { label, d20, bonus, total, dc, isCrit, isFumble, success };
  }

  function levelUpCharacter(char) {
    const cls = getClassProfile(char.classId);
    const conMod = getMod(char.abilities.con);
    const hpGain = Math.max(1, rollDie(cls.hitDie) + conMod);
    char.level += 1;
    char.maxHp += hpGain;
    char.hp = Math.min(char.maxHp, char.hp + hpGain + 2);

    cls.classSkills.forEach(sk => {
      char.skillRanks[sk] = (char.skillRanks[sk] || 0) + 1;
    });

    let abilityBoost = null;
    if (char.level % 4 === 0) {
      char.abilities[cls.primaryAbility] += 1;
      abilityBoost = cls.primaryAbility;
    }

    char.maxSpecialUses = cls.id === 'mago' ? 2 + Math.ceil(char.level / 2) : 1 + Math.ceil(char.level / 2);
    char.specialUses = char.maxSpecialUses;

    return { newLevel: char.level, hpGain, abilityBoost };
  }

  function pickMonsterForLevel(level, isBoss) {
    let targetCr;
    let isPack = false;
    if (level === 0) {
      targetCr = isBoss ? 1 : 0;
    } else if (isBoss) {
      // Guardião (Chefe) aparece 1 nível acima como desafio final do andar
      targetCr = level + 1;
    } else if (level >= 3 && Math.random() < 0.35) {
      // Encontro de Dupla: 2 monstros de ND menor (level - 2) em vez de 1 monstro de ND maior!
      isPack = true;
      targetCr = Math.max(1, level - 2);
    } else {
      // Encontros normais ficam entre (level - 1) e (level), nunca acima do nível do herói
      targetCr = Math.max(1, level - (Math.random() < 0.30 ? 1 : 0));
    }

    const cappedCr = Math.min(7, targetCr);
    let candidates = MONSTERS.filter(m => m.cr === cappedCr);
    if (!candidates.length) {
      candidates = MONSTERS.filter(m => Math.abs(m.cr - cappedCr) <= 1);
    }
    const base = candidates[Math.floor(Math.random() * candidates.length)] || MONSTERS[0];
    const monster = Object.assign({}, base);

    // Escala épica equilibrada para níveis 8 a 20+ (justa para 1 herói solo em combate 1 ataque/turno!)
    if (targetCr > 7) {
      const extra = targetCr - 7;
      const epicPrefix = targetCr >= 20 ? 'Lendário ' : (targetCr >= 15 ? 'Ancião ' : (targetCr >= 11 ? 'Aterrorizante ' : 'Veterano '));
      monster.name = `${epicPrefix}${monster.name}`;
      monster.cr = targetCr;
      monster.hp = Math.round(monster.hp + extra * 5);
      monster.ac = monster.ac + Math.floor(extra * 0.4);
      monster.atk = monster.atk + Math.round(extra * 0.65);
      monster.dmgBonus = monster.dmgBonus + Math.floor(extra * 0.35);
      monster.xp = Math.round(monster.xp + extra * 600);
    }

    if (isPack) {
      const packCr = monster.cr;
      const baseName = monster.name;
      const eachHp = Math.max(8, Math.round(monster.hp * 0.82));
      const initMod = Math.max(0, Math.floor((monster.atk || 1) / 2));
      const m1 = Object.assign({}, monster, {
        eid: 'enemy_1',
        name: `${baseName} #1`,
        shortName: `${baseName.split(' ')[0]} #1`,
        cr: packCr,
        hp: eachHp,
        maxHp: eachHp,
        initMod,
        xp: Math.round(monster.xp * 0.8),
        isBoss: false,
        isPack: true
      });
      const m2 = Object.assign({}, monster, {
        eid: 'enemy_2',
        name: `${baseName} #2`,
        shortName: `${baseName.split(' ')[0]} #2`,
        cr: packCr,
        hp: eachHp,
        maxHp: eachHp,
        initMod,
        xp: Math.round(monster.xp * 0.8),
        isBoss: false,
        isPack: true
      });
      monster.name = `Dupla de ${baseName} (2× ND ${packCr})`;
      monster.hp = eachHp * 2;
      monster.maxHp = eachHp * 2;
      monster.xp = m1.xp + m2.xp;
      monster.cr = level;
      monster.desc = `Dois inimigos (${baseName}) avançam juntos — cada um age na própria iniciativa! ${monster.desc}`;
      monster.isBoss = false;
      monster.isPack = true;
      monster.packMembers = [m1, m2];
      return monster;
    }

    if (isBoss) {
      monster.name = `${monster.name} (Guardião)`;
      if (level === 0) {
        monster.hp = Math.max(8, Math.round(monster.hp * 0.9));
        monster.ac = Math.min(12, monster.ac);
        monster.atk = Math.min(2, monster.atk);
        monster.dmgDie = Math.min(4, monster.dmgDie);
      } else {
        monster.hp = Math.round(monster.hp * 1.22);
        monster.atk += 1;
      }
      monster.maxHp = monster.hp;
      monster.xp = Math.round(monster.xp * 1.5);
      monster.isBoss = true;
    } else {
      monster.maxHp = monster.hp;
      monster.isBoss = false;
    }
    return monster;
  }

  function pickUpgradeLoot(char) {
    const tier = Math.max(1, Math.min(4, char.level + 1));
    const currentWeaponScore = (char.equippedWeapon ? char.equippedWeapon.die + (char.equippedWeapon.bonus || 0) * 2 : 4);
    const currentArmorScore = (char.equippedArmor ? char.equippedArmor.acBonus : 0);

    // Prioriza dar arma primeiro se ainda estiver de Mãos Nuas, ou armadura se estiver de Roupas Comuns
    if (currentWeaponScore <= 4) {
      const w = LOOT_WEAPONS.filter(item => item.tier === 1);
      return { slot: 'weapon', item: Object.assign({}, w[Math.floor(Math.random() * w.length)]) };
    }
    if (currentArmorScore === 0 && Math.random() < 0.65) {
      const a = LOOT_ARMORS.filter(item => item.tier === 1);
      return { slot: 'armor', item: Object.assign({}, a[Math.floor(Math.random() * a.length)]) };
    }

    if (Math.random() < 0.5) {
      const upgrades = LOOT_WEAPONS.filter(w => w.tier <= tier && (w.die + w.bonus * 2) > currentWeaponScore);
      if (upgrades.length) {
        return { slot: 'weapon', item: Object.assign({}, upgrades[Math.floor(Math.random() * upgrades.length)]) };
      }
    } else {
      const upgrades = LOOT_ARMORS.filter(a => a.tier <= tier && a.acBonus > currentArmorScore);
      if (upgrades.length) {
        return { slot: 'armor', item: Object.assign({}, upgrades[Math.floor(Math.random() * upgrades.length)]) };
      }
    }
    return null;
  }

  global.DnD35 = {
    ABILITIES,
    RACES,
    CLASSES,
    CLASSLESS_PROFILE,
    SKILLS,
    DISEASES,
    SPELLS,
    MONSTERS,
    LOOT_WEAPONS,
    LOOT_ARMORS,
    rollDie,
    rollDice,
    getMod,
    formatMod,
    getClassProfile,
    isSpellcaster,
    getMaxSpellSlots,
    getAvailableSpells,
    createCharacter,
    awakenClass,
    getDerivedStats,
    rollCheck,
    levelUpCharacter,
    pickMonsterForLevel,
    pickUpgradeLoot,
    xpForNextLevel
  };
})(window);
