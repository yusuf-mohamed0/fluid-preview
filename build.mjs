// Writes every HTML page from the shared layout and assets/js/data.js. Run: node build.mjs
import { writeFileSync } from 'node:fs';
import { ING, DRINKS, BITES, MOODS, BEANS, BRANCHES, BREWS, CURRENCY } from './assets/js/data.js';
const SITE = 'https://yusuf-mohamed0.github.io/fluid-preview/';
const INK = '#2a0f08', C = { lilac: '#c8b0ff', coffee: '#3a140a', orange: '#ff6a2b', lime: '#cfe86b', milk: '#fff6e6', pink: '#ffa3cf', sky: '#8fd3ff', sun: '#ffc53d', mint: '#9be8c4' };
const NAV = [['menu', 'Menu'], ['beans', 'Beans'], ['brew', 'Brew'], ['story', 'Story'], ['rewards', 'Rewards'], ['journal', 'Journal'], ['visit', 'Visit']];
const pic = (src, w, h, cls, eager) => `<img class="${cls}" src="assets/3d/${src}.webp" width="${w}" height="${h}" alt=""${eager ? '' : ' loading="lazy"'} decoding="async">`;
const glass = d => pic(['espresso', 'macchiato'].includes(d.id) ? 'cup-top' : `drinks/${d.id}`, 420, 560, 'glass');
const bag = b => pic(`bags/${b.id}`, 520, 680, 'pack');
const S = (bg, cls, id, html, extra = '') => `<section class="s ${cls}"${id ? ` id="${id}"` : ''} data-bg="${bg}" style="--bg:${bg}"${extra}><div class="in">${html}</div></section>`;
const hours = b => { const f = x => `${x % 12 || 12} ${x % 24 < 12 ? 'am' : 'pm'}`; return `Most days ${f(b.h[1][0])} to ${f(b.h[1][1])}`; };
const opts = (n, a, first = a[0]) => a.map(v => `<label class="opt"><input type="radio" name="${n}" value="${v}"${v === first ? ' checked' : ''}><span>${v}</span></label>`).join('');
const branch = (b, i) => `<article class="branch solid rv" style="background:${b.c}"><h3>${b.n}</h3><p class="badge" data-branch="${i}">${hours(b)}</p><p>${b.a}</p><p>${b.f}</p></article>`;

const page = (file, title, desc, body) => {
  const cur = file.replace('.html', '');
  writeFileSync(file, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${file === '404.html' ? '<base href="/fluid-preview/">\n' : ''}<title>${title}</title>
<meta name="claude:search" content="Preview website for Fluid, a coffee brand. ${desc} Bold flat colours, realistic coffee beans floating on animated liquid.">
<meta name="description" content="${desc}">
<!-- Preview with sample content: remove this line at launch. -->
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="${C.lilac}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website"><meta property="og:image" content="${SITE}assets/img/og.jpg">
<link rel="icon" href="assets/img/icon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/bagel.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/fluid.css">
<script>document.documentElement.classList.add('js')</script>
<script type="module" src="assets/js/main.js"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<canvas id="fluid" aria-hidden="true"></canvas>
<header class="top">
  <a class="logo" href="index.html">fluid</a>
  <nav id="nav" aria-label="Main">${NAV.map(([h, n]) => `<a href="${h}.html"${h === cur ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
  <button class="bag" type="button" aria-label="Your order">Order <b>0</b></button>
  <button class="toggle" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
</header>
<main id="main" tabindex="-1">
${body}
</main>
<footer class="s foot milk" data-bg="${C.coffee}" style="--bg:${C.coffee}"><div class="in">
  <p class="huge">Stay a while.<br>Or don't.</p>
  <div class="foot-links"><div>${NAV.map(([h, n]) => `<a href="${h}.html">${n}</a>`).join('')}</div><div><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a><a href="#main">Back to top</a></div></div>
  <p class="fine">© 2026 Fluid. Preview site with sample drinks, prices and branches.</p>
</div></footer>
<dialog id="cart" class="drawer" aria-labelledby="cart-title"><div class="sheet"><div class="bar"><h2 id="cart-title">Your order</h2><button type="button" class="x" data-close aria-label="Close">×</button></div>
  <ul id="cart-list"></ul>
  <div id="cart-empty"><p>Nothing here yet.</p><a class="btn" href="menu.html">Open the menu</a></div>
  <div id="pair" hidden><img alt="" width="72" height="72"><div><small>Goes well with</small><strong></strong></div><button type="button" class="btn"></button></div>
  <form id="cart-form"><div id="cart-full"><fieldset><legend>Pick up from</legend>${opts('branch', BRANCHES.map(b => b.n))}</fieldset><fieldset><legend>When</legend>${opts('when', ['As soon as it is ready', 'In 15 minutes', 'In 30 minutes'])}</fieldset><p class="total"><span>Total</span><strong id="cart-sum"></strong></p><button class="btn wide">Place sample order</button></div></form>
  <div id="cart-done" hidden><p class="big">Poured!</p><p>This is a preview, so no order was sent and nothing was charged.</p><p id="cart-when"></p><p id="cart-stamps"></p></div>
</div></dialog>
<dialog id="drink" class="modal" aria-labelledby="drink-title"><div class="sheet"><button type="button" class="x" data-close aria-label="Close">×</button><canvas></canvas><form><h2 id="drink-title"></h2><p class="about"></p>
  <fieldset><legend>Size</legend>${opts('size', ['Regular', 'Large'])}</fieldset><fieldset class="milks"><legend>Milk</legend>${opts('milk', ['Whole milk', 'Oat milk'])}</fieldset>
  <fieldset><legend>Extra</legend><label class="opt"><input type="checkbox" name="shot" value="1"><span>Extra shot</span></label></fieldset><button class="btn wide buy">Add</button></form></div></dialog>
<p id="say" class="sr" aria-live="polite"></p>
</body>
</html>
`);
};
const hero = (bg, h1, p, extra = '', art = '') => S(bg, 'head', '', `<div><h1>${h1}</h1><p class="lead">${p}</p>${extra}</div>${art && `<div class="art">${art}</div>`}`);
const card = d => `<button type="button" class="solid" data-drink="${d.id}" style="background:${d.t.includes('iced') ? C.sky : d.t.includes('vegan') ? C.lime : '#ffd9b5'}">${glass(d)}<strong>${d.n}</strong><span>${d.d}</span><b>${CURRENCY} ${d.p}</b></button>`;
const art = (...a) => a.map(([src, w, h]) => pic(src, w, h, 'a', true)).join('');
const word = w => `<span class="word">${[...w].map(c => `<span class="b">${c}</span>`).join('')}</span>`;

page('index.html', 'Fluid | Coffee that goes with it', 'Fluid is a coffee bar with no fixed shape. Tell us your mood, build your own glass, and pick it up when it suits you.', [
  `<section class="s hero" data-bg="${C.lilac}" style="--bg:${C.lilac}"><div class="in"><div class="hero-top"><p class="lead">A coffee bar with no fixed shape. Come as you are, drink what fits.</p><div class="acts"><a class="btn" href="#mood">Match my mood</a><a class="btn line" href="menu.html">See the menu</a></div></div></div><h1 class="float" aria-label="stay fluid"><span class="fl" aria-hidden="true">${word('stay')}<span class="b boat">${pic('cup-side', 700, 700, 'ship', true)}</span>${word('fluid')}</span></h1></section>`,
  S(C.coffee, 'milk say', 'why', `<div class="duo"><p class="huge rv">Some days are espresso. Some days are a long sit. We pour for both.</p><div class="steam"><i></i><i></i><i></i><canvas id="cup-seq" width="760" height="760" role="img" aria-label="A handmade cup of coffee, tipping towards you"></canvas></div></div><ul class="trio"><li class="rv"><h3>Order ahead</h3><p>Build it on your phone, grab it on the way past.</p><a href="menu.html">Start an order</a></li><li class="rv"><h3>Beans to go</h3><p>Six coffees, roasted weekly, ground how you like.</p><a href="beans.html">Shop beans</a></li><li class="rv"><h3>Eighth one free</h3><p>A stamp for every drink, or win one in twenty seconds.</p><a href="rewards.html#game">Catch the beans</a></li></ul>`),
  S(C.sky, '', 'most', `<div class="row"><h2>Most poured</h2><a class="btn line" href="menu.html">Full menu</a></div><ul class="menu four">${['salted-caramel', 'iced-latte', 'berry-oat', 'dirty-matcha'].map(i => `<li>${card(DRINKS.find(d => d.id === i))}</li>`).join('')}</ul>`),
  S(MOODS[0].c, 'split', 'mood', `<div><h2>How are you, really?</h2><div class="moods" role="group" aria-label="Pick a mood">${MOODS.map(m => `<button type="button">${m.n}</button>`).join('')}</div></div><div class="pick"><canvas class="g" aria-hidden="true"></canvas><div aria-live="polite"><p>You need a</p><h3></h3><p class="why"></p><button type="button" class="btn go"></button></div></div>`),
  S(C.orange, 'split', 'lab', `<div class="pick"><canvas class="g" aria-hidden="true"></canvas><div aria-live="polite"><h3 class="name"></h3><p class="recipe"></p></div></div><div><h2>Pour your own</h2><p class="lead">Tap to pour. Layers land in the order you add them.</p><div class="ings">${Object.entries(ING).map(([k, v]) => `<button type="button" data-ing="${k}"${k === 'ice' ? ' aria-pressed="false"' : ''}><i style="background:${v.c}"></i>${v.n}</button>`).join('')}</div><div class="acts"><button type="button" class="btn buy">Add</button><button type="button" class="btn line undo">Undo</button><button type="button" class="btn line empty">Empty it</button></div></div>`),
  S(C.lime, 'split', 'roast', `<div><h2>Turn up the heat</h2><p class="lead">Every flavour in your cup is decided in about twelve minutes. Drag to roast.</p><input id="roast-dial" type="range" min="0" max="100" value="58" aria-label="Roast level"><h3 id="roast-name" aria-live="polite">Medium</h3><p id="roast-text"></p><a class="btn" href="beans.html">Beans by roast</a></div><div data-gather data-roast="58"></div>`),
  S(BEANS[1].c, '', 'packs', `<div class="row"><h2>This week's beans</h2><a class="btn line" href="beans.html">All beans</a></div>
<div class="orbit" tabindex="0" role="group" aria-label="Beans. Drag, or use the left and right arrow keys."><h3 class="ghost" aria-live="polite">${BEANS[1].n}</h3><svg viewBox="0 0 1000 220" aria-hidden="true" preserveAspectRatio="none"><ellipse cx="500" cy="110" rx="492" ry="102"/><ellipse class="run" cx="500" cy="110" rx="492" ry="102" pathLength="100"/></svg><ul>${BEANS.map(b => `<li><a href="beans.html#${b.id}" draggable="false" aria-label="${b.n}: ${b.notes}">${bag(b)}</a></li>`).join('')}</ul></div>
<div class="dock"><div><strong class="notes"></strong><span class="from"></span></div><div class="steer"><button type="button" class="prev" aria-label="Previous coffee"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="beads" aria-hidden="true">${BEANS.map(() => '<i></i>').join('')}</div><button type="button" class="next" aria-label="Next coffee"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div><button type="button" class="btn take"></button></div>`),
  S(C.pink, '', 'near', `<div class="row"><h2>Find your corner</h2><a class="btn" href="visit.html">Book a table</a></div><div class="branches">${BRANCHES.map(branch).join('')}</div>`)
].join('\n'));

page('menu.html', 'Menu | Fluid', 'Hot, iced and dairy-free drinks at Fluid. Choose size, milk and shots, then add it to your order.', [
  hero(C.sun, 'What are we pouring?', 'Tap a drink to make it yours: size, milk, extra shot.', '', art(['drinks/salted-caramel', 420, 560],['drinks/berry-oat', 420, 560])),
  S(C.milk, '', '', `<div class="tools"><div class="filters" role="group" aria-label="Filter">${[['all', 'Everything'], ['hot', 'Hot'], ['iced', 'Iced'], ['vegan', 'Dairy-free']].map(([t, n], i) => `<button type="button" data-tag="${t}" aria-pressed="${!i}">${n}</button>`).join('')}</div><input id="menu-search" type="search" placeholder="Search drinks" aria-label="Search drinks"><button type="button" class="btn" id="surprise">Surprise me</button></div><p id="menu-count" class="sr" aria-live="polite"></p><ul class="menu" id="menu-list">${DRINKS.map(d => `<li data-t="${d.t}">${card(d)}</li>`).join('')}</ul><p id="menu-none" hidden>No drink by that name. Try another word or filter.</p>`),
  S(C.pink, 'short', 'bites', `<h2>Something to dunk</h2><ul class="bites">${BITES.map(([k, n, p]) => `<li>${pic(`bites/${k}`, 460, 460, 'bite')}<strong>${n}</strong><button type="button" class="btn" data-bite="${n}" data-p="${p}">Add, ${CURRENCY} ${p}</button></li>`).join('')}</ul>`)
].join('\n'));

page('beans.html', 'Beans | Fluid', 'Six coffees from light to dark. Pick a size and grind, buy once or get them every two weeks.', [
  hero(C.mint, 'Take the good stuff home', 'Buy a bag once, or get it every two weeks for 10% less.', '', art(['bags/drift', 520, 680],['bags/loose', 520, 680])),
  S(C.milk, '', '', `<div class="beans">${BEANS.map(b => `<article id="${b.id}" class="bean solid" style="background:${b.c}">${bag(b)}<form data-bean="${b.id}"><h2>${b.n}</h2><p>${b.o}</p><p><strong>${b.notes}</strong></p><div class="heat" role="img" aria-label="Roast level ${b.r} out of 100"><span>Light</span><i style="--p:${b.r}%"></i><span>Dark</span></div><fieldset><legend>Size</legend>${opts('size', ['250 g', '1 kg'])}</fieldset><label class="sel">Grind<select name="grind"><option>Whole bean</option><option>Espresso</option><option>Filter</option><option>French press</option><option>Turkish</option></select></label><fieldset><legend>How often</legend>${opts('plan', ['Just once', 'Every 2 weeks'])}</fieldset><button class="btn wide buy">Add</button></form></article>`).join('')}</div>`)
].join('\n'));

page('brew.html', 'Brew at home | Fluid', 'Coffee and water amounts, steps and a live timer for V60, French press, AeroPress and Turkish coffee.', [
  hero(C.sky, 'Brew it like we do', 'Pick a method, set your cups, press start. We keep time.', '', art(['cup/26', 700, 700])),
  S(C.sun, '', 'brewer', `<div class="filters" role="group" aria-label="Brewing method">${BREWS.map(b => `<button type="button" data-brew="${b.id}">${b.n}</button>`).join('')}</div><div class="brew"><div><div class="ring"><i></i><span class="clock">0:00</span></div><div class="acts"><button type="button" class="btn start">Start timer</button><button type="button" class="btn line reset">Reset</button></div></div><div><div class="cups"><span>Cups</span><button type="button" id="less" aria-label="Fewer cups">−</button><b id="cups-n" aria-live="polite">2</b><button type="button" id="more" aria-label="More cups">+</button></div><dl class="facts"><div><dt>Coffee</dt><dd id="dose"></dd></div><div><dt>Water</dt><dd id="water"></dd></div><div><dt>Ratio</dt><dd id="ratio"></dd></div><div><dt>Water heat</dt><dd id="temp"></dd></div><div class="full"><dt>Grind</dt><dd id="grind"></dd></div></dl></div><ol id="brew-steps"></ol></div>`),
  S(C.milk, 'short', '', `<h2>When it tastes wrong</h2><div class="fix"><div><h3>Sour or thin?</h3><p>Grind finer or brew a little longer. The water left before it finished the job.</p></div><div><h3>Bitter or dry?</h3><p>Grind coarser or stop earlier. The water stayed too long and took everything.</p></div><div><h3>Just dull?</h3><p>Check the roast date. Coffee is best between one and six weeks after roasting.</p></div></div>`)
].join('\n'));

page('story.html', 'Story | Fluid', 'Why Fluid has no fixed shape, and how a bean gets from the farm to your glass.', [
  hero(C.orange, 'We never liked the word "usual"', 'People change by the hour. Most coffee bars don\'t. That gap is where Fluid started.', '', art(['cup/18', 700, 700])),
  S(C.milk, '', '', `<div class="talk"><p class="huge rv">You are not the same person at 7 am and 7 pm. Why would your coffee be?</p><div class="rv"><p>So we built a bar that bends. The menu follows your mood, not the season. The seats move. The music drops when the laptops open and climbs when they close.</p><p>What doesn't bend is the coffee. Small lots, roasted every week, tasted every morning before the doors open.</p></div></div>`),
  S(C.lime, '', '', `<h2>From tree to glass</h2><ol class="path"><li class="rv"><h3>Picked ripe</h3><p>Only red cherries, by hand, over several passes of the same tree.</p></li><li class="rv"><h3>Washed and dried</h3><p>Fruit off, then two to four weeks in the sun until the bean holds about 11% water.</p></li><li class="rv"><h3>Roasted weekly</h3><p>Small batches, about twelve minutes each. We stop when it's sweet, not when it's dark.</p></li><li class="rv"><h3>Rested</h3><p>A few days to let the gas out. Fresh is good, too fresh is fizzy.</p></li><li class="rv"><h3>Poured</h3><p>Weighed, ground and pulled to order. Then it's yours.</p></li></ol>`),
  S(C.pink, 'short', '', `<h2>Come pour with us</h2><p class="lead">We hire for kindness and teach the coffee. Say hello at any branch.</p><a class="btn" href="visit.html">Find a branch</a>`)
].join('\n'));

page('rewards.html', 'Rewards | Fluid', 'A stamp for every drink and the eighth one free.', [
  hero(C.pink, 'Seven, then free', 'Every drink you order fills one cup on your card.', '', art(['cup/10', 700, 700])),
  S(C.coffee, 'milk', '', `<div class="stampcard rv"><div id="stamps">${Array.from({ length: 8 }, (_, i) => `<button type="button" aria-label="Stamp ${i + 1}">${pic('cup-small', 200, 200, 'stamp', true)}</button>`).join('')}</div><p class="big" id="stamp-text" aria-live="polite"></p><button type="button" class="btn" id="stamp-reset" hidden>Start a new card</button></div><p>Try it: tap the cups, or place a sample order and watch the card fill. The preview keeps it in this browser only.</p>`),
  S(C.lime, 'split', 'game', `<div><h2>Catch the beans</h2><p class="lead" id="game-text" aria-live="polite">Twenty seconds, one cup. Catch 15 and win a stamp.</p><dl class="facts"><div><dt>Beans</dt><dd id="game-score">0</dd></div><div><dt>Seconds</dt><dd id="game-time">20</dd></div></dl></div><div class="arena"><canvas tabindex="0" role="img" aria-label="Move the cup with your finger, mouse or arrow keys"></canvas><button type="button" class="btn">Play</button></div>`),
  S(C.sun, 'short', '', `<h2>The more you pour</h2><div class="fix"><div><h3>Splash</h3><p>From your first drink. Eighth one free, plus a birthday pour.</p></div><div><h3>Wave</h3><p>After 25 drinks. Free oat milk and first pick of new beans.</p></div><div><h3>Ocean</h3><p>After 100 drinks. A free bag each season and a seat at our tastings.</p></div></div>`)
].join('\n'));

page('journal.html', 'Journal | Fluid', 'Short reads on coffee: iced drinks, buying beans, and milk.', [
  hero(C.lime, 'Things we say across the bar', 'Three short reads, one per sip.', '', art(['drinks/iced-latte', 420, 560])),
  S(C.milk, '', '', `<div class="posts">
  <article id="iced" class="post solid" style="background:${C.sky}">${glass(DRINKS.find(d => d.id === 'iced-latte'))}<div><h2>Why your iced coffee tastes like water</h2><p>Ice melts, and hot coffee melts it fast. Brew it stronger than you think, around half the water, and let the ice do the rest of the pouring.</p><p>Or skip the heat. Cold brew takes twelve hours but never needs rescuing.</p></div></article>
  <article id="bag" class="post solid" style="background:${C.sun}">${bag(BEANS[0])}<div><h2>How to read a bag of beans</h2><p>Look for a roast date, not a best-before. Then the process: washed tastes clean and bright, natural tastes fruity, honey sits in between.</p><p>The flavour notes aren't added. They are what the bean reminds people of, so yours may differ.</p></div></article>
  <article id="milk" class="post solid" style="background:${C.pink}">${glass(DRINKS.find(d => d.id === 'cappuccino'))}<div><h2>Milk stops being sweet at 70°C</h2><p>Warm milk tastes sweeter up to about 65°C. Go further and it turns flat and eggy.</p><p>No thermometer? Hold the jug. When it gets too hot to keep your hand there, stop.</p></div></article></div>`)
].join('\n'));

page('visit.html', 'Visit | Fluid', 'Fluid branches, opening hours and table booking.', [
  hero(C.sky, 'Pull up a chair', 'Three branches, three moods. See who is open right now.', '', art(['bites/bun', 460, 460],['cup/08', 700, 700])),
  S(C.milk, 'short', '', `<div class="branches">${BRANCHES.map(branch).join('')}</div>`),
  S(C.lilac, 'split', 'book', `<div><h2>Book a table</h2><p class="lead">For four or more, or just because you like a plan.</p></div><form id="booking"><label>Branch<select name="branch">${BRANCHES.map(b => `<option>${b.n}</option>`).join('')}</select></label><div class="two"><label>Date<input type="date" name="date" required></label><label>Time<input type="time" name="time" value="18:00" required></label></div><div class="two"><label>People<input type="number" name="people" min="1" max="12" value="4" required></label><label>Name<input name="name" autocomplete="name" required></label></div><button class="btn wide">Book sample table</button><p id="booked" tabindex="-1" hidden></p></form>`),
  S(C.sun, 'short', '', `<h2>Good to know</h2><div class="faq"><details><summary>Can I bring my dog?</summary><p>Yes, on the Riverside terrace. Water bowls are by the door.</p></details><details><summary>Can I work from there?</summary><p>Fluid Studio is made for it: a quiet room, plugs at every seat and fast wifi.</p></details><details><summary>Do you have dairy-free milk?</summary><p>Oat milk is available in every milk drink.</p></details><details><summary>Do you host events?</summary><p>Yes, evenings at Riverside and Studio. Ask at the bar.</p></details></div>`)
].join('\n'));

const doc = (f, t, h, b) => page(f, `${t} | Fluid`, h, hero(C.lilac, t, h) + '\n' + S(C.milk, 'short', '', `<div class="doc">${b}</div>`));
doc('privacy.html', 'Privacy', 'What this preview does with your data: almost nothing.', '<p>Your sample order and stamp card are saved in your own browser and never leave it. Booking and checkout are demos and send nothing. There are no cookies and no analytics.</p><p>The preview is hosted on GitHub Pages. GitHub may log technical details such as your IP address when a page loads.</p><p>The final policy will be written for the live site, with its real features and contact details.</p>');
doc('terms.html', 'Terms', 'This is a preview for review.', '<p>Drinks, prices, branches, rewards and opening hours on this site are sample content. No order, booking or offer made here is real.</p><p>The final terms will be supplied and approved by Fluid.</p>');
page('404.html', 'Page not found | Fluid', 'This page has moved.', hero(C.sun, 'This one spilled', 'The page you wanted isn\'t here.', '<div class="acts"><a class="btn" href="index.html">Go home</a><a class="btn line" href="menu.html">See the menu</a></div>'));
console.log('Pages written');
