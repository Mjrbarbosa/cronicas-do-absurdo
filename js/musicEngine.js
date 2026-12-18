/* ==========================================================================
   CRÔNICAS DO ABSURDO — Motor de Trilha Sonora Procedural (Web Audio API)
   Músicas distintas por ambiente (Vila, Floresta, Navio, Deserto, Masmorra)
   e transição automática para Batalha e Chefe — 100% offline, zero arquivos!
   ========================================================================== */

(function (global) {
  'use strict';

  const PREF_KEY = 'cronicas_music_pref_v1';

  // Frequências musicais (Hz) — notas temperadas quentes para instrumentos medievais
  const NOTE = {
    D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.00, A2: 110.00, Bb2: 116.54, B2: 123.47,
    C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00,
    G3: 196.00, Gs3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99,
    G4: 392.00, Gs4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99,
    G5: 783.99, A5: 880.00
  };

  // Temas por ambiente e batalha
  const THEMES = {
    vila: {
      name: 'Taverna & Vila de Pedralva',
      stepMs: 320,
      drone: [NOTE.D3, NOTE.A3],
      droneVol: 0.045,
      melody: [
        NOTE.D4, NOTE.Fs4, NOTE.A4, NOTE.G4, NOTE.Fs4, NOTE.E4, NOTE.D4, 0,
        NOTE.G4, NOTE.A4, NOTE.B4, NOTE.A4, NOTE.Fs4, NOTE.E4, NOTE.D4, 0,
        NOTE.A4, NOTE.B4, NOTE.A4, NOTE.Fs4, NOTE.G4, NOTE.Fs4, NOTE.E4, NOTE.Fs4,
        NOTE.D4, 0, NOTE.A3, NOTE.D4, NOTE.Fs4, NOTE.E4, NOTE.D4, 0
      ],
      bass: [
        NOTE.D3, 0, NOTE.A2, 0, NOTE.D3, 0, NOTE.A2, 0,
        NOTE.G2, 0, NOTE.D3, 0, NOTE.A2, 0, NOTE.D3, 0
      ],
      inst: 'lute',
      drums: false
    },
    floresta: {
      name: 'Estrada & Floresta',
      stepMs: 360,
      drone: [NOTE.D3, NOTE.A3],
      droneVol: 0.05,
      melody: [
        NOTE.A4, 0, NOTE.G4, NOTE.F4, NOTE.E4, 0, NOTE.D4, 0,
        NOTE.F4, NOTE.G4, NOTE.A4, 0, NOTE.C5, NOTE.A4, NOTE.G4, 0,
        NOTE.F4, 0, NOTE.E4, NOTE.D4, NOTE.C4, 0, NOTE.D4, NOTE.E4,
        NOTE.F4, NOTE.E4, NOTE.D4, 0, 0, 0, NOTE.A4, 0
      ],
      bass: [
        NOTE.D3, 0, 0, NOTE.A2, NOTE.C3, 0, 0, NOTE.G2,
        NOTE.F2, 0, 0, NOTE.C3, NOTE.D3, 0, 0, 0
      ],
      inst: 'flute',
      drums: false
    },
    navio: {
      name: 'Navio em Alto-Mar',
      stepMs: 280,
      drone: [NOTE.A2, NOTE.E3],
      droneVol: 0.045,
      melody: [
        NOTE.A4, NOTE.C5, NOTE.B4, NOTE.A4, NOTE.G4, NOTE.E4,
        NOTE.A4, NOTE.B4, NOTE.C5, NOTE.D5, NOTE.C5, NOTE.B4,
        NOTE.A4, NOTE.G4, NOTE.E4, NOTE.G4, NOTE.A4, 0,
        NOTE.E4, NOTE.G4, NOTE.A4, NOTE.B4, NOTE.A4, 0
      ],
      bass: [
        NOTE.A2, 0, NOTE.E3, NOTE.G2, 0, NOTE.D3,
        NOTE.F2, 0, NOTE.C3, NOTE.E2, 0, NOTE.E3
      ],
      inst: 'lute',
      drums: 'soft'
    },
    deserto: {
      name: 'Deserto de Sal',
      stepMs: 340,
      drone: [NOTE.D3, NOTE.A3],
      droneVol: 0.055,
      melody: [
        NOTE.D4, NOTE.Eb4, NOTE.Fs4, NOTE.G4, NOTE.A4, 0, NOTE.G4, NOTE.Fs4,
        NOTE.Eb4, NOTE.D4, 0, NOTE.A4, NOTE.Bb4, NOTE.A4, NOTE.G4, NOTE.Fs4,
        NOTE.G4, NOTE.Fs4, NOTE.Eb4, NOTE.D4, 0, NOTE.Eb4, NOTE.D4, 0
      ],
      bass: [
        NOTE.D3, 0, 0, NOTE.A2, NOTE.Eb3, 0, 0, NOTE.D3,
        NOTE.D3, 0, NOTE.A2, 0, NOTE.D3, 0, 0, 0
      ],
      inst: 'lute',
      drums: 'soft'
    },
    masmorra: {
      name: 'Masmorra & Sombras',
      stepMs: 440,
      drone: [NOTE.D2, NOTE.A2],
      droneVol: 0.065,
      melody: [
        NOTE.D4, 0, 0, NOTE.F4, NOTE.E4, 0, 0, 0,
        NOTE.Bb3, 0, NOTE.A3, 0, 0, 0, NOTE.D4, 0,
        NOTE.F4, 0, NOTE.Eb4, 0, NOTE.D4, 0, 0, 0,
        NOTE.A3, 0, 0, NOTE.Bb3, NOTE.A3, 0, 0, 0
      ],
      bass: [
        NOTE.D2, 0, 0, 0, NOTE.Bb2, 0, 0, 0,
        NOTE.A2, 0, 0, 0, NOTE.D2, 0, 0, 0
      ],
      inst: 'chime',
      drums: false
    },
    combat: {
      name: 'Batalha!',
      stepMs: 215,
      drone: [NOTE.D2, NOTE.A2],
      droneVol: 0.06,
      melody: [
        NOTE.D4, NOTE.D4, NOTE.F4, NOTE.A4, NOTE.G4, NOTE.F4, NOTE.E4, NOTE.C4,
        NOTE.D4, NOTE.F4, NOTE.A4, NOTE.Bb4, NOTE.A4, NOTE.G4, NOTE.F4, NOTE.E4,
        NOTE.D4, NOTE.A4, NOTE.G4, NOTE.F4, NOTE.E4, NOTE.G4, NOTE.F4, NOTE.E4,
        NOTE.D4, NOTE.E4, NOTE.F4, NOTE.G4, NOTE.A4, 0, NOTE.E4, 0
      ],
      bass: [
        NOTE.D2, NOTE.D3, NOTE.D2, NOTE.A2, NOTE.Bb2, NOTE.Bb2, NOTE.C3, NOTE.C3,
        NOTE.D2, NOTE.D3, NOTE.F2, NOTE.A2, NOTE.G2, NOTE.G2, NOTE.A2, NOTE.A2
      ],
      inst: 'battle',
      drums: 'battle'
    },
    boss: {
      name: 'Batalha contra Guardião!',
      stepMs: 185,
      drone: [NOTE.E2, NOTE.B2],
      droneVol: 0.075,
      melody: [
        NOTE.E4, NOTE.E4, NOTE.G4, NOTE.B4, NOTE.C5, NOTE.B4, NOTE.A4, NOTE.G4,
        NOTE.Fs4, NOTE.A4, NOTE.B4, NOTE.D5, NOTE.C5, NOTE.B4, NOTE.A4, NOTE.Fs4,
        NOTE.E4, NOTE.B4, NOTE.C5, NOTE.B4, NOTE.G4, NOTE.A4, NOTE.G4, NOTE.Fs4,
        NOTE.E4, NOTE.G4, NOTE.B4, NOTE.E5, NOTE.D5, NOTE.C5, NOTE.B4, 0
      ],
      bass: [
        NOTE.E2, NOTE.E3, NOTE.E2, NOTE.B2, NOTE.C3, NOTE.C3, NOTE.D3, NOTE.D3,
        NOTE.E2, NOTE.E3, NOTE.G2, NOTE.B2, NOTE.A2, NOTE.A2, NOTE.B2, NOTE.B2
      ],
      inst: 'battle',
      drums: 'boss'
    },
    bard_ballad: {
      name: '🎵 Balada do Bardo (Alaúde Acústico)',
      stepMs: 420,
      drone: [],
      droneVol: 0,
      // Progressão medieval autêntica em Ré Menor / Dórico (Dm -> C -> Bb -> A -> Dm -> F -> C -> Dm)
      melody: [
        NOTE.A4, NOTE.F4, NOTE.D4, NOTE.A4,
        NOTE.G4, NOTE.E4, NOTE.C4, NOTE.G4,
        NOTE.F4, NOTE.D4, NOTE.Bb3, NOTE.F4,
        NOTE.E4, NOTE.G4, NOTE.A4, NOTE.E4,
        NOTE.D4, NOTE.F4, NOTE.A4, NOTE.C5,
        NOTE.Bb4, NOTE.A4, NOTE.G4, NOTE.F4,
        NOTE.E4, NOTE.G4, NOTE.F4, NOTE.E4,
        NOTE.D4, NOTE.A3, NOTE.D4, 0
      ],
      bass: [
        NOTE.D3, 0, NOTE.A2, 0,
        NOTE.C3, 0, NOTE.G2, 0,
        NOTE.Bb2, 0, NOTE.F2, 0,
        NOTE.A2, 0, NOTE.E2, 0,
        NOTE.D3, 0, NOTE.A2, 0,
        NOTE.F2, 0, NOTE.C3, 0,
        NOTE.C3, 0, NOTE.G2, 0,
        NOTE.D3, 0, NOTE.A2, 0
      ],
      // Acordes dedilhados (strum suave de 3 cordas a cada compasso de 4 tempos)
      chords: [
        [NOTE.D3, NOTE.A3, NOTE.F4],
        [NOTE.C3, NOTE.G3, NOTE.E4],
        [NOTE.Bb2, NOTE.F3, NOTE.D4],
        [NOTE.A2, NOTE.E3, NOTE.Cs4],
        [NOTE.D3, NOTE.A3, NOTE.F4],
        [NOTE.F3, NOTE.C4, NOTE.A4],
        [NOTE.C3, NOTE.G3, NOTE.E4],
        [NOTE.D3, NOTE.A3, NOTE.D4]
      ],
      inst: 'lute',
      drums: false
    }
  };

  let enabled = true;
  let volume = 0.35; // Volume confortável por padrão (35%)
  let ducked = false;
  let ctx = null;
  let masterGain = null;
  let droneNodes = [];
  let currentMood = null;
  let stepTimer = null;
  let stepIdx = 0;
  let unlocked = false;
  const luteBufferCache = new Map();

  // Síntese física Karplus-Strong: simula uma corda dedilhada real de alaúde/violão medieval em caixa de madeira!
  function getAcousticLuteBuffer(freq, durationSec) {
    if (!ctx || !freq) return null;
    const key = `${Math.round(freq * 10)}_${Math.round((durationSec || 1.6) * 10)}`;
    if (luteBufferCache.has(key)) return luteBufferCache.get(key);

    const sr = ctx.sampleRate;
    const length = Math.floor(sr * (durationSec || 1.6));
    const buffer = ctx.createBuffer(1, length, sr);
    const data = buffer.getChannelData(0);
    const period = Math.max(2, Math.round(sr / freq));

    // Excitação inicial macia (dedo na corda de tripa/nylon, filtrada para soar quente e sem chiado metálico)
    let prev = 0;
    for (let i = 0; i < period; i++) {
      const white = Math.random() * 2 - 1;
      prev = prev * 0.58 + white * 0.42;
      data[i] = prev * 0.9;
    }

    // Loop de ressonância e amortecimento natural da corda (evita índice -1 em i === period!)
    const decay = freq < 180 ? 0.9965 : 0.9938;
    for (let i = period; i < length; i++) {
      const a = data[i - period];
      const b = i > period ? data[i - period - 1] : data[0];
      data[i] = decay * 0.5 * (a + b);
    }

    // Fade-out suave nos últimos 80ms para zero estalo
    const fadeSamples = Math.min(length, Math.floor(sr * 0.08));
    for (let i = 0; i < fadeSamples; i++) {
      data[length - 1 - i] *= (i / fadeSamples);
    }

    luteBufferCache.set(key, buffer);
    return buffer;
  }

  function playLutePluck(freq, vol, delaySec, durationSec) {
    if (!ctx || !masterGain || !freq || !enabled || document.hidden) return;
    const buf = getAcousticLuteBuffer(freq, durationSec || 1.7);
    if (!buf) return;
    const startAt = ctx.currentTime + (delaySec || 0);
    try {
      const src = ctx.createBufferSource();
      src.buffer = buf;

      // Ressonância quente do corpo de madeira do alaúde (~320Hz) + corte suave de agudos
      const bodyEq = ctx.createBiquadFilter();
      bodyEq.type = 'peaking';
      bodyEq.frequency.setValueAtTime(320, startAt);
      bodyEq.Q.setValueAtTime(1.1, startAt);
      bodyEq.gain.setValueAtTime(4.5, startAt);

      const warmth = ctx.createBiquadFilter();
      warmth.type = 'lowpass';
      warmth.frequency.setValueAtTime(2400, startAt);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol || 0.24, startAt);

      src.connect(bodyEq);
      bodyEq.connect(warmth);
      warmth.connect(gain);
      gain.connect(masterGain);
      src.start(startAt);
    } catch (e) { /* noop */ }
  }

  function playLuteChordStrum(notes, vol) {
    if (!Array.isArray(notes)) return;
    notes.forEach((f, idx) => {
      // Dedilhado rápido (38ms entre cordas) imitando a mão do bardo deslizando nas cordas!
      playLutePluck(f, (vol || 0.16) * (idx === 0 ? 1.05 : 0.88), idx * 0.038, 1.9);
    });
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(PREF_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.enabled === 'boolean') enabled = parsed.enabled;
        if (typeof parsed.volume === 'number' && parsed.volume >= 0 && parsed.volume <= 1) {
          volume = parsed.volume;
        }
      }
    } catch (e) { /* noop */ }
  }

  function savePrefs() {
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify({ enabled, volume }));
    } catch (e) { /* noop */ }
  }

  function ensureAudioContext() {
    if (ctx) return ctx;
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.connect(ctx.destination);
    } catch (e) {
      return null;
    }
    return ctx;
  }

  function updateMasterGain(fadeSec) {
    if (!ctx || !masterGain) return;
    const duckFactor = currentMood === 'bard_ballad' ? 0.72 : 0.32;
    const target = enabled && !document.hidden
      ? Math.max(0.0001, volume * (ducked ? duckFactor : 1.0))
      : 0.0001;
    try {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.exponentialRampToValueAtTime(target, now + (fadeSec || 0.35));
    } catch (e) { /* noop */ }
  }

  function stopDrone() {
    if (!ctx) { droneNodes = []; return; }
    const now = ctx.currentTime;
    droneNodes.forEach(n => {
      try {
        n.gain.gain.cancelScheduledValues(now);
        n.gain.gain.setValueAtTime(Math.max(0.0001, n.gain.gain.value), now);
        n.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        n.osc.stop(now + 0.4);
      } catch (e) { /* noop */ }
    });
    droneNodes = [];
  }

  function startDrone(freqs, vol) {
    stopDrone();
    if (!ctx || !masterGain || !enabled || !freqs || !freqs.length) return;
    const now = ctx.currentTime;
    freqs.forEach((f, idx) => {
      try {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f, now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(360, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(vol || 0.045, now + 0.8);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        droneNodes.push({ osc, gain });
      } catch (e) { /* noop */ }
    });
  }

  function playNote(freq, durationSec, instType, vol) {
    if (!ctx || !masterGain || !freq || !enabled || document.hidden) return;
    if (instType === 'lute') {
      playLutePluck(freq, (vol || 0.14) * 2.1, 0, Math.max(1.3, durationSec * 2.4));
      return;
    }
    const now = ctx.currentTime;
    try {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      if (instType === 'lute') {
        osc.type = 'triangle';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1600, now);
        filter.frequency.exponentialRampToValueAtTime(420, now + durationSec);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
      } else if (instType === 'flute') {
        osc.type = 'sine';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 1.15);
      } else if (instType === 'chime') {
        osc.type = 'sine';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1200, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(vol * 0.85, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 1.6);
      } else if (instType === 'battle') {
        osc.type = 'sawtooth';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(980, now);
        filter.frequency.exponentialRampToValueAtTime(340, now + durationSec);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(vol * 0.72, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 0.95);
      } else {
        // Bass
        osc.type = 'triangle';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
      }

      osc.frequency.setValueAtTime(freq, now);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + durationSec * 1.7 + 0.05);
    } catch (e) { /* noop */ }
  }

  function playDrum(isAccent) {
    if (!ctx || !masterGain || !enabled || document.hidden) return;
    const now = ctx.currentTime;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isAccent ? 128 : 96, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.13);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(isAccent ? 0.24 : 0.14, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.18);
    } catch (e) { /* noop */ }
  }

  function stopLoop() {
    if (stepTimer) {
      clearInterval(stepTimer);
      stepTimer = null;
    }
    stopDrone();
  }

  function startLoopForMood(mood) {
    stopLoop();
    const theme = THEMES[mood] || THEMES.vila;
    if (!enabled || !unlocked) return;
    if (!ensureAudioContext()) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    updateMasterGain(0.45);
    startDrone(theme.drone, theme.droneVol);
    stepIdx = 0;

    stepTimer = setInterval(() => {
      if (!enabled || document.hidden || !ctx || ctx.state !== 'running') return;
      const mNote = theme.melody[stepIdx % theme.melody.length];
      const bNote = theme.bass[stepIdx % theme.bass.length];
      const dur = (theme.stepMs / 1000) * 1.15;

      if (theme.chords && theme.chords.length && stepIdx % 4 === 0) {
        const chordIdx = Math.floor(stepIdx / 4) % theme.chords.length;
        playLuteChordStrum(theme.chords[chordIdx], 0.20);
      }

      if (mNote) playNote(mNote, dur, theme.inst, currentMood === 'bard_ballad' ? 0.15 : 0.11);
      if (bNote) {
        if (theme.inst === 'lute') {
          playLutePluck(bNote, currentMood === 'bard_ballad' ? 0.22 : 0.16, 0, 1.8);
        } else {
          playNote(bNote, dur * 1.25, 'bass', 0.09);
        }
      }

      if (theme.drums === 'battle') {
        if (stepIdx % 4 === 0) playDrum(true);
        else if (stepIdx % 2 === 0) playDrum(false);
      } else if (theme.drums === 'boss') {
        if (stepIdx % 2 === 0) playDrum(stepIdx % 4 === 0);
        else if (stepIdx % 4 === 3) playDrum(false);
      } else if (theme.drums === 'soft') {
        if (stepIdx % 6 === 0) playDrum(false);
      }
      stepIdx += 1;
    }, theme.stepMs);
  }

  function mapStateToMood(gameState) {
    if (!gameState) return 'vila';
    if (gameState.mode === 'death' || gameState.mode === 'victory') {
      return 'bard_ballad';
    }
    const cards = (gameState.currentScene && Array.isArray(gameState.currentScene.cards)) ? gameState.currentScene.cards : [];
    if (cards.some(c => c.action && c.action.type === 'return_to_village_after_victory')) {
      return 'bard_ballad';
    }
    if (gameState.mode === 'combat' && gameState.combat) {
      return (gameState.combat.isBoss || (gameState.combat.monster && gameState.combat.monster.isBoss)) ? 'boss' : 'combat';
    }
    if (gameState.mode === 'village' || gameState.mode === 'ordinary' || gameState.mode === 'setup') {
      return 'vila';
    }
    let stageBiome = null;
    if (gameState.map && gameState.map.grid && gameState.map.playerPos) {
      const c = gameState.map.grid[gameState.map.playerPos.y] && gameState.map.grid[gameState.map.playerPos.y][gameState.map.playerPos.x];
      if (c && c.stageBiome) stageBiome = c.stageBiome;
    }
    const biome = stageBiome || (gameState.theme && gameState.theme.biome) || 'vila';
    if (biome === 'vila') return 'vila';
    if (biome === 'floresta' || biome === 'estrada') return 'floresta';
    if (biome === 'navio') return 'navio';
    if (biome === 'deserto') return 'deserto';
    return 'masmorra'; // caverna, pantano, cemiterio, torre, forte
  }

  function syncWithGameState(gameState) {
    const nextMood = mapStateToMood(gameState);
    if (nextMood === currentMood && stepTimer) return;
    currentMood = nextMood;
    if (enabled && unlocked) {
      startLoopForMood(currentMood);
    }
  }

  function unlockAndStart() {
    if (!unlocked) {
      unlocked = true;
      if (enabled) {
        ensureAudioContext();
        if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
        startLoopForMood(currentMood || 'vila');
      }
    } else if (ctx && ctx.state === 'suspended' && enabled) {
      ctx.resume().catch(() => {});
    }
  }

  function setEnabled(val) {
    enabled = !!val;
    savePrefs();
    if (enabled) {
      unlocked = true;
      ensureAudioContext();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      startLoopForMood(currentMood || 'vila');
    } else {
      updateMasterGain(0.25);
      setTimeout(() => {
        if (!enabled) stopLoop();
      }, 280);
    }
  }

  function setVolume(val) {
    volume = Math.max(0, Math.min(1, Number(val)));
    savePrefs();
    updateMasterGain(0.15);
  }

  function setDucked(isDucked) {
    ducked = !!isDucked;
    updateMasterGain(0.25);
  }

  function getStatus() {
    const t = THEMES[currentMood || 'vila'];
    return {
      enabled,
      volume,
      mood: currentMood || 'vila',
      trackName: t ? t.name : 'Taverna & Vila'
    };
  }

  loadPrefs();

  // Desbloqueia áudio no primeiro clique/toque/tecla do jogador (política dos navegadores)
  ['pointerdown', 'keydown'].forEach(ev => {
    document.addEventListener(ev, unlockAndStart, { passive: true });
  });

  // Pausa suavemente se o jogador trocar de aba/app no celular
  document.addEventListener('visibilitychange', () => {
    updateMasterGain(0.2);
  });

  global.MusicEngine = {
    syncWithGameState,
    setEnabled,
    setVolume,
    setDucked,
    getStatus,
    unlockAndStart
  };
})(window);
