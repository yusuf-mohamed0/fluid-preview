// A different little coffee moment for every click or tap. Effects are dealt from a shuffled deck,
// so the same one never plays twice in a row.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, R = Math.random, TAU = Math.PI * 2;
const c = document.createElement('canvas'), g = c.getContext('2d'); c.id = 'fx'; c.setAttribute('aria-hidden', 'true'); document.body.append(c);
const beans = new Image(); beans.src = 'assets/3d/beans-sprite.webp';
let live = [], raf = 0, last = 0, W = 0, H = 0;
const size = () => { const r = Math.min(devicePixelRatio, 2); W = innerWidth; H = innerHeight; c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); };
addEventListener('resize', size); size();
const out = t => 1 - (1 - t) ** 3, back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, clamp = t => Math.min(1, Math.max(0, t));
const fade = (t, from) => 1 - clamp((t - from) / (1 - from));
const drop = (x, y, r, a, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, r * 1.35, r, 0, 0, TAU); g.fill(); g.fillStyle = 'rgb(255 255 255/.6)'; g.beginPath(); g.ellipse(-r * .3, -r * .35, r * .35, r * .18, 0, 0, TAU); g.fill(); g.restore(); };
const heart = r => { g.beginPath(); g.moveTo(0, r * .82); g.bezierCurveTo(-r * 1.25, -r * .05, -r * .62, -r * .98, 0, -r * .32); g.bezierCurveTo(r * .62, -r * .98, r * 1.25, -r * .05, 0, r * .82); g.fill(); };

/* each effect returns [seconds, draw(progress 0..1)], drawn around 0,0 at scale 1 */
const FX = {
  // the ring a wet cup leaves on the table
  ring(ink) {
    const dots = Array.from({ length: 7 }, () => [R() * TAU, 50 + R() * 26, 1.5 + R() * 3.5]), gap = R() * TAU, p = R() * 6;
    return [1.7, t => {
      const s = back(clamp(t * 5)); g.globalAlpha = fade(t, .45) * .85; g.strokeStyle = g.fillStyle = ink; g.scale(s, s);
      for (let i = 0; i < 110; i++) { const a = gap + i / 110 * TAU * .93; g.lineWidth = 4.6 + Math.sin(i * .13 + p) * 2 + Math.sin(i * .31 + p * 2); g.beginPath(); g.arc(0, 0, 41, a, a + TAU / 104); g.stroke(); }
      g.lineWidth = 1; g.beginPath(); g.arc(1, 1, 33, gap + 1, gap + 4.6); g.stroke();
      for (const [a, d, r] of dots) { g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, r, 0, TAU); g.fill(); }
    }];
  },
  // a crown of drops
  splash(ink) {
    const d = Array.from({ length: 16 }, (_, i) => ({ a: i / 16 * TAU + R() * .3, v: 95 + R() * 120, r: 3 + R() * 5 }));
    return [.95, t => { const T = t * .95; g.globalAlpha = fade(t, .7); for (const o of d) { const vx = Math.cos(o.a) * o.v, vy = Math.sin(o.a) * o.v - 130, x = vx * T, y = vy * T + 330 * T * T; drop(x, y, o.r * (1 - t * .4), Math.atan2(vy + 660 * T, vx), ink); } }];
  },
  // beans open out like a flower and drift down
  beans() {
    const n = 7, d = Array.from({ length: n }, (_, i) => ({ a: i / n * TAU + R() * .3, r: 52 + R() * 26, w: (R() - .5) * 4, k: i % 3, s: 30 + R() * 12 }));
    return [1.5, t => { g.globalAlpha = fade(t, .6); for (const o of d) { const k = out(clamp(t * 2.2)); g.save(); g.translate(Math.cos(o.a) * o.r * k, Math.sin(o.a) * o.r * k + 60 * t * t); g.rotate(o.a + o.w * t); const s = o.s * back(clamp(t * 4)); if (beans.complete) g.drawImage(beans, o.k * 160, 0, 160, 160, -s / 2, -s / 2, s, s); g.restore(); } }];
  },
  // one bean cracks open
  crack(ink) {
    const bits = Array.from({ length: 9 }, () => [R() * TAU, 40 + R() * 45, 1.5 + R() * 2.5]);
    return [1.5, t => {
      const s = 84 * back(clamp(t * 5)), k = out(clamp((t - .3) / .45)), shake = t > .14 && t < .3 ? Math.sin(t * 160) * 3 : 0; g.globalAlpha = fade(t, .65);
      for (const d of [-1, 1]) { g.save(); g.translate(d * k * 24 + shake, -d * k * 13 + k * k * 14); g.rotate(d * k * .5); g.beginPath(); g.moveTo(-s * .36, -s * .5); g.lineTo(-s * .12, -s * .16); g.lineTo(s * .02, s * .04); g.lineTo(s * .3, s * .5); d > 0 ? (g.lineTo(s, s), g.lineTo(s, -s)) : (g.lineTo(-s, s), g.lineTo(-s, -s)); g.closePath(); g.clip(); if (beans.complete) g.drawImage(beans, 0, 0, 160, 160, -s / 2, -s / 2, s, s); g.restore(); }
      if (k) { g.fillStyle = ink; for (const [a, v, r] of bits) { g.beginPath(); g.arc(Math.cos(a) * v * k, Math.sin(a) * v * k + 30 * k * k, r, 0, TAU); g.fill(); } }
    }];
  },
  // a tiny latte seen from above, with one of three pours
  latte() {
    const kind = R() * 3 | 0, turn = (R() - .5) * .6;
    return [1.9, t => {
      const s = back(clamp(t * 4.5)), k = out(clamp((t - .16) / .42)); g.globalAlpha = fade(t, .72); g.scale(s, s); g.rotate(turn + t * .25);
      g.fillStyle = '#f3e7d3'; g.beginPath(); g.arc(0, 0, 47, 0, TAU); g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgb(42 15 8/.25)'; g.stroke();
      const f = g.createRadialGradient(-8, -10, 4, 0, 0, 41); f.addColorStop(0, '#b86f35'); f.addColorStop(.75, '#8d4a1e'); f.addColorStop(1, '#4b1f0c'); g.fillStyle = f; g.beginPath(); g.arc(0, 0, 41, 0, TAU); g.fill();
      g.fillStyle = '#fff3df';
      if (kind === 0) heart(29 * k);
      else if (kind === 1) for (let i = 0; i < 3; i++) { const q = clamp(k * 3 - i); g.save(); g.translate(0, 15 - i * 15); g.scale(q, q); g.fillStyle = i === 2 ? '#fff3df' : i ? '#fbe8cd' : '#f6deba'; heart(20 - i * 4); g.strokeStyle = '#8d4a1e'; g.lineWidth = 2; g.stroke(); g.restore(); }
      else { g.strokeStyle = '#fff3df'; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const q = clamp(k * 6 - i), y = 21 - i * 8, w = (25 - i * 3) * q; g.lineWidth = 4.6; g.beginPath(); g.moveTo(-w, y - 11 * q); g.quadraticCurveTo(-w * .4, y + 3, 0, y); g.quadraticCurveTo(w * .4, y + 3, w, y - 11 * q); if (q) g.stroke(); } g.lineWidth = 2; g.strokeStyle = '#8d4a1e'; g.beginPath(); g.moveTo(0, 28); g.lineTo(0, 28 - 54 * k); g.stroke(); }
    }];
  },
  // three curls of steam
  steam(ink) {
    const d = [-20, 0, 20].map(x => [x, R() * 6, 74 + R() * 34]);
    return [1.6, t => { g.strokeStyle = ink; g.lineCap = 'round'; d.forEach(([x, p, h], i) => { const a = clamp(t * 1.9 - i * .12), b = clamp(t * 1.7 - .62 - i * .1); g.lineWidth = 7 - i % 2 * 2; g.globalAlpha = .8 * fade(t, .6); g.beginPath(); for (let k = 0; k <= 24; k++) { const u = b + (a - b) * k / 24, y = -u * h, q = x + Math.sin(u * 7 + p + t * 2) * (4 + u * 11); k ? g.lineTo(q, y) : g.moveTo(q, y); } if (a > b) g.stroke(); }); }];
  },
  // rings spreading on the surface
  ripple(ink) { return [1.3, t => { g.strokeStyle = ink; for (let i = 0; i < 3; i++) { const k = clamp(t * 1.5 - i * .2); if (!k) continue; g.globalAlpha = (1 - k) * .9; g.lineWidth = 6 * (1 - k) + 1; g.beginPath(); g.ellipse(0, 0, 92 * out(k), 92 * out(k) * .5, 0, 0, TAU); g.stroke(); } }]; }
};
// on empty space the liquid itself joins in
const BIG = {
  pour: (x, y, f) => { f.pourAt(x, y); setTimeout(() => f.leap(3, x), 420); },
  wave: (x, y, f, ink) => { add('ripple', x, y, 1, ink); f.wave(x); }, jump: (x, y, f, ink) => { add('steam', x, y, 1, ink); f.leap(5, x); }
};
let deck = [], before = '';
function deal(small, fluid) {
  const all = [...Object.keys(FX), ...(small || !fluid ? [] : Object.keys(BIG))]; deck = deck.filter(k => all.includes(k));
  if (!deck.length) { deck = all.sort(() => R() - .5); if (deck.at(-1) === before) deck.unshift(deck.pop()); }
  return before = deck.pop();
}
function add(name, x, y, scale, ink) { const [d, draw] = FX[name](ink); live.push({ x, y, scale, d, draw, t: 0 }); if (live.length > 8) live.shift(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
function tick(n) {
  const dt = Math.min(.04, (n - last) / 1000); last = n; g.clearRect(0, 0, W, H);
  live = live.filter(o => (o.t += dt / o.d) < 1);
  for (const o of live) { g.save(); g.translate(o.x, o.y); g.scale(o.scale, o.scale); o.draw(o.t); g.restore(); }
  raf = live.length ? requestAnimationFrame(tick) : 0;
}
export function play(x, y, { small, on, fluid }) {
  if (calm) return; const name = deal(small, fluid), ink = on === 'dark' ? '#f7dfc0' : '#5a2611';
  c.dataset.last = name; BIG[name] && fluid ? BIG[name](x, y, fluid, ink) : add(name, x, y, small ? .7 : 1, ink);
}
