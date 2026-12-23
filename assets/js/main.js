import { cart } from './cart.js';
import './features.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, light = innerWidth < 820;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

/* phone menu */
const top = $('.top'), toggle = $('.toggle');
const setNav = o => { top.classList.toggle('open', o); toggle.setAttribute('aria-expanded', o); toggle.textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; };
toggle.addEventListener('click', () => setNav(!top.classList.contains('open')));
$$('.top nav a').forEach(a => a.addEventListener('click', () => setNav(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('open')) { setNav(false); toggle.focus(); } });

/* content eases up as it arrives */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('shown'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach(e => io.observe(e));

/* the liquid follows the edge between two sections */
const secs = $$('[data-bg]').map(el => ({ el, cur: rgb(el.dataset.bg), top: 0 }));
const letters = $$('.float .b'), gatherEl = $('[data-gather]'), canvas = $('#fluid');
let fluid = null, H = innerHeight, sy = scrollY, last = 0;
const ptr = { x: null, y: 0, lx: 0, ly: 0 };
function measure() { H = innerHeight; for (const s of secs) s.top = s.el.getBoundingClientRect().top + scrollY; letters.forEach(l => { l.style.transform = ''; const r = l.getBoundingClientRect(); l._x = r.left + r.width / 2; }); }
function fit() { measure(); fluid?.resize(canvas.clientWidth, canvas.clientHeight); }
addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { ptr.x = null; });
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') ptr.x = null; });
addEventListener('click', e => {
  if (!fluid || calm || !e.clientX || e.target.closest('a,button,input,select,label,textarea,dialog,canvas,summary,.solid')) return;
  fluid.pourAt(e.clientX, e.clientY); setTimeout(() => fluid.leap(7, e.clientX), 320);
});
document.addEventListener('fluid:toss', e => { const r = e.detail.getBoundingClientRect(); fluid?.toss(r.left + r.width / 2, r.top, 9); });

/* the cup turns and tips towards you as you scroll: rendered frames on a canvas */
const seq = $('#cup-seq');
if (seq) {
  const N = 40, g = seq.getContext('2d'), im = []; let shown = -1, cur = 0;
  const draw = i => { let k = i; while (k > 0 && !im[k]?.ok) k--; if (!im[k]?.ok || k === shown) return; shown = k; g.clearRect(0, 0, seq.width, seq.height); g.drawImage(im[k], 0, 0, seq.width, seq.height); };
  const load = i => { if (i >= N || im[i]) return; const m = im[i] = new Image(); m.onload = () => { m.ok = true; if (i === 0) draw(0); }; m.src = `assets/3d/cup/${String(i).padStart(2, '0')}.webp`; };
  load(0);
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { for (let i = 0; i < N; i++) load(i); o.disconnect(); } }, { rootMargin: '900px' }).observe(seq);
  const tick = () => { requestAnimationFrame(tick); const r = seq.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) return;
    const goal = Math.min(1, Math.max(0, (innerHeight - r.top - r.height * .35) / (innerHeight * .8))) * (N - 1); cur += (goal - cur) * (calm ? 1 : .12); draw(Math.round(cur)); };
  requestAnimationFrame(tick);
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, .04) || .016; last = now;
  const y = scrollY, dy = y - sy; sy = y;
  for (const s of secs) { const t = rgb(s.el.dataset.bg); s.cur = s.cur.map((c, i) => c + (t[i] - c) * Math.min(1, dt * 6)); }
  let i = secs.findIndex((s, k) => k && s.top - y > -72); const end = i < 0; if (end) i = secs.length;
  const up = secs[i - 1], down = secs[Math.min(i, secs.length - 1)];
  document.body.style.backgroundColor = `rgb(${up.cur.map(c => Math.round(c * 255))})`;
  let gather = null, roast = .72;
  if (gatherEl) { const r = gatherEl.getBoundingClientRect(); if (r.top < H * .8 && r.bottom > H * .2) { gather = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: Math.min(r.width, r.height) * .43 }; roast = +gatherEl.dataset.roast / 100; } }
  const pvx = ptr.x === null ? 0 : ptr.x - ptr.lx, pvy = ptr.y - ptr.ly; ptr.lx = ptr.x ?? ptr.lx; ptr.ly = ptr.y;
  fluid.frame(dt, { B: end ? 1e4 : down.top - y, color: down.cur, dy, gather, roast, px: ptr.x, py: ptr.y, pvx, pvy });
  if (letters.length && y < H && !calm) letters.forEach(l => {
    const on = i === 1, a = on ? fluid.surface(l._x) - (secs[1].top - y) : 0, b = on ? fluid.surface(l._x + 26) - fluid.surface(l._x - 26) : 0;
    l._a = (l._a ?? 0) + (a - (l._a ?? 0)) * .14; l._b = (l._b ?? 0) + (b - (l._b ?? 0)) * .1;
    l.style.transform = `translateY(${l._a.toFixed(1)}px) rotate(${(l._b * .32).toFixed(2)}deg)`;
  });
}
// Without WebGL every section simply keeps its own flat colour.
import('./fluid.js').then(m => m.createFluid(canvas, light, calm)).then(f => {
  fluid = f; document.documentElement.classList.add('gl'); fit();
  addEventListener('resize', fit); new ResizeObserver(measure).observe($('main')); document.fonts.ready.then(measure);
  requestAnimationFrame(frame);
  if (!calm && letters.length) setTimeout(() => { fluid.pourAt(innerWidth * .72, -20, 1.5); setTimeout(() => fluid.leap(16), 700); }, 900);
}).catch(e => { canvas.remove(); console.warn('Liquid unavailable:', e.message); });
cart.paint();
