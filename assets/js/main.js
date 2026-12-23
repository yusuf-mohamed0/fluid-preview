const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const small = () => innerWidth <= 820;

/* ---------- navigation ---------- */
const nav = $('.nav'), toggle = $('.nav-toggle');
function setNav(open) {
  nav.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open);
  toggle.textContent = open ? 'Close' : 'Menu'; document.body.style.overflow = open ? 'hidden' : '';
}
toggle.addEventListener('click', () => setNav(!nav.classList.contains('open')));
$$('#nav-links a').forEach(a => a.addEventListener('click', () => setNav(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); toggle.focus(); } });

/* ---------- story: words fill in as you scroll ---------- */
const story = $('[data-words]');
for (const node of [...story.childNodes]) {
  if (node.nodeType === 1) { node.classList.add('w'); continue; }
  const f = document.createDocumentFragment();
  node.textContent.split(/(\s+)/).forEach(t => {
    if (!t.trim()) return f.append(t);
    const s = document.createElement('span'); s.className = 'w'; s.textContent = t; f.append(s);
  });
  node.replaceWith(f);
}
const words = $$('.w', story);

/* ---------- what is in the cup ---------- */
// parts: coffee, milk, foam, water
const toMix = p => { const n = p.reduce((a, b) => a + b) || 1; return { milk: p[1] / n, foam: p[2] / n, water: p[3] / n, fill: clamp(.35 + n / 160) }; };
const PARTS = ['Coffee', 'Milk', 'Foam', 'Water'];
const buttons = $$('#drink-list button');
const drinks = buttons.map(b => ({ name: $('.n', b).textContent, parts: b.dataset.mix.split(',').map(Number) }));
const byName = n => toMix(drinks.find(d => d.name === n).parts);
let picked = 0, stir = 0;
buttons.forEach((b, i) => {
  const bar = document.createElement('span'); bar.className = 'bar';
  drinks[i].parts.forEach((v, k) => { if (v) { const s = document.createElement('i'); s.className = 'c' + k; s.style.flex = v; s.textContent = v >= 20 ? PARTS[k] : ''; s.title = PARTS[k]; bar.append(s); } });
  b.append(bar);
  const pick = () => { if (picked === i) return; picked = i; stir = 1; paint(); };
  b.addEventListener('click', pick);
});
const paint = () => buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === picked));
paint();

const sliders = $$('#mixer input'), mixName = $('#mix-name');
let own;
function readMixer(e) {
  const p = sliders.map(s => +s.value), n = p.reduce((a, b) => a + b), pct = p.map(v => v / n * 100);
  sliders.forEach((s, i) => { s.style.setProperty('--p', (s.value - s.min) / (s.max - s.min) * 100 + '%'); s.previousElementSibling.textContent = Math.round(pct[i]) + '%'; });
  own = toMix(p); own.fill = clamp(.25 + n / 26);
  const best = drinks.map(d => [d.parts.reduce((a, v, i) => a + (v - pct[i]) ** 2, 0), d.name]).sort((a, b) => a[0] - b[0])[0][1].toLowerCase();
  if (mixName.textContent !== best) mixName.textContent = best;
  mixName.parentNode.firstChild.textContent = /^[aeiou]/.test(best) ? 'Closest to an ' : 'Closest to a ';
  if (e) stir = 1;
}
sliders.forEach(s => s.addEventListener('input', readMixer)); readMixer();

/* ---------- choreography ---------- */
// x,y: position in the viewport (-1..1). s,w: max height / width. rx,ry,rz: rotation.
const P = (x, y, s, w, rx, ry, rz, o = {}) => ({ x, y, s, w, rx, ry, rz, steam: 1, drops: 0, saucer: 0, ...o });
const POSES = {
  wide: {
    hero: P(.04, -.08, .5, .4, .36, -.12, -.12, { drops: 1 }), story: P(.6, -.02, .56, .34, .92, .5, .16),
    dayIn: P(-.48, -.02, .6, .4, .3, 5.9, -.06), dayOut: P(-.48, -.02, .6, .4, .42, 12.3, .08),
    drinks: P(.57, -.04, .6, .34, .66, 12.75, .06), mix: P(-.5, -.04, .62, .38, .74, 12.4, -.1),
    visit: P(.52, -.12, .58, .38, .42, 12.2, .14), foot: P(.02, .02, .4, .4, .3, 12.46, 0, { saucer: 1 })
  },
  tall: {
    hero: P(.02, -.2, .4, .74, .42, -.15, -.12, { drops: 1 }), story: P(.12, -.42, .36, .66, .85, .5, .14),
    dayIn: P(0, .3, .36, .68, .34, 5.9, -.06), dayOut: P(0, .3, .36, .68, .42, 12.3, .08),
    drinks: P(0, .5, .27, .6, .72, 12.75, .04), mix: P(0, .5, .27, .6, .74, 12.4, -.08),
    visit: P(.1, -.5, .34, .66, .42, 12.2, .12), foot: P(0, .16, .3, .6, .32, 12.46, 0, { saucer: 1 })
  }
};
const DAY = [['#54301f', 'Espresso'], ['#96431f', 'Flat white'], ['#4b1f33', 'Cappuccino'], ['#141a33', 'Latte']];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const day = $('#day'), chapters = $$('.chapter'), ghost = $('#ghost'), bar = $('#day-bar');
let stops = [], tints = [], dayTop = 0, dayLen = 1, storyTop = 0, storyH = 1, drinksTop = 0, mixTop = 0, vh = 1, max = 1;

function measure() {
  vh = innerHeight; max = document.documentElement.scrollHeight - vh;
  const top = e => e.getBoundingClientRect().top + scrollY, set = POSES[small() ? 'tall' : 'wide'];
  stops = []; tints = [];
  // a section holds its pose from the moment it is settled until it starts to leave
  const hold = (pose, bg, a, b) => { a = clamp(a, 0, max); b = clamp(Math.max(a, b), 0, max); stops.push([a, set[pose]], [b, set[pose]]); tints.push([a, bg], [b, bg]); };
  for (const e of $$('[data-pose]')) {
    if (e.id === 'drinks') {
      dayTop = top(day); dayLen = day.offsetHeight - vh;
      stops.push([dayTop - vh * .1, set.dayIn], [dayTop + dayLen, set.dayOut]);
      DAY.forEach(([c], i) => tints.push([dayTop + dayLen * (i + .12) / 4, rgb(c)], [dayTop + dayLen * (i + .82) / 4, rgb(c)]));
    }
    const t = top(e), h = e.offsetHeight;
    if (e.id === 'top') hold('hero', rgb(e.dataset.bg), 0, 0);
    else hold(e.dataset.pose, rgb(e.dataset.bg), t - vh * .15, t + h - vh * .95);
    if (e.id === 'story') { storyTop = top(story); storyH = story.offsetHeight; }
    if (e.id === 'drinks') drinksTop = t; if (e.id === 'mix') mixTop = t;
  }
}
function between(list, y, mixer) {
  if (y <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) if (y <= list[i][0]) {
    const [a, A] = list[i - 1], [b, B] = list[i]; return mixer(A, B, b > a ? ease((y - a) / (b - a)) : 1);
  }
  return list.at(-1)[1];
}
const mixPose = (A, B, t) => { const o = {}; for (const k in A) o[k] = lerp(A[k], B[k], t); return o; };
const mixRgb = (A, B, t) => A.map((v, i) => lerp(v, B[i], t));

let lastY = -1, navY = 0, hour = '';
function layout(y) {
  if (y === lastY) return; lastY = y;
  document.body.style.backgroundColor = `rgb(${between(tints, y, mixRgb).map(Math.round)})`;
  const k = clamp((y + vh * .85 - storyTop) / (storyH + vh * .25)) * words.length;
  words.forEach((w, i) => w.classList.toggle('on', i < k));
  const p = (y - dayTop) / dayLen, q = clamp(p) * 4;
  bar.style.transform = `scaleX(${clamp(p)})`;
  chapters.forEach((c, i) => {
    const l = q - i, inn = i ? clamp((l + .02) / .16) : 1, out = i < 3 ? 1 - clamp((l - .82) / .16) : 1, o = Math.min(inn, out);
    c.style.opacity = o; c.style.visibility = o > .01 ? 'visible' : 'hidden';
    c.style.translate = calm.matches ? '' : `0 ${(1 - inn) * 50 - (1 - out) * 50}px`;
  });
  const h = chapters[Math.min(3, Math.floor(q + .02))].dataset.hour;
  if (h !== hour) ghost.textContent = hour = h;
  ghost.style.opacity = .1 * clamp((p + .1) * 8) * clamp((1.1 - p) * 8);
  if (Math.abs(y - navY) > 6) { nav.classList.toggle('away', y > navY && y > vh * .5 && !nav.classList.contains('open')); navY = y; }
}
function target(y) {
  if (y > mixTop - vh * .5) return y > mixTop + vh * 1.1 ? byName('Latte') : own;
  if (y > drinksTop - vh * .5) return toMix(drinks[picked].parts);
  if (y > dayTop - vh * .3) return byName(DAY[clamp(Math.floor((y - dayTop) / dayLen * 4 + .1), 0, 3)][1]);
  return byName('Flat white');
}

/* ---------- frame loop ---------- */
measure(); layout(scrollY);
let cup = null, sy = scrollY, py = sy, last = 0, time = 0, liquid = { ...byName('Flat white'), stir: 0 };
const mouse = { x: 0, y: 0, sx: 0, sy: 0 }, canvas = $('#scene');
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; } }, { passive: true });

let size = '';
function fit() {
  measure(); lastY = -1; layout(scrollY);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (cup && size !== w + 'x' + h) { size = w + 'x' + h; cup.resize(w, h); }
}
addEventListener('resize', fit); new ResizeObserver(fit).observe($('#main')); document.fonts?.ready.then(fit);

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, .05); last = now;
  const y = scrollY, still = calm.matches; layout(y);
  if (!cup) return;
  sy = still ? y : lerp(sy, y, 1 - Math.exp(-dt * 7));
  const vel = clamp((sy - py) / Math.max(dt, .008) / 260, -9, 9); py = sy;
  if (!still) time += dt;
  mouse.sx = lerp(mouse.sx, mouse.x, .06); mouse.sy = lerp(mouse.sy, mouse.y, .06);
  const goal = target(y), r = 1 - Math.exp(-dt * 4);
  for (const k in goal) liquid[k] = lerp(liquid[k], goal[k], r);
  stir = lerp(stir, 0, 1 - Math.exp(-dt * 1.6)); liquid.stir = still ? 0 : lerp(liquid.stir, stir, .12);
  const pose = { ...between(stops, sy, mixPose) };
  if (!still) { pose.ry += mouse.sx * .22; pose.rx += mouse.sy * .07; }
  cup.render(pose, liquid, still ? { x: 0, y: 0 } : { x: (mouse.x - mouse.sx) * 5, y: vel }, time + 4, dt);
}
requestAnimationFrame(frame);

// The page is complete without the cup, so a missing WebGL or failed download never blocks it.
import('./cup.js').then(m => { cup = m.createCup(canvas); fit(); }).catch(e => { canvas.remove(); console.warn('3D cup unavailable:', e.message); });
