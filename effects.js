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

  // Original night city: rows of seeded rectangles with lit windows, neon signs and rooftop details.
  // Windows sit on a regular grid strictly inside each building, centred, with equal margins and pitch.
  // The numbers are hand-tuned artwork from the approved prototype; every visit and both the intro and
  // the hero draw the same buildings.
  const WINDOW_COLORS = ['#ffd59a', '#ffcf8a', '#9fd0ff', '#ffe9c4'];
  const NEON_COLORS = ['#2B6CB0', '#9a7bff', '#ff4d5d', '#ff9a3d'];
  const DETAIL_PROBABILITY = 0.38;
  const SIDE_MARGIN = 8;
  const TOP_MARGIN = 14;
  const BOTTOM_MARGIN = 12;

  const box = (x, y, width, height, attributes) => create('rect', {
    x: x.toFixed(1), y: y.toFixed(1), width: width.toFixed(1), height: height.toFixed(1), ...attributes,
  });

  const grid = (start, length, size, pitch) => {
    const count = Math.max(0, Math.floor((length - size) / pitch) + 1);
    const offset = start + (length - ((count - 1) * pitch + size)) / 2;
    return Array.from({ length: count }, (_, i) => Math.round(offset + i * pitch));
  };

  app.skyline = (group, o) => {
    const next = random(o.seed);
    const parts = [];
    let x = -30;
    while (x < o.width + 40) {
      const width = o.wmin + next() * (o.wmax - o.wmin);
      const height = o.hmin + next() * (o.hmax - o.hmin);
      const top = o.base - height;
      parts.push(box(x, top, width, (o.bottom || o.base + 4) - top, { fill: o.fill }));
      if (o.neon && next() < o.neon) {
        const color = NEON_COLORS[(next() * 4) | 0];
        const nx = x + SIDE_MARGIN + 5 + next() * (width - 2 * SIDE_MARGIN - 13);
        const ny = top + 22 + next() * (height * 0.5);
        const nh = 14 + next() * 26;
        parts.push(box(nx - 5, ny - 4, 13, nh + 8, { fill: color, opacity: 0.16 }), box(nx, ny, 3, nh, { fill: color, opacity: 0.95 }));
      }
      if (o.rim) parts.push(box(x, top, width, 1.6, { class: 'rim', opacity: 0.7 }));
      if (o.detail && next() < DETAIL_PROBABILITY) {
        if (next() < 0.5) {
          parts.push(box(x + width * 0.45, top - o.detail * 1.6, 1.6, o.detail * 1.6, { fill: o.fill }));
        } else {
          parts.push(box(x + width * 0.2, top - o.detail, width * 0.3, o.detail, { fill: o.fill }), box(x + width * 0.22, top - o.detail - 6, width * 0.26, 6, { fill: o.fill }));
        }
      }
      const columns = grid(x + SIDE_MARGIN, width - 2 * SIDE_MARGIN, o.windowWidth, o.columnStep);
      const rows = grid(top + TOP_MARGIN, o.base - BOTTOM_MARGIN - (top + TOP_MARGIN), o.windowHeight, o.rowStep);
      rows.forEach((wy) => {
        columns.forEach((wx) => {
          if (next() < o.lit) {
            const fill = WINDOW_COLORS[(next() * WINDOW_COLORS.length) | 0];
            parts.push(box(wx, wy, o.windowWidth, o.windowHeight, { fill, opacity: (0.25 + next() * 0.6).toFixed(2) }));
          }
        });
      });
      x += width + next() * o.gap;
    }
    group.replaceChildren(...parts);
  };

  const HERO_LAYERS = [
    ['sky-far', { seed: 41, width: 1600, bottom: 700, base: 560, hmin: 60, hmax: 190, wmin: 34, wmax: 80, gap: 8, fill: '#0f1838', lit: 0.08, rowStep: 16, columnStep: 13, windowWidth: 3, windowHeight: 5 }],
    ['sky-mid', { seed: 51, width: 1600, bottom: 700, base: 640, hmin: 90, hmax: 260, wmin: 50, wmax: 110, gap: 5, neon: 0.2, fill: '#0a1029', lit: 0.14, rowStep: 20, columnStep: 16, windowWidth: 4, windowHeight: 7, detail: 14 }],
    ['sky-near', { seed: 61, width: 1600, bottom: 700, base: 720, hmin: 120, hmax: 330, wmin: 64, wmax: 140, gap: 10, neon: 0.28, fill: '#04060c', lit: 0.2, rowStep: 24, columnStep: 20, windowWidth: 5, windowHeight: 8, detail: 20, rim: true }],
  ];

  app.drawHeroSkyline = () => {
    HERO_LAYERS.forEach(([id, options]) => app.skyline(document.getElementById(id), options));
  };

  app.random = random;
  app.svgNode = create;
})(window.app);
