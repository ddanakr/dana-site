window.app = window.app || {};

((app) => {
  // One deterministic render(t) draws every frame: space (0-1.05 s), hyperjump (1.05-2.1), blue planet
  // (1.95-3.05), night city (2.7-4.0), street and manhole (3.3-4.6), light flood into the hero (4.45-5.2).
  // The constants below are timings and artwork tuned by eye in the approved prototype.
  const DURATION = 5.2;
  const SKIP_TARGET = 4.6;
  const STAR_COUNT = 950;
  const STAR_COLORS = [[255, 255, 255], [150, 195, 255], [196, 160, 255], [140, 232, 240]];
  const TWO_PI = Math.PI * 2;
  const MAX_DPR = 1.5;

  const HORIZON_LAYERS = [
    ['horizon-far', { seed: 11, width: 1600, bottom: 900, base: 640, hmin: 80, hmax: 250, wmin: 40, wmax: 90, gap: 10, fill: '#101a3c', lit: 0.1, rowStep: 16, columnStep: 13, windowWidth: 4, windowHeight: 6 }],
    ['horizon-mid', { seed: 21, width: 1600, bottom: 900, base: 730, hmin: 120, hmax: 360, wmin: 56, wmax: 120, gap: 6, fill: '#0a1129', lit: 0.18, rowStep: 20, columnStep: 16, windowWidth: 5, windowHeight: 8, detail: 16, neon: 0.22 }],
    ['horizon-near', { seed: 31, width: 1600, bottom: 900, base: 840, hmin: 130, hmax: 420, wmin: 70, wmax: 150, gap: 14, fill: '#04060d', lit: 0.2, rowStep: 24, columnStep: 20, windowWidth: 6, windowHeight: 9, detail: 22, rim: true, neon: 0.3 }],
  ];

  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
  const segment = (t, from, to) => clamp((t - from) / (to - from), 0, 1);
  const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - ((-2 * x + 2) ** 3) / 2);
  const easeOut = (x) => 1 - (1 - x) ** 3;
  const easeIn = (x) => x * x * x;
  const smooth = (x) => x * x * (3 - 2 * x);

  const intro = document.getElementById('intro');
  const ring = document.getElementById('ring');
  const space = document.getElementById('space');
  const horizon = document.getElementById('intro-horizon');
  const street = document.getElementById('intro-street');
  const skipButton = document.getElementById('intro-skip');
  const context = space.getContext('2d');
  const stepFills = [...intro.querySelectorAll('.intro-steps b')];
  const lid = document.getElementById('lid');
  const streetPlane = document.getElementById('street');
  const holeGlow = document.getElementById('hole-glow');
  const holeHalo = document.getElementById('hole-halo');
  const rays = document.getElementById('rays');

  let width = 0;
  let height = 0;
  let ratio = 1;
  let stars = [];
  let nebula = null;
  let planetTexture = null;
  let prepared = false;
  let frame = 0;
  let startedAt = 0;
  let offset = 0;
  let onDone = null;
  let active = false;

  const svg = app.svgNode;

  // ---- artwork built once, from seeded random numbers ----

  const buildStars = () => {
    const next = app.random(17);
    stars = Array.from({ length: STAR_COUNT }, () => ({ x: (next() * 2 - 1) * 3.2, y: (next() * 2 - 1) * 1.9, z: 0.1 + next() * 0.9, c: (next() * 4) | 0, s: next() * 6.28 }));
  };

  const buildHorizonStars = () => {
    const next = app.random(3);
    document.getElementById('horizon-stars').replaceChildren(...Array.from({ length: 90 }, () => svg('circle', {
      cx: (next() * 1600).toFixed(0), cy: (next() * 520).toFixed(0), r: (next() * 1.3 + 0.3).toFixed(2), fill: '#fff', opacity: (next() * 0.7 + 0.2).toFixed(2),
    })));
  };

  const buildRays = () => {
    const next = app.random(9);
    rays.replaceChildren(...Array.from({ length: 14 }, (_, k) => {
      const angle = (k / 14) * Math.PI * 2 + next() * 0.2;
      const spread = 0.05 + next() * 0.07;
      const point = (a) => `${(800 + Math.cos(a) * 1500).toFixed(0)},${(450 + Math.sin(a) * 1500).toFixed(0)}`;
      return svg('polygon', { points: `800,450 ${point(angle - spread)} ${point(angle + spread)}` });
    }));
  };

  // The shaft below the open lid: eleven rings, each smaller and brighter, with a rung on the left.
  const buildShaft = () => {
    const parts = [];
    for (let q = 0; q < 11; q += 1) {
      const radius = 114 * 0.8 ** q;
      const alpha = Math.min(0.9, 0.06 + q * 0.09);
      const angle = Math.PI * 1.12;
      const rx = 800 + Math.cos(angle) * radius * 0.96;
      const ry = 450 + Math.sin(angle) * radius * 0.96;
      const length = radius * 0.4;
      parts.push(
        svg('circle', { cx: 800, cy: 450, r: radius.toFixed(1), fill: 'none', stroke: '#0f3a2e', 'stroke-opacity': alpha.toFixed(2), 'stroke-width': (radius * 0.09).toFixed(1) }),
        svg('circle', { cx: 800, cy: 450, r: (radius * 0.955).toFixed(1), fill: 'none', stroke: '#2EE6A6', 'stroke-opacity': (alpha * 0.35).toFixed(2), 'stroke-width': Math.max(0.6, radius * 0.012).toFixed(1) }),
        svg('line', {
          x1: (rx - (Math.sin(angle) * length) / 2).toFixed(1),
          y1: (ry + (Math.cos(angle) * length) / 2).toFixed(1),
          x2: (rx + (Math.sin(angle) * length) / 2).toFixed(1),
          y2: (ry - (Math.cos(angle) * length) / 2).toFixed(1),
          stroke: '#7dffd2',
          'stroke-opacity': Math.min(0.8, alpha).toFixed(2),
          'stroke-width': Math.max(0.8, radius * 0.03).toFixed(1),
          'stroke-linecap': 'round',
        }),
      );
    }
    document.getElementById('shaft').replaceChildren(...parts);
  };

  const prepare = () => {
    if (prepared) return;
    prepared = true;
    buildStars();
    buildHorizonStars();
    HORIZON_LAYERS.forEach(([id, options]) => app.skyline(document.getElementById(id), options));
    buildRays();
    buildShaft();
  };

  const buildNebula = () => {
    const w = Math.round((width * 1.5) / 2);
    const h = Math.round((height * 1.5) / 2);
    nebula = document.createElement('canvas');
    nebula.width = w;
    nebula.height = h;
    const c = nebula.getContext('2d');
    const next = app.random(5);
    c.fillStyle = '#02030a';
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    const colors = ['28,58,170', '66,38,160', '18,86,200', '104,48,170', '14,34,110', '40,20,90'];
    for (let i = 0; i < 54; i += 1) {
      const x = next() * w;
      const y = next() * h;
      const radius = (0.1 + next() * 0.32) * h;
      const color = colors[(next() * colors.length) | 0];
      const alpha = 0.04 + next() * 0.1;
      const gradient = c.createRadialGradient(0, 0, 0, 0, 0, radius);
      gradient.addColorStop(0, `rgba(${color},${alpha})`);
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      c.save();
      c.translate(x, y);
      c.rotate(next() * 6.28);
      c.scale(1 + next() * 1.8, 0.35 + next() * 0.5);
      c.fillStyle = gradient;
      c.fillRect(-radius, -radius, radius * 2, radius * 2);
      c.restore();
    }
    for (let j = 0; j < 30; j += 1) {
      const t = j / 29;
      const x = w * (-0.05 + 1.1 * t);
      const y = h * (0.92 - 0.55 * t) + Math.sin(t * 9) * h * 0.05;
      const radius = h * (0.16 + next() * 0.1);
      const gradient = c.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, 'rgba(50,110,235,.16)');
      gradient.addColorStop(0.6, 'rgba(70,60,200,.07)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gradient;
      c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    c.globalCompositeOperation = 'source-over';
    for (let s = 0; s < 1600; s += 1) {
      c.fillStyle = `rgba(200,215,255,${0.04 + next() * 0.2})`;
      const size = next() < 0.06 ? 1.6 : 0.7;
      c.fillRect(next() * w, next() * h, size, size);
    }
  };

  // Cloud texture that scrolls across the blue planet; tiles horizontally.
  const buildPlanetTexture = () => {
    const n = 768;
    planetTexture = document.createElement('canvas');
    planetTexture.width = n;
    planetTexture.height = n;
    const c = planetTexture.getContext('2d');
    const next = app.random(31);
    c.fillStyle = 'rgba(30,70,200,1)';
    c.fillRect(0, 0, n, n);
    const blob = (color, alpha, radius, sx, sy) => {
      const x = next() * n;
      const y = next() * n;
      const gradient = c.createRadialGradient(0, 0, 0, 0, 0, radius);
      gradient.addColorStop(0, `rgba(${color},${alpha})`);
      gradient.addColorStop(0.6, `rgba(${color},${alpha * 0.45})`);
      gradient.addColorStop(1, `rgba(${color},0)`);
      for (let ox = -n; ox <= n; ox += n) {
        c.save();
        c.translate(x + ox, y);
        c.rotate(next() * 3.14);
        c.scale(sx, sy);
        c.fillStyle = gradient;
        c.fillRect(-radius, -radius, radius * 2, radius * 2);
        c.restore();
      }
    };
    for (let i = 0; i < 22; i += 1) blob('4,10,46', 0.55, n * (0.06 + next() * 0.13), 1 + next() * 1.8, 0.45 + next() * 0.5);
    for (let j = 0; j < 46; j += 1) blob('232,240,255', 0.26, n * (0.04 + next() * 0.1), 1.2 + next() * 2.4, 0.25 + next() * 0.3);
    for (let k = 0; k < 18; k += 1) blob('120,170,255', 0.3, n * (0.05 + next() * 0.1), 1 + next() * 2, 0.4 + next() * 0.4);
  };

  const size = () => {
    ratio = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    width = Math.round(window.innerWidth * ratio);
    space.width = width;
    height = Math.round(window.innerHeight * ratio);
    space.height = height;
    buildNebula();
    buildPlanetTexture();
    // The flood ring is as large as the flood at its end and only scaled afterwards.
    const diameter = Math.hypot(window.innerWidth, window.innerHeight) * 0.62 * 2;
    ring.style.width = `${diameter}px`;
    ring.style.height = `${diameter}px`;
  };

  // ---- planets and space ----

  const circle = (x, y, r) => {
    context.beginPath();
    context.arc(x, y, r, 0, TWO_PI);
  };

  const purplePlanet = (cx, cy, r, alpha) => {
    if (alpha <= 0.01) return;
    context.save();
    context.globalAlpha = alpha;
    let g = context.createRadialGradient(cx, cy, r * 0.92, cx, cy, r * 1.3);
    g.addColorStop(0, 'rgba(200,130,255,.32)');
    g.addColorStop(1, 'rgba(120,60,200,0)');
    context.fillStyle = g;
    circle(cx, cy, r * 1.3);
    context.fill();
    circle(cx, cy, r);
    context.clip();
    context.fillStyle = '#06050e';
    context.fillRect(cx - r, cy - r, r * 2, r * 2);
    g = context.createRadialGradient(cx - r * 0.5, cy - r * 0.62, r * 0.04, cx - r * 0.3, cy - r * 0.42, r * 1.3);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.16, '#e2c6ff');
    g.addColorStop(0.38, '#9658c6');
    g.addColorStop(0.62, '#3d1f60');
    g.addColorStop(1, 'rgba(8,5,18,0)');
    context.fillStyle = g;
    context.fillRect(cx - r, cy - r, r * 2, r * 2);
    context.globalCompositeOperation = 'lighter';
    context.lineCap = 'round';
    for (let i = 0; i < 7; i += 1) {
      context.strokeStyle = `rgba(255,${190 + i * 9},255,.07)`;
      context.lineWidth = r * (0.03 + i * 0.006);
      context.beginPath();
      context.arc(cx - r * 0.15, cy - r * 0.1, r * (0.52 + i * 0.1), 3.5 + i * 0.04, 4.85 + i * 0.05);
      context.stroke();
    }
    const rim = context.createRadialGradient(cx, cy, r * 0.9, cx, cy, r);
    rim.addColorStop(0, 'rgba(160,90,230,0)');
    rim.addColorStop(1, 'rgba(190,120,255,.35)');
    context.fillStyle = rim;
    context.fillRect(cx - r, cy - r, r * 2, r * 2);
    context.restore();
  };

  const darkPlanet = (cx, cy, r, alpha) => {
    if (alpha <= 0.01) return;
    context.save();
    context.globalAlpha = alpha;
    let g = context.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.5);
    g.addColorStop(0, 'rgba(90,200,220,.3)');
    g.addColorStop(1, 'rgba(40,120,160,0)');
    context.fillStyle = g;
    circle(cx, cy, r * 1.5);
    context.fill();
    circle(cx, cy, r);
    context.clip();
    g = context.createRadialGradient(cx - r * 0.5, cy - r * 0.45, r * 0.1, cx, cy, r * 1.1);
    g.addColorStop(0, '#2b5a6a');
    g.addColorStop(0.5, '#0b1c26');
    g.addColorStop(1, '#03070b');
    context.fillStyle = g;
    context.fillRect(cx - r, cy - r, r * 2, r * 2);
    context.strokeStyle = 'rgba(150,230,255,.55)';
    context.lineWidth = r * 0.07;
    circle(cx, cy, r * 0.97);
    context.stroke();
    context.restore();
  };

  const moon = (cx, cy, r, alpha) => {
    if (alpha <= 0.01) return;
    context.save();
    context.globalAlpha = alpha;
    circle(cx, cy, r);
    context.clip();
    const g = context.createRadialGradient(cx - r * 0.55, cy - r * 0.5, r * 0.05, cx - r * 0.2, cy - r * 0.15, r * 1.35);
    g.addColorStop(0, '#f4f6fb');
    g.addColorStop(0.3, '#a9afbf');
    g.addColorStop(0.62, '#454a5a');
    g.addColorStop(1, '#07080e');
    context.fillStyle = g;
    context.fillRect(cx - r, cy - r, r * 2, r * 2);
    const next = app.random(77);
    for (let i = 0; i < 26; i += 1) {
      const x = cx + (next() - 0.5) * r * 1.6;
      const y = cy + (next() - 0.5) * r * 1.6;
      const crater = r * (0.02 + next() * 0.07);
      context.fillStyle = `rgba(20,22,32,${0.12 + next() * 0.2})`;
      circle(x, y, crater);
      context.fill();
    }
    context.restore();
  };

  const bluePlanet = (cx, cy, r, t, alpha) => {
    if (r < 1 || alpha <= 0.01) return;
    context.save();
    context.globalAlpha = alpha;
    const glow = context.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 1.9);
    glow.addColorStop(0, 'rgba(90,140,255,.55)');
    glow.addColorStop(0.4, 'rgba(70,90,230,.2)');
    glow.addColorStop(1, 'rgba(40,50,200,0)');
    context.fillStyle = glow;
    context.globalCompositeOperation = 'lighter';
    circle(cx, cy, r * 1.9);
    context.fill();
    context.globalCompositeOperation = 'source-over';
    context.save();
    circle(cx, cy, r);
    context.clip();
    const body = context.createRadialGradient(cx - r * 0.28, cy - r * 0.32, r * 0.04, cx, cy, r * 1.05);
    body.addColorStop(0, '#e8f1ff');
    body.addColorStop(0.3, '#6f9dff');
    body.addColorStop(0.62, '#2a52c4');
    body.addColorStop(1, '#050c26');
    context.fillStyle = body;
    context.fillRect(cx - r, cy - r, r * 2, r * 2);
    const spin = t * 0.045;
    context.globalAlpha = alpha * 0.92;
    const textureSize = r * 2.9;
    const shift = Math.sin(spin * 6) * r * 0.3;
    context.drawImage(planetTexture, cx - textureSize / 2 + shift, cy - textureSize / 2, textureSize, textureSize);
    context.globalAlpha = alpha;
    const spot = context.createRadialGradient(cx + r * 0.15, cy - r * 0.28, 0, cx + r * 0.15, cy - r * 0.28, r * 0.55);
    spot.addColorStop(0, 'rgba(255,226,250,.75)');
    spot.addColorStop(1, 'rgba(255,226,250,0)');
    context.fillStyle = spot;
    context.fillRect(cx - r, cy - r, r * 2, r * 2);
    context.globalCompositeOperation = 'source-over';
    const limb = context.createRadialGradient(cx, cy, r * 0.55, cx, cy, r);
    limb.addColorStop(0, 'rgba(0,0,10,0)');
    limb.addColorStop(1, 'rgba(0,0,12,.55)');
    context.fillStyle = limb;
    context.fillRect(cx - r, cy - r, r * 2, r * 2);
    context.restore();
    context.globalCompositeOperation = 'lighter';
    const rim = context.createRadialGradient(cx, cy, r * 0.86, cx, cy, r * 1.04);
    rim.addColorStop(0, 'rgba(120,170,255,0)');
    rim.addColorStop(0.78, 'rgba(150,195,255,.4)');
    rim.addColorStop(0.94, 'rgba(215,232,255,.75)');
    rim.addColorStop(1, 'rgba(150,190,255,0)');
    context.fillStyle = rim;
    circle(cx, cy, r * 1.04);
    context.fill();
    context.restore();
  };

  const drawSpace = (t) => {
    const cx = width / 2;
    const cy = height / 2;
    const u = height;
    context.globalCompositeOperation = 'source-over';
    context.globalAlpha = 1;
    context.fillStyle = '#02030a';
    context.fillRect(0, 0, width, height);
    const jump = segment(t, 1.05, 2.1);
    const pulse = Math.sin(Math.PI * jump);
    const push = 1 + 0.1 * segment(t, 0, 1.1) + 0.9 * easeInOut(jump);

    context.save();
    context.translate(cx, cy);
    context.rotate(0.05 * Math.sin(t * 0.4) + 0.35 * smooth(jump));
    context.scale(push, push);
    context.globalAlpha = clamp(1 - 0.45 * pulse - smooth(segment(t, 2.0, 2.5)) * 0.55, 0, 1);
    context.drawImage(nebula, -width * 0.75, -height * 0.75, width * 1.5, height * 1.5);
    context.restore();

    // The planets recede as the ship jumps.
    const fly = 1 + 3.2 * jump * jump;
    const planetAlpha = clamp(1 - jump * 1.5, 0, 1);
    if (planetAlpha > 0) {
      const wobble = Math.sin(t * 0.5) * 0.006 * u;
      purplePlanet(cx + (-0.62 * u + wobble) * fly, cy + -0.05 * u * fly, 0.36 * u * (1 + 0.6 * jump), planetAlpha);
      darkPlanet(cx + (0.5 * u + wobble) * fly, cy + -0.27 * u * fly, 0.085 * u, planetAlpha);
      moon(cx + 0.78 * u * fly, cy + 0.36 * u * fly, 0.19 * u, planetAlpha);
    }

    // Stars become streaks during the hyperjump.
    const travel = 2.4 * easeInOut(jump);
    const streak = 0.03 + 0.62 * pulse;
    context.globalCompositeOperation = 'lighter';
    context.lineCap = 'round';
    stars.forEach((star) => {
      let z = star.z - travel;
      z -= Math.floor(z);
      if (z < 0.04) z = 0.04;
      const focal = 0.28 * u;
      const px = cx + (star.x / z) * focal;
      const py = cy + (star.y / z) * focal;
      if (px < -width * 0.2 || px > width * 1.2 || py < -height * 0.2 || py > height * 1.2) return;
      const z2 = Math.min(1, z + streak * z * 1.6);
      const qx = cx + (star.x / z2) * focal;
      const qy = cy + (star.y / z2) * focal;
      const [red, green, blue] = STAR_COLORS[star.c];
      const alpha = (0.3 + 0.7 * (1 - z)) * (pulse > 0.02 ? 1 : 0.55 + 0.45 * Math.sin(t * 2.4 + star.s));
      context.strokeStyle = `rgba(${red},${green},${blue},${alpha.toFixed(3)})`;
      context.lineWidth = (0.6 + 2.6 * (1 - z)) * ratio * (pulse > 0.02 ? 1 : 0.9);
      context.beginPath();
      context.moveTo(qx, qy);
      context.lineTo(px, py);
      context.stroke();
    });

    // Tunnel energy while the jump peaks.
    if (pulse > 0.02) {
      const g = context.createRadialGradient(cx, cy, 0, cx, cy, u * 0.95);
      g.addColorStop(0, `rgba(220,240,255,${0.6 * pulse})`);
      g.addColorStop(0.18, `rgba(90,150,255,${0.4 * pulse})`);
      g.addColorStop(0.5, `rgba(100,70,210,${0.2 * pulse})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      context.fillStyle = g;
      context.fillRect(0, 0, width, height);
      for (let k = 0; k < 10; k += 1) {
        context.save();
        context.translate(cx, cy);
        context.rotate(k * 0.6283 + t * 1.1);
        const beam = context.createLinearGradient(u * 0.08, 0, u * 0.95, 0);
        beam.addColorStop(0, `rgba(190,225,255,${0.22 * pulse})`);
        beam.addColorStop(1, 'rgba(60,90,255,0)');
        context.fillStyle = beam;
        context.beginPath();
        context.moveTo(u * 0.08, -u * 0.012);
        context.lineTo(u * 0.95, -u * 0.06);
        context.lineTo(u * 0.95, u * 0.06);
        context.lineTo(u * 0.08, u * 0.012);
        context.fill();
        context.restore();
      }
    }
    context.globalCompositeOperation = 'source-over';

    // The blue planet grows, then the view falls into it.
    const arrive = segment(t, 1.95, 2.55);
    const fall = segment(t, 2.5, 3.05);
    if (arrive > 0) {
      const grown = u * (0.02 + 0.3 * easeOut(arrive));
      const falling = u * (0.32 + 2.9 * easeIn(fall));
      bluePlanet(cx, cy, fall > 0 ? falling : grown, t, clamp(arrive * 2, 0, 1));
    }

    // Flashes at the start and end of the jump and as the planet is entered.
    const flash = Math.max(0, 1 - Math.abs(jump - 0.06) / 0.07) * 0.7 + Math.max(0, 1 - Math.abs(jump - 0.97) / 0.06) * 0.5 + smooth(segment(t, 2.72, 3.05)) * 0.9;
    if (flash > 0.01) {
      context.globalCompositeOperation = 'lighter';
      context.fillStyle = `rgba(110,150,255,${clamp(flash, 0, 1) * 0.85})`;
      context.fillRect(0, 0, width, height);
      context.fillStyle = `rgba(255,255,255,${Math.max(0, clamp(flash, 0, 1) - 0.6)})`;
      context.fillRect(0, 0, width, height);
      context.globalCompositeOperation = 'source-over';
    }

    const vignette = context.createRadialGradient(cx, cy, u * 0.45, cx, cy, u * 1.2);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,.7)');
    context.fillStyle = vignette;
    context.fillRect(0, 0, width, height);
  };

  // ---- one frame at time t (seconds) ----

  const render = (t) => {
    const spaceAlpha = 1 - smooth(segment(t, 2.82, 3.12));
    space.style.opacity = spaceAlpha;
    space.style.visibility = spaceAlpha <= 0.001 ? 'hidden' : 'visible';
    if (spaceAlpha > 0.001) drawSpace(t);

    // The city dollies in, then tilts down out of frame.
    const dolly = segment(t, 2.85, 3.9);
    const tilt = easeInOut(segment(t, 3.45, 4.0));
    horizon.style.visibility = t < 2.7 || tilt >= 1 ? 'hidden' : 'visible';
    horizon.style.transform = `translateY(${-tilt * 104}%) scale(${1 + 0.08 * dolly})`;

    // The street seen from above slides in, zooms to the manhole, and the lid opens.
    const zoom = easeInOut(segment(t, 3.78, 4.6));
    street.style.visibility = t < 3.3 ? 'hidden' : 'visible';
    // The street breathes between 40% and 100% brightness. The prototype applied the beacon's blink to the
    // whole street by mistake; it is kept on purpose to match the approved look, and the beacon stays still.
    streetPlane.setAttribute('opacity', (0.4 + 0.6 * Math.abs(Math.sin(t * 5))).toFixed(2));
    street.style.transform = `translateY(${(1 - tilt) * 100}%) scale(${(1 + 3.6 * zoom * zoom).toFixed(4)})`;
    const lift = easeOut(segment(t, 3.95, 4.45));
    const squash = 0.4 + 0.6 * easeInOut(segment(t, 3.8, 4.55));
    streetPlane.setAttribute('transform', `translate(800 450) scale(1 ${squash.toFixed(3)}) translate(-800 -450)`);
    lid.setAttribute('transform', `translate(${(lift * 270).toFixed(1)} ${(-lift * 34).toFixed(1)}) rotate(${(lift * 18).toFixed(1)} 800 450)`);
    holeGlow.setAttribute('opacity', (lift * (0.85 + 0.15 * Math.sin(t * 14))).toFixed(3));
    holeHalo.setAttribute('opacity', (lift * 0.9).toFixed(3));
    rays.setAttribute('opacity', (lift * (0.8 + 0.2 * Math.sin(t * 9))).toFixed(3));

    // Light floods out of the hole: an emerald ring grows while the intro fades into the hero.
    const flood = segment(t, 4.45, DURATION);
    ring.hidden = flood <= 0;
    ring.style.transform = `translate(-50%, -50%) scale(${Math.max(easeInOut(flood), 0.001).toFixed(4)})`;
    ring.style.opacity = (1 - smooth(segment(flood, 0.55, 1))).toFixed(3);
    intro.style.opacity = (1 - smooth(segment(flood, 0.25, 0.95))).toFixed(3);

    stepFills.forEach((fill, i) => {
      fill.style.transform = `scaleX(${clamp((t / DURATION) * 4 - i, 0, 1)})`;
    });
  };

  // ---- running ----

  const discard = () => {
    cancelAnimationFrame(frame);
    active = false;
    intro.remove();
    ring.remove();
  };

  const finish = () => {
    if (!intro.isConnected) return;
    discard();
    if (onDone) onDone();
  };

  const elapsed = () => (performance.now() - startedAt) / 1000 + offset;

  const tick = () => {
    const t = elapsed();
    render(Math.min(t, DURATION));
    if (t >= DURATION) finish();
    else frame = requestAnimationFrame(tick);
  };

  const show = () => {
    prepare();
    intro.hidden = false;
    size();
  };

  // Skipping fast-forwards to the manhole opening, so the flood into the hero still plays (under 1 s).
  const skip = () => {
    if (!active) return;
    const t = elapsed();
    if (t < SKIP_TARGET) offset += SKIP_TARGET - t;
  };

  app.intro = {
    run(done) {
      onDone = done;
      active = true;
      show();
      render(0);
      startedAt = performance.now();
      offset = 0;
      skipButton.focus({ preventScroll: true });
      frame = requestAnimationFrame(tick);
    },
    // For visitors who ask for less motion: the intro never appears.
    discard,
    // Draws one fixed frame; used by tests and by the visual comparison with the prototype.
    preview(t) {
      cancelAnimationFrame(frame);
      active = false;
      show();
      render(t);
    },
  };

  skipButton.addEventListener('click', skip);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') skip();
  });
  let resizing = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizing);
    resizing = requestAnimationFrame(() => {
      if (!intro.hidden && intro.isConnected) size();
    });
  });
})(window.app);
