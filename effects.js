window.app = window.app || {};

((app) => {
  // Original headband motif: a wavy cloth band with weave, stitches, a knot and two tails.
  const SVG = 'http://www.w3.org/2000/svg';
  const WIDTH = 1600;
  const HEIGHT = 78;
  const STEP = 20;
  const SHADE_STEPS = 24;
  const STITCH_INSET = 7;
  // Band and knot coordinates are hand-tuned artwork, ported from the approved prototype.
  const TAILS = [
    'M46 40C36 74 22 110 16 178L38 166 52 186C56 142 60 96 66 46Z',
    'M60 42C74 76 92 112 104 176L82 166 70 188C64 140 58 96 52 44Z',
  ];

  const create = (name, attributes = {}, children = []) => {
    const node = document.createElementNS(SVG, name);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
    node.append(...children);
    return node;
  };

  // Seeded, so every visit draws the same cloth. This is a standard 32-bit linear congruential
  // generator: multiplier 1664525, increment 1013904223, modulus 2 to the power of 32.
  const random = (seed) => {
    let state = seed;
    return () => {
      state = (state * 1664525 + 1013904223) % 4294967296;
      return state / 4294967296;
    };
  };

  const gradient = (id, direction, stops) => create('linearGradient', { id, x1: 0, y1: 0, ...direction },
    stops.map(([offset, color, opacity]) => create('stop', { offset, 'stop-color': color, 'stop-opacity': opacity })));

  const edge = (base, [swell, swellLength, swellPhase], [ripple, rippleLength, ripplePhase]) => {
    const points = [];
    for (let x = 0; x <= WIDTH; x += STEP) {
      points.push([x, base + swell * Math.sin(x / swellLength + swellPhase) + ripple * Math.sin(x / rippleLength + ripplePhase)]);
    }
    return points;
  };

  const line = (points, shift = 0) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${(y + shift).toFixed(1)}`).join('');

  const stroke = (d, opacity, width, dashes) => create('path', {
    d, fill: 'none', stroke: '#fff', 'stroke-opacity': opacity, 'stroke-width': width, ...(dashes && { 'stroke-dasharray': dashes }),
  });

  const cloth = (id) => {
    const top = edge(15, [3.4, 130, id], [1.5, 41, id * 2]);
    const bottom = edge(58, [3.6, 150, id + 1.4], [1.6, 47, id]);
    const outline = `${line(top)}${line([...bottom].reverse()).replace('M', 'L')}Z`;

    // Random light and dark patches (opacity 0.04 to 0.19) imitate uneven dye; the seed differs per band.
    // The gradient, weave filter and stitch values below were tuned by eye in the approved prototype.
    const next = random(id * 13 + 5);
    const shades = Array.from({ length: SHADE_STEPS + 1 }, (_, i) => [i / SHADE_STEPS, next() < 0.5 ? '#fff' : '#000', 0.04 + next() * 0.15]);
    const whole = { width: WIDTH, height: HEIGHT };

    return create('svg', { class: 'cloth', viewBox: `0 0 ${WIDTH} ${HEIGHT}`, preserveAspectRatio: 'none' }, [
      create('defs', {}, [
        gradient(`fold-${id}`, { x2: 0, y2: 1 }, [[0, '#fff', 0.3], [0.3, '#fff', 0.05], [0.72, '#000', 0.22], [1, '#000', 0.5]]),
        gradient(`shade-${id}`, { x2: 1, y2: 0 }, shades),
        create('filter', { id: `weave-${id}`, x: 0, y: 0, width: '100%', height: '100%' }, [
          create('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.9 0.5', numOctaves: 2, seed: id }),
          create('feColorMatrix', { values: '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.6 -0.14' }),
        ]),
        create('clipPath', { id: `outline-${id}` }, [create('path', { d: outline })]),
      ]),
      create('g', { 'clip-path': `url(#outline-${id})` }, [
        create('rect', { class: 'dyed', ...whole }),
        create('rect', { fill: `url(#shade-${id})`, ...whole }),
        create('rect', { fill: `url(#fold-${id})`, ...whole }),
        create('rect', { filter: `url(#weave-${id})`, opacity: 0.75, ...whole }),
      ]),
      stroke(line(top, STITCH_INSET), 0.3, 1.4, '7 8'),
      stroke(line(bottom, -STITCH_INSET), 0.22, 1.4, '7 8'),
      stroke(line(top), 0.4, 1.2),
    ]);
  };

  const knot = (id) => {
    const shade = `url(#tail-shade-${id})`;
    const block = { x: 34, y: 20, width: 52, height: 34, rx: 12 };
    return create('svg', { class: 'knot', viewBox: '0 0 120 190' }, [
      create('defs', {}, [
        gradient(`tail-shade-${id}`, { x2: 1, y2: 0 }, [[0, '#000', 0.5], [0.3, '#fff', 0.22], [0.6, '#000', 0.1], [1, '#000', 0.5]]),
      ]),
      ...TAILS.flatMap((d) => [create('path', { class: 'dyed', d }), create('path', { fill: shade, d })]),
      create('rect', { class: 'dyed', ...block }),
      create('rect', { fill: shade, ...block }),
      create('path', { d: 'M40 33c12-7 28-7 40 0M40 42c12 6 28 6 40 0', fill: 'none', stroke: '#000', 'stroke-opacity': 0.35, 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
      stroke('M42 26c10-4 26-4 36 0', 0.35, 1.5),
    ]);
  };

  app.drawBands = () => {
    document.querySelectorAll('.band').forEach((band, index) => {
      band.append(cloth(index + 1), knot(index + 1));
    });
  };
})(window.app);
