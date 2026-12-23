// Page features. Each block only runs where its markup exists.
import { ING, DRINKS, MOODS, BEANS, ROASTS, BRANCHES, BREWS, BITES } from './data.js';
import { Glass } from './glass.js';
import { cart, store, money, el } from './cart.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const drink = id => DRINKS.find(d => d.id === id);

/* customise a drink */
const dlg = $('#drink');
let open = null;
if (dlg) {
  const g = new Glass($('canvas', dlg), calm), form = $('form', dlg);
  const price = () => { const f = new FormData(form); return open.p + (f.get('size') === 'Large' ? 20 : 0) + (f.get('milk') === 'Oat milk' ? 25 : 0) + (f.get('shot') ? 30 : 0); };
  const paint = () => {
    const f = new FormData(form), oat = f.get('milk') === 'Oat milk', k = f.get('size') === 'Large' ? 1.12 : 1;
    let l = open.l.map(([a, b]) => [oat && a === 'milk' ? 'oat' : a, b * k]);
    if (f.get('shot')) { const i = l.findIndex(x => x[0] === 'espresso'); i < 0 ? l.splice(Math.max(1, l.length - 1), 0, ['espresso', 9]) : l = l.map((x, j) => j === i ? [x[0], x[1] + 8] : x); }
    const sum = l.reduce((a, x) => a + x[1], 0); if (sum > 98) l = l.map(x => [x[0], x[1] * 98 / sum]);
    g.set(l); $('.buy', dlg).textContent = `Add to order, ${money(price())}`;
  };
  form.addEventListener('change', paint);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-drink]'); if (!b) return;
    open = drink(b.dataset.drink); form.reset(); $('h2', dlg).textContent = open.n; $('.about', dlg).textContent = open.d;
    $('.milks', dlg).hidden = !open.l.some(x => x[0] === 'milk'); g.layers = []; dlg.showModal(); paint();
  });
  form.addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(form);
    cart.add(open.n, [f.get('size'), $('.milks', dlg).hidden ? '' : f.get('milk'), f.get('shot') && 'extra shot'].filter(Boolean).join(', '), price(), { from: $('canvas', dlg), kind: 'drink', layers: g.layers.map(l => l.k).concat(g.ice ? 'ice' : []) }); dlg.close();
  });
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
}

/* runs for every page that is opened */
export function init() {
/* mood picker: recolours the whole section */
const mood = $('#mood');
if (mood) {
  const g = new Glass($('canvas', mood), calm), bs = $$('.moods button', mood);
  const pick = i => {
    const m = MOODS[i], d = drink(m.drink); mood.dataset.bg = m.c; mood.style.setProperty('--bg', m.c);
    bs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); g.set(d.l);
    $('h3', mood).textContent = d.n; $('.why', mood).textContent = m.w; $('.go', mood).dataset.drink = d.id; $('.go', mood).textContent = `Get it, ${money(d.p)}`;
  };
  bs.forEach((b, i) => b.addEventListener('click', () => pick(i))); pick(0);
}

/* build your own glass */
const lab = $('#lab');
if (lab) {
  const g = new Glass($('canvas', lab), calm); let mix = ['berry', 'oat', 'espresso'], ice = false;
  const size = () => mix.reduce((a, k) => a + ING[k].d, 0), cost = () => 25 + mix.reduce((a, k) => a + ING[k].p, 0);
  const name = () => {
    if (!mix.length) return 'An empty glass';
    const first = { berry: 'Pink', matcha: 'Green', caramel: 'Golden', vanilla: 'Sunny', cocoa: 'Velvet', oat: 'Soft', milk: 'Milky', foam: 'Cloudy', tonic: 'Fizzy', water: 'Clear', espresso: 'Bold' };
    const last = mix.length > 4 ? 'Tidal wave' : ice ? 'Iceberg' : mix.filter(k => k === 'espresso').length > 1 ? 'Riptide' : mix.includes('foam') ? 'Drift' : mix.includes('espresso') ? 'Current' : 'Ripple';
    return `${first[mix.find(k => k !== 'espresso') || 'espresso']} ${last.toLowerCase()}`;
  };
  const paint = () => {
    g.set([...mix.map(k => [k, ING[k].d]), ...(ice ? [['ice', 0]] : [])]);
    $('.name', lab).textContent = name(); $('.recipe', lab).textContent = mix.length ? mix.map(k => ING[k].n).join(', ') + (ice ? ', ice' : '') : 'Tap an ingredient to pour it in.';
    $$('[data-ing]', lab).forEach(b => { const k = b.dataset.ing; if (k === 'ice') b.setAttribute('aria-pressed', ice); else b.disabled = size() + ING[k].d > 98; });
    $('.buy', lab).textContent = `Add to order, ${money(cost())}`; $('.buy', lab).disabled = !mix.length; $('.undo', lab).disabled = $('.empty', lab).disabled = !mix.length;
  };
  lab.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ing === 'ice') ice = !ice; else if (b.dataset.ing) mix.push(b.dataset.ing);
    else if (b.matches('.undo')) mix.pop(); else if (b.matches('.empty')) { mix = []; ice = false; }
    else if (b.matches('.buy')) return cart.add(name(), $('.recipe', lab).textContent, cost(), { from: $('canvas', lab), kind: 'drink', layers: [...mix, ...(ice ? ['ice'] : [])] });
    paint();
  }); paint();
}

/* beans in orbit: drag, swipe, arrow keys or buttons; the whole section takes the colour of the bag in front */
const orbit = $('.orbit');
if (orbit) {
  const sec = orbit.closest('section'), items = $$('li', orbit), dots = $$('.beads i', sec), n = items.length, ghost = $('.ghost', orbit), take = $('.take', sec);
  let pos = calm ? 1 : -.4, goal = 1, speed = 0, drag = null, moved = false, front = -1, W = 1, raf = 0, last = 0;
  const wrap = d => ((d + n / 2) % n + n) % n - n / 2;
  const show = i => {
    if (i === front) return; front = i; const b = BEANS[i]; sec.dataset.bg = b.c; sec.style.setProperty('--bg', b.c); sec.style.setProperty('--bag', b.i);
    ghost.textContent = b.n; ghost.style.setProperty('--n', Math.max(5, b.n.length)); if (!calm) ghost.animate([{ transform: 'translate(-50%,-38%) scale(.86,1.12)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,1.5,.4,1)' });
    $('.notes', sec).textContent = b.notes; $('.from', sec).textContent = b.o; take.textContent = `Add 250 g, ${money(b.p)}`; dots.forEach((d, k) => d.classList.toggle('on', k === i));
  };
  const draw = t => {
    const small = W < 700;
    items.forEach((li, i) => {
      const d = wrap(i - pos), a = d / n * Math.PI * 2, z = Math.cos(a), k = (z + 1) / 2, x = Math.sin(a) * W * (small ? .43 : .39), bob = calm ? 0 : Math.sin(t / 1100 + i * 1.7) * 7;
      li.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${(z * (small ? 20 : 34) + bob - 12).toFixed(1)}px,0) rotateY(${(-Math.sin(a) * 38).toFixed(1)}deg) rotate(${(Math.sin(a) * 7).toFixed(1)}deg) scale(${(.36 + .64 * k ** 1.5).toFixed(3)})`;
      li.style.zIndex = Math.round(k * 100); li.style.filter = k > .93 ? 'none' : `blur(${((1 - k) * 3.2).toFixed(1)}px) brightness(${(.82 + k * .18).toFixed(2)})`;
    });
  };
  const tick = t => {
    const dt = Math.min(.04, (t - last) / 1000); last = t; if (!sec.isConnected) return;
    if (!drag) { if (calm) pos = goal; else { speed += ((goal - pos) * 70 - speed * 13) * dt; pos += speed * dt; } }
    show(((Math.round(pos) % n) + n) % n); draw(t); raf = requestAnimationFrame(tick);
  };
  const go = d => { goal = Math.round(goal) + d; };
  new ResizeObserver(() => { W = orbit.clientWidth; draw(last); }).observe(orbit);
  new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(tick); } }).observe(orbit);
  orbit.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, p: pos, lx: e.clientX, v: 0 }; moved = false; });
  const move = e => {
    if (!drag) return; const dx = e.clientX - drag.x; if (!moved && Math.abs(dx) > 7) { moved = true; try { orbit.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } }
    if (moved) { drag.v = drag.v * .6 + (e.clientX - drag.lx) * .4; drag.lx = e.clientX; pos = drag.p - dx / (W * .3); }
  };
  const drop = () => { if (!drag) return; if (moved) { goal = Math.round(pos - Math.max(-1.6, Math.min(1.6, drag.v * .06))); speed = -drag.v * .12; } drag = null; };
  orbit.addEventListener('pointermove', move); orbit.addEventListener('pointerup', drop); orbit.addEventListener('pointercancel', drop); orbit.addEventListener('lostpointercapture', drop); orbit.addEventListener('pointerleave', e => { if (!moved) drop(e); });
  // a side bag comes to the front; the front bag opens its page
  orbit.addEventListener('click', e => { const li = e.target.closest('li'); if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; } if (li) { const d = Math.round(wrap(items.indexOf(li) - goal)); if (d) { e.preventDefault(); e.stopPropagation(); go(d); } } });
  orbit.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(d); } });
  orbit.addEventListener('focusin', e => { const i = items.indexOf(e.target.closest('li')); if (i >= 0 && e.target.matches(':focus-visible')) go(Math.round(wrap(i - goal))); });
  $('.prev', sec).addEventListener('click', () => go(-1)); $('.next', sec).addEventListener('click', () => go(1));
  take.addEventListener('click', () => { const b = BEANS[front]; cart.add(`${b.n} beans`, '250 g, Whole bean, just once', b.p, { from: $('img', items[front]), kind: 'bag', color: b.i }); });
  show(1);
}

/* roast dial: drives the 3D beans */
const dial = $('#roast-dial');
if (dial) {
  const box = $('[data-gather]'), paint = () => {
    const v = +dial.value, r = ROASTS.findLast(x => v >= x[0]); box.dataset.roast = v; dial.style.setProperty('--p', v + '%');
    dial.setAttribute('aria-valuetext', r[1]); $('#roast-name').textContent = r[1]; $('#roast-text').textContent = r[2];
  };
  dial.addEventListener('input', paint); paint();
}

/* menu filters */
const menu = $('#menu-list');
if (menu) {
  const q = $('#menu-search'), chips = $$('.filters button[data-tag]'); let tag = 'all';
  const paint = () => {
    let n = 0; const s = q.value.trim().toLowerCase();
    for (const li of menu.children) { const ok = (tag === 'all' || li.dataset.t.split(' ').includes(tag)) && li.textContent.toLowerCase().includes(s); li.hidden = !ok; n += ok; }
    $('#menu-none').hidden = n > 0; $('#menu-count').textContent = `${n} drinks`;
  };
  chips.forEach(c => c.addEventListener('click', () => { tag = c.dataset.tag; chips.forEach(x => x.setAttribute('aria-pressed', x === c)); paint(); }));
  q.addEventListener('input', paint);
  $('#surprise').addEventListener('click', () => { const on = $$('[data-drink]', menu).filter(b => !b.parentElement.hidden); on[Math.random() * on.length | 0]?.click(); });
}
$$('[data-bite]').forEach(b => b.addEventListener('click', () => cart.add(b.dataset.bite, 'From the oven', +b.dataset.p, { from: $('img', b.parentElement), kind: BITES.find(x => x[1] === b.dataset.bite)[0] })));

/* bean shop */
$$('form[data-bean]').forEach(f => {
  const b = BEANS.find(x => x.id === f.dataset.bean), price = () => { const d = new FormData(f); return Math.round(b.p * (d.get('size') === '1 kg' ? 3.6 : 1) * (d.get('plan') === 'Every 2 weeks' ? .9 : 1)); };
  const paint = () => { $('.buy', f).textContent = `Add, ${money(price())}`; };
  f.addEventListener('change', paint); paint();
  f.addEventListener('submit', e => { e.preventDefault(); const d = new FormData(f); cart.add(`${b.n} beans`, `${d.get('size')}, ${d.get('grind')}, ${d.get('plan').toLowerCase()}`, price(), { from: $('img', f.parentElement), kind: 'bag', color: b.i }); });
});

/* brew guide: amounts and timer */
const brew = $('#brewer');
if (brew) {
  let m = BREWS[0], cups = 2, t = 0, run = false, prev = 0;
  const time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, end = () => m.s.at(-1)[0];
  const ring = $('.ring', brew), go = $('.start', brew);
  const paint = () => {
    const dose = m.dose * cups; $('#cups-n').textContent = cups; $('#dose').textContent = `${dose} g`; $('#water').textContent = `${dose * m.ratio} ml`; $('#ratio').textContent = `1 to ${m.ratio}`; $('#grind').textContent = m.g; $('#temp').textContent = m.temp;
    $('#brew-steps').replaceChildren(...m.s.map(([a, n, d]) => el('li', {}, el('b', { textContent: time(a) }), el('div', {}, el('strong', { textContent: n }), el('p', { textContent: d })))));
    $$('[data-brew]', brew).forEach(b => b.setAttribute('aria-pressed', b.dataset.brew === m.id)); clock();
  };
  const clock = () => {
    $('.clock', brew).textContent = time(t); ring.style.setProperty('--p', Math.min(1, t / end()));
    const i = m.s.findLastIndex(s => t >= s[0]); [...$('#brew-steps').children].forEach((li, k) => { li.classList.toggle('now', k === i && (run || t > 0)); li.classList.toggle('past', k < i); });
    go.textContent = run ? 'Pause' : t >= end() ? 'Start again' : t ? 'Carry on' : 'Start timer';
  };
  const tick = n => { if (!run || !brew.isConnected) return; t += Math.min(1.5, (n - prev) / 1000); prev = n; if (t >= end()) { t = end(); run = false; } clock(); if (run) requestAnimationFrame(tick); };
  go.addEventListener('click', () => { if (t >= end()) t = 0; run = !run; prev = performance.now(); clock(); requestAnimationFrame(tick); });
  $('.reset', brew).addEventListener('click', () => { run = false; t = 0; clock(); });
  $$('[data-brew]', brew).forEach(b => b.addEventListener('click', () => { m = BREWS.find(x => x.id === b.dataset.brew); run = false; t = 0; paint(); }));
  $('#less').addEventListener('click', () => { cups = Math.max(1, cups - 1); paint(); }); $('#more').addEventListener('click', () => { cups = Math.min(8, cups + 1); paint(); });
  paint();
}

/* open now, in Cairo time */
const badges = $$('[data-branch]');
if (badges.length) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), h = +p.hour + p.minute / 60, at = x => `${x % 12 || 12} ${x % 24 < 12 ? 'am' : 'pm'}`;
  badges.forEach(b => { const w = BRANCHES[b.dataset.branch].h, [o, c] = w[day], y = w[(day + 6) % 7][1] - 24, yes = (h >= o && h < c) || h < y; b.textContent = yes ? `Open now, until ${at(h < y ? y : c)}` : `Closed, opens ${at(h < o ? o : w[(day + 1) % 7][0])}`; b.classList.toggle('shut', !yes); });
}

/* table booking (demo) */
const book = $('#booking');
if (book) {
  const d = new Date(), iso = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; $('[name=date]', book).min = iso(d); $('[name=date]', book).value = iso(new Date(d.getTime() + 864e5));
  book.addEventListener('submit', e => { e.preventDefault(); const f = new FormData(book); $('#booked').textContent = `Table for ${f.get('people')} at ${f.get('branch')}, ${f.get('date')} at ${f.get('time')}. This is a preview, so nothing was sent.`; $('#booked').hidden = false; $('#booked').focus(); });
}

/* stamp card */
const card = $('#stamps');
if (card) {
  let n = store.get('stamps', 3);
  const paint = () => { [...card.children].forEach((b, i) => { b.classList.toggle('on', i < n); b.setAttribute('aria-pressed', i < n); }); $('#stamp-text').textContent = n >= 8 ? 'Full card. Your next drink is on us.' : `${n} down, ${8 - n} to go.`; $('#stamp-reset').hidden = n < 8; };
  [...card.children].forEach((b, i) => b.addEventListener('click', () => { n = i + 1 === n ? i : i + 1; store.set('stamps', n); paint(); document.dispatchEvent(new CustomEvent('fluid:toss', { detail: b })); }));
  document.addEventListener('fluid:stamps', () => { if (card.isConnected) { n = store.get('stamps', 3); paint(); } });
  $('#stamp-reset').addEventListener('click', () => { n = 0; store.set('stamps', 0); paint(); }); paint();
}

/* catch the beans */
const game = $('#game');
if (game) {
  const c = $('canvas', game), g = c.getContext('2d'), go = $('.btn', game), im = new Image(), cup = new Image(); im.src = 'assets/3d/beans-sprite.webp'; cup.src = 'assets/3d/cup-side.webp';
  const GOAL = 15; let W = 1, H = 1, x = .5, tx = .5, fall = [], pops = [], score = 0, left = 0, last = 0, next = 0, squash = 0;
  new ResizeObserver(() => { const r = Math.min(devicePixelRatio, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); draw(); }).observe(c);
  const cw = () => Math.min(150, W * .28);
  const aim = e => { const r = c.getBoundingClientRect(); tx = Math.min(.95, Math.max(.05, (e.clientX - r.left) / r.width)); };
  c.addEventListener('pointermove', aim); c.addEventListener('pointerdown', aim);
  c.addEventListener('keydown', e => { const d = { ArrowLeft: -.12, ArrowRight: .12 }[e.key]; if (d) { e.preventDefault(); tx = Math.min(.95, Math.max(.05, tx + d)); } });
  const text = () => { $('#game-score').textContent = score; $('#game-time').textContent = Math.ceil(left); };
  function draw() {
    g.clearRect(0, 0, W, H); const s = cw(), top = H - s * .98;
    for (const b of fall) { g.save(); g.translate(b.x * W, b.y); g.rotate(b.r); if (im.complete) g.drawImage(im, b.k * 160, 0, 160, 160, -b.s / 2, -b.s / 2, b.s, b.s); g.restore(); }
    if (cup.complete) { g.save(); g.translate(x * W, H - 4); g.rotate((tx - x) * .7); g.scale(1 + squash * .12, 1 - squash * .14); g.drawImage(cup, -s / 2, -s, s, s); g.restore(); }
    g.textAlign = 'center'; g.font = '30px "Bagel Fat One"'; for (const o of pops) { g.globalAlpha = Math.max(0, 1 - o.t); g.fillStyle = '#2a0f08'; g.fillText(o.w, o.x, top - o.t * 60); } g.globalAlpha = 1;
  }
  function tick(n) {
    const dt = Math.min(.04, (n - last) / 1000); last = n; if (!game.isConnected || left <= 0) return;
    left = Math.max(0, left - dt); x += (tx - x) * Math.min(1, dt * 14); squash *= 1 - dt * 7; next -= dt;
    if (next < 0) { next = .34 + Math.random() * .3; fall.push({ x: .07 + Math.random() * .86, y: -40, v: 120 + Math.random() * 90, r: Math.random() * 6, w: (Math.random() - .5) * 7, s: 44 + Math.random() * 16, k: Math.random() < .2 ? 3 : Math.random() * 3 | 0 }); }
    const s = cw(), rim = H - s * .93;
    fall = fall.filter(b => {
      const was = b.y; b.v += 330 * dt; b.y += b.v * dt; b.r += b.w * dt;
      if (was < rim && b.y >= rim && Math.abs(b.x - x) * W < s * .52) { const bad = b.k === 3; score = Math.max(0, score + (bad ? -2 : 1)); squash = 1; pops.push({ x: b.x * W, t: 0, w: bad ? '-2' : '+1' }); return false; }
      return b.y < H + 40;
    });
    pops = pops.filter(o => (o.t += dt * 1.6) < 1); text(); draw();
    if (left > 0) return requestAnimationFrame(tick);
    const today = new Date().toDateString(), won = score >= GOAL, had = store.get('won') === today;
    if (won && !had) { store.set('won', today); store.set('stamps', Math.min(8, store.get('stamps', 3) + 1)); document.dispatchEvent(new Event('fluid:stamps')); }
    $('#game-text').textContent = !won ? `${score} beans. You need ${GOAL} for a stamp, so go again.` : had ? `${score} beans! You already won today's stamp, but nice hands.` : `${score} beans! One stamp is on your card.`;
    go.hidden = false; go.textContent = 'Play again';
  }
  go.addEventListener('click', () => { score = 0; left = 20; fall = []; pops = []; next = 0; last = performance.now(); go.hidden = true; $('#game-text').textContent = 'Catch the roasted ones. Green beans cost you two.'; c.focus({ preventScroll: true }); requestAnimationFrame(tick); });
  im.onload = cup.onload = draw; left = 0;
}
}
