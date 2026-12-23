// SAMPLE CONTENT. Drinks, beans, branches and prices are placeholders until the client sends the real ones.
// Used by the browser and by build.mjs, so run `node build.mjs` after changing it.
export const CURRENCY = 'EGP';
export const ING = {
  espresso: { n: 'Espresso', c: '#3b170b', p: 30, d: 14 }, milk: { n: 'Milk', c: '#fff4e2', p: 15, d: 24 }, oat: { n: 'Oat milk', c: '#ecd2a6', p: 25, d: 24 },
  foam: { n: 'Foam', c: '#fffdf8', p: 5, d: 10 }, water: { n: 'Water', c: '#bfe2ee', p: 0, d: 26 }, ice: { n: 'Ice', c: '#eaf7fb', p: 0, d: 0 },
  matcha: { n: 'Matcha', c: '#8fb03e', p: 40, d: 16 }, cocoa: { n: 'Cocoa', c: '#7a3d20', p: 15, d: 8 }, caramel: { n: 'Caramel', c: '#e08a2c', p: 10, d: 6 },
  vanilla: { n: 'Vanilla', c: '#ffd770', p: 10, d: 6 }, berry: { n: 'Berry', c: '#e2477c', p: 15, d: 10 }, tonic: { n: 'Tonic', c: '#dff3f0', p: 20, d: 30 }
};
// l: layers from the bottom up, amounts out of 100. t: tags used by the menu filters.
export const DRINKS = [
  { id: 'espresso', n: 'Espresso', d: 'Short, dark, gone in three sips.', p: 55, t: 'hot vegan', l: [['espresso', 22], ['caramel', 4]] },
  { id: 'macchiato', n: 'Macchiato', d: 'Espresso with a spoon of foam.', p: 60, t: 'hot', l: [['espresso', 24], ['foam', 12]] },
  { id: 'cortado', n: 'Cortado', d: 'Half coffee, half warm milk.', p: 70, t: 'hot', l: [['espresso', 28], ['milk', 28]] },
  { id: 'flat-white', n: 'Flat white', d: 'Double shot, thin silky milk.', p: 80, t: 'hot', l: [['espresso', 28], ['milk', 42], ['foam', 6]] },
  { id: 'cappuccino', n: 'Cappuccino', d: 'A tall, proud hat of foam.', p: 80, t: 'hot', l: [['espresso', 25], ['milk', 28], ['foam', 30]] },
  { id: 'latte', n: 'Latte', d: 'Mostly milk, very patient.', p: 85, t: 'hot', l: [['espresso', 20], ['milk', 58], ['foam', 9]] },
  { id: 'mocha', n: 'Mocha', d: 'Coffee that wanted to be dessert.', p: 95, t: 'hot', l: [['cocoa', 18], ['espresso', 22], ['milk', 38], ['foam', 9]] },
  { id: 'iced-latte', n: 'Iced latte', d: 'Cold milk, slow swirl.', p: 90, t: 'iced', l: [['milk', 52], ['espresso', 26], ['ice', 0]] },
  { id: 'salted-caramel', n: 'Salted caramel cloud', d: 'Caramel, cold milk, espresso, foam.', p: 110, t: 'iced', l: [['caramel', 14], ['milk', 36], ['espresso', 18], ['foam', 14], ['ice', 0]] },
  { id: 'cold-brew', n: 'Cold brew', d: 'Steeped overnight, zero rush.', p: 85, t: 'iced vegan', l: [['espresso', 80], ['ice', 0]] },
  { id: 'espresso-tonic', n: 'Espresso tonic', d: 'Fizzy, bitter, wide awake.', p: 95, t: 'iced vegan', l: [['tonic', 56], ['espresso', 22], ['ice', 0]] },
  { id: 'berry-oat', n: 'Berry oat splash', d: 'Berries, oat milk, a shot on top.', p: 115, t: 'iced vegan', l: [['berry', 20], ['oat', 40], ['espresso', 18], ['ice', 0]] },
  { id: 'matcha-latte', n: 'Matcha oat latte', d: 'Green, calm, no coffee at all.', p: 105, t: 'hot vegan', l: [['matcha', 26], ['oat', 50], ['foam', 8]] },
  { id: 'dirty-matcha', n: 'Dirty matcha', d: 'Matcha with a shot of trouble.', p: 120, t: 'iced', l: [['matcha', 24], ['milk', 34], ['espresso', 20], ['ice', 0]] }
];
export const BITES = [['cookie', 'Brown butter cookie', 45], ['brownie', 'Espresso brownie', 60], ['bun', 'Cardamom bun', 55]];
export const MOODS = [
  { id: 'sleepy', n: 'Half asleep', c: '#ffc53d', drink: 'espresso', w: 'No speeches. One short shot and you are a person again.' },
  { id: 'focus', n: 'Deep in it', c: '#8fd3ff', drink: 'cold-brew', w: 'Slow caffeine that lasts as long as the to-do list.' },
  { id: 'social', n: 'Up for a chat', c: '#ff8f6b', drink: 'cappuccino', w: 'Made to be held while somebody finishes their story.' },
  { id: 'hot', n: 'Melting', c: '#9be8c4', drink: 'espresso-tonic', w: 'Ice, bubbles, bitter orange edges. Instant shade.' },
  { id: 'soft', n: 'Need a hug', c: '#ffb3d1', drink: 'salted-caramel', w: 'Caramel at the bottom, a cloud on top. You earned it.' }
];
export const BEANS = [
  { id: 'loose', n: 'Loose', o: 'Ethiopia, washed', notes: 'Jasmine, peach, lemon', r: 25, p: 420, c: '#ffc53d', i: '#ff5b22' },
  { id: 'drift', n: 'Drift', o: 'Colombia, honey', notes: 'Red apple, toffee, orange', r: 45, p: 390, c: '#ff8f6b', i: '#7b2ff2' },
  { id: 'swell', n: 'Swell', o: 'Brazil, natural', notes: 'Hazelnut, cocoa, date', r: 65, p: 340, c: '#c8b0ff', i: '#2a0f08' },
  { id: 'deep', n: 'Deep end', o: 'Indonesia, wet-hulled', notes: 'Dark chocolate, cedar, clove', r: 90, p: 360, c: '#8fd3ff', i: '#1b2a8f' },
  { id: 'float', n: 'Float', o: 'Decaf, Colombia', notes: 'Caramel, plum, malt', r: 55, p: 410, c: '#9be8c4', i: '#0f5a4a' },
  { id: 'ripple', n: 'Ripple', o: 'House blend', notes: 'Milk chocolate, cherry, almond', r: 60, p: 320, c: '#ffb3d1', i: '#c21d4b' }
];
export const ROASTS = [
  [0, 'Green', 'Raw and grassy. Smells like hay. Nobody should drink this.'], [18, 'Yellow', 'Water leaves, the bean turns gold and starts to smell like bread.'],
  [34, 'Light', 'First crack. Fruit, flowers and a bright, lively cup.'], [54, 'Medium', 'Caramel and nuts move in. Sweet, round, easy to love.'],
  [74, 'Dark', 'Cocoa and spice, heavy body. Holds its own in milk.'], [92, 'Too far', 'Smoke, ash, regret. We stop well before this.']
];
export const BRANCHES = [
  { n: 'Fluid Riverside', a: '12 Sample Street, Maadi, Cairo', h: [[7, 24], [7, 24], [7, 24], [7, 24], [7, 25], [8, 25], [8, 24]], f: 'Terrace, dog friendly, slow bar', c: '#ffc53d' },
  { n: 'Fluid Studio', a: '48 Sample Street, Zamalek, Cairo', h: [[8, 23], [8, 23], [8, 23], [8, 23], [8, 24], [9, 24], [9, 23]], f: 'Quiet room, plugs everywhere, fast wifi', c: '#c8b0ff' },
  { n: 'Fluid Drive', a: 'Sample Road, New Cairo', h: [[6, 26], [6, 26], [6, 26], [6, 26], [6, 26], [6, 26], [6, 26]], f: 'Drive-through, parking, open latest', c: '#9be8c4' }
];
// dose is grams of coffee per cup; steps are [seconds from the start, title, instruction]
export const BREWS = [
  { id: 'v60', n: 'V60', dose: 15, ratio: 16, g: 'Medium-fine, like table salt', temp: '94°C', s: [[0, 'Bloom', 'Pour twice the weight of the coffee. Let it bubble.'], [45, 'First pour', 'Pour in slow circles up to 60% of the water.'], [90, 'Second pour', 'Add the rest, gently, keeping the bed flat.'], [150, 'Drawdown', 'Hands off. Let it drain.'], [180, 'Done', 'Swirl and drink.']] },
  { id: 'press', n: 'French press', dose: 16, ratio: 15, g: 'Coarse, like sea salt', temp: '95°C', s: [[0, 'Pour', 'Add all the water and put the lid on, plunger up.'], [60, 'Stir', 'Break the crust with a spoon.'], [210, 'Skim', 'Lift off the foam and floating bits.'], [240, 'Press', 'Push down slowly. Pour it all out right away.']] },
  { id: 'aero', n: 'AeroPress', dose: 14, ratio: 14, g: 'Fine, like caster sugar', temp: '88°C', s: [[0, 'Pour', 'Add all the water, quickly.'], [15, 'Stir', 'Three turns, then put the cap on.'], [75, 'Press', 'Press steadily for 30 seconds.'], [105, 'Done', 'Stop at the hiss.']] },
  { id: 'turkish', n: 'Turkish', dose: 7, ratio: 10, g: 'Powder, the finest you can get', temp: 'Cold start', s: [[0, 'Stir cold', 'Coffee, cold water and sugar in the pot. Stir well.'], [30, 'Low heat', 'Warm it slowly and leave it alone.'], [150, 'Watch', 'Foam climbs. Lift it before it boils over.'], [180, 'Serve', 'Pour slowly and let the grounds settle.']] }
];
