import { test, check, equal } from './run.js';
import * as layouts from '../js/engine/layouts.js';
import { BOW, HEART, ENVELOPE, ROSES, CANDLES, CHOCOLATES, XO } from '../js/engine/layouts.js';
import { Game } from '../js/engine/game.js';
import { dayOptions } from '../js/thanksgiving.js';
import { LOVE_STORY, chapterOf } from '../js/valentines.js';
import { theme } from '../js/themes.js';
import { candlelitIn } from '../js/engine/candles.js';
import { chocolatesOf } from '../js/engine/chocolates.js';
import { xoxosIn } from '../js/engine/xoxo.js';
import { FACE_SETS, faceName } from '../js/ui/faces.js';
import { FACE } from '../js/engine/tiles.js';

const FIRST = LOVE_STORY[0];
const SECOND = LOVE_STORY[1];
const THIRD = LOVE_STORY[2];
const FOURTH = LOVE_STORY[3];
const FIFTH = LOVE_STORY[4];
const SIXTH = LOVE_STORY[5];
const SEVENTH = LOVE_STORY[6];

// The tiles of a layout's bottom layer in a row, given in half tiles, by
// where each starts across.
const across = (L, y) => [...L.x.keys()].filter((i) => L.z[i] === 0 && L.y[i] === y).map((i) => L.x[i]);

test("Valentine's love story is told in chapters, each its own board, none more than eight tiles across", () => {
  for (const d of LOVE_STORY) {
    check(d.layout && d.title && d.text && d.sky, `${d.name} is not made`);
    check(d.layout.width / 2 <= 8, `${d.name}'s board is ${d.layout.width / 2} tiles across`);
  }
  equal(new Set(LOVE_STORY.map((d) => d.layout)).size, LOVE_STORY.length, 'boards, one a chapter');
  equal(LOVE_STORY.length, 8, 'chapters');
  check(theme('valentines').ready, "Valentine's Day not ready, with all eight of its boards made");
});

test("the first chapter is Cupid's bow, the gentle start: 58 tiles on three layers, eight across, and no twist", () => {
  equal(FIRST.name, 'The first chapter', "the first chapter's name");
  equal(FIRST.title, "Cupid's bow", "the first chapter's title");
  equal(chapterOf(BOW), FIRST, "the bow's chapter");
  check(Object.keys(layouts).includes('BOW'), 'the bow plays by its address, #play/bow');
  equal(BOW.count, 58, 'tiles');
  equal(BOW.width / 2, 8, 'tiles across');
  equal(BOW.depth, 3, 'layers');
  check(LOVE_STORY.every((d) => d === FIRST || d.layout.count > BOW.count), 'the fewest tiles of the eight');
  equal(JSON.stringify(dayOptions(FIRST)), JSON.stringify({ treats: false, ghostsFloat: false }), 'no twist');
});

test("Cupid's bow reads as a bow and arrow: the head above the bow, the bow's arc either side of the arrow, raised beside it, and the string pulled back to a V", () => {
  // In half tiles: a tile at x covers x to x + 2 across, its row y to y + 2.
  equal(across(BOW, 0).join(), '7', "the arrow's tip");
  equal(across(BOW, 4).join(), '3,5,7,9,11', "the arrowhead's barbs");
  equal(across(BOW, 6).join(), '7', 'the shaft alone between the head and the bow');
  equal(across(BOW, 7).join(), '2,4,10,12', "the bow's arc, either side of the arrow");
  equal(across(BOW, 9).join(), '0,14', "the bow's tips, out on either side");
  equal(across(BOW, 13).join(), '2,12', 'the string coming in from the tips');
  equal(across(BOW, 15).join(), '4,10', 'the string coming in to the arrow');
  equal(across(BOW, 16).join(), '6,8', 'the string meeting the arrow at its feathers');
  // The bow raised three high beside the arrow, where a bow is thickest,
  // and the arrow down the middle, its shaft raised three high.
  for (const x of [3, 11]) equal([...BOW.x.keys()].filter((i) => BOW.x[i] === x && BOW.y[i] === 7 && BOW.z[i] > 0).length, 2, `the bow at ${x}, over the bottom layer`);
  const shaft = [...BOW.x.keys()].filter((i) => BOW.x[i] === 7 && BOW.y[i] >= 6 && BOW.y[i] <= 14);
  equal(shaft.length, 5 * 3, 'tiles of the shaft, from below the head down to the feathers, on three layers');
});

test("Valentine's tiles are named as the holiday is, so that the turtle wears them too with Valentine's chosen, and a tile left without a partner is a broken heart", () => {
  check(FACE_SETS.includes(theme('valentines').id), "no set of faces called as Valentine's Day is");
  equal(faceName(FACE['lost-soul'], 'valentines'), 'Broken heart', 'the lost soul, for Be mine');
});

test("Cupid's bow's deals can be won in the order they were dealt, with the bow's string free from the start", () => {
  const options = dayOptions(FIRST);
  let free = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(BOW, { seed, ...options });
    free += g.freeTiles().length;
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: not cleared`);
  }
  // The string's tiles, from each tip in to the arrow, as its card says.
  const string = [...BOW.x.keys()].filter((i) => BOW.z[i] === 0 && (BOW.y[i] === 13 || BOW.y[i] === 15));
  equal(string.length, 4, "the string's tiles");
  const g = new Game(BOW, { seed: 1, ...options });
  for (const i of string) check(g.isFree(i), "a tile of the bow's string is not free at the start");
  check(FIRST.text.includes("bow's string"), "the card doesn't tell the free-tile rule by the string");
  return `200 deals; ${(free / 200).toFixed(0)} tiles free at the start`;
});

test("the second chapter is love at first sight, a heart pierced by Cupid's arrow: 86 tiles on three layers, eight across, an arrow every eight matches", () => {
  equal(SECOND.name, 'The second chapter', "the second chapter's name");
  equal(SECOND.title, 'Love at first sight', "the second chapter's title");
  equal(chapterOf(HEART), SECOND, "the heart's chapter");
  check(Object.keys(layouts).includes('HEART'), 'the heart plays by its address, #play/heart');
  equal(HEART.count, 86, 'tiles');
  equal(HEART.width / 2, 8, 'tiles across');
  equal(HEART.depth, 3, 'layers');
  check(HEART.count > BOW.count, 'no more tiles than the bow');
  equal(dayOptions(SECOND).arrows, 8, 'an arrow every eight matches');
  check(SECOND.text.includes('love at first sight') && SECOND.text.includes('30 points'), "the card doesn't say what the arrows are for");
});

test('the pierced heart reads as a heart with an arrow through it, sticking out at both ends: its feathers at the upper left and its head at the lower right', () => {
  equal(across(HEART, 0).join(), '2', "the feathers' tip");
  equal(across(HEART, 2).join(), '0,2', 'the feathers');
  equal(across(HEART, 4).join(), '2,4,10,12', "the heart's two lobes, the notch between them");
  equal(across(HEART, 6).join(), '0,2,4,6,8,10,12,14', 'the heart at its widest');
  equal(across(HEART, 14).join(), '6,8,12,14', "the heart's point, and the arrow's head beside it");
  equal(across(HEART, 16).join(), '10,12,14', "the arrow's head");
  // The arrow runs across it, raised, on the top layer from its feathers
  // to its head.
  equal([...HEART.x.keys()].filter((i) => HEART.z[i] === 2).length, 12, 'tiles of the arrow on the top layer');
});

test("the pierced heart's deals can be won in the order they were dealt, Cupid letting fly six times", () => {
  const options = dayOptions(SECOND);
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(HEART, { seed, ...options });
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: not cleared`);
    equal(g.arrowsFlown, 6, `seed ${seed}: arrows over 43 matches`);
  }
  return '200 deals';
});

test('the third chapter is a secret admirer, a valentine in its envelope: 92 tiles on three layers, eight across and seven down, with sweet nothings on candy hearts', () => {
  equal(THIRD.name, 'The third chapter', "the third chapter's name");
  equal(THIRD.title, 'A secret admirer', "the third chapter's title");
  equal(chapterOf(ENVELOPE), THIRD, "the envelope's chapter");
  check(Object.keys(layouts).includes('ENVELOPE'), 'the envelope plays by its address, #play/envelope');
  equal(ENVELOPE.count, 92, 'tiles');
  equal(ENVELOPE.width / 2, 8, 'tiles across');
  equal(ENVELOPE.height / 2, 7, 'tiles down');
  equal(ENVELOPE.depth, 3, 'layers');
  check(ENVELOPE.count > HEART.count, 'no more tiles than the heart');
  equal(dayOptions(THIRD).sweethearts, true, 'sweet nothings on candy hearts');
  check(['BE and MINE', 'TRUE and LOVE', 'HUG and ME', 'SWEET and TALK', 'very next match', '40 points'].every((w) => THIRD.text.includes(w)), "the card doesn't tell the messages, or what saying one is worth");
});

test("the envelope reads as a valentine in its envelope: its flap closed in a V down to the middle, a gap along it on both the lower layers, and a heart sealing it at its point, on top", () => {
  equal(across(ENVELOPE, 0).join(), '2,4,6,8,10,12', "the envelope's top edge, under the flap");
  equal(across(ENVELOPE, 12).join(), '0,2,4,6,8,10,12,14', "the envelope's foot");
  // The V: on each of the rows down to the middle, a gap a tile in from
  // either side, coming in a tile a row, on both the lower layers.
  for (const z of [0, 1]) {
    for (let r = 1; r <= 3; r++) {
      const gap = [2 * r, 14 - 2 * r];
      check(!gap.some((x) => [...ENVELOPE.x.keys()].some((i) => ENVELOPE.z[i] === z && ENVELOPE.y[i] === 2 * r && ENVELOPE.x[i] === x)), `layer ${z + 1}, row ${r + 1}: no gap for the flap's V at ${gap.join(' and ')}`);
    }
  }
  // The seal: on top, below the flap's top rows, two lobes side by side
  // and the point between them, below, over the V's point.
  const seal = [...ENVELOPE.x.keys()].filter((i) => ENVELOPE.z[i] === 2 && ENVELOPE.y[i] >= 4).map((i) => `${ENVELOPE.x[i]},${ENVELOPE.y[i]}`);
  equal(seal.join(' '), '6,4 8,4 7,6', "the heart seal's tiles");
  // The envelope raised its whole width below the flap.
  check([8, 10].every((y) => [...ENVELOPE.x.keys()].filter((i) => ENVELOPE.z[i] === 1 && ENVELOPE.y[i] === y).length === 8), 'the envelope not raised its whole width below the flap');
});

test("the envelope's deals can be won in the order they were dealt, saying every sweet nothing", () => {
  const options = dayOptions(THIRD);
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(ENVELOPE, { seed, ...options });
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: not cleared`);
    equal(g.messagesSaid, 4, `seed ${seed}: sweet nothings said`);
  }
  return '200 deals';
});

test('the fourth chapter is a dozen roses, a vase of roses: 94 tiles on three layers, eight across and nine down, its twelve roses in bloom one after another', () => {
  equal(FOURTH.name, 'The fourth chapter', "the fourth chapter's name");
  equal(FOURTH.title, 'A dozen roses', "the fourth chapter's title");
  equal(chapterOf(ROSES), FOURTH, "the vase's chapter");
  check(Object.keys(layouts).includes('ROSES'), 'the vase plays by its address, #play/roses');
  equal(ROSES.count, 94, 'tiles');
  equal(ROSES.width / 2, 8, 'tiles across');
  equal(ROSES.height / 2, 9, 'tiles down');
  equal(ROSES.depth, 3, 'layers');
  check(ROSES.count > ENVELOPE.count, 'no more tiles than the envelope');
  equal(JSON.stringify(dayOptions(FOURTH).roses), JSON.stringify({ count: 12, every: 3, lasts: 6 }), 'twelve roses, one opening every three matches, each in bloom for six');
  check(['third match', 'every three matches', 'in bloom for six', '20 points', 'in bud is wasted', 'wilts'].every((w) => FOURTH.text.includes(w)), "the card doesn't tell how the roses open, or what one is worth");
});

test('the vase of roses reads as twelve roses raised two high over the bouquet, its leaves hanging at its sides, and the vase beneath, its neck narrow and its belly round', () => {
  equal(across(ROSES, 0).join(), '2,4,6,8,10,12', 'the bouquet at its top');
  equal(across(ROSES, 4).join(), '0,2,4,6,8,10,12,14', 'the bouquet at its widest');
  equal(across(ROSES, 10).join(), '0,4,6,8,10,14', 'the leaves at the sides, the stems between');
  equal(across(ROSES, 12).join(), '0,6,8,14', "the vase's neck, the leaves either side");
  equal(across(ROSES, 14).join(), '2,4,6,8,10,12', "the vase's belly");
  equal(across(ROSES, 16).join(), '4,6,8,10', "the vase's foot");
  // The roses: the twelve on top over the bouquet, each on another.
  const top = [...ROSES.x.keys()].filter((i) => ROSES.z[i] === 2 && ROSES.y[i] < 12);
  equal(top.length, 12, 'roses on top');
  check(top.every((i) => [...ROSES.x.keys()].some((j) => ROSES.z[j] === 1 && ROSES.x[j] === ROSES.x[i] && ROSES.y[j] === ROSES.y[i])), 'a rose not raised two high');
});

test("the vase's deals can be won in the order they were dealt, gathering every rose", () => {
  const options = dayOptions(FOURTH);
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(ROSES, { seed, ...options });
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: not cleared`);
    equal(g.bouquet, 12, `seed ${seed}: roses gathered`);
  }
  return '200 deals';
});

test('the fifth chapter is the first date, dinner by candlelight: 98 tiles on three layers, eight across and nine down, its candles glowing, dealt both pairs of every kind it takes', () => {
  equal(FIFTH.name, 'The fifth chapter', "the fifth chapter's name");
  equal(FIFTH.title, 'The first date', "the fifth chapter's title");
  equal(chapterOf(CANDLES), FIFTH, "the candles' chapter");
  check(Object.keys(layouts).includes('CANDLES'), 'the candles play by their address, #play/candles');
  equal(CANDLES.count, 98, 'tiles');
  equal(CANDLES.width / 2, 8, 'tiles across');
  equal(CANDLES.height / 2, 9, 'tiles down');
  equal(CANDLES.depth, 3, 'layers');
  equal(dayOptions(FIFTH).wholeKinds, true, 'both pairs of every kind it takes');
  check(CANDLES.count > ROSES.count, 'no more tiles than the vase');
  equal(JSON.stringify(dayOptions(FIFTH).candles), JSON.stringify({ every: 6, deep: 3, pairs: 6 }), 'the glow sinking every six matches, three rows deep, and six candlelit pairs in the deal');
  check(["Each candle's glow", 'a tile in each glow', '20 points', 'Every six matches', 'gutter out'].every((w) => FIFTH.text.includes(w)), "the card doesn't tell the glow, or what a candlelit pair is worth");
});

test('the first date reads as two tall candles, his and hers, their flames above them, in their candlesticks on the table', () => {
  equal(across(CANDLES, 0).join(), '3,11', 'the two flames');
  equal(across(CANDLES, 2).join(), '2,4,10,12', 'the two candles, two tiles wide');
  equal(across(CANDLES, 10).join(), '1,3,5,9,11,13', "the candlesticks' drip trays");
  equal(across(CANDLES, 12).join(), '3,11', "the candlesticks' stems");
  equal(across(CANDLES, 14).join(), '0,2,4,6,8,10,12,14', 'the table');
  // Each flame and each candle, three high.
  const stacks = [[3, 0], [11, 0], ...[2, 4, 10, 12].flatMap((x) => [2, 4, 6, 8].map((y) => [x, y]))];
  for (const [x, y] of stacks) {
    equal([...CANDLES.x.keys()].filter((i) => CANDLES.x[i] === x && CANDLES.y[i] === y && CANDLES.z[i] > 0).length, 2, `the stack at ${x},${y}, over the bottom layer`);
  }
});

test("the first date's deals can be won in the order they were dealt, each taking six candlelit pairs or more", () => {
  const options = dayOptions(FIFTH);
  let lit = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(CANDLES, { seed, ...options });
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: not cleared`);
    check(g.candlelitPairs >= 6 && g.candlelitPairs === candlelitIn(CANDLES, g.plan, options.candles), `seed ${seed}: ${g.candlelitPairs} candlelit pairs`);
    lit += g.candlelitPairs;
  }
  return `200 deals, ${(lit / 200).toFixed(1)} candlelit pairs each`;
});

test('the sixth chapter is a box of chocolates: 100 tiles on three layers, eight across and nine down, each chocolate to be savoured', () => {
  equal(SIXTH.name, 'The sixth chapter', "the sixth chapter's name");
  equal(SIXTH.title, 'A box of chocolates', "the sixth chapter's title");
  equal(chapterOf(CHOCOLATES), SIXTH, "the box's chapter");
  check(Object.keys(layouts).includes('CHOCOLATES'), 'the box plays by its address, #play/chocolates');
  equal(CHOCOLATES.count, 100, 'tiles');
  equal(CHOCOLATES.width / 2, 8, 'tiles across');
  equal(CHOCOLATES.height / 2, 9, 'tiles down');
  equal(CHOCOLATES.depth, 3, 'layers');
  check(CHOCOLATES.count > CANDLES.count, 'no more tiles than the candles');
  equal(dayOptions(SIXTH).chocolates, true, 'chocolates to savour');
  check(['Bite into a chocolate', 'cup and all', '30 points', 'just eaten', 'walls'].every((w) => SIXTH.text.includes(w)), "the card doesn't tell how to savour a chocolate, or what one is worth");
});

test("the box of chocolates reads as nine chocolates in three rows, each raised on its paper cup, the cups side by side, inside the box's walls, two high at its top and bottom and one high at its sides", () => {
  const cs = chocolatesOf(CHOCOLATES);
  equal(cs.length, 9, 'chocolates');
  check(cs.every((c) => c.tiles.length === 6 && c.tiles.map((t) => CHOCOLATES.z[t]).join() === '2,1,0,0,0,0'), 'a chocolate not its top, the chocolate under it and a cup of four');
  equal(cs.map((c) => `${CHOCOLATES.x[c.top]},${CHOCOLATES.y[c.top]}`).join(' '), '3,3 7,3 11,3 3,8 7,8 11,8 3,13 7,13 11,13', 'the chocolates, in three rows of three');
  // The walls: every other tile, round the edge of the box, two high at
  // its top and bottom and one high at its sides.
  const inside = new Set(cs.flatMap((c) => c.tiles));
  const walls = [...CHOCOLATES.x.keys()].filter((i) => !inside.has(i));
  equal(walls.length, 46, 'the walls');
  check(walls.every((i) => CHOCOLATES.x[i] === 0 || CHOCOLATES.x[i] === 14 || CHOCOLATES.y[i] === 0 || CHOCOLATES.y[i] === 16), 'a wall not round the edge');
  check(walls.every((i) => CHOCOLATES.z[i] === 0 || (CHOCOLATES.z[i] === 1 && (CHOCOLATES.y[i] === 0 || CHOCOLATES.y[i] === 16))), 'a wall raised at the sides, or over two high');
});

test("the box's deals can be won in the order they were dealt, savouring every chocolate", () => {
  const options = dayOptions(SIXTH);
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(CHOCOLATES, { seed, ...options });
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: not cleared`);
    equal(g.chocolatesIn('savoured'), 9, `seed ${seed}: chocolates savoured`);
  }
  return '200 deals';
});

test('the seventh chapter is hugs and kisses, an X over an O: 104 tiles on three layers, eight across, kisses and hugs to take in turn, dealt both pairs of every kind it takes', () => {
  equal(SEVENTH.name, 'The seventh chapter', "the seventh chapter's name");
  equal(SEVENTH.title, 'Hugs and kisses', "the seventh chapter's title");
  equal(chapterOf(XO), SEVENTH, "the X and O's chapter");
  check(Object.keys(layouts).includes('XO'), 'the X and O play by their address, #play/xo');
  equal(XO.count, 104, 'tiles');
  equal(XO.width / 2, 8, 'tiles across');
  equal(XO.depth, 3, 'layers');
  check(XO.count > CHOCOLATES.count, 'no more tiles than the box of chocolates');
  equal(JSON.stringify(dayOptions(SEVENTH).xoxo), JSON.stringify({ split: 10 }), 'the O beginning ten half tiles down, five rows');
  equal(dayOptions(SEVENTH).wholeKinds, true, 'both pairs of every kind it takes');
  check(['a kiss', 'a hug', 'in turn', 'XOXO', '15 points', 'start it again'].every((w) => SEVENTH.text.includes(w)), "the card doesn't tell how to make an XOXO, or what one is worth");
});

test('hugs and kisses reads as a bold X right over a bold O, the O round its hole, their strokes two high with a crest along them', () => {
  equal(across(XO, 0).join(), '0,2,12,14', "the X's arms at the top");
  equal(across(XO, 4).join(), '4,6,8,10', 'where the X crosses');
  equal(across(XO, 8).join(), '0,2,12,14', "the X's arms at the foot");
  equal(across(XO, 10).join(), '2,4,6,8,10,12', "the O's top");
  equal(across(XO, 12).join(), '0,2,12,14', "the O's sides, round its hole");
  equal(across(XO, 16).join(), '2,4,6,8,10,12', "the O's foot");
  check(![...XO.x.keys()].some((i) => XO.x[i] + 2 > 4 && XO.x[i] < 12 && XO.y[i] + 2 > 12 && XO.y[i] < 16), "a tile in the O's hole");
  check([...XO.x.keys()].every((i) => XO.y[i] + 2 <= 10 || XO.y[i] >= 10), 'a tile across the X and the O');
  // Their strokes two high, and a crest along them on top.
  check([...XO.x.keys()].filter((i) => XO.z[i] === 0).every((i) => [...XO.x.keys()].some((j) => XO.z[j] === 1 && XO.x[j] === XO.x[i] && XO.y[j] === XO.y[i])), 'a stroke not two high');
  equal([...XO.x.keys()].filter((i) => XO.z[i] === 2 && XO.y[i] < 10).length, 10, "the X's crest");
  equal([...XO.x.keys()].filter((i) => XO.z[i] === 2 && XO.y[i] >= 10).length, 14, "the O's crest");
});

test("hugs and kisses' deals can be won in the order they were dealt, making twelve XOXOs, as many as its 25 kisses allow", () => {
  const options = dayOptions(SEVENTH);
  let made = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(XO, { seed, ...options });
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: not cleared`);
    check(g.xoxos === 12 && g.xoxos === xoxosIn(XO, g.plan, options.xoxo.split), `seed ${seed}: ${g.xoxos} XOXOs`);
    made += g.xoxos;
  }
  return `200 deals, ${(made / 200).toFixed(1)} XOXOs each`;
});
