// Add to order: the product hops up, opens, and flies to the order button, scattering what is inside it on the way.
import { ING } from './data.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, R = Math.random, TAU = Math.PI * 2;
const c = document.createElement('canvas'), g = c.getContext('2d'); c.id = 'fly'; c.setAttribute('aria-hidden', 'true'); c.popover = 'manual'; document.body.append(c);
const beans = new Image(); beans.src = 'assets/3d/beans-sprite.webp';
let W = 0, H = 0, raf = 0, last = 0, flights = [], bits = [];
const size = () => { const r = Math.min(devicePixelRatio, 2); W = innerWidth; H = innerHeight; c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); };
addEventListener('resize', size); size();
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = t => t * t * (3 - 2 * t), out = t => 1 - (1 - t) ** 3;
const OPEN = .32, GO = .76;
export const LAND = 1.55; // seconds until it reaches the order

const MIX = {
  bag: b => R() < .8 ? { t: 'bean' } : { t: 'drop', c: b.color },
  cookie: () => R() < .6 ? { t: 'crumb', c: ['#b9773a', '#d69a57', '#8f5423'][R() * 3 | 0] } : { t: 'crumb', c: '#2f1509' },
  brownie: () => ({ t: 'crumb', c: ['#3a1a0c', '#54290f', '#26100a'][R() * 3 | 0] }),
  bun: () => R() < .5 ? { t: 'pearl', c: '#fffaf0' } : { t: 'crumb', c: ['#c98643', '#e2ac6c'][R() * 2 | 0] },
  drink: b => { const k = b.layers[R() * b.layers.length | 0]; return k === 'ice' ? { t: 'ice' } : k === 'espresso' && R() < .4 ? { t: 'bean' } : { t: 'drop', c: ING[k].c }; }
};
function spill(f, x, y, n, vx, vy, spread, scale = 1) {
  for (let i = 0; i < n; i++) {
    const b = MIX[f.kind](f), s = { bean: 20 + R() * 12, drop: 4 + R() * 6, ice: 15 + R() * 9, crumb: 5 + R() * 9, pearl: 3 + R() * 3 }[b.t] * scale;
    bits.push({ ...b, s, x, y, vx: vx + (R() - .5) * spread, vy: vy - R() * spread * .7, a: R() * TAU, w: (R() - .5) * 9, k: R() * 3 | 0, life: 0, max: .95 + R() * .6, p: R() });
  }
}
function bit(b) {
  const q = 1 - b.life / b.max; g.save(); g.translate(b.x, b.y); g.globalAlpha = cl(q * 3.5); g.rotate(b.t === 'drop' ? Math.atan2(b.vy, b.vx) : b.a); const s = b.s * (.55 + .45 * cl(b.life * 9)); g.fillStyle = b.c;
  if (b.t === 'bean') { if (beans.complete) g.drawImage(beans, b.k * 160, 0, 160, 160, -s / 2, -s / 2, s, s); }
  else if (b.t === 'drop') { const l = 1 + Math.min(.7, Math.hypot(b.vx, b.vy) / 900); g.beginPath(); g.ellipse(0, 0, s * l, s / l, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgb(42 15 8/.16)'; g.lineWidth = 1; g.stroke(); g.fillStyle = 'rgb(255 255 255/.65)'; g.beginPath(); g.ellipse(s * .25, -s * .3, s * .34, s * .17, 0, 0, TAU); g.fill(); }
  else if (b.t === 'ice') { const f = g.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2); f.addColorStop(0, 'rgb(255 255 255/.95)'); f.addColorStop(.5, 'rgb(205 233 243/.6)'); f.addColorStop(1, 'rgb(255 255 255/.85)'); g.fillStyle = f; g.beginPath(); g.roundRect(-s / 2, -s / 2, s, s, s * .24); g.fill(); g.strokeStyle = 'rgb(120 170 190/.55)'; g.lineWidth = 1; g.stroke(); }
  else if (b.t === 'pearl') { g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fill(); g.strokeStyle = 'rgb(42 15 8/.2)'; g.lineWidth = .8; g.stroke(); }
  else { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, r = s * (.36 + ((b.p * 97 * (i + 1)) % 1) * .26); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }
  g.restore();
}
// the product itself, centred on 0,0; o is how far open it is
function body(f, o) {
  const { im, w, h } = f, x = -w / 2, y = -h / 2, piece = (x0, y0, x1, y1) => g.drawImage(im, x0 * im.width, y0 * im.height, (x1 - x0) * im.width, (y1 - y0) * im.height, x + x0 * w, y + y0 * h, (x1 - x0) * w, (y1 - y0) * h);
  if (!o || f.kind === 'drink') return piece(0, 0, 1, 1);
  if (f.kind === 'bag') {
    const cut = .135, top = y + cut * h; g.fillStyle = '#1c0a05'; g.beginPath(); g.ellipse(0, top + 2, w * .37, h * .035 * o, 0, 0, TAU); g.fill();
    if (beans.complete) for (let i = 0; i < 6; i++) { const s = w * .17; g.save(); g.translate((i - 2.5) * w * .115, top - h * .012 * o * (1 + i % 2)); g.rotate(i * 1.9); g.drawImage(beans, i % 3 * 160, 0, 160, 160, -s / 2, -s / 2, s, s); g.restore(); }
    return piece(0, cut, 1, 1);
  }
  for (const d of [-1, 1]) { // a bite snaps in two
    g.save(); g.translate(d * o * w * .13, o * h * .02); g.rotate(d * o * .28); g.beginPath(); g.moveTo(d * w, -h); for (let i = 0; i <= 8; i++) g.lineTo((i % 2 ? .035 : -.035) * w, y + i / 8 * h); g.lineTo(d * w, h); g.closePath(); g.clip(); piece(0, 0, 1, 1); g.restore();
  }
}
function tick(n) {
  const dt = Math.min(.08, (n - last) / 1000); last = n; g.clearRect(0, 0, W, H);
  for (const b of bits) { b.life += dt; b.vy += 980 * dt; b.vx *= 1 - .7 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; }
  bits = bits.filter(b => b.life < b.max && b.y < H + 60); bits.forEach(bit);
  flights = flights.filter(f => {
    const t = (n - f.t0) / 1000, end = f.target(); if (t >= LAND) { spill(f, end.x, end.y, 9, 0, -60, 300, .6); return false; }
    // crouch, hop, then sweep over to the order
    const crouch = Math.sin(cl(t / .2) * Math.PI), hop = out(cl((t - .16) / .4)), go = cl((t - GO) / (LAND - GO)), q = go * go * (1.9 - .9 * go), dir = Math.sign(end.x - f.x) || 1;
    const hx = f.x, hy = f.y - 46 * hop, cx = hx - dir * Math.min(70, W * .1), cy = Math.min(hy, end.y) + Math.abs(hy - end.y) * .12, u = 1 - q;
    const x = u * u * hx + 2 * u * q * cx + q * q * end.x, y = u * u * hy + 2 * u * q * cy + q * q * end.y, vx = (x - (f.px ?? x)) / (dt || .016), vy = (y - (f.py ?? y)) / (dt || .016); f.px = x; f.py = y;
    const k = 1 + (.1 - 1) * smooth(q), a = Math.sin(cl((t - .2) / .42) * Math.PI) * -.16 * dir + q * dir * (f.kind === 'drink' ? 1.5 : 4.4), o = out(cl((t - OPEN) / .22));
    const mx = x + Math.sin(a) * f.h * .4 * k, my = y - Math.cos(a) * f.h * .4 * k;
    if (t > OPEN && !f.open) {
      f.open = true; spill(f, mx, f.kind === 'bag' || f.kind === 'drink' ? my : y, 15, 0, -260, 420);
      if (f.kind === 'bag') f.strip = { x: mx, y: my, vx: -dir * 150, vy: -430, a: 0 };
    }
    if (f.open && go < .93) { f.due = (f.due || 0) + dt * 46; while (f.due > 1) { f.due--; spill(f, mx, my, 1, vx * .22, vy * .12 - 50, 190, .5 + .5 * k); } }
    if (f.strip) { const s = f.strip; s.vy += 1100 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a -= dir * 8 * dt; if (s.y < H + 80) { g.save(); g.translate(s.x, s.y); g.rotate(s.a); g.globalAlpha = cl(2.6 - t * 1.6); const sh = .135; g.drawImage(f.im, 0, 0, f.im.width, f.im.height * sh, -f.w / 2, -f.h * sh / 2, f.w, f.h * sh); g.restore(); } }
    g.save(); g.translate(x, y + crouch * f.h * .05); g.rotate(a); g.scale(k * (1 + crouch * .09 - Math.sin(hop * Math.PI) * .05), k * (1 - crouch * .11 + Math.sin(hop * Math.PI) * .09)); body(f, o); g.restore(); return true;
  });
  if (flights.length || bits.length) raf = requestAnimationFrame(tick); else { raf = 0; g.clearRect(0, 0, W, H); if (c.matches(':popover-open')) c.hidePopover(); }
}
/* look: { from: picture or canvas, kind, color, layers }; target: returns the point to fly to */
export function fly(look, target) {
  const s = look?.from; if (calm || !s || document.hidden || !(s.naturalWidth || s.width)) return false;
  const r = s.getBoundingClientRect(), sw = s.naturalWidth || s.width, sh = s.naturalHeight || s.height, k = Math.min(r.width / sw, r.height / sh); if (!k) return false;
  const w = sw * k, h = sh * k, z = Math.min(1, H * .5 / h, W * .7 / w), q = Math.min(2, devicePixelRatio), im = document.createElement('canvas');
  im.width = w * z * q; im.height = h * z * q; im.getContext('2d').drawImage(s, 0, 0, im.width, im.height);
  // off-screen products (a scrolled sheet on a phone) start from the nearest visible point
  flights.push({ ...look, im, w: w * z, h: h * z, x: cl(r.left + r.width / 2, 40, W - 40), y: cl(r.top + r.height / 2, 90, H - 90), t0: performance.now(), target }); if (flights.length > 5) flights.shift();
  // the one on the page springs back a moment later, like a restocked shelf
  if (s.tagName === 'IMG') s.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 0, transform: 'scale(.6)', offset: .55 }, { opacity: 1, transform: 'scale(1.06,.95)', offset: .8 }, { opacity: 1, transform: 'none' }], { duration: 1500, easing: 'ease-out' });
  if (c.showPopover) { if (c.matches(':popover-open')) c.hidePopover(); c.showPopover(); } // above open dialogs
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } return true;
}
