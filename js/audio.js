/* ==========================================================================
   STARSHIP TROOPERS — Upgraded Web Audio Engine (Multi-Track BGM + Layered SFX)
   Lookahead sample-accurate scheduler, reverb delay bus, dynamics compressor
   ========================================================================== */
(function (global) {
  'use strict';

  let ctx = null;
  let masterGain = null;
  let bgmGain = null;
  let sfxGain = null;
  let reverbSend = null;
  let noiseBuffer = null;

  let enabled = true;
  let bgmVolume = 0.55;
  let sfxVolume = 0.80;
  let bgmMode = 'none'; // none | menu | battle
  let climaxMode = false;

  // Lookahead scheduler state
  let schedulerTimer = null;
  let nextNoteTime = 0;
  let currentStep = 0;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();

      masterGain = ctx.createGain();
      bgmGain = ctx.createGain();
      sfxGain = ctx.createGain();

      // Master Dynamics Compressor prevents clipping during heavy combat explosions
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-16, ctx.currentTime);
      comp.knee.setValueAtTime(14, ctx.currentTime);
      comp.ratio.setValueAtTime(4.5, ctx.currentTime);
      comp.attack.setValueAtTime(0.006, ctx.currentTime);
      comp.release.setValueAtTime(0.20, ctx.currentTime);

      // Lightweight stereo-like feedback delay reverb for cinematic space & brass depth
      reverbSend = ctx.createGain();
      reverbSend.gain.value = 0.24;
      const delay = ctx.createDelay(0.6);
      delay.delayTime.value = 0.19;
      const fb = ctx.createGain();
      fb.gain.value = 0.32;
      const damp = ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 2200;

      reverbSend.connect(delay);
      delay.connect(damp);
      damp.connect(fb);
      fb.connect(delay);
      damp.connect(masterGain);

      bgmGain.connect(masterGain);
      bgmGain.connect(reverbSend);
      sfxGain.connect(masterGain);

      masterGain.connect(comp);
      comp.connect(ctx.destination);

      // Reusable 1.6s white noise buffer
      const len = Math.floor(ctx.sampleRate * 1.6);
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const out = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) out[i] = Math.random() * 2 - 1;

      applyGains();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function applyGains() {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    masterGain.gain.setTargetAtTime(enabled ? 1.0 : 0.0, now, 0.018);
    bgmGain.gain.setTargetAtTime(bgmVolume * 0.36, now, 0.03);
    sfxGain.gain.setTargetAtTime(sfxVolume * 0.72, now, 0.02);
  }

  function setEnabled(on) {
    enabled = !!on;
    applyGains();
    if (!enabled) {
      stopBGM(false);
    } else if (bgmMode !== 'none') {
      startBGM(bgmMode);
    }
  }

  function isEnabled() { return enabled; }

  function setVolumes(bgm, sfx) {
    if (typeof bgm === 'number') bgmVolume = Math.max(0, Math.min(1, bgm));
    if (typeof sfx === 'number') sfxVolume = Math.max(0, Math.min(1, sfx));
    applyGains();
  }

  function setClimax(active) {
    climaxMode = !!active;
  }

  function unlock() {
    ensureContext();
    if (enabled && bgmMode !== 'none' && !schedulerTimer) {
      startBGM(bgmMode);
    }
  }

  // =========================================================================
  // LOW-LEVEL SYNTHESIS PRIMITIVES (Sample-Accurate Scheduling)
  // =========================================================================
  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function toneAt(time, type, f1, f2, dur, vol, dest, filterFreq) {
    const c = ctx;
    if (!c) return;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, f1), time);
    if (f2 !== f1) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), time + dur);
    }
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + Math.min(0.015, dur * 0.15));
    g.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    if (filterFreq) {
      const flt = c.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(filterFreq, time);
      osc.connect(flt);
      flt.connect(g);
    } else {
      osc.connect(g);
    }
    g.connect(dest || sfxGain);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  function noiseAt(time, dur, freqStart, freqEnd, filterType, vol, dest, qVal) {
    const c = ctx;
    if (!c || !noiseBuffer) return;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const flt = c.createBiquadFilter();
    flt.type = filterType || 'bandpass';
    if (qVal) flt.Q.setValueAtTime(qVal, time);
    flt.frequency.setValueAtTime(Math.max(40, freqStart), time);
    if (freqEnd && freqEnd !== freqStart) {
      flt.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), time + dur);
    }
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + Math.min(0.01, dur * 0.15));
    g.gain.exponentialRampToValueAtTime(0.0008, time + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(dest || sfxGain);
    src.start(time);
    src.stop(time + dur + 0.03);
  }

  // ---- Orchestral / Arcade BGM Instruments ----
  function playBrass(time, midi, dur, vol) {
    const f = midiToFreq(midi);
    const c = ctx;
    const flt = c.createBiquadFilter();
    flt.type = 'lowpass';
    flt.Q.value = 2.2;
    flt.frequency.setValueAtTime(520, time);
    flt.frequency.exponentialRampToValueAtTime(2800, time + Math.min(0.07, dur * 0.3));
    flt.frequency.exponentialRampToValueAtTime(1250, time + dur);

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.025);
    g.gain.setValueAtTime(vol * 0.85, time + dur * 0.72);
    g.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    // Dual detuned sawtooth oscillators for fat anime brass section
    [-6, 6].forEach(det => {
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, time);
      o.detune.setValueAtTime(det, time);
      o.connect(flt);
      o.start(time);
      o.stop(time + dur + 0.03);
    });
    flt.connect(g);
    g.connect(bgmGain);
  }

  function playPadChord(time, midis, dur, vol) {
    const c = ctx;
    const flt = c.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(950, time);
    flt.frequency.linearRampToValueAtTime(1400, time + dur * 0.5);
    flt.frequency.linearRampToValueAtTime(750, time + dur);

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + dur * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    midis.forEach(m => {
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(midiToFreq(m), time);
      o.connect(flt);
      o.start(time);
      o.stop(time + dur + 0.04);
    });
    flt.connect(g);
    g.connect(bgmGain);
  }

  function playBass(time, midi, dur, vol) {
    const f = midiToFreq(midi);
    toneAt(time, 'sawtooth', f, f, dur, vol * 0.75, bgmGain, 620);
    toneAt(time, 'sine', f * 0.5, f * 0.5, dur, vol * 0.85, bgmGain);
  }

  function playKick(time, vol) {
    toneAt(time, 'sine', 148, 38, 0.13, vol, bgmGain);
    noiseAt(time, 0.025, 1200, 400, 'lowpass', vol * 0.25, bgmGain);
  }

  function playSnare(time, vol) {
    toneAt(time, 'triangle', 210, 115, 0.08, vol * 0.55, bgmGain);
    noiseAt(time, 0.11, 2400, 1100, 'bandpass', vol * 0.75, bgmGain, 1.2);
  }

  function playHat(time, vol, open) {
    noiseAt(time, open ? 0.12 : 0.038, 7600, 5200, 'highpass', vol, bgmGain);
  }

  function playTimpani(time, midi, vol) {
    const f = midiToFreq(midi);
    toneAt(time, 'sine', f * 1.18, f, 0.34, vol, bgmGain);
    toneAt(time, 'triangle', f, f * 0.96, 0.26, vol * 0.45, bgmGain, 420);
  }

  // =========================================================================
  // MULTI-TRACK ZEON BGM COMPOSITIONS (D-Minor Heroic Military Theme)
  // =========================================================================

  // Menu / Hangar Theme (32 steps @ 8th notes, ~94 BPM)
  const MENU_CHORDS = [
    [50, 53, 57], // Dm
    [46, 50, 53], // Bb
    [48, 52, 55], // C
    [45, 48, 52]  // Am
  ];
  const MENU_BASS = [
    38, 0, 38, 0, 38, 0, 45, 38,
    34, 0, 34, 0, 34, 0, 41, 34,
    36, 0, 36, 0, 36, 0, 43, 36,
    33, 0, 33, 0, 40, 0, 37, 33
  ];
  const MENU_BRASS = [
    62, 0, 0, 65, 64, 0, 62, 0,
    58, 0, 0, 62, 60, 0, 57, 0,
    60, 0, 0, 64, 67, 0, 65, 64,
    62, 0, 60, 0, 57, 0, 0, 0
  ];

  // Battle Theme (64 steps @ 16th notes, ~144 BPM — Full A + B Section!)
  const BATTLE_CHORDS = [
    [50, 53, 57], // Bar 1: Dm
    [46, 50, 53], // Bar 2: Bb
    [48, 52, 55], // Bar 3: C
    [50, 53, 57], // Bar 4: Dm
    [53, 57, 60], // Bar 5: F
    [48, 52, 55], // Bar 6: C
    [43, 46, 50], // Bar 7: Gm
    [45, 49, 52]  // Bar 8: A7 (Dramatic turnaround!)
  ];
  const BATTLE_BASS_ROOTS = [38, 34, 36, 38, 41, 36, 31, 33];
  const BATTLE_MELODY = [
    // Section A (Bars 1-4)
    62, 0, 65, 0, 69, 0, 67, 65,  62, 0, 65, 0, 64, 0, 0, 0,
    65, 0, 69, 0, 70, 0, 69, 65,  67, 0, 64, 0, 62, 0, 0, 0,
    // Section B (Bars 5-8 — soaring heroic battle climax)
    69, 0, 72, 0, 74, 0, 72, 69,  67, 0, 72, 0, 70, 69, 67, 0,
    67, 0, 70, 0, 74, 0, 72, 70,  69, 0, 67, 65, 64, 0, 61, 0
  ];
  const BATTLE_ARP = [0, 7, 12, 7];

  function scheduleStep(step, time) {
    if (bgmMode === 'menu') {
      const idx = step % 32;
      const bar = Math.floor(idx / 8);
      if (idx % 8 === 0) {
        playPadChord(time, MENU_CHORDS[bar], 2.4, 0.14);
        playTimpani(time, MENU_CHORDS[bar][0] - 12, 0.28);
      }
      if (idx % 8 === 6) {
        playTimpani(time, MENU_CHORDS[bar][0] - 12, 0.18);
      }
      const b = MENU_BASS[idx];
      if (b > 0) playBass(time, b, 0.28, 0.16);
      const lead = MENU_BRASS[idx];
      if (lead > 0) playBrass(time, lead, 0.44, 0.15);
      // Subtle hangar sonar ping every 16 steps
      if (idx === 4 || idx === 20) {
        toneAt(time, 'sine', 1320, 1320, 0.18, 0.04, bgmGain);
      }
    } else if (bgmMode === 'battle') {
      const idx = step % 64;
      const bar = Math.floor(idx / 8);
      const beatStep = idx % 8;
      const root = BATTLE_BASS_ROOTS[bar];

      // Pad chord on downbeat of each bar
      if (beatStep === 0) {
        playPadChord(time, BATTLE_CHORDS[bar], 1.15, climaxMode ? 0.15 : 0.11);
      }

      // Galloping 8th/16th bassline (classic Gundam VS energy!)
      const bassOct = (beatStep % 2 === 1) ? 12 : 0;
      if (beatStep !== 3) {
        playBass(time, root + bassOct, 0.13, 0.22);
      }

      // High tech arpeggio shimmer
      const arpNote = root + 24 + BATTLE_ARP[idx % 4];
      toneAt(time, 'triangle', midiToFreq(arpNote), midiToFreq(arpNote), 0.09, climaxMode ? 0.08 : 0.05, bgmGain);

      // Brass Lead Melody
      const mel = BATTLE_MELODY[idx];
      if (mel > 0) {
        const dur = (BATTLE_MELODY[(idx + 1) % 64] === 0) ? 0.26 : 0.13;
        playBrass(time, mel, dur, climaxMode ? 0.22 : 0.18);
        if (climaxMode) {
          // Octaved lead intensity during Awakening / Low Cost!
          toneAt(time, 'sawtooth', midiToFreq(mel + 12), midiToFreq(mel + 12), dur, 0.07, bgmGain, 3200);
        }
      }

      // Driving Drums (Kick / Snare / Hi-Hat)
      if (beatStep === 0 || beatStep === 3 || (climaxMode && beatStep === 6)) {
        playKick(time, 0.34);
      }
      if (beatStep === 2 || beatStep === 6) {
        playSnare(time, 0.26);
      }
      playHat(time, beatStep % 2 === 0 ? 0.08 : 0.05, beatStep === 7);
    }
  }

  function schedulerTick() {
    if (!enabled || !ctx || ctx.state !== 'running' || bgmMode === 'none') return;
    const stepDur = bgmMode === 'battle'
      ? (climaxMode ? 0.132 : 0.152) // ~148-165 BPM intense groove
      : 0.31;                        // ~96 BPM stately Zeon hangar march

    while (nextNoteTime < ctx.currentTime + 0.14) {
      scheduleStep(currentStep, nextNoteTime);
      nextNoteTime += stepDur;
      currentStep++;
    }
  }

  function startBGM(mode) {
    bgmMode = mode;
    if (schedulerTimer) {
      clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
    if (!enabled || mode === 'none') return;
    const c = ensureContext();
    if (!c) return;
    currentStep = 0;
    nextNoteTime = c.currentTime + 0.06;
    schedulerTimer = setInterval(schedulerTick, 35);
  }

  function stopBGM(clearMode) {
    if (schedulerTimer) {
      clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
    if (clearMode !== false) {
      bgmMode = 'none';
      climaxMode = false;
    }
  }

  // =========================================================================
  // LAYERED PROCEDURAL MECHA SOUND EFFECTS
  // =========================================================================
  const SFX = {
    // Iconic Zeon Mono-Eye activation ("Bwooo-PING!")
    monoEye() {
      const t = ctx.currentTime;
      toneAt(t, 'sine', 165, 980, 0.17, 0.34, sfxGain);
      toneAt(t + 0.08, 'triangle', 980, 660, 0.26, 0.26, sfxGain);
      toneAt(t + 0.09, 'sine', 1960, 1320, 0.22, 0.14, reverbSend);
    },
    click() {
      const t = ctx.currentTime;
      toneAt(t, 'triangle', 760, 1080, 0.045, 0.16, sfxGain);
    },
    cancel() {
      const t = ctx.currentTime;
      toneAt(t, 'sawtooth', 440, 210, 0.08, 0.14, sfxGain, 1200);
    },
    lockSwitch() {
      const t = ctx.currentTime;
      toneAt(t, 'sine', 1150, 1680, 0.055, 0.22, sfxGain);
      toneAt(t + 0.035, 'triangle', 1680, 1980, 0.045, 0.12, sfxGain);
    },
    machineGun() {
      const t = ctx.currentTime;
      const jitter = 0.92 + Math.random() * 0.16;
      noiseAt(t, 0.065, 1650 * jitter, 420, 'bandpass', 0.34, sfxGain, 1.4);
      toneAt(t, 'sawtooth', 210 * jitter, 68, 0.058, 0.24, sfxGain, 900);
    },
    bazooka() {
      const t = ctx.currentTime;
      toneAt(t, 'sine', 165, 36, 0.26, 0.52, sfxGain);
      noiseAt(t, 0.32, 680, 180, 'lowpass', 0.52, sfxGain);
      noiseAt(t + 0.02, 0.22, 2200, 900, 'bandpass', 0.20, reverbSend);
    },
    beam() {
      const t = ctx.currentTime;
      const j = 0.96 + Math.random() * 0.08;
      toneAt(t, 'sawtooth', 1650 * j, 260, 0.24, 0.32, sfxGain, 3800);
      toneAt(t, 'sine', 2450 * j, 540, 0.20, 0.24, reverbSend);
      toneAt(t, 'triangle', 220, 75, 0.10, 0.18, sfxGain);
    },
    megaBeam() {
      const t = ctx.currentTime;
      toneAt(t, 'sawtooth', 1120, 115, 0.56, 0.44, sfxGain, 4200);
      toneAt(t, 'square', 560, 82, 0.52, 0.30, reverbSend, 2600);
      toneAt(t, 'sine', 160, 38, 0.48, 0.42, sfxGain);
      noiseAt(t, 0.46, 2600, 480, 'bandpass', 0.34, sfxGain);
    },
    missile() {
      const t = ctx.currentTime;
      noiseAt(t, 0.22, 3200, 1200, 'highpass', 0.24, sfxGain);
      toneAt(t, 'triangle', 480, 1380, 0.16, 0.18, sfxGain);
    },
    meleeSwing() {
      const t = ctx.currentTime;
      toneAt(t, 'sawtooth', 640, 165, 0.17, 0.26, sfxGain, 2400);
      noiseAt(t, 0.15, 2200, 620, 'bandpass', 0.28, sfxGain, 2.0);
    },
    meleeHit() {
      const t = ctx.currentTime;
      toneAt(t, 'square', 280, 58, 0.18, 0.44, sfxGain, 1500);
      toneAt(t, 'sine', 140, 38, 0.20, 0.48, sfxGain);
      noiseAt(t, 0.18, 1600, 320, 'lowpass', 0.52, sfxGain);
    },
    hit() {
      const t = ctx.currentTime;
      noiseAt(t, 0.13, 1350, 360, 'bandpass', 0.34, sfxGain);
      toneAt(t, 'triangle', 340, 95, 0.10, 0.26, sfxGain);
    },
    guard() {
      const t = ctx.currentTime;
      toneAt(t, 'triangle', 1040, 1680, 0.13, 0.32, sfxGain);
      toneAt(t, 'sine', 2080, 1420, 0.16, 0.18, reverbSend);
      noiseAt(t, 0.09, 3200, 1600, 'highpass', 0.22, sfxGain);
    },
    justGuard() {
      const t = ctx.currentTime;
      toneAt(t, 'sine', 1320, 2640, 0.18, 0.36, sfxGain);
      toneAt(t + 0.04, 'triangle', 1980, 3120, 0.24, 0.28, reverbSend);
      toneAt(t, 'sawtooth', 440, 880, 0.14, 0.22, sfxGain, 2600);
    },
    rainbowStep() {
      const t = ctx.currentTime;
      noiseAt(t, 0.15, 3400, 1100, 'highpass', 0.34, sfxGain);
      toneAt(t, 'sine', 520, 1280, 0.13, 0.24, reverbSend);
    },
    sniperBeam() {
      const t = ctx.currentTime;
      toneAt(t, 'sawtooth', 2600, 220, 0.36, 0.40, sfxGain, 5200);
      toneAt(t, 'sine', 3400, 620, 0.32, 0.28, reverbSend);
      toneAt(t, 'sine', 190, 42, 0.28, 0.38, sfxGain);
    },
    koFinish() {
      const t = ctx.currentTime;
      toneAt(t, 'sine', 140, 22, 1.15, 0.72, sfxGain);
      toneAt(t + 0.08, 'sawtooth', 110, 26, 0.95, 0.42, reverbSend, 420);
      noiseAt(t, 1.1, 680, 75, 'lowpass', 0.75, sfxGain);
    },
    medalUnlock() {
      const t = ctx.currentTime;
      [69, 73, 76, 81].forEach((m, i) => {
        toneAt(t + i * 0.08, 'triangle', midiToFreq(m), midiToFreq(m), 0.35, 0.24, reverbSend);
      });
    },
    boost() {
      const t = ctx.currentTime;
      noiseAt(t, 0.22, 650, 1450, 'bandpass', 0.28, sfxGain, 1.5);
      toneAt(t, 'sine', 120, 290, 0.15, 0.18, sfxGain);
    },
    step() {
      const t = ctx.currentTime;
      noiseAt(t, 0.13, 2600, 950, 'highpass', 0.32, sfxGain);
      toneAt(t, 'triangle', 420, 860, 0.09, 0.20, sfxGain);
    },
    explosion() {
      const t = ctx.currentTime;
      toneAt(t, 'sine', 125, 24, 0.68, 0.65, sfxGain);
      toneAt(t, 'sawtooth', 95, 28, 0.52, 0.38, sfxGain, 320);
      noiseAt(t, 0.78, 520, 90, 'lowpass', 0.72, sfxGain);
      noiseAt(t + 0.04, 0.55, 1400, 280, 'bandpass', 0.28, reverbSend);
    },
    warning() {
      const t = ctx.currentTime;
      toneAt(t, 'square', 980, 980, 0.07, 0.18, sfxGain, 2400);
      toneAt(t + 0.11, 'square', 980, 980, 0.07, 0.18, sfxGain, 2400);
    },
    overheat() {
      const t = ctx.currentTime;
      toneAt(t, 'sawtooth', 360, 140, 0.22, 0.26, sfxGain, 1000);
      noiseAt(t, 0.24, 1800, 500, 'bandpass', 0.20, sfxGain);
    },
    awaken() {
      const t = ctx.currentTime;
      toneAt(t, 'sawtooth', 260, 1040, 0.45, 0.34, sfxGain, 3200);
      toneAt(t + 0.09, 'triangle', 520, 1560, 0.42, 0.28, reverbSend);
      toneAt(t, 'sine', 130, 520, 0.38, 0.30, sfxGain);
    },
    victory() {
      const t = ctx.currentTime;
      const fanfare = [62, 66, 69, 74];
      fanfare.forEach((m, i) => {
        playBrass(t + i * 0.13, m, i === 3 ? 0.85 : 0.22, 0.28);
      });
      playPadChord(t + 0.39, [62, 66, 69, 74], 1.1, 0.18);
    },
    defeat() {
      const t = ctx.currentTime;
      const notes = [62, 60, 58, 57];
      notes.forEach((m, i) => {
        playBrass(t + i * 0.18, m, i === 3 ? 0.9 : 0.26, 0.24);
      });
    }
  };

  global.AudioSys = {
    unlock,
    setEnabled,
    isEnabled,
    setVolumes,
    setClimax,
    startBGM,
    stopBGM,
    play: function (name) {
      if (!enabled || !SFX[name]) return;
      const c = ensureContext();
      if (!c) return;
      SFX[name]();
    }
  };
})(window);
