// A photographic glass that fills live. Every ingredient has a render of the glass full of it
// (assets/3d/ing); layers are slices of those renders, so light and reflections stay real.
import { ING } from './data.js';
import { MAP } from './glassmap.js';
const cache = {};
const img = k => cache[k] ??= Object.assign(new Image(), { src: new URL(`../3d/ing/${k}.webp`, import.meta.url).href });
// front edge, middle height and half width of the liquid surface at a level from 0 to 100
const at = l => { const x = Math.min(9.999, Math.max(0, l / 10)), i = Math.floor(x), f = x - i; return MAP.levels[i].map((v, k) => v + (MAP.levels[i + 1][k] - v) * f); };
export class Glass {
  constructor(el, still) {
    this.c = el; this.g = el.getContext('2d'); this.layers = []; this.still = still; this.t = 0; this.wob = 0; this.jet = null; this.iceA = 0; img('empty'); img('cubes');
    new ResizeObserver(() => { const r = Math.min(devicePixelRatio, 2); el.width = el.clientWidth * r; el.height = el.clientHeight * r; this.draw(); }).observe(el);
    let last = 0, raf = 0; const loop = n => { const dt = Math.min(.05, (n - last) / 1000); last = n; this.step(dt); this.draw(); raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(loop); }).observe(el);
  }
  set(list) {
    const old = this.layers; this.ice = list.some(l => l[0] === 'ice');
    const next = list.filter(l => l[0] !== 'ice').map(([k, a], i) => ({ k, a, h: old[i]?.k === k ? old[i].h : 0, wait: 0, im: img(k) }));
    let w = 0; for (const l of next) if (!l.h) { l.wait = w; w += .42; }
    this.layers = next;
  }
  step(dt) {
    this.t += this.still ? 0 : dt; this.wob *= 1 - dt * 1.3; this.jet = null; this.iceA += ((this.ice ? 1 : 0) - this.iceA) * Math.min(1, dt * 6);
    for (const l of this.layers) {
      if (l.wait > 0 && !this.still) { l.wait -= dt; continue; }
      l.h += (l.a - l.h) * (this.still ? 1 : Math.min(1, dt * 3.6)); if (l.a - l.h > 1.2) { this.jet = ING[l.k].c; this.wob = Math.min(1, this.wob + dt * 3.4); }
    }
  }
  draw() {
    const { g, c, t } = this, s = Math.min(c.width / MAP.w, c.height); if (!s) return;
    const ox = (c.width - s) / 2, oy = (c.height - s) / 2, X = x => ox + x * s, Y = y => oy + y * s, put = im => im.complete && im.naturalWidth && g.drawImage(im, ox, oy, s, s);
    g.clearRect(0, 0, c.width, c.height); put(img('empty'));
    let lv = 0; const tops = this.layers.map(l => [l, lv += l.h]).filter(x => x[0].h > .4); if (!tops.length) { if (this.iceA > .02) this.cubes(0, s, ox, oy); return; }
    const amp = s * (.002 + .011 * this.wob);
    // everything below the front edge of a level
    const under = (level, k, off = 0) => { const [f, m, hw] = at(level); g.beginPath(); g.moveTo(X(0), Y(1)); for (let i = 0; i <= 44; i++) { const u = i / 22 - 1, a = Math.sqrt(Math.max(0, 1 - u * u)); g.lineTo(X(.5 + u * (hw + .012)), Y(m + (f - m) * a) + off + (Math.sin(u * 5 + t * (2 + k * .3) + k * 2) * amp + Math.sin(u * 11 - t * 2.6 + k) * amp * .45)); } g.lineTo(X(1), Y(1)); g.closePath(); };
    const [tl, top] = tops.at(-1), [f, m, hw] = at(top), [F, , HW] = at(100), M = at(100)[1];
    g.save(); under(top, 9); g.clip(); g.clearRect(0, 0, c.width, c.height); put(tl.im); g.restore();
    // the visible top surface, lifted from the full glass and scaled to this level
    if (tl.im.complete && tl.im.naturalWidth) {
      const n = tl.im.naturalWidth, ry = F - M; g.save(); g.beginPath(); g.ellipse(X(.5), Y(m), hw * s, (f - m) * s + amp, 0, 0, 7); g.clip();
      g.drawImage(tl.im, (.5 - HW) * n, (M - ry) * n, HW * 2 * n, ry * 2 * n, X(.5 - hw), Y(m - (f - m)), hw * 2 * s, (f - m) * 2 * s + amp); g.restore();
    }
    for (let i = tops.length - 2; i >= 0; i--) for (const [off, a] of [[-.009, .3], [-.004, .45], [0, 1]]) { g.save(); g.globalAlpha = a; under(tops[i][1], i, off * s); g.clip(); put(tops[i][0].im); g.restore(); }
    if (this.iceA > .02) this.cubes(top, s, ox, oy);
    if (this.jet) {
      const x = X(.5), w = s * .017, gr = g.createLinearGradient(x - w, 0, x + w, 0); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(.3, 'rgba(255,255,255,.55)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.35)');
      for (const fill of [this.jet, gr]) { g.fillStyle = fill; g.beginPath(); g.moveTo(x - w, 0); for (let i = 0; i <= 16; i++) { const y = i / 16; g.lineTo(x - w * (1 - y * .35) + Math.sin(y * 15 - t * 20) * w * .14, y * Y(m)); } for (let i = 16; i >= 0; i--) { const y = i / 16; g.lineTo(x + w * (1 - y * .35) + Math.sin(y * 13 - t * 21) * w * .14, y * Y(m)); } g.fill(); }
    }
  }
  cubes(level, s, ox, oy) { const im = img('cubes'); if (!im.naturalWidth) return; const { g } = this; g.save(); g.globalAlpha = this.iceA; const d = (at(level)[1] - MAP.ice) * s, k = at(level)[2] / MAP.iceW; g.translate(ox + s / 2, oy + MAP.ice * s + d + Math.sin(this.t * 1.7) * s * .004 - (1 - this.iceA) * s * .2); g.rotate(Math.sin(this.t) * .012); g.scale(k, k); g.drawImage(im, -s / 2, -MAP.ice * s, s, s); g.restore(); }
}
