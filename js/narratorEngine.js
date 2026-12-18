/* ==========================================================================
   CRÔNICAS DO ABSURDO — Narrador de Estúdio (Áudios MP3 Pré-Gerados PT-BR)
   Duas vozes neurais consistentes em todos os navegadores e celulares:
   - masculino: Mestre de RPG (Grave & Épico)
   - feminino:  Cronista Misteriosa (Envolvente)
   100% gratuito, sem limite de jogadores e sem depender de speechSynthesis.
   ========================================================================== */

(function (global) {
  'use strict';

  const KEY_VOICE = 'cronicas_studio_voice_v1';
  const KEY_RATE = 'cronicas_studio_rate_v1';
  const KEY_VOL = 'cronicas_studio_vol_v1';

  const VALID_CUES = new Set([
    'village_hub', 'village_forge', 'ordinary_life',
    'cap1_estrada', 'cap2_floresta', 'cap3_pantano', 'cap4_navio',
    'cap5_deserto', 'cap6_cemiterio', 'cap7_catacumba',
    'catacumbas_rei_cinzento', 'floresta_brumas', 'torre_invertida',
    'forte_ecos', 'mercado_subterraneo', 'ruinas_eclipse',
    'emboscada_caravana_real', 'cacada_selvagem', 'barcaca_contrabandistas',
    'navio_pirata', 'tempestade_saqueadores_dunas', 'procissao_espectral',
    'culto_do_eclipse',
    'combat_start', 'boss_start', 'combat_victory', 'chapter_victory',
    'level_up', 'prestige_choice', 'hero_death', 'trap_room', 'shrine_room'
  ]);

  let currentVoice = 'masculino'; // 'masculino' | 'feminino'
  let currentRate = 1.0;
  let currentVolume = 0.92;
  let audioEl = null;
  let lastCueId = '';
  let lastCueKey = '';
  let lastCueTime = 0;
  let onStateChangeCb = null;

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

    setMusicDuck(true);
    notifyChange();

    const p = el.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Autoplay bloqueado até o primeiro clique do usuário — libera ducking sem erro
        setMusicDuck(false);
        notifyChange();
      });
    }
    return true;
  }

  function detectCueForState(state) {
    if (!state || !state.currentScene) return null;
    const sc = state.currentScene;
    const title = String(sc.title || '');
    const badge = String(sc.badge || '');
    const narrative = String(sc.narrative || '');
    const cards = Array.isArray(sc.cards) ? sc.cards : [];

    // 1. Morte do Herói
    if (state.mode === 'death' || /tomba|caiu em combate|fim da jornada/i.test(badge)) {
      return 'hero_death';
    }

    // 2. Escolha de Classe Expandida (Prestígio)
    if (cards.some(c => c.action && c.action.type === 'confirm_prestige') || /classe expandida|prestígio/i.test(title)) {
      return 'prestige_choice';
    }

    // 3. Vitória de Capítulo (Chefe derrotado)
    if (cards.some(c => c.action && c.action.type === 'return_to_village_after_victory')) {
      return 'chapter_victory';
    }

    // 4. Vida Comum
    if (state.mode === 'ordinary') {
      return 'ordinary_life';
    }

    // 5. Vila de Pedralva & Forja
    if (state.mode === 'village') {
      if (/forja|loja/i.test(title)) return 'village_forge';
      return 'village_hub';
    }

    // 6. Combate (toca apenas na abertura da batalha — round 1)
    if (state.mode === 'combat' && state.combat) {
      if (state.combat.round <= 1) {
        return state.combat.isBoss ? 'boss_start' : 'combat_start';
      }
      return null;
    }

    // 7. Subiu de Nível / Vitória em Combate
    if (/SUBIU PARA O NÍVEL/i.test(narrative)) {
      return 'level_up';
    }
    if (/vitória em combate/i.test(badge)) {
      return 'combat_victory';
    }

    // 8. Os 7 Encontros Aleatórios Marcantes
    if (/navio pirata/i.test(title)) return 'navio_pirata';
    if (/caravana real/i.test(title)) return 'emboscada_caravana_real';
    if (/caçada selvagem/i.test(title)) return 'cacada_selvagem';
    if (/contrabandistas no brejo/i.test(title)) return 'barcaca_contrabandistas';
    if (/saqueadores das dunas/i.test(title)) return 'tempestade_saqueadores_dunas';
    if (/procissão espectral/i.test(title)) return 'procissao_espectral';
    if (/culto do eclipse/i.test(title)) return 'culto_do_eclipse';

    // 9. Armadilhas & Santuários
    if (/armadilha/i.test(badge)) return 'trap_room';
    if (/santuário|refúgio/i.test(badge)) return 'shrine_room';

    // 10. Abertura de Capítulo ou Contrato Secundário (sala inicial)
    if (state.theme && VALID_CUES.has(state.theme.id) && state.map && state.map.playerPos) {
      const cell = state.map.grid && state.map.grid[state.map.playerPos.y] && state.map.grid[state.map.playerPos.y][state.map.playerPos.x];
      if (cell && cell.type === 'start' && (cell.visitCount || 1) <= 1) {
        return state.theme.id;
      }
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
    playCue('village_hub', { force: true, voice: currentVoice });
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
