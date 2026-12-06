window.app = window.app || {};

// Original background music, synthesized live with the Web Audio API: no audio files and no samples.
// Three variants of the same idea (hip-hop meets rap-rock, action-cartoon energy) can be chosen with
// ?music=1, ?music=2 or ?music=3 (default 1). Every pattern below was written for this site.
//   1 Rap-rock:        100 BPM, E minor, palm-muted guitar chug and riff, scratches, brass, sidechained bass.
//   2 Boom-bap heavy:   94 BPM, D minor, dusty swung drums, sub-bass slides, scratch fills, guitar in the second half.
//   3 Action trailer:  108 BPM, A minor, driving drums with toms, staccato riff, risers and impacts.
// Each plays a 2-bar build-in once, then a 16-bar loop with a fill every 8 bars.
((app, dictionary) => {
  const STEPS_PER_BAR = 16;
  const LOOP_BARS = 16;
  const BUILD_IN_BARS = 2;
  const FILL_EVERY_BARS = 8;
  const LOOK_AHEAD_SECONDS = 0.14;
  const TICK_MILLISECONDS = 25;
  const START_DELAY_SECONDS = 0.1;

  const MASTER_LEVEL = 10 ** (-14 / 20);
  const SILENT = 0.0001;
  const FADE_IN_SECONDS = 1.5;
  const FADE_OUT_SECONDS = 0.25;
  const LOW_PASS_HERTZ = 6000;
  const DUCK_LEVEL = 0.3;
  const DUCK_SECONDS = 0.18;

  const GUITAR_DRIVE = 60;
  const CURVE_SAMPLES = 1024;
  const KICK_DRIVE = 4;
  const REVERB_SECONDS = 0.45;
  const SNARE_REVERB_SEND = 0.22;
  const CRACKLE_SECONDS = 3;

  const midiToHertz = (note) => 440 * 2 ** ((note - 69) / 12);
  // A pattern is a string of 16 steps: x is a full hit, o a soft one, . a rest.
  const level = (pattern, step) => (pattern[step] === 'x' ? 1 : pattern[step] === 'o' ? 0.5 : 0);

  // One entry per variant: tempo, swing and the roots of the 16 loop bars (MIDI numbers).
  const VARIANTS = {
    1: { bpm: 100, swing: 0.08, roots: [40, 40, 43, 38, 40, 40, 45, 47, 40, 40, 43, 38, 36, 38, 40, 40] },
    2: { bpm: 94, swing: 0.2, roots: [38, 38, 34, 36, 38, 38, 31, 33, 38, 41, 34, 36, 31, 34, 33, 33] },
    3: { bpm: 108, swing: 0.04, roots: [45, 45, 41, 43, 45, 45, 41, 40, 45, 45, 41, 43, 41, 43, 45, 45] },
  };

  let context = null;
  let noise = null;
  let crackle = null;
  let impulse = null;
  let curve = null;
  let run = null;
  let stopTimer = 0;
  let cleanup = null;
  let on = false;

  const fill = (buffer, sample) => {
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = sample(i, data.length);
    return buffer;
  };

  const shaperCurve = (drive) => {
    const result = new Float32Array(CURVE_SAMPLES);
    for (let i = 0; i < CURVE_SAMPLES; i += 1) {
      const x = (i / (CURVE_SAMPLES - 1)) * 2 - 1;
      result[i] = ((1 + drive) * x) / (1 + drive * Math.abs(x));
    }
    return result;
  };

  const makeBuffers = () => {
    const rate = context.sampleRate;
    noise = fill(context.createBuffer(1, rate, rate), () => Math.random() * 2 - 1);
    crackle = fill(context.createBuffer(1, rate * CRACKLE_SECONDS, rate), () => (Math.random() < 0.0006
      ? (Math.random() * 2 - 1) * (0.3 + Math.random() * 0.7)
      : (Math.random() * 2 - 1) * 0.01));
    impulse = fill(context.createBuffer(1, Math.floor(rate * REVERB_SECONDS), rate), (i, length) => (Math.random() * 2 - 1) * (1 - i / length) ** 3);
    curve = { guitar: shaperCurve(GUITAR_DRIVE), kick: shaperCurve(KICK_DRIVE) };
  };

  const chain = (...nodes) => {
    nodes.reduce((from, to) => { from.connect(to); return to; });
  };

  const envelope = (time, peak, attack, release) => {
    const gain = context.createGain();
    gain.gain.setValueAtTime(SILENT, time);
    gain.gain.linearRampToValueAtTime(peak, time + attack);
    gain.gain.exponentialRampToValueAtTime(SILENT, time + attack + release);
    return gain;
  };

  const filter = (type, frequency, q = 0.7) => {
    const node = context.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    node.Q.value = q;
    return node;
  };

  const tone = (type, hertz, time, length) => {
    const oscillator = context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(hertz, time);
    oscillator.start(time);
    oscillator.stop(time + length);
    return oscillator;
  };

  const hiss = (time, length) => {
    const source = context.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    source.start(time, Math.random() * 0.5);
    source.stop(time + length);
    return source;
  };

  const shaper = (kind) => {
    const node = context.createWaveShaper();
    node.curve = curve[kind];
    node.oversample = '4x';
    return node;
  };

  // ---- drums ----
  const kick = (time, force = 1) => {
    const body = tone('sine', 140, time, 0.3);
    body.frequency.exponentialRampToValueAtTime(42, time + 0.13);
    // Layered and saturated: a distorted body, a clean sub and a short click.
    const saturated = shaper('kick');
    chain(body, envelope(time, 0.8 * force, 0.003, 0.22), saturated, run.bus);
    const sub = tone('sine', 52, time, 0.3);
    chain(sub, envelope(time, 0.45 * force, 0.004, 0.26), run.bus);
    chain(hiss(time, 0.02), filter('lowpass', 3500), envelope(time, 0.2 * force, 0.001, 0.012), run.bus);
    run.duck(time);
  };

  const snare = (time, force = 1, send = SNARE_REVERB_SEND) => {
    const out = envelope(time, 0.5 * force, 0.002, 0.15);
    chain(hiss(time, 0.22), filter('bandpass', 1900, 0.8), out, run.bus);
    const room = context.createGain();
    room.gain.value = send;
    out.connect(room);
    room.connect(run.room);
    const body = tone('triangle', 200, time, 0.14);
    body.frequency.exponentialRampToValueAtTime(130, time + 0.08);
    chain(body, envelope(time, 0.32 * force, 0.002, 0.1), run.bus);
  };

  // Three quick noise bursts, a hand clap.
  const clap = (time, force = 1) => {
    [0, 0.012, 0.026].forEach((offset) => {
      chain(hiss(time + offset, 0.09), filter('bandpass', 1300, 1.2), envelope(time + offset, 0.3 * force, 0.001, 0.07), run.bus);
    });
  };

  const hat = (time, force, open) => {
    const release = open ? 0.22 : 0.045;
    chain(hiss(time, release + 0.02), filter('highpass', 7000), envelope(time, 0.2 * force, 0.001, release), run.bus);
  };

  const tom = (time, hertz, force = 1) => {
    const body = tone('sine', hertz, time, 0.32);
    body.frequency.exponentialRampToValueAtTime(hertz * 0.6, time + 0.22);
    chain(body, envelope(time, 0.55 * force, 0.003, 0.26), run.bus);
  };

  // ---- bass ----
  // A saw filtered low over a sine. With a glide the pitch slides from the previous note.
  const bass = (time, note, length, glideFrom = null) => {
    const hertz = midiToHertz(note);
    const saw = tone('sawtooth', glideFrom === null ? hertz : midiToHertz(glideFrom), time, length + 0.05);
    const sub = tone('sine', glideFrom === null ? hertz : midiToHertz(glideFrom), time, length + 0.05);
    if (glideFrom !== null) {
      saw.frequency.exponentialRampToValueAtTime(hertz, time + 0.09);
      sub.frequency.exponentialRampToValueAtTime(hertz, time + 0.09);
    }
    chain(saw, filter('lowpass', 520), envelope(time, 0.2, 0.01, length), run.bass);
    chain(sub, envelope(time, 0.3, 0.01, length), run.bass);
  };

  // ---- guitar ----
  // Notes feed one shared amplifier: a waveshaper, a cabinet-like low-pass and a high-pass.
  const power = (time, root, length, force) => {
    const out = envelope(time, 0.12 * force, 0.005, length);
    out.connect(run.guitar);
    [0, 7, 12].forEach((interval, index) => {
      const oscillator = tone(index === 2 ? 'square' : 'sawtooth', midiToHertz(root + 12 + interval), time, length + 0.05);
      oscillator.detune.value = index === 1 ? 7 : -6;
      oscillator.connect(out);
    });
  };

  // ---- brass, scratches, risers and impacts ----
  const brass = (time, root, force, length = 0.55) => {
    const swell = filter('lowpass', 500, 1.2);
    swell.frequency.setValueAtTime(500, time);
    swell.frequency.exponentialRampToValueAtTime(2600, time + 0.07);
    swell.frequency.exponentialRampToValueAtTime(700, time + length);
    chain(swell, envelope(time, 0.13 * force, 0.03, length), run.bus);
    [0, 7, 12, 15].forEach((interval) => {
      [-9, 9].forEach((detune) => {
        const oscillator = tone('sawtooth', midiToHertz(root + 24 + interval), time, length + 0.05);
        oscillator.detune.value = detune;
        oscillator.connect(swell);
      });
    });
  };

  // A turntable scratch: a saw sweeping up and down through a narrow band-pass in quick strokes.
  const scratch = (time, length, strokes = 5) => {
    const oscillator = tone('sawtooth', 240, time, length + 0.05);
    const gain = context.createGain();
    gain.gain.setValueAtTime(SILENT, time);
    const stroke = length / strokes;
    for (let i = 0; i < strokes; i += 1) {
      const start = time + i * stroke;
      const rising = i % 2 === 0;
      oscillator.frequency.setValueAtTime(rising ? 220 : 1500, start);
      oscillator.frequency.exponentialRampToValueAtTime(rising ? 1500 : 220, start + stroke * 0.9);
      gain.gain.setValueAtTime(SILENT, start);
      gain.gain.linearRampToValueAtTime(0.2, start + stroke * 0.15);
      gain.gain.linearRampToValueAtTime(SILENT, start + stroke * 0.95);
    }
    chain(oscillator, filter('bandpass', 1800, 4), gain, run.bus);
  };

  const riser = (time, length) => {
    const band = filter('bandpass', 300, 1.5);
    band.frequency.setValueAtTime(300, time);
    band.frequency.exponentialRampToValueAtTime(6000, time + length);
    const gain = context.createGain();
    gain.gain.setValueAtTime(SILENT, time);
    gain.gain.linearRampToValueAtTime(0.28, time + length);
    chain(hiss(time, length), band, gain, run.bus);
  };

  const impact = (time) => {
    const body = tone('sine', 80, time, 1);
    body.frequency.exponentialRampToValueAtTime(32, time + 0.8);
    chain(body, envelope(time, 0.7, 0.004, 0.8), run.bus);
    chain(hiss(time, 0.7), filter('lowpass', 1800), envelope(time, 0.25, 0.002, 0.6), run.bus);
  };

  // ---- build-in: two bars played once before the loop ----
  const buildIn = (bar, step, time, root, stepSeconds) => {
    if (bar === 0) {
      if (step === 0) riser(time, 2 * STEPS_PER_BAR * stepSeconds);
      if (step % 8 === 0) kick(time, 0.8);
      if (step % 2 === 0) hat(time, step % 4 === 0 ? 0.6 : 0.4, false);
      if (step % 4 === 0) bass(time, root, stepSeconds * 3);
    } else {
      if (step % 4 === 0) kick(time, 0.9);
      if (step >= 8) snare(time, 0.4 + (step - 8) * 0.08);
      if (step % 2 === 0) hat(time, 0.5, false);
      if (step === 12) scratch(time, stepSeconds * 4);
    }
  };

  // ---- variant 1: rap-rock ----
  const KICK_1 = ['x..o..x...x.o...', 'x....ox...x..o..', 'x..o..x...x.o...', 'x..x..x.o.x..x.o'];
  const BASS_1 = [[0, 0, 2], [3, 0, 1], [6, 12, 1], [8, 0, 2], [10, 7, 1], [12, 0, 2], [14, 12, 1]];
  const RIFF_1 = [[[6, 3], [10, 5], [14, 7]], [[3, 7], [7, 5], [11, 3], [14, 0]]];

  const playRapRock = (bar, step, time, root, stepSeconds) => {
    const type = bar % 4;
    const filling = bar % FILL_EVERY_BARS === FILL_EVERY_BARS - 1;
    const kicks = level(KICK_1[type], step);
    if (kicks && !(filling && step >= 12)) kick(time, kicks);
    if ((step === 4 || step === 12) && !(filling && step === 12)) {
      snare(time, 1);
      clap(time, 0.8);
    }
    if (filling && step >= 12) snare(time, 0.5 + (step - 12) * 0.2);
    if (step === 6 || step === 14) hat(time, 0.6, true);
    else if (step % 4 === 0) hat(time, 0.6, false);
    else if (step % 2 === 0) hat(time, 0.4, false);
    else hat(time, 0.2, false);

    BASS_1.forEach(([at, interval, length]) => {
      if (at === step && !(filling && step >= 12)) bass(time, root + interval, length * stepSeconds * 0.95);
    });

    const riff = RIFF_1[bar % 2].find(([at]) => at === step);
    if (riff) power(time, root + riff[1], stepSeconds * 1.8, 1);
    else if (step % 2 === 0) power(time, root, stepSeconds * 0.8, step % 4 === 0 ? 0.9 : 0.7);

    if (step === 0 && type === 0) brass(time, root, bar % FILL_EVERY_BARS === 0 ? 1 : 0.6);
    if (step === 8 && type === 2) brass(time, root, 0.6, 0.3);
    if (step === 13 && type === 3) scratch(time, stepSeconds * 3);
  };

  // ---- variant 2: boom-bap heavy ----
  const KICK_2 = ['x......x..x.....', 'x.....x...x.....', 'x......x..x...x.', 'x..x......x..x..'];
  const BASS_2 = [
    [[0, 0, 3], [3, 0, 2], [6, 12, 2], [8, 0, 3], [10, 7, 2], [14, 0, 2]],
    [[0, 0, 3], [2, 0, 1], [6, 7, 2], [8, 0, 3], [11, 10, 2], [13, 12, 2]],
  ];
  const STABS_2 = [[[0, 5], [6, 3], [10, 4]], [[0, 2], [3, 1], [8, 2], [11, 1], [14, 1]]];

  const playBoomBap = (bar, step, time, root, stepSeconds) => {
    const type = bar % 4;
    const filling = bar % FILL_EVERY_BARS === FILL_EVERY_BARS - 1;
    const kicks = level(KICK_2[type], step);
    if (kicks && !(filling && (step === 10 || step === 14))) kick(time, kicks);
    if (filling && (step === 8 || step === 10)) kick(time, 0.9);
    if ((step === 4 || step === 12) && !(filling && step === 12)) snare(time, 1.3, 0.3);
    if (filling && step >= 11) scratch(time, stepSeconds * 4.5, 6);
    if (filling && step >= 12) snare(time, 0.5 + (step - 12) * 0.2);
    if (step === 15 && type === 1) snare(time, 0.3);
    if (step === 9 && type === 3) snare(time, 0.3);
    if (!(filling && step >= 12)) {
      const force = step % 4 === 0 ? 0.6 : step % 2 === 0 ? 0.42 : 0.22;
      if (!(bar % 2 === 1 && step === 7)) hat(time, force, step === 14 && type === 2);
    }

    BASS_2[bar % 2].forEach(([at, interval, length], index, notes) => {
      if (at !== step || (filling && step >= 12)) return;
      const previous = notes[(index + notes.length - 1) % notes.length];
      bass(time, root + interval, length * stepSeconds * 0.95, previous[1] === interval ? null : root + previous[1]);
    });

    if (bar >= LOOP_BARS / 2) {
      STABS_2[bar % 2].forEach(([at, length]) => {
        if (at === step) power(time, root, length * stepSeconds, length > 2 ? 1 : 0.8);
      });
    }
    if (step === 0 && type === 0) brass(time, root, bar % FILL_EVERY_BARS === 0 ? 1 : 0.6);
  };

  // ---- variant 3: action trailer ----
  const KICK_3 = ['x...x...x...x..o', 'x...x...x..ox...', 'x...x...x...x.x.', 'x...x..ox...x...'];
  const RIFF_3 = ['x.xx.xx.x.xx.xx.', 'x.xx.xx.xx.x.xx.'];
  const TOMS = [[8, 150], [10, 130], [12, 110], [13, 100], [14, 90], [15, 80]];

  const playTrailer = (bar, step, time, root, stepSeconds) => {
    const type = bar % 4;
    const filling = bar % FILL_EVERY_BARS === FILL_EVERY_BARS - 1;
    const kicks = level(KICK_3[type], step);
    if (kicks && !(filling && step >= 8)) kick(time, kicks);
    if ((step === 4 || step === 12) && !(filling && step === 12)) {
      snare(time, 1.1);
      clap(time, 0.6);
    }
    if (filling) TOMS.forEach(([at, hertz]) => { if (at === step) tom(time, hertz); });
    if (step % 2 === 0 && !(filling && step >= 8)) hat(time, step % 4 === 0 ? 0.55 : 0.4, step === 14 && type === 2);

    if (step % 2 === 0 || step === 7) {
      bass(time, root + (step === 6 || step === 14 ? 12 : 0), stepSeconds * 1.6);
    }

    if (bar >= 2 && level(RIFF_3[bar % 2], step)) {
      const high = bar % 2 === 1 && (step === 11 || step === 14);
      power(time, root + (high ? 3 : 0), stepSeconds * 0.55, high ? 1 : 0.85);
    }

    if (step === 0 && type === 0) brass(time, root, 1);
    if (step === 6 && type === 0) brass(time, root, 0.7, 0.3);
    if (step === 0 && bar % FILL_EVERY_BARS === 0) impact(time);
    if (step === 0 && filling) riser(time, STEPS_PER_BAR * stepSeconds);
  };

  const PLAYERS = { 1: playRapRock, 2: playBoomBap, 3: playTrailer };

  const scheduleStep = (index, time) => {
    const { variant, stepSeconds } = run;
    const bar = Math.floor(index / STEPS_PER_BAR);
    const step = index % STEPS_PER_BAR;
    if (bar < BUILD_IN_BARS) {
      buildIn(bar, step, time, VARIANTS[variant].roots[0], stepSeconds);
      return;
    }
    const loopBar = (bar - BUILD_IN_BARS) % LOOP_BARS;
    PLAYERS[variant](loopBar, step, time, VARIANTS[variant].roots[loopBar], stepSeconds);
  };

  const stepTime = (index) => run.start + index * run.stepSeconds + (index % 2 ? run.swing * run.stepSeconds : 0);

  const tick = () => {
    while (stepTime(run.next) < context.currentTime + LOOK_AHEAD_SECONDS) {
      scheduleStep(run.next, stepTime(run.next));
      run.next += 1;
    }
  };

  const chosenVariant = () => {
    const value = new URLSearchParams(window.location.search).get('music');
    return VARIANTS[value] ? value : '1';
  };

  // Each play creates its own bus; stopping disconnects it, so nothing scheduled earlier can sound later.
  const buildRun = () => {
    const variant = chosenVariant();
    const { bpm, swing } = VARIANTS[variant];
    const bus = context.createGain();
    const room = context.createConvolver();
    room.buffer = impulse;
    chain(room, bus);

    // The bass has its own gain so that every kick can duck it (a sidechain pump).
    const bassBus = context.createGain();
    bassBus.connect(bus);
    const guitar = shaper('guitar');
    chain(guitar, filter('lowpass', 2300), filter('highpass', 110), bus);

    const leveller = context.createDynamicsCompressor();
    leveller.threshold.value = -16;
    leveller.knee.value = 20;
    leveller.ratio.value = 3;
    leveller.attack.value = 0.01;
    leveller.release.value = 0.2;
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -4;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.1;
    const master = context.createGain();
    master.gain.setValueAtTime(SILENT, context.currentTime);
    master.gain.linearRampToValueAtTime(MASTER_LEVEL, context.currentTime + FADE_IN_SECONDS);
    chain(bus, leveller, limiter, filter('lowpass', LOW_PASS_HERTZ), master, context.destination);

    const dust = context.createBufferSource();
    dust.buffer = crackle;
    dust.loop = true;
    const dustGain = context.createGain();
    dustGain.gain.value = variant === '2' ? 0.35 : 0.12;
    chain(dust, filter('highpass', 900), dustGain, bus);
    dust.start();

    const duck = (time) => {
      bassBus.gain.setValueAtTime(DUCK_LEVEL, time);
      bassBus.gain.linearRampToValueAtTime(1, time + DUCK_SECONDS);
    };
    return {
      variant, swing, bus, room, bass: bassBus, guitar, master, dust, duck,
      stepSeconds: 60 / bpm / 4,
      start: context.currentTime + START_DELAY_SECONDS,
      next: 0,
      timer: window.setInterval(tick, TICK_MILLISECONDS),
    };
  };

  const syncUi = () => {
    const text = dictionary[document.documentElement.lang] || dictionary.en;
    document.querySelectorAll('[data-music]').forEach((button) => button.setAttribute('aria-pressed', String(on)));
    document.querySelectorAll('[data-music-state]').forEach((label) => {
      label.dataset.i = on ? 'music_on' : 'music_off';
      label.textContent = text[label.dataset.i];
    });
  };

  const start = () => {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    window.clearTimeout(stopTimer);
    if (cleanup) cleanup();
    if (!context) {
      context = new Context();
      makeBuffers();
    }
    context.resume();
    run = buildRun();
    on = true;
  };

  const stop = () => {
    on = false;
    const ending = run;
    run = null;
    if (!ending) return;
    window.clearInterval(ending.timer);
    const now = context.currentTime;
    ending.master.gain.cancelScheduledValues(now);
    ending.master.gain.setValueAtTime(Math.max(ending.master.gain.value, SILENT), now);
    ending.master.gain.linearRampToValueAtTime(SILENT, now + FADE_OUT_SECONDS);
    cleanup = () => {
      cleanup = null;
      ending.dust.stop();
      ending.master.disconnect();
    };
    stopTimer = window.setTimeout(() => {
      cleanup();
      context.suspend();
    }, (FADE_OUT_SECONDS + 0.1) * 1000);
  };

  // Music is off until a click; both switches, in the welcome screen and in the header, share this state.
  app.bindMusic = () => {
    document.querySelectorAll('[data-music]').forEach((button) => {
      button.addEventListener('click', () => {
        try {
          if (on) stop();
          else start();
        } catch {
          on = false;
        }
        syncUi();
      });
    });
    document.addEventListener('langchange', syncUi);
    // A hidden tab is silent; the music returns with the tab if it was on.
    document.addEventListener('visibilitychange', () => {
      if (!context || !on) return;
      if (document.hidden) context.suspend();
      else context.resume();
    });
    syncUi();
  };
})(window.app, window.TRANSLATIONS);
