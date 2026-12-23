import { cart } from './cart.js';
import { init } from './features.js';
import { play } from './clicks.js';
import './guard.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, light = innerWidth < 820, html = document.documentElement;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), css = c => `rgb(${c.map(v => Math.round(v * 255))})`;
const ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;

/* phone navigation */
const top = $('.top'), toggle = $('.toggle');
const setNav = o => { top.classList.toggle('open', o); toggle.setAttribute('aria-expanded', o); toggle.textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; };
toggle.addEventListener('click', () => setNav(!top.classList.contains('open')));
addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('open')) { setNav(false); toggle.focus(); } });

/* everything that belongs to the page on screen */
const canvas = $('#fluid'), io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('shown'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
let secs = [], letters = [], words = [], gatherEl = null, fluid = null, H = innerHeight, sy = scrollY, last = 0, flood = null, settle = 1;
const ptr = { x: null, y: 0, lx: 0, ly: 0 };
function measure() {
  H = innerHeight; for (const s of secs) s.top = s.el.getBoundingClientRect().top + scrollY;
  letters.forEach(l => { l.style.transform = ''; const r = l.getBoundingClientRect(); l._x = r.left + r.width / 2; });
  words = $$('main h1:not(.float),main h2,main h3,main .huge,main .lead,main .row .btn,.hero .btn,.trio p,.foot .huge,.foot-links div').filter(e => !e.closest('.solid,.orbit')).map(e => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); return [r.left, r.top + scrollY, r.right, r.bottom + scrollY]; }).filter(r => r[2] > r[0]);
}
function fit() { measure(); fluid?.resize(canvas.clientWidth, canvas.clientHeight); }
const sized = new ResizeObserver(measure);
function boot() {
  secs = $$('[data-bg]').map(el => ({ el, cur: rgb(el.dataset.bg), top: 0 })); letters = $$('.float .b'); gatherEl = $('[data-gather]');
  $$('.rv').forEach(e => io.observe(e)); cup(); init(); measure(); sized.disconnect(); sized.observe($('main'));
}

/* the cup turns and tips towards you as you scroll: rendered frames on a canvas */
function cup() {
  const seq = $('#cup-seq'); if (!seq) return;
  const N = 40, g = seq.getContext('2d'), im = []; let shown = -1, cur = 0;
  const draw = i => { let k = i; while (k > 0 && !im[k]?.ok) k--; if (!im[k]?.ok || k === shown) return; shown = k; g.clearRect(0, 0, seq.width, seq.height); g.drawImage(im[k], 0, 0, seq.width, seq.height); };
  const load = i => { if (im[i]) return; const m = im[i] = new Image(); m.onload = () => { m.ok = true; if (i === 0) draw(0); }; m.src = `assets/3d/cup/${String(i).padStart(2, '0')}.webp`; };
  load(0); new IntersectionObserver(([e], o) => { if (e.isIntersecting) { for (let i = 0; i < N; i++) load(i); o.disconnect(); } }, { rootMargin: '900px' }).observe(seq);
  const tick = () => {
    if (!seq.isConnected) return; requestAnimationFrame(tick); const r = seq.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) return;
    const goal = Math.min(1, Math.max(0, (innerHeight - r.top - r.height * .35) / (innerHeight * .8))) * (N - 1); cur += (goal - cur) * (calm ? 1 : .12); draw(Math.round(cur));
  };
  requestAnimationFrame(tick);
}

/* pages open in place: liquid in the next page's colour floods the screen, then drains to reveal it.
   Each page is still a normal HTML file, and any failure falls back to a normal page load. */
const framed = (() => { try { return self !== parent; } catch { return true; } })();
const file = u => new URL(u, location.href).pathname.split('/').pop() || 'index.html', pages = new Map();
let here = file(location.href), busy = false;
const fetchPage = name => { if (!pages.has(name)) pages.set(name, fetch(name).then(r => { if (!r.ok) throw Error(r.status); return r.text(); }).then(t => new DOMParser().parseFromString(t, 'text/html')).catch(e => { pages.delete(name); throw e; })); return pages.get(name); };
const wait = ms => new Promise(r => setTimeout(r, ms));
async function open(url, push = true, at = 0) {
  if (busy) return; busy = true; const u = new URL(url, location.href), name = file(u);
  try {
    const doc = await fetchPage(name), main = document.importNode($('main', doc), true); if (!$('[data-bg]', main)) throw Error('empty page');
    setNav(false); $$('dialog[open]').forEach(d => d.close()); const color = rgb($('[data-bg]', main).dataset.bg);
    if (fluid && !calm) { html.classList.add('leaving'); flood = { t: 0, color, from: null }; await wait(720); }
    if (push && !framed) { history.replaceState({ y: scrollY }, ''); history.pushState({ y: 0 }, '', u); }
    $('main').replaceWith(main); document.title = doc.title; here = name;
    $$('.top nav a').forEach(a => file(a.href) === name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    scrollTo({ top: at, behavior: 'instant' }); sy = scrollY; boot(); flood = null; settle = 0; html.classList.remove('leaving');
    if (u.hash) document.getElementById(u.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    main.focus({ preventScroll: true });
  } catch (e) { console.warn('Opening normally:', e.message); location.href = u.href; }
  busy = false;
}
const inner = e => { const a = e.target.closest?.('a[href]'); if (!a || a.target || a.origin !== location.origin || !/(\.html|\/)$/.test(a.pathname)) return null; return a; };
document.addEventListener('click', e => {
  const a = inner(e); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.getAttribute('href').startsWith('#')) return;
  e.preventDefault(); if (file(a.href) !== here) return open(a.href);
  setNav(false); $$('dialog[open]').forEach(d => d.close()); (a.hash ? document.getElementById(a.hash.slice(1)) : null)?.scrollIntoView() ?? (a.hash || scrollTo({ top: 0 }));
});
for (const t of ['pointerover', 'focusin']) document.addEventListener(t, e => { const a = inner(e); if (a && file(a.href) !== here) fetchPage(file(a.href)).catch(() => {}); });
if (!framed) { history.scrollRestoration = 'auto'; addEventListener('popstate', e => { if (file(location.href) !== here) open(location.href, false, e.state?.y || 0); }); }

/* pointer */
addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; }, { passive: true });
html.addEventListener('pointerleave', () => { ptr.x = null; });
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') ptr.x = null; });
const inkAt = y => { const k = secs.findIndex(s => s.top - scrollY > y), c = secs[k < 0 ? secs.length - 1 : Math.max(0, k - 1)].cur; return c[0] * .3 + c[1] * .6 + c[2] * .1 < .3 ? 'dark' : 'light'; };
addEventListener('click', e => {
  if (!e.clientX || e.target.closest('input,select,textarea,label,dialog,.arena')) return;
  const pressed = e.target.closest('a,button,summary,.solid');
  play(e.clientX, e.clientY, { small: !!pressed, on: e.target.closest('.solid') ? 'light' : inkAt(e.clientY), fluid: calm ? null : fluid });
});
document.addEventListener('fluid:toss', e => { const r = e.detail.getBoundingClientRect(); fluid?.toss(r.left + r.width / 2, r.top, 6); });

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, .04) || .016; last = now;
  const y = scrollY, dy = y - sy; sy = y;
  for (const s of secs) { const t = rgb(s.el.dataset.bg); s.cur = s.cur.map((c, i) => c + (t[i] - c) * Math.min(1, dt * 6)); }
  let i = secs.findIndex((s, k) => k && s.top - y > -72); const end = i < 0; if (end) i = secs.length;
  const up = secs[i - 1], down = secs[Math.min(i, secs.length - 1)]; let B = end ? 1e4 : down.top - y, color = down.cur, gather = null, roast = .72;
  document.body.style.backgroundColor = css(up.cur);
  if (flood) { flood.from ??= Math.min(B, H + 60); flood.t = Math.min(1, flood.t + dt / .62); B = mix(flood.from, -140, ease(flood.t)); color = flood.t < .02 ? color : flood.color; if (flood.t === 1) document.body.style.backgroundColor = css(flood.color); }
  else if (settle < 1) { settle = Math.min(1, settle + dt / .8); if (!end && B < H + 100) B = mix(H + 100, B, 1 - (1 - settle) ** 3); }
  if (gatherEl && !flood) { const r = gatherEl.getBoundingClientRect(); if (r.top < H * .8 && r.bottom > H * .2) { gather = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: Math.min(r.width, r.height) * .43 }; roast = +gatherEl.dataset.roast / 100; } }
  const pvx = ptr.x === null ? 0 : ptr.x - ptr.lx, pvy = ptr.y - ptr.ly; ptr.lx = ptr.x ?? ptr.lx; ptr.ly = ptr.y;
  if (ptr.x !== null && !light && Math.hypot(pvx, pvy) > 16 && Math.random() < .3) fluid.drip(ptr.x, ptr.y + 14, pvx);
  const avoid = flood ? null : words.filter(r => r[3] - y > -40 && r[1] - y < H + 40).map(r => [r[0], r[1] - y, r[2], r[3] - y]);
  fluid.frame(dt, { B, color, dy, gather, roast, avoid, px: ptr.x, py: ptr.y, pvx, pvy });
  if (letters.length && y < H && !calm) letters.forEach(l => {
    const on = i === 1 && !flood, a = on ? fluid.surface(l._x) - B : 0, b = on ? fluid.surface(l._x + 26) - fluid.surface(l._x - 26) : 0;
    l._a = (l._a ?? 0) + (a - (l._a ?? 0)) * .14; l._b = (l._b ?? 0) + (b - (l._b ?? 0)) * .1;
    l.style.transform = `translateY(${l._a.toFixed(1)}px) rotate(${(l._b * .32).toFixed(2)}deg)`;
  });
}

boot(); cart.paint();
// Without WebGL every section simply keeps its own flat colour.
import('./fluid.js').then(m => m.createFluid(canvas, light, calm)).then(f => {
  fluid = f; html.classList.add('gl'); fit(); addEventListener('resize', fit); document.fonts.ready.then(measure); requestAnimationFrame(frame);
  if (!calm && letters.length) setTimeout(() => { fluid.pourAt(innerWidth * .56, -20, 1.5); setTimeout(() => fluid.leap(5), 700); }, 900);
}).catch(e => { canvas.remove(); console.warn('Liquid unavailable:', e.message); });
