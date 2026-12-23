// Order drawer, kept in this browser only. Checkout is a demo: nothing is sent anywhere.
import { CURRENCY, BITES } from './data.js';
import { fly, LAND } from './fly.js';
const $ = (s, r = document) => r.querySelector(s);
export const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('fluid2-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('fluid2-' + k, JSON.stringify(v)); } catch { /* private mode: keep going without saving */ } }
};
export const money = n => `${CURRENCY} ${n}`;
export const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const box = $('#cart'), list = $('#cart-list');
let items = store.get('cart', []), flying = 0;
const mid = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
export const cart = {
  add(name, note, price, look) {
    // the look is copied before the lists repaint; the number goes up when the product lands
    const inside = box.open, row = () => [...list.children].find((_, k) => items[k]?.name === name), off = fly(look, () => mid((inside && box.open && row()) || $('.bag'))); if (off) flying++;
    const hit = items.find(i => i.name === name && i.note === note && i.price === price);
    hit ? hit.q++ : items.push({ name, note, price, q: 1 });
    this.save(); $('#say').textContent = `${name} added to your order`;
    const land = () => { const b = (inside && box.open && row()) || $('.bag'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); };
    if (off) setTimeout(() => { flying--; this.count(); land(); }, LAND * 1000); else land();
  },
  save() { store.set('cart', items); this.paint(); },
  count() { $('.bag b').textContent = Math.max(0, items.reduce((a, i) => a + i.q, 0) - flying); },
  paint() {
    const n = items.reduce((a, i) => a + i.q, 0), sum = items.reduce((a, i) => a + i.q * i.price, 0);
    this.count(); $('.bag').setAttribute('aria-label', `Your order, ${n} items`);
    list.replaceChildren(...items.map((it, k) => {
      const step = d => { it.q += d; if (it.q < 1) items.splice(k, 1); cart.save(); };
      return el('li', {}, el('div', {}, el('strong', { textContent: it.name }), el('small', { textContent: it.note })),
        el('div', { className: 'qty' }, el('button', { type: 'button', textContent: '−', ariaLabel: `One less ${it.name}`, onclick: () => step(-1) }), el('span', { textContent: it.q }), el('button', { type: 'button', textContent: '+', ariaLabel: `One more ${it.name}`, onclick: () => step(1) })),
        el('span', { className: 'cost', textContent: money(it.q * it.price) }));
    }));
    $('#cart-empty').hidden = n > 0; $('#cart-full').hidden = !n; $('#cart-sum').textContent = money(sum);
    const pair = BITES.find(b => !items.some(i => i.name === b[1])), p = $('#pair'); p.hidden = !pair || !n;
    if (pair) { $('img', p).src = `assets/3d/bites/${pair[0]}.webp`; $('strong', p).textContent = pair[1]; $('button', p).textContent = `Add, ${money(pair[2])}`; p.dataset.i = BITES.indexOf(pair); }
  }
};
$('.bag').addEventListener('click', () => { $('#cart-done').hidden = true; cart.paint(); box.showModal(); });
box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-close]')) box.close(); });
$('#pair button').addEventListener('click', () => { const b = BITES[$('#pair').dataset.i]; cart.add(b[1], 'From the oven', b[2], { from: $('#pair img'), kind: b[0] }); });
$('#cart-form').addEventListener('submit', e => {
  e.preventDefault();
  const n = items.reduce((a, i) => a + i.q, 0), s = Math.min(8, store.get('stamps', 3) + n); store.set('stamps', s);
  items = []; cart.save(); $('#cart-empty').hidden = true; $('#cart-done').hidden = false;
  $('#cart-when').textContent = `Pick up: ${new FormData(e.target).get('branch')}, ${new FormData(e.target).get('when').toLowerCase()}.`;
  $('#cart-stamps').textContent = s >= 8 ? 'Your card is full: the next drink is free.' : `Your card now has ${s} of 8 stamps.`;
});
