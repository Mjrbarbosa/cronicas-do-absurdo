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
      hitDie: 6,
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
    return Math.min(9, 3 + Math.floor(char.level / 2) + Math.floor(mod / 2));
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

  // Encantamentos mágicos raros de forja/saque
  const WEAPON_ENCHANTS = {
    flamejante: { id: 'flamejante', label: 'Flamejante', desc: '+1d4 dano de fogo ao acertar' },
    vampirica:  { id: 'vampirica',  label: 'Vampírica',  desc: 'Cura +2 PV ao acertar' },
    sagrada:    { id: 'sagrada',    label: 'Sagrada',    desc: '+1d6 dano extra contra mortos-vivos e demônios' },
    gelida:     { id: 'gelida',     label: 'Gélida',     desc: '+1d4 dano gélido ao acertar' }
  };

  const ARMOR_ENCHANTS = {
    runica:    { id: 'runica',    label: 'Rúnica',    desc: '+2 em Fortitude, Reflexos e Vontade' },
    espinhosa: { id: 'espinhosa', label: 'Espinhosa', desc: 'Reflete 2 de dano quando atingido' },
    vital:     { id: 'vital',     label: 'Vital',     desc: '+6 PV máximos' }
  };

  function rollWeaponEnchant() {
    const keys = Object.keys(WEAPON_ENCHANTS);
    return keys[Math.floor(Math.random() * keys.length)];
  }

  function rollArmorEnchant() {
    const keys = Object.keys(ARMOR_ENCHANTS);
    return keys[Math.floor(Math.random() * keys.length)];
  }

  // Bestiário expandido (62 criaturas clássicas de ND 0 até ND 20, com afinidade por bioma)
  const MONSTERS = [
    // ==================== ND 0 ====================
    { id: 'rato_esgoto', name: 'Rato de Esgoto', cr: 0, hp: 5, ac: 10, atk: 1, dmgDie: 3, dmgBonus: 0, xp: 95, type: 'fera', biomes: ['caverna', 'forte', 'estrada'], desc: 'Um roedor agressivo que disputa os restos do corredor.' },
    { id: 'goblin_covarde', name: 'Goblin Desgarrado', cr: 0, hp: 6, ac: 11, atk: 1, dmgDie: 3, dmgBonus: 0, xp: 110, type: 'humanoide', biomes: ['floresta', 'caverna', 'estrada'], desc: 'Pequeno, assustado e armado apenas com um caco de metal.' },
    { id: 'besouro_fogo', name: 'Besouro-de-Fogo', cr: 0, hp: 6, ac: 10, atk: 1, dmgDie: 3, dmgBonus: 0, xp: 105, type: 'fera', biomes: ['caverna', 'deserto', 'pantano'], desc: 'Inseto do tamanho de um gato cujas glândulas brilham em brasa.' },
    { id: 'ladrao_ferido', name: 'Saqueador Exausto', cr: 0, hp: 7, ac: 11, atk: 1, dmgDie: 4, dmgBonus: 0, xp: 120, type: 'humanoide', biomes: ['estrada', 'navio', 'forte'], desc: 'Um vagabundo desesperado tentando tomar qualquer coisa que você carregue.' },
    { id: 'lider_salteadores', name: 'Líder dos Salteadores', cr: 2, hp: 20, ac: 15, atk: 4, dmgDie: 6, dmgBonus: 2, xp: 530, type: 'humanoide', biomes: ['estrada', 'forte'], desc: 'Bandoleiro veterano de capa rasgada e lâmina rápida que comanda emboscadas na Estrada Real.' },
    { id: 'morcego_gigante', name: 'Morcego Gigante', cr: 0, hp: 5, ac: 11, atk: 1, dmgDie: 3, dmgBonus: 0, xp: 100, type: 'fera', biomes: ['caverna', 'cemiterio', 'torre'], desc: 'Mergulha das sombras com guinchos agudos e presas finas.' },

    // ==================== ND 1 ====================
    { id: 'kobold', name: 'Batedor Kobold', cr: 1, hp: 9, ac: 14, atk: 2, dmgDie: 6, dmgBonus: 0, xp: 250, type: 'humanoide', biomes: ['caverna', 'deserto', 'forte'], desc: 'Um reptiliano astuto empunhando uma lança enferrujada e armadilhas improvisadas.' },
    { id: 'goblin', name: 'Saqueador Goblin', cr: 1, hp: 11, ac: 15, atk: 3, dmgDie: 6, dmgBonus: 1, xp: 300, type: 'humanoide', biomes: ['floresta', 'estrada', 'caverna'], desc: 'Pequeno, traiçoeiro e ágil, com olhos amarelados brilhando na penumbra.' },
    { id: 'esqueleto', name: 'Esqueleto Guerreiro', cr: 1, hp: 12, ac: 15, atk: 2, dmgDie: 6, dmgBonus: 1, xp: 300, type: 'morto-vivo', biomes: ['cemiterio', 'caverna', 'forte', 'torre'], desc: 'Ossos amarelados presos por runas necromânticas, brandindo uma cimitarra lascada.' },
    { id: 'rato_atroz', name: 'Rato Atroz', cr: 1, hp: 10, ac: 14, atk: 4, dmgDie: 4, dmgBonus: 1, xp: 275, type: 'fera', biomes: ['caverna', 'pantano', 'navio'], desc: 'Do tamanho de um cão de caça, com presas sujas e guinchos famintos.' },
    { id: 'zumbi_lento', name: 'Zumbi Putrefato', cr: 1, hp: 14, ac: 12, atk: 2, dmgDie: 6, dmgBonus: 1, xp: 280, type: 'morto-vivo', biomes: ['cemiterio', 'pantano', 'navio'], desc: 'Cadáver reanimado que avança sem sentir dor, erguendo punhos rígidos.' },
    { id: 'aranha_cacadora', name: 'Aranha Caçadora', cr: 1, hp: 10, ac: 14, atk: 3, dmgDie: 4, dmgBonus: 1, xp: 290, type: 'inseto', biomes: ['floresta', 'caverna', 'pantano'], desc: 'Tece fios quase invisíveis entre troncos e desce silenciosamente do alto.' },

    // ==================== ND 2 ====================
    { id: 'orc', name: 'Bárbaro Orc', cr: 2, hp: 18, ac: 14, atk: 5, dmgDie: 8, dmgBonus: 3, xp: 500, type: 'humanoide', biomes: ['estrada', 'forte', 'caverna'], desc: 'Musculoso e brutal, avança com um machado grande entalhado em osso.' },
    { id: 'ghoul', name: 'Carniçal (Ghoul)', cr: 2, hp: 19, ac: 15, atk: 4, dmgDie: 6, dmgBonus: 2, xp: 550, type: 'morto-vivo', biomes: ['cemiterio', 'caverna', 'pantano'], desc: 'Uma criatura cadavérica cujas garras exalam um veneno paralisante.' },
    { id: 'lobo_atroz', name: 'Lobo Atroz', cr: 2, hp: 22, ac: 14, atk: 5, dmgDie: 8, dmgBonus: 2, xp: 550, type: 'fera', biomes: ['floresta', 'estrada'], desc: 'Um predador ancestral de pelagem cinzenta e mandíbulas capazes de partir ferro.' },
    { id: 'gnoll', name: 'Caçador Gnoll', cr: 2, hp: 20, ac: 15, atk: 4, dmgDie: 8, dmgBonus: 2, xp: 500, type: 'humanoide', biomes: ['deserto', 'estrada', 'forte'], desc: 'Hiena humanoide que ri de forma gutural enquanto prepara sua alabarda.' },
    { id: 'hobgoblin', name: 'Soldado Hobgoblin', cr: 2, hp: 19, ac: 16, atk: 4, dmgDie: 8, dmgBonus: 2, xp: 520, type: 'humanoide', biomes: ['forte', 'estrada'], desc: 'Disciplinado e encouraçado em malha escura, marcha com escudo e espada longa.' },
    { id: 'homem_lagarto', name: 'Guerreiro Homem-Lagarto', cr: 2, hp: 21, ac: 15, atk: 4, dmgDie: 6, dmgBonus: 2, xp: 530, type: 'humanoide', biomes: ['pantano', 'navio'], desc: 'Escamas esverdeadas e lança de osso, mortal em águas turvas e lamaçais.' },
    { id: 'sahuagin', name: 'Incursor Sahuagin', cr: 2, hp: 20, ac: 15, atk: 5, dmgDie: 6, dmgBonus: 2, xp: 540, type: 'marinho', biomes: ['navio', 'pantano'], desc: 'Demônio marinho de barbatanas serrilhadas e tridente de coral afiado.' },
    { id: 'cacador_nevoa', name: 'Caçador da Névoa', cr: 3, hp: 26, ac: 16, atk: 6, dmgDie: 8, dmgBonus: 3, xp: 840, type: 'humanoide', biomes: ['floresta'], desc: 'Rastreador sombrio vestido com peles de lobo e arco de espinho-negro.' },
    { id: 'contrabandista_brejo', name: 'Contrabandista do Brejo', cr: 3, hp: 25, ac: 15, atk: 5, dmgDie: 6, dmgBonus: 3, xp: 810, type: 'humanoide', biomes: ['pantano'], desc: 'Mercenário das águas turvas armado com arpão enferrujado e frascos de veneno.' },
    { id: 'corsario_pirata', name: 'Corsário Pirata', cr: 2, hp: 19, ac: 15, atk: 4, dmgDie: 6, dmgBonus: 2, xp: 520, type: 'humanoide', biomes: ['navio'], desc: 'Marujo saqueador de sabre curvo e bandoleira que salta de cordas sobre o convés.' },

    // ==================== ND 3 ====================
    { id: 'bugbear', name: 'Emboscador Bugbear', cr: 3, hp: 25, ac: 16, atk: 6, dmgDie: 8, dmgBonus: 3, xp: 800, type: 'humanoide', biomes: ['caverna', 'floresta', 'forte'], desc: 'Apesar do porte gigantesco, move-se em silêncio absoluto antes do golpe.' },
    { id: 'ogro', name: 'Ogro Errante', cr: 3, hp: 28, ac: 15, atk: 7, dmgDie: 10, dmgBonus: 4, xp: 900, type: 'gigante', biomes: ['estrada', 'caverna', 'forte'], desc: 'Um gigante grotesco arrastando uma clava pesada que faz o chão tremer.' },
    { id: 'sombra', name: 'Sombra Faminta', cr: 3, hp: 22, ac: 15, atk: 5, dmgDie: 6, dmgBonus: 3, xp: 850, type: 'morto-vivo', biomes: ['cemiterio', 'torre', 'caverna'], desc: 'Silhueta incorpórea que drena o calor e a força vital de quem toca.' },
    { id: 'harpia', name: 'Harpia dos Rochedos', cr: 3, hp: 24, ac: 15, atk: 5, dmgDie: 6, dmgBonus: 2, xp: 820, type: 'monstro', biomes: ['navio', 'deserto', 'estrada'], desc: 'Seu canto hipnótico atrai viajantes antes de mergulhar com garras curvas.' },
    { id: 'cubo_gelatinoso', name: 'Cubo Gelatinoso', cr: 3, hp: 30, ac: 12, atk: 5, dmgDie: 8, dmgBonus: 3, xp: 860, type: 'limo', biomes: ['caverna', 'torre', 'forte'], desc: 'Bloco translúcido de ácido vivo onde flutuam ossos e moedas de vítimas antigas.' },
    { id: 'escorpiao_gigante', name: 'Escorpião Gigante', cr: 3, hp: 27, ac: 16, atk: 6, dmgDie: 8, dmgBonus: 3, xp: 880, type: 'inseto', biomes: ['deserto', 'caverna'], desc: 'Pinças blindadas e um ferrão gotejante de peçonha dourada.' },

    // ==================== ND 4 ====================
    { id: 'gargula', name: 'Gárgula de Pedra', cr: 4, hp: 32, ac: 17, atk: 7, dmgDie: 8, dmgBonus: 3, xp: 1200, type: 'monstro', biomes: ['torre', 'cemiterio', 'forte'], desc: 'Estátua viva que se desprende do teto com asas de granito e garras afiadas.' },
    { id: 'urso_coruja', name: 'Urso-Coruja', cr: 4, hp: 36, ac: 16, atk: 8, dmgDie: 8, dmgBonus: 4, xp: 1300, type: 'fera', biomes: ['floresta', 'estrada'], desc: 'Híbrido feroz de penas e garras enormes, conhecido por nunca recuar.' },
    { id: 'minotauro', name: 'Minotauro do Labirinto', cr: 4, hp: 35, ac: 16, atk: 8, dmgDie: 10, dmgBonus: 4, xp: 1350, type: 'monstro', biomes: ['caverna', 'forte'], desc: 'Guardião de chifres negros que conhece cada corredor pelo faro.' },
    { id: 'mimico', name: 'Mímico Voraz', cr: 4, hp: 34, ac: 15, atk: 7, dmgDie: 8, dmgBonus: 4, xp: 1250, type: 'construto', biomes: ['caverna', 'torre', 'navio'], desc: 'O baú de madeira range e se abre revelando fileiras de dentes e língua pegajosa!' },
    { id: 'pantera_deslocadora', name: 'Pantera Deslocadora', cr: 4, hp: 33, ac: 17, atk: 7, dmgDie: 8, dmgBonus: 3, xp: 1320, type: 'fera', biomes: ['floresta', 'pantano'], desc: 'Felino negro de tentáculos nos ombros cuja silhueta cintila fora de posição.' },
    { id: 'mumia_antiga', name: 'Múmia Antiga', cr: 4, hp: 36, ac: 16, atk: 7, dmgDie: 8, dmgBonus: 4, xp: 1340, type: 'morto-vivo', biomes: ['deserto', 'cemiterio'], desc: 'Envolta em faixas ressecadas com cheiro de mirra e maldição faraônica.' },

    // ==================== ND 5 ====================
    { id: 'manticora', name: 'Mantícora', cr: 5, hp: 42, ac: 17, atk: 9, dmgDie: 10, dmgBonus: 4, xp: 1700, type: 'monstro', biomes: ['deserto', 'estrada', 'caverna'], desc: 'Corpo de leão, asas de morcego e cauda repleta de espinhos venenosos.' },
    { id: 'troll', name: 'Troll Regenerador', cr: 5, hp: 45, ac: 16, atk: 9, dmgDie: 8, dmgBonus: 5, xp: 1800, type: 'gigante', biomes: ['pantano', 'floresta', 'caverna'], desc: 'Alto, esguio e de pele esverdeada que fecha cortes diante dos seus olhos.' },
    { id: 'basilisco', name: 'Basilisco Petrificador', cr: 5, hp: 43, ac: 16, atk: 8, dmgDie: 8, dmgBonus: 4, xp: 1750, type: 'monstro', biomes: ['caverna', 'deserto', 'pantano'], desc: 'Réptil de oito patas cujo olhar verde-pálido ameaça transformar carne em pedra.' },
    { id: 'elemental_fogo', name: 'Elemental do Fogo', cr: 5, hp: 40, ac: 17, atk: 9, dmgDie: 8, dmgBonus: 4, xp: 1780, type: 'elemental', biomes: ['torre', 'deserto', 'caverna'], desc: 'Coluna viva de chamas crepitantes invocada de planos incandescentes.' },
    { id: 'aparicao', name: 'Aparição (Wraith)', cr: 5, hp: 39, ac: 17, atk: 8, dmgDie: 8, dmgBonus: 4, xp: 1820, type: 'morto-vivo', biomes: ['cemiterio', 'torre', 'navio'], desc: 'Espectro encapuzado de olhos rubros cujo toque gela a alma.' },
    { id: 'capitao_pirata', name: 'Capitão Pirata', cr: 5, hp: 42, ac: 17, atk: 8, dmgDie: 8, dmgBonus: 4, xp: 1850, type: 'humanoide', biomes: ['navio'], desc: 'Líder corsário de casaco surrado, sabre afiado e olhar impiedoso no comando do galeão negro.' },
    { id: 'saqueador_dunas', name: 'Saqueador das Dunas', cr: 5, hp: 40, ac: 17, atk: 8, dmgDie: 8, dmgBonus: 4, xp: 1820, type: 'humanoide', biomes: ['deserto'], desc: 'Cavaleiro mascarado do deserto de sal que ataca em meio às tempestades de areia com cimitarras gêmeas.' },
    { id: 'espectro_cortejo', name: 'Espectro do Cortejo', cr: 6, hp: 48, ac: 18, atk: 9, dmgDie: 8, dmgBonus: 5, xp: 2420, type: 'morto-vivo', biomes: ['cemiterio'], desc: 'Guardião espectral de lanterna azulada que pune quem interrompe a procissão dos mortos.' },
    { id: 'cultista_eclipse', name: 'Sumo-Cultista do Eclipse', cr: 7, hp: 56, ac: 18, atk: 11, dmgDie: 10, dmgBonus: 5, xp: 3150, type: 'humanoide', biomes: ['caverna', 'ruinas', 'torre'], desc: 'Sacerdote encapuzado que canaliza sombras arcanas de obeliscos antigos.' },

    // ==================== ND 6 ====================
    { id: 'cavaleiro_morte', name: 'Cavaleiro da Cinza', cr: 6, hp: 50, ac: 19, atk: 11, dmgDie: 10, dmgBonus: 5, xp: 2400, type: 'morto-vivo', biomes: ['cemiterio', 'forte', 'torre'], desc: 'Armadura negra vazia por dentro, onde ardem brasas de juramentos quebrados.' },
    { id: 'wyvern', name: 'Wyvern Caçador', cr: 6, hp: 52, ac: 18, atk: 10, dmgDie: 10, dmgBonus: 5, xp: 2450, type: 'dragao', biomes: ['estrada', 'navio', 'deserto'], desc: 'Dragão menor de duas patas com ferrão venenoso na ponta da cauda.' },
    { id: 'gorgona_ferro', name: 'Górgona de Ferro', cr: 6, hp: 54, ac: 19, atk: 10, dmgDie: 10, dmgBonus: 5, xp: 2500, type: 'construto', biomes: ['forte', 'estrada', 'caverna'], desc: 'Touro encouraçado em placas metálicas que expele névoa petrificante.' },

    // ==================== ND 7 ====================
    { id: 'dragao_jovem', name: 'Dragão Negro Jovem', cr: 7, hp: 58, ac: 20, atk: 12, dmgDie: 12, dmgBonus: 5, xp: 3200, type: 'dragao', biomes: ['pantano', 'caverna', 'floresta'], desc: 'Escamas cor de piche e hálito ácido que corrói pedra e aço.' },
    { id: 'quimera', name: 'Quimera Tricéfala', cr: 7, hp: 60, ac: 18, atk: 11, dmgDie: 10, dmgBonus: 5, xp: 3100, type: 'monstro', biomes: ['deserto', 'estrada', 'caverna'], desc: 'Cabeças de leão, cabra e dragão disputam quem dará a primeira mordida.' },
    { id: 'hidra', name: 'Hidra de Cinco Cabeças', cr: 7, hp: 62, ac: 17, atk: 11, dmgDie: 10, dmgBonus: 5, xp: 3150, type: 'monstro', biomes: ['pantano', 'navio', 'floresta'], desc: 'Cinco pescoços serpentinos sibila em uníssono sobre águas escuras.' },

    // ==================== ND 8 ====================
    { id: 'gigante_colinas', name: 'Gigante das Colinas', cr: 8, hp: 66, ac: 18, atk: 12, dmgDie: 12, dmgBonus: 6, xp: 3900, type: 'gigante', biomes: ['estrada', 'floresta', 'forte'], desc: 'Colosso de três metros empunhando um tronco arrancado pela raiz.' },
    { id: 'devorador_mentes', name: 'Devorador de Mentes', cr: 8, hp: 60, ac: 19, atk: 12, dmgDie: 10, dmgBonus: 6, xp: 4100, type: 'aberracao', biomes: ['caverna', 'torre'], desc: 'Humanoide de pele violácea e tentáculos faciais que dispara rajadas psíquicas.' },
    { id: 'elemental_agua', name: 'Elemental da Tempestade', cr: 8, hp: 64, ac: 18, atk: 12, dmgDie: 10, dmgBonus: 6, xp: 4000, type: 'elemental', biomes: ['navio', 'pantano'], desc: 'Vórtice furioso de ondas e relâmpagos capaz de partir um mastro ao meio.' },

    // ==================== ND 9 ====================
    { id: 'vampiro_nobre', name: 'Vampiro Nobre', cr: 9, hp: 68, ac: 20, atk: 13, dmgDie: 10, dmgBonus: 6, xp: 4800, type: 'morto-vivo', biomes: ['cemiterio', 'forte', 'torre'], desc: 'Aristocrata pálido de capa carmesim, velocidade sobrenatural e sede eterna.' },
    { id: 'golem_pedra', name: 'Golem de Pedra', cr: 9, hp: 74, ac: 21, atk: 13, dmgDie: 12, dmgBonus: 6, xp: 4900, type: 'construto', biomes: ['torre', 'forte', 'caverna'], desc: 'Escultura colossal movida por runas arcanas, quase imune a cortes comuns.' },

    // ==================== ND 10 ====================
    { id: 'olho_tirano', name: 'Olho Tirano (Observador)', cr: 10, hp: 74, ac: 21, atk: 14, dmgDie: 12, dmgBonus: 6, xp: 5800, type: 'aberracao', biomes: ['caverna', 'torre'], desc: 'Esfera flutuante de um olho central e dez pedúnculos que disparam raios arcanos.' },
    { id: 'gigante_gelo', name: 'Gigante de Gelo', cr: 10, hp: 78, ac: 20, atk: 14, dmgDie: 12, dmgBonus: 7, xp: 5900, type: 'gigante', biomes: ['estrada', 'navio', 'forte'], desc: 'Barba coberta de geada e machado glacial que congela o sangue ao impacto.' },

    // ==================== ND 11 (Início do Tier Épico — dificuldade elevada!) ====================
    { id: 'dragao_branco', name: 'Dragão Branco Adulto', cr: 11, hp: 118, ac: 22, atk: 17, dmgDie: 12, dmgBonus: 9, xp: 7200, type: 'dragao', biomes: ['caverna', 'navio', 'estrada'], desc: 'Predador glacial de escamas como gelo quebrado e sopro congelante.' },
    { id: 'ente_corrompido', name: 'Ente Corrompido', cr: 11, hp: 124, ac: 21, atk: 16, dmgDie: 12, dmgBonus: 9, xp: 7100, type: 'monstro', biomes: ['floresta', 'pantano'], desc: 'Árvore milenar tomada por praga sombria, esmagando tudo com raízes retorcidas.' },

    // ==================== ND 12 ====================
    { id: 'golem_ferro', name: 'Golem de Ferro', cr: 12, hp: 134, ac: 23, atk: 18, dmgDie: 12, dmgBonus: 10, xp: 8400, type: 'construto', biomes: ['forte', 'torre', 'caverna'], desc: 'Autômato forjado em aço negro que exala nuvens tóxicas pela fornalha interna.' },
    { id: 'demonio_sombras', name: 'Demônio das Sombras', cr: 12, hp: 128, ac: 22, atk: 18, dmgDie: 12, dmgBonus: 10, xp: 8500, type: 'demonio', biomes: ['cemiterio', 'torre', 'caverna'], desc: 'Entidade abissal envolta em chamas negras e correntes incandescentes.' },

    // ==================== ND 13 ====================
    { id: 'lich_arcano', name: 'Lich Arcano', cr: 13, hp: 136, ac: 23, atk: 19, dmgDie: 12, dmgBonus: 11, xp: 9800, type: 'morto-vivo', biomes: ['torre', 'cemiterio'], desc: 'Arquimago imortal que trocou a carne por poder eterno guardado em filactério.' },
    { id: 'verme_purpura', name: 'Verme Púrpura', cr: 13, hp: 148, ac: 22, atk: 20, dmgDie: 12, dmgBonus: 11, xp: 10000, type: 'monstro', biomes: ['deserto', 'caverna'], desc: 'Monstruosidade subterrânea de mandíbulas circulares que devora túneis inteiros.' },

    // ==================== ND 14 ====================
    { id: 'dragao_azul', name: 'Dragão Azul Adulto', cr: 14, hp: 156, ac: 24, atk: 20, dmgDie: 12, dmgBonus: 12, xp: 11500, type: 'dragao', biomes: ['deserto', 'estrada', 'navio'], desc: 'Senhor das tempestades de areia, com chifre único e baforada de relâmpagos.' },
    { id: 'esfinge_guardia', name: 'Esfinge de Obsidiana', cr: 14, hp: 150, ac: 23, atk: 20, dmgDie: 12, dmgBonus: 11, xp: 11400, type: 'monstro', biomes: ['deserto', 'torre', 'forte'], desc: 'Guardiã alada de enigmas mortais cujo rugido estilhaça escudos.' },

    // ==================== ND 15 ====================
    { id: 'kraken_jovem', name: 'Kraken das Profundezas', cr: 15, hp: 170, ac: 24, atk: 21, dmgDie: 12, dmgBonus: 13, xp: 13200, type: 'marinho', biomes: ['navio', 'pantano'], desc: 'Tentáculos colossais emergem do abismo para arrastar navios e heróis.' },
    { id: 'cavaleiro_abismo', name: 'Cavaleiro do Abismo', cr: 15, hp: 164, ac: 25, atk: 21, dmgDie: 12, dmgBonus: 13, xp: 13400, type: 'demonio', biomes: ['forte', 'cemiterio', 'torre'], desc: 'General infernal montado em pesadelo flamejante, portando lâmina maldita.' },

    // ==================== ND 16–17 ====================
    { id: 'dragao_verde_anciao', name: 'Dragão Verde Ancião', cr: 16, hp: 182, ac: 25, atk: 22, dmgDie: 12, dmgBonus: 14, xp: 15500, type: 'dragao', biomes: ['floresta', 'pantano'], desc: 'Soberano venenoso das matas antigas, mestre da traição e nuvens tóxicas.' },
    { id: 'arquilich', name: 'Arquilich Imortal', cr: 17, hp: 192, ac: 26, atk: 23, dmgDie: 12, dmgBonus: 14, xp: 17500, type: 'morto-vivo', biomes: ['cemiterio', 'torre'], desc: 'Coroa de ossos e cajado estelar — cada palavra sua ressoa como sentença de morte.' },

    // ==================== ND 18–19 ====================
    { id: 'balor_abismo', name: 'Senhor do Abismo', cr: 18, hp: 206, ac: 27, atk: 24, dmgDie: 12, dmgBonus: 15, xp: 20500, type: 'demonio', biomes: ['caverna', 'forte', 'torre'], desc: 'Demônio titânico de asas de fogo, empunhando chicote flamejante e espada de raio.' },
    { id: 'dragao_vermelho', name: 'Dragão Vermelho Ancião', cr: 19, hp: 220, ac: 28, atk: 25, dmgDie: 12, dmgBonus: 16, xp: 23500, type: 'dragao', biomes: ['caverna', 'deserto', 'forte'], desc: 'O terror supremo dos céus, cercado por ondas de calor capazes de derreter armaduras.' },

    // ==================== ND 20 ====================
    { id: 'tarrasque', name: 'Tarrasque Desperto', cr: 20, hp: 245, ac: 29, atk: 26, dmgDie: 12, dmgBonus: 17, xp: 30000, type: 'monstro', biomes: ['estrada', 'deserto', 'caverna', 'forte'], desc: 'A besta apocalíptica lendária — carapaça impenetrável e fúria capaz de devorar reinos.' },
    { id: 'tita_obsidiana', name: 'Titã de Obsidiana', cr: 20, hp: 238, ac: 28, atk: 26, dmgDie: 12, dmgBonus: 16, xp: 29000, type: 'construto', biomes: ['torre', 'cemiterio', 'navio'], desc: 'Colosso ancestral forjado antes dos deuses, irradiando relâmpagos arcanos.' }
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

  const MAX_LEVEL = 30;
  const PRIMARY_MAX_LEVEL = 20;

  // 12 Classes Expandidas (Prestígio) — 2 caminhos por classe primária (10 níveis épicos: NJ 21 a 30)
  const PRESTIGE_CLASSES = {
    paladino: {
      id: 'paladino', name: 'Campeão Sagrado', shortName: 'Paladino', baseClass: 'guerreiro',
      hitDie: 10, atkPer2: 1, dmgPer2: 1, acPer3: 1, savePer2: 1, spellSlotPer2: 0,
      specialName: 'Golpe Radiante',
      specialDesc: 'Ataque sagrado (+3 acerto) que causa dano da arma + 1d8/nível de Paladino e cura metade em PV.'
    },
    barbaro_feroz: {
      id: 'barbaro_feroz', name: 'Bárbaro Feroz', shortName: 'Bárbaro Feroz', baseClass: 'guerreiro',
      hitDie: 12, atkPer2: 1, dmgPer2: 2, acPer3: 0, savePer2: 1, spellSlotPer2: 0,
      specialName: 'Fúria de Batalha',
      specialDesc: 'Golpe brutal (+2 acerto) que soma +2d6 + 2 por nível de Bárbaro Feroz ao dano.'
    },
    assassino: {
      id: 'assassino', name: 'Assassino das Sombras', shortName: 'Assassino', baseClass: 'ladino',
      hitDie: 8, atkPer2: 1, dmgPer2: 2, acPer3: 0, savePer2: 1, spellSlotPer2: 0,
      specialName: 'Golpe Mortal',
      specialDesc: 'Ataque letal (+4 acerto) com veneno sombrio (+1d8 por nível de Assassino).'
    },
    duelista: {
      id: 'duelista', name: 'Duelista', shortName: 'Duelista', baseClass: 'ladino',
      hitDie: 10, atkPer2: 1, dmgPer2: 1, acPer3: 2, savePer2: 1, spellSlotPer2: 0,
      specialName: 'Estocada Relâmpago',
      specialDesc: 'Ataque veloz (+4 acerto) causando dano da arma + 2 por nível de Duelista e +4 CA até o próximo turno.'
    },
    arquimago: {
      id: 'arquimago', name: 'Arquimago', shortName: 'Arquimago', baseClass: 'mago',
      hitDie: 6, atkPer2: 0, dmgPer2: 1, acPer3: 1, savePer2: 1, spellSlotPer2: 1,
      specialName: 'Tempestade Arcana',
      specialDesc: 'Explosão arcana automática em TODOS os inimigos causando 2d6 + 3 por nível de Arquimago.'
    },
    necromante: {
      id: 'necromante', name: 'Necromante', shortName: 'Necromante', baseClass: 'mago',
      hitDie: 6, atkPer2: 0, dmgPer2: 1, acPer3: 0, savePer2: 1, spellSlotPer2: 1,
      specialName: 'Dreno Vital',
      specialDesc: 'Magia sombria automática (2d6 + 3/nível de Necromante) que drena e cura 60% do dano em PV.'
    },
    inquisidor: {
      id: 'inquisidor', name: 'Inquisidor Radiante', shortName: 'Inquisidor', baseClass: 'clerigo',
      hitDie: 8, atkPer2: 1, dmgPer2: 1, acPer3: 1, savePer2: 1, spellSlotPer2: 1,
      specialName: 'Julgamento Divino',
      specialDesc: 'Chama sagrada automática (2d8 + 3/nível de Inquisidor; dobrado contra mortos-vivos e demônios).'
    },
    druida: {
      id: 'druida', name: 'Druida Ancião', shortName: 'Druida', baseClass: 'clerigo',
      hitDie: 8, atkPer2: 1, dmgPer2: 1, acPer3: 1, savePer2: 1, spellSlotPer2: 1,
      specialName: 'Fúria da Natureza',
      specialDesc: 'Raízes e relâmpagos atingem todos os inimigos (2d6 + 2/nível de Druida) e regeneram +10 PV.'
    },
    arqueiro_arcano: {
      id: 'arqueiro_arcano', name: 'Arqueiro Arcano', shortName: 'Arq. Arcano', baseClass: 'patrulheiro',
      hitDie: 8, atkPer2: 2, dmgPer2: 1, acPer3: 1, savePer2: 1, spellSlotPer2: 0,
      specialName: 'Flecha Elemental',
      specialDesc: 'Disparo encantado que acerta automaticamente causando dano da arma + 1d8 por nível de Arqueiro Arcano.'
    },
    cacador_monstros: {
      id: 'cacador_monstros', name: 'Caçador de Monstros', shortName: 'Caçador', baseClass: 'patrulheiro',
      hitDie: 10, atkPer2: 1, dmgPer2: 2, acPer3: 1, savePer2: 1, spellSlotPer2: 0,
      specialName: 'Abate de Colosso',
      specialDesc: 'Golpe cirúrgico (+4 acerto) com +2d6 + 3/nível de Caçador (dano extra contra Chefes e Dragões).'
    },
    lamina_cantante: {
      id: 'lamina_cantante', name: 'Lâmina Cantante', shortName: 'Lâm. Cantante', baseClass: 'bardo',
      hitDie: 8, atkPer2: 1, dmgPer2: 1, acPer3: 1, savePer2: 1, spellSlotPer2: 1,
      specialName: 'Corte Harmônico',
      specialDesc: 'Ataque musical (+3 acerto) que causa dano da arma + 1d8/nível de Lâmina Cantante e ativa Inspiração.'
    },
    trovador_lendario: {
      id: 'trovador_lendario', name: 'Trovador Lendário', shortName: 'Trovador', baseClass: 'bardo',
      hitDie: 8, atkPer2: 0, dmgPer2: 1, acPer3: 1, savePer2: 2, spellSlotPer2: 1,
      specialName: 'Hino Épico',
      specialDesc: 'Inspira (+2 atk/dano), cura +12 + 2/nível de Trovador e abala todos os inimigos (2d6 dano).'
    }
  };

  function getPrestigeOptionsForClass(baseClassId) {
    return Object.values(PRESTIGE_CLASSES).filter(p => p.baseClass === baseClassId);
  }

  function getPrestigeLevelsMap(char) {
    return (char && char.stats && char.stats.prestige && char.stats.prestige.levels) || {};
  }

  function getTotalPrestigeLevels(char) {
    const map = getPrestigeLevelsMap(char);
    return Object.values(map).reduce((acc, v) => acc + (Number(v) || 0), 0);
  }

  function formatPrestigeSummary(char) {
    const cls = getClassProfile(char && char.classId);
    const map = getPrestigeLevelsMap(char);
    const entries = Object.keys(map).filter(k => (map[k] || 0) > 0);
    if (!entries.length) {
      return `${cls.name} Nv.${(char && char.level) || 0}`;
    }
    const primLvl = Math.min(PRIMARY_MAX_LEVEL, Math.max(0, (char.level || 0) - getTotalPrestigeLevels(char)));
    const parts = [`${cls.name} ${primLvl}`];
    entries.forEach(pid => {
      const p = PRESTIGE_CLASSES[pid];
      parts.push(`${p ? p.shortName : pid} ${map[pid]}`);
    });
    return parts.join(' / ');
  }

  function applyPrestigeLevel(char, prestigeId) {
    if (!char || char.level >= MAX_LEVEL) return null;
    const pCls = PRESTIGE_CLASSES[prestigeId];
    if (!pCls) return null;
    if (!char.stats) char.stats = { roomsExplored: 1, monstersDefeated: 0, themesVisited: [], notableFoes: [] };
    if (!char.stats.prestige) char.stats.prestige = { activeId: prestigeId, levels: {} };
    if (!char.stats.prestige.levels) char.stats.prestige.levels = {};

    const curPLvl = char.stats.prestige.levels[prestigeId] || 0;
    if (curPLvl >= 10 || getTotalPrestigeLevels(char) >= 10) return null;

    char.level += 1;
    char.stats.prestige.activeId = prestigeId;
    char.stats.prestige.levels[prestigeId] = curPLvl + 1;

    const conMod = getMod(char.abilities.con);
    const hpGain = Math.max(2, Math.ceil(pCls.hitDie / 2) + 1 + conMod);
    char.maxHp += hpGain;
    char.hp = Math.min(char.maxHp, char.hp + hpGain + 3);

    char.maxSpecialUses = Math.max(char.maxSpecialUses || 2, 2 + Math.ceil(char.level / 2));
    char.specialUses = char.maxSpecialUses;

    const deedTxt = `Ascendeu como ${pCls.name}`;
    if (!char.deeds.includes(deedTxt)) {
      char.deeds.push(deedTxt);
    }

    return { newLevel: char.level, prestigeClass: pCls, prestigeLevel: curPLvl + 1, hpGain };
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

    const bab = calcBab(cls.babRate, Math.min(PRIMARY_MAX_LEVEL, char.level));
    const pMap = getPrestigeLevelsMap(char);
    let pAtk = 0, pDmg = 0, pAc = 0, pSave = 0;
    Object.keys(pMap).forEach(pid => {
      const lv = pMap[pid] || 0;
      const p = PRESTIGE_CLASSES[pid];
      if (!p || lv <= 0) return;
      pAtk += Math.ceil(lv / 2) * (p.atkPer2 || 0);
      pDmg += Math.ceil(lv / 2) * (p.dmgPer2 || 0);
      pAc += Math.floor((lv + 1) / 3) * (p.acPer3 || 0);
      pSave += Math.ceil(lv / 2) * (p.savePer2 || 0);
    });

    const maxDexFromArmor = armor.acBonus >= 5 ? 2 : 5;
    const runeSaveBonus = (armor && armor.enchant === 'runica') ? 2 : 0;
    const ac = 10 + armor.acBonus + (char.armorBonus || 0) + Math.min(mods.dex, maxDexFromArmor) + (race.sizeAcBonus || 0) + pAc;
    const fort = calcSave(cls.goodSaves.includes('fort'), char.level, mods.con, race.saveBonus) + pSave + runeSaveBonus;
    const ref = calcSave(cls.goodSaves.includes('ref'), char.level, mods.dex, race.saveBonus) + pSave + runeSaveBonus;
    const will = calcSave(cls.goodSaves.includes('will'), char.level, mods.wis, race.saveBonus) + pSave + runeSaveBonus;

    const baseWeaponAbil = weapon.ability || 'str';
    const atkAbilityMod = (char.classId === 'clerigo' && baseWeaponAbil === 'str')
      ? Math.max(mods.str, mods.wis)
      : (char.classId === 'bardo' && baseWeaponAbil === 'dex')
        ? Math.max(mods.dex, mods.cha)
        : mods[baseWeaponAbil];
    const hungerPenalty = (char.hunger !== undefined && char.hunger <= 15) ? -2 : 0;
    const fatiguePenalty = (char.energy !== undefined && char.energy <= 15) ? -2 : 0;
    const diseasePenalty = char.disease ? -1 : 0;
    const agePenalty = (char.age >= Math.round((char.maxAge || 75) * 0.85)) ? -1 : 0;
    const conditionPenalty = hungerPenalty + fatiguePenalty + diseasePenalty + agePenalty;

    const attackBonus = bab + pAtk + atkAbilityMod + (weapon.bonus || 0) + (char.weaponBonus || 0) + conditionPenalty;
    const damageBonus = atkAbilityMod + pDmg + (weapon.bonus || 0) + (char.weaponBonus || 0) + (race.id === 'meio_orc' && (weapon.ability || 'str') === 'str' ? 1 : 0);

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
    if (char.level >= PRIMARY_MAX_LEVEL) {
      return null;
    }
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

  function scaleMonsterToCr(monster, targetCr) {
    const diff = targetCr - (monster.cr || 0);
    if (diff === 0) return monster;
    monster.cr = targetCr;
    if (diff > 0) {
      if (targetCr >= 11 && diff >= 2) {
        const prefix = targetCr >= 20 ? 'Lendário ' : (targetCr >= 15 ? 'Ancião ' : 'Veterano ');
        if (!monster.name.startsWith(prefix)) monster.name = `${prefix}${monster.name}`;
      }
      monster.hp = Math.max(6, Math.round(monster.hp + diff * (targetCr > 10 ? 9 : 6)));
      monster.ac = Math.max(10, monster.ac + Math.round(diff * 0.65));
      monster.atk = Math.max(1, monster.atk + Math.round(diff * 0.9));
      monster.dmgBonus = Math.max(0, (monster.dmgBonus || 0) + Math.round(diff * 0.6));
      monster.xp = Math.max(100, Math.round(monster.xp + diff * (targetCr > 10 ? 1100 : 450)));
    } else {
      // Escalonamento para baixo (ex: criatura de ND alto adaptada a herói de nível baixo)
      monster.hp = Math.min(monster.hp, Math.max(6, Math.round(8 + targetCr * 6.5)));
      monster.ac = Math.min(monster.ac, Math.max(11, Math.round(11 + targetCr * 1.1)));
      monster.atk = Math.min(monster.atk, Math.max(1, Math.round(1 + targetCr * 1.35)));
      if (targetCr <= 0) monster.dmgDie = Math.min(monster.dmgDie || 6, 4);
      else if (targetCr <= 2) monster.dmgDie = Math.min(monster.dmgDie || 6, 6);
      else if (targetCr <= 5) monster.dmgDie = Math.min(monster.dmgDie || 8, 8);
      else if (targetCr <= 9) monster.dmgDie = Math.min(monster.dmgDie || 10, 10);
      monster.dmgBonus = Math.min(monster.dmgBonus || 0, Math.max(0, Math.round(targetCr * 0.8)));
      monster.xp = Math.min(monster.xp, Math.max(110, Math.round(120 + targetCr * 220 + targetCr * targetCr * 35)));
    }
    return monster;
  }

  function pickMonsterForLevel(level, isBoss, biome, forcedMonsterId) {
    let targetCr;
    let isPack = false;
    if (level === 0) {
      targetCr = isBoss ? 1 : 0;
    } else if (isBoss) {
      // Guardião (Chefe) aparece 1 nível acima como desafio final do andar
      targetCr = level + 1;
    } else if (!forcedMonsterId && level >= 3 && Math.random() < 0.35) {
      // Encontro de Dupla: 2 monstros de ND menor (level - 2) em vez de 1 monstro de ND maior!
      isPack = true;
      targetCr = Math.max(1, level - 2);
    } else {
      // Encontros normais ficam entre (level - 1) e (level), nunca acima do nível do herói
      targetCr = Math.max(1, level - (Math.random() < 0.30 ? 1 : 0));
    }

    const cappedCr = Math.min(20, targetCr);

    let base;
    if (forcedMonsterId) {
      base = MONSTERS.find(m => m.id === forcedMonsterId);
    }
    if (!base) {
      // Ecologia estrita por bioma: SEMPRE sorteia apenas criaturas nativas da região atual!
      let pool = MONSTERS;
      if (biome) {
        const biomeNatives = MONSTERS.filter(m => Array.isArray(m.biomes) && m.biomes.includes(biome));
        if (biomeNatives.length) {
          pool = biomeNatives;
        }
      }

      // Dentro do bioma, escolhe criaturas do ND exato ou, se não houver, as de ND mais próximo
      let candidates = pool.filter(m => m.cr === cappedCr);
      if (!candidates.length) {
        let minDist = Infinity;
        pool.forEach(m => {
          const d = Math.abs(m.cr - cappedCr);
          if (d < minDist) minDist = d;
        });
        candidates = pool.filter(m => Math.abs(m.cr - cappedCr) <= minDist + 1);
      }

      base = candidates[Math.floor(Math.random() * candidates.length)] || pool[0] || MONSTERS[0];
    }
    const monster = Object.assign({}, base);

    // Ajusta os atributos da criatura nativa do bioma exatamente para o targetCr da cena
    if (monster.cr !== targetCr) {
      scaleMonsterToCr(monster, targetCr);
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
    PRESTIGE_CLASSES,
    MAX_LEVEL,
    PRIMARY_MAX_LEVEL,
    getPrestigeOptionsForClass,
    getPrestigeLevelsMap,
    getTotalPrestigeLevels,
    formatPrestigeSummary,
    applyPrestigeLevel,
    CLASSLESS_PROFILE,
    SKILLS,
    DISEASES,
    SPELLS,
    MONSTERS,
    LOOT_WEAPONS,
    LOOT_ARMORS,
    WEAPON_ENCHANTS,
    ARMOR_ENCHANTS,
    rollWeaponEnchant,
    rollArmorEnchant,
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
