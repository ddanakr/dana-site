window.app = window.app || {};

// Original background loop, synthesized live with the Web Audio API: no audio files and no samples.
// Style: boom-bap drums with swung hi-hats, a driving bass, distorted power-chord stabs and short
// brass-like hits on bar turns, in D minor at 94 BPM. Every pattern below was written for this site.
((app, dictionary) => {
  const BPM = 94;
  const STEP_SECONDS = 60 / BPM / 4;
  const SWING = 0.18;
  const STEPS_PER_BAR = 16;
  const BARS = 16;
  const LOOP_STEPS = STEPS_PER_BAR * BARS;
  const LOOK_AHEAD_SECONDS = 0.14;
  const TICK_MILLISECONDS = 25;
  const START_DELAY_SECONDS = 0.1;

  const MASTER_LEVEL = 10 ** (-16 / 20);
  const SILENT = 0.0001;
  const FADE_IN_SECONDS = 2;
  const FADE_OUT_SECONDS = 0.25;
  const LOW_PASS_HERTZ = 6500;

  const midiToHertz = (note) => 440 * 2 ** ((note - 69) / 12);

  // One root per bar (MIDI numbers): D2 38, Bb1 34, C2 36, G1 31, A1 33, F2 41.
  const ROOTS = [38, 38, 34, 36, 38, 38, 31, 33, 38, 41, 34, 36, 31, 34, 33, 33];

  // Hits per bar type (bar index modulo 4), in 16th-note steps.
  const KICKS = [[0, 7, 10], [0, 6, 10], [0, 7, 10, 14], [0, 3, 10, 13]];
  const GHOST_SNARES = [[], [15], [], [9]];
  const OPEN_HAT_BARS = [2];
  // Bass notes: [step, semitones above the root, length in steps]; even and odd bars differ.
  const BASS = [
    [[0, 0, 3], [3, 0, 2], [6, 12, 2], [8, 0, 3], [10, 7, 2], [14, 0, 2]],
    [[0, 0, 3], [2, 0, 1], [6, 7, 2], [8, 0, 3], [11, 10, 2], [13, 12, 2]],
  ];
  // Guitar stabs: [step, length in steps].
  const STABS = [
    [[0, 5], [6, 3], [10, 4]],
    [[0, 2], [3, 1], [8, 2], [11, 1], [14, 1]],
  ];
  const GUITAR_FROM_BAR = 4;
  const FILL_EVERY_BARS = 8;

  const GUITAR_DRIVE = 60;
  const CURVE_SAMPLES = 1024;
  const REVERB_SECONDS = 0.45;
  const SNARE_REVERB_SEND = 0.22;
  const CRACKLE_SECONDS = 3;

  let context = null;
  let noise = null;
  let crackle = null;
  let impulse = null;
  let shaper = null;
  let run = null;
  let stopTimer = 0;
  let cleanup = null;
  let on = false;

  const fill = (buffer, sample) => {
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = sample(i, data.length);
    return buffer;
  };

  const makeBuffers = () => {
    const rate = context.sampleRate;
    noise = fill(context.createBuffer(1, rate, rate), () => Math.random() * 2 - 1);
    // Faint hiss with a rare louder click, like a worn record.
    crackle = fill(context.createBuffer(1, rate * CRACKLE_SECONDS, rate), () => (Math.random() < 0.0006
      ? (Math.random() * 2 - 1) * (0.3 + Math.random() * 0.7)
      : (Math.random() * 2 - 1) * 0.01));
    // A short, dark room: decaying noise.
    impulse = fill(context.createBuffer(1, Math.floor(rate * REVERB_SECONDS), rate), (i, length) => (Math.random() * 2 - 1) * (1 - i / length) ** 3);
    const curve = new Float32Array(CURVE_SAMPLES);
    for (let i = 0; i < CURVE_SAMPLES; i += 1) {
      const x = (i / (CURVE_SAMPLES - 1)) * 2 - 1;
      curve[i] = ((1 + GUITAR_DRIVE) * x) / (1 + GUITAR_DRIVE * Math.abs(x));
    }
    shaper = curve;
  };

  const gainAt = (time, peak, attack, release) => {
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

  const burst = (time, length) => {
    const source = context.createBufferSource();
    source.buffer = noise;
    source.start(time, Math.random() * 0.5, length);
    return source;
  };

  const chain = (...nodes) => {
    nodes.reduce((from, to) => { from.connect(to); return to; });
  };

  const kick = (time, level) => {
    const length = 0.26;
    const body = tone('sine', 130, time, length);
    body.frequency.exponentialRampToValueAtTime(44, time + 0.14);
    chain(body, gainAt(time, 0.9 * level, 0.004, 0.2), run.bus);
    // A short click on top makes the kick punch on small speakers.
    chain(burst(time, 0.012), filter('lowpass', 3000), gainAt(time, 0.18 * level, 0.001, 0.01), run.bus);
  };

  const snare = (time, level) => {
    const crack = burst(time, 0.2);
    const out = gainAt(time, 0.5 * level, 0.002, 0.14);
    chain(crack, filter('bandpass', 1900, 0.8), out, run.bus);
    const send = context.createGain();
    send.gain.value = SNARE_REVERB_SEND;
    out.connect(send);
    send.connect(run.room);
    const body = tone('triangle', 190, time, 0.12);
    body.frequency.exponentialRampToValueAtTime(130, time + 0.08);
    chain(body, gainAt(time, 0.3 * level, 0.002, 0.09), run.bus);
  };

  const hat = (time, level, open) => {
    const release = open ? 0.2 : 0.045;
    chain(burst(time, release + 0.02), filter('highpass', 7000), gainAt(time, 0.2 * level, 0.001, release), run.bus);
  };

  const bass = (time, note, length) => {
    const hertz = midiToHertz(note);
    const saw = tone('sawtooth', hertz, time, length + 0.05);
    const sub = tone('sine', hertz, time, length + 0.05);
    const low = gainAt(time, 0.3, 0.01, length);
    chain(saw, filter('lowpass', 520), gainAt(time, 0.2, 0.01, length), run.bus);
    chain(sub, low, run.bus);
  };

  // A distorted guitar: two detuned saws and an octave square through a waveshaper and a cabinet-like low-pass.
  const power = (time, root, length, level) => {
    const drive = context.createWaveShaper();
    drive.curve = shaper;
    drive.oversample = '4x';
    const out = gainAt(time, 0.11 * level, 0.006, length);
    chain(drive, filter('lowpass', 2300), filter('highpass', 110), out, run.bus);
    [0, 7, 12].forEach((interval, index) => {
      const oscillator = tone(index === 2 ? 'square' : 'sawtooth', midiToHertz(root + 12 + interval), time, length + 0.05);
      oscillator.detune.value = index === 1 ? 7 : -6;
      oscillator.connect(drive);
    });
  };

  // A short cinematic brass-like hit: detuned saws under a low-pass that opens and closes.
  const brass = (time, root, level) => {
    const length = 0.55;
    const swell = filter('lowpass', 500, 1.2);
    swell.frequency.setValueAtTime(500, time);
    swell.frequency.exponentialRampToValueAtTime(2600, time + 0.07);
    swell.frequency.exponentialRampToValueAtTime(700, time + length);
    const out = gainAt(time, 0.13 * level, 0.03, length);
    chain(swell, out, run.bus);
    [0, 7, 12, 15].forEach((interval) => {
      [-9, 9].forEach((detune) => {
        const oscillator = tone('sawtooth', midiToHertz(root + 24 + interval), time, length + 0.05);
        oscillator.detune.value = detune;
        oscillator.connect(swell);
      });
    });
  };

  const scheduleStep = (index, time) => {
    const bar = Math.floor(index / STEPS_PER_BAR);
    const step = index % STEPS_PER_BAR;
    const type = bar % 4;
    const root = ROOTS[bar];
    const filling = bar % FILL_EVERY_BARS === FILL_EVERY_BARS - 1;
    const seconds = STEP_SECONDS;

    if (KICKS[type].includes(step) || (filling && (step === 8 || step === 10))) kick(time, step === 0 ? 1 : 0.85);
    if (filling && step >= 12) snare(time, 0.45 + (step - 12) * 0.18);
    else if (step === 4 || step === 12) snare(time, 1);
    else if (GHOST_SNARES[type].includes(step)) snare(time, 0.3);

    if (!(filling && step >= 12)) {
      const open = step === 14 && OPEN_HAT_BARS.includes(type);
      const level = step % 4 === 0 ? 0.6 : step % 2 === 0 ? 0.42 : 0.22;
      if (!(bar % 2 === 1 && step === 7)) hat(time, level, open);
    }

    BASS[bar % 2].forEach(([at, interval, length]) => {
      if (at === step && !(filling && step >= 12)) bass(time, root + interval, length * seconds * 0.95);
    });

    if (bar >= GUITAR_FROM_BAR) {
      STABS[bar % 2].forEach(([at, length]) => {
        if (at === step) power(time, root, length * seconds, length > 2 ? 1 : 0.8);
      });
    }

    if (step === 0 && type === 0) brass(time, root, bar % FILL_EVERY_BARS === 0 ? 1 : 0.6);
  };

  const stepTime = (index) => run.start + index * STEP_SECONDS + (index % 2 ? SWING * STEP_SECONDS : 0);

  const tick = () => {
    while (stepTime(run.next) < context.currentTime + LOOK_AHEAD_SECONDS) {
      scheduleStep(run.next % LOOP_STEPS, stepTime(run.next));
      run.next += 1;
    }
  };

  // Each play creates its own bus; stopping disconnects it, so nothing scheduled earlier can sound later.
  const buildRun = () => {
    const bus = context.createGain();
    const room = context.createConvolver();
    room.buffer = impulse;
    const roomOut = context.createGain();
    roomOut.gain.value = 0.9;
    chain(room, roomOut, bus);
    const leveller = context.createDynamicsCompressor();
    leveller.threshold.value = -16;
    leveller.knee.value = 20;
    leveller.ratio.value = 3;
    leveller.attack.value = 0.01;
    leveller.release.value = 0.2;
    const master = context.createGain();
    master.gain.setValueAtTime(SILENT, context.currentTime);
    master.gain.linearRampToValueAtTime(MASTER_LEVEL, context.currentTime + FADE_IN_SECONDS);
    chain(bus, leveller, filter('lowpass', LOW_PASS_HERTZ), master, context.destination);

    const dust = context.createBufferSource();
    dust.buffer = crackle;
    dust.loop = true;
    const dustGain = context.createGain();
    dustGain.gain.value = 0.35;
    chain(dust, filter('highpass', 900), dustGain, bus);
    dust.start();

    const start = context.currentTime + START_DELAY_SECONDS;
    return { bus, room, master, dust, start, next: 0, timer: window.setInterval(tick, TICK_MILLISECONDS) };
  };

  const labels = () => document.querySelectorAll('[data-music-state]');

  const syncUi = () => {
    const text = dictionary[document.documentElement.lang] || dictionary.en;
    document.querySelectorAll('[data-music]').forEach((button) => button.setAttribute('aria-pressed', String(on)));
    labels().forEach((label) => {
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
        } catch (error) {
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
