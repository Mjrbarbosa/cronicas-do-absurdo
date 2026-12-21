/* ==========================================================================
   CRÔNICAS DO ABSURDO — Narrador de Estúdio (Leitura Exata da História)
   Duas vozes neurais PT-BR em MP3 pré-gerado (102 faixas = 51 histórias x 2):
   - masculino: Mestre de RPG (Grave & Épico)
   - feminino:  Cronista Misteriosa (Envolvente)
   Lê APENAS o texto real da história/crônica — sem repetir frases genéricas
   em combates, menus da vila ou corredores revisitados.
   ========================================================================== */

(function (global) {
  'use strict';

  const KEY_VOICE = 'cronicas_studio_voice_v1';
  const KEY_RATE = 'cronicas_studio_rate_v1';
  const KEY_VOL = 'cronicas_studio_vol_v1';

  const VALID_CUES = new Set([
    // 7 Capítulos Lineares (gancho + abertura)
    'story_cap1_estrada', 'story_cap2_floresta', 'story_cap3_pantano', 'story_cap4_navio',
    'story_cap5_deserto', 'story_cap6_cemiterio', 'story_cap7_catacumba',
    // 6 Contratos Secundários (gancho + abertura)
    'story_catacumbas_rei_cinzento', 'story_floresta_brumas', 'story_torre_invertida',
    'story_forte_ecos', 'story_mercado_subterraneo', 'story_ruinas_eclipse',
    // 6 Eventos Gerais de História
    'ev_destrocos_equipamento', 'ev_prisioneiro_correntes', 'ev_altar_pacto',
    'ev_diario_explorador', 'ev_espirito_enigma', 'ev_bando_acampado',
    // 15 Eventos Exclusivos de Bioma (incluindo os 7 Encontros Aleatórios Marcantes)
    'ev_emboscada_caravana_real', 'ev_caravana_quebrada',
    'ev_cacada_selvagem', 'ev_clareira_ervas',
    'ev_barcaca_contrabandistas', 'ev_barcaca_lodo',
    'ev_navio_pirata', 'ev_tempestade_conves', 'ev_navio_fantasma',
    'ev_procissao_espectral', 'ev_mausoleu_entreaberto', 'ev_coveiro_silencioso',
    'ev_tempestade_saqueadores_dunas', 'ev_oasis_escondido',
    'ev_culto_do_eclipse',
    // Armadilhas, Santuários & Mercadores
    'ev_laminas_pendulo', 'ev_nevoa_esporos', 'ev_fonte_prata', 'ev_mercador_mascarado',
    'ev_fossa_estacas', 'ev_runa_explosiva', 'ev_teto_desabando', 'ev_dardos_parede',
    'ev_gelo_arcano', 'ev_areia_movedica',
    'ev_capela_velas', 'ev_fogueira_patrulheiros', 'ev_circulo_runico', 'ev_jardim_ervas',
    'ev_ferreiro_errante', 'ev_alquimista_encapuzado', 'ev_colecionador_reliquias',
    // Eventos Gerais Expandidos
    'ev_biblioteca_esquecida', 'ev_ponte_correntes', 'ev_estatua_rei', 'ev_bau_trancado',
    'ev_echo_batalha', 'ev_alavancas_gemeas', 'ev_fantasma_escriba', 'ev_ninho_ovos',
    // 6 Capítulos + 7 Eventos de Vida Comum
    'ord_despertar', 'ord_taverna_2', 'ord_forja_2', 'ord_biblioteca_2', 'ord_mercador_2', 'ord_taverna_chamado',
    'ord_feira_encontro', 'ord_inverno_rigoroso', 'ord_aprendiz_oficio', 'ord_guarda_vila',
    'ord_relojoeiro_mecanismos', 'ord_praga_estradas', 'ord_conselho_anciaos',
    // 6 Baladas de Bardo na Morte + 1 Balada Triunfante de Vitória de Capítulo
    'death_ordinary_old_age', 'death_ordinary_disease', 'death_level0_novice',
    'death_veteran_chapters', 'death_legend_high', 'death_battle_standard',
    'chapter_victory_ballad'
  ]);

  let currentVoice = 'masculino'; // 'masculino' | 'feminino'
  let currentRate = 1.0;
  let currentVolume = 0.94;
  let audioEl = null;
  let lastCueId = '';
  let lastCueKey = '';
  let lastCueTime = 0;
  let onStateChangeCb = null;
  let pendingOnEnded = null;

  try {
    const savedV = localStorage.getItem(KEY_VOICE);
    if (savedV === 'masculino' || savedV === 'feminino') currentVoice = savedV;
    const savedR = parseFloat(localStorage.getItem(KEY_RATE));
    if (!Number.isNaN(savedR) && savedR >= 0.8 && savedR <= 1.5) currentRate = savedR;
    const savedVol = parseFloat(localStorage.getItem(KEY_VOL));
    if (!Number.isNaN(savedVol) && savedVol >= 0 && savedVol <= 1) currentVolume = savedVol;
  } catch (e) { /* noop */ }

  function notifyChange() {
    if (typeof onStateChangeCb === 'function') {
      try { onStateChangeCb(); } catch (e) { /* noop */ }
    }
  }

  function setMusicDuck(duck) {
    if (global.MusicEngine && typeof global.MusicEngine.setDucked === 'function') {
      global.MusicEngine.setDucked(Boolean(duck));
    }
  }

  function ensureAudio() {
    if (audioEl) return audioEl;
    audioEl = new Audio();
    audioEl.preload = 'auto';
    audioEl.addEventListener('ended', () => {
      setMusicDuck(false);
      notifyChange();
      if (typeof pendingOnEnded === 'function') {
        const cb = pendingOnEnded;
        pendingOnEnded = null;
        try { cb(); } catch (e) { /* noop */ }
      }
    });
    audioEl.addEventListener('pause', () => {
      setMusicDuck(false);
      notifyChange();
    });
    audioEl.addEventListener('error', () => {
      setMusicDuck(false);
      notifyChange();
    });
    return audioEl;
  }

  function stop() {
    pendingOnEnded = null;
    if (audioEl) {
      try {
        audioEl.pause();
        audioEl.currentTime = 0;
      } catch (e) { /* noop */ }
    }
    setMusicDuck(false);
    notifyChange();
  }

  function isPlaying() {
    return Boolean(audioEl && !audioEl.paused && !audioEl.ended && audioEl.currentTime > 0);
  }

  function getCueUrl(cueId, voiceOverride) {
    const v = (voiceOverride === 'masculino' || voiceOverride === 'feminino') ? voiceOverride : currentVoice;
    return `assets/audio/narration/${v}/${cueId}.mp3`;
  }

  function playCue(cueId, opts) {
    const options = opts || {};
    if (!cueId || !VALID_CUES.has(cueId)) return false;

    const now = Date.now();
    const dedupeKey = options.sceneKey || cueId;
    if (!options.force && dedupeKey === lastCueKey && (now - lastCueTime) < 2800) {
      return false;
    }

    const el = ensureAudio();
    stop();

    lastCueId = cueId;
    lastCueKey = dedupeKey;
    lastCueTime = now;

    el.src = getCueUrl(cueId, options.voice);
    el.volume = currentVolume;
    el.playbackRate = currentRate;
    pendingOnEnded = typeof options.onEnded === 'function' ? options.onEnded : null;

    setMusicDuck(true);
    notifyChange();

    const p = el.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        setMusicDuck(false);
        notifyChange();
        if (typeof pendingOnEnded === 'function') {
          const cb = pendingOnEnded;
          pendingOnEnded = null;
          try { cb(); } catch (e) { /* noop */ }
        }
      });
    }
    return true;
  }

  // Lê APENAS cenas de história e a Crônica de Morte na mesma voz de estúdio (sem speechSynthesis!)
  function detectCueForState(state) {
    if (!state || !state.currentScene) return null;
    if (state.mode === 'death') {
      const char = state.character;
      const cause = String((char && char.causeOfDeath) || '').toLowerCase();
      if (/velhice/.test(cause)) return 'death_ordinary_old_age';
      if (/febre|doença/.test(cause) && /vivia como/.test(cause)) return 'death_ordinary_disease';
      if (char && (char.level || 0) >= 10) return 'death_legend_high';
      if (char && (char.oneshotsCompleted || 0) >= 1) return 'death_veteran_chapters';
      if (char && !char.classId) return 'death_level0_novice';
      return 'death_battle_standard';
    }
    if (state.mode === 'victory') {
      return 'chapter_victory_ballad';
    }
    const cards = Array.isArray(state.currentScene.cards) ? state.currentScene.cards : [];
    if (cards.some(c => c.action && c.action.type === 'return_to_village_after_victory')) {
      return 'chapter_victory_ballad';
    }
    const nid = state.currentScene.narrationId;
    if (nid && VALID_CUES.has(nid)) {
      return nid;
    }
    return null;
  }

  function setVoice(voiceKey) {
    if (voiceKey !== 'masculino' && voiceKey !== 'feminino') return;
    currentVoice = voiceKey;
    try { localStorage.setItem(KEY_VOICE, currentVoice); } catch (e) { /* noop */ }
    notifyChange();
  }

  function getVoice() { return currentVoice; }

  function setRate(rate) {
    const r = Math.max(0.8, Math.min(1.5, Number(rate) || 1.0));
    currentRate = r;
    if (audioEl) audioEl.playbackRate = currentRate;
    try { localStorage.setItem(KEY_RATE, String(currentRate)); } catch (e) { /* noop */ }
  }

  function getRate() { return currentRate; }

  function setVolume(vol) {
    const v = Math.max(0, Math.min(1, Number(vol)));
    if (Number.isNaN(v)) return;
    currentVolume = v;
    if (audioEl) audioEl.volume = currentVolume;
    try { localStorage.setItem(KEY_VOL, String(currentVolume)); } catch (e) { /* noop */ }
  }

  function getVolume() { return currentVolume; }

  function previewVoice(voiceKey) {
    if (voiceKey) setVoice(voiceKey);
    playCue('story_cap1_estrada', { force: true, voice: currentVoice });
  }

  function getLastCueId() { return lastCueId; }

  function onStateChange(cb) { onStateChangeCb = cb; }

  global.NarratorEngine = {
    VALID_CUES,
    playCue,
    stop,
    isPlaying,
    detectCueForState,
    setVoice,
    getVoice,
    setRate,
    getRate,
    setVolume,
    getVolume,
    previewVoice,
    getLastCueId,
    onStateChange
  };
})(window);
