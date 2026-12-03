import { test, check, equal } from './run.js';
import * as layouts from '../js/engine/layouts.js';
import { FIREWORKS, BALLOON } from '../js/engine/layouts.js';
import { MATCH, LOST } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';
import { isFree } from '../js/engine/layout.js';
import { scoreOf } from '../js/score.js';
import { dayOptions } from '../js/thanksgiving.js';
import { INDEPENDENCE, independenceOf, fireworksPart } from '../js/independence.js';
import { TURNS } from '../js/words.js';
import { Sound } from '../js/ui/sound.js';

// Independence Day's last board, the fireworks, where night falls halfway
// through (its own file, as New Year's rockets have fireworks.test.js).
const EIGHTH = INDEPENDENCE[7];
const OPTIONS = dayOptions(EIGHTH);
// The tiles on a layer in a row, given in half tiles, by where each starts
// across.
const at = (z, y) => [...FIREWORKS.x.keys()].filter((i) => FIREWORKS.z[i] === z && FIREWORKS.y[i] === y).map((i) => FIREWORKS.x[i]).join();

test('the eighth chapter is the fireworks over the town: the full set of 144 tiles on four layers, nine across, the most of the eight, turning over halfway as night falls', () => {
  equal(EIGHTH.name, 'The eighth chapter', "the eighth chapter's name");
  equal(EIGHTH.title, 'The fireworks', "the eighth chapter's title");
  equal(independenceOf(FIREWORKS), EIGHTH, "the fireworks' chapter");
  check(Object.keys(layouts).includes('FIREWORKS'), 'the fireworks play by their address, #play/fireworks');
  equal(FIREWORKS.count, 144, 'tiles');
  equal(FIREWORKS.width / 2, 9, 'tiles across');
  equal(FIREWORKS.height / 2, 11, 'tiles down');
  equal(FIREWORKS.depth, 4, 'layers');
  check(FIREWORKS.count > BALLOON.count, 'no more tiles than the big balloon');
  equal(OPTIONS.turnAt, 36, 'the matches before night falls');
  equal(new Game(FIREWORKS, { seed: 1, ...OPTIONS }).sideName, 'day', 'the side it starts on, the day');
  check(!OPTIONS.treats && !OPTIONS.ghostsFloat && !OPTIONS.soulsFloat, 'treats, floating ghosts, or duds floating');
  equal(EIGHTH.words, 'fireworks', 'told as night falling and the fireworks beginning');
  equal(INDEPENDENCE.length, 8, 'the chapters made');
  check(INDEPENDENCE.every((d, k) => k === 0 || d.layout.count > INDEPENDENCE[k - 1].layout.count), 'the boards do not grow through the day');
  check(['turns over', 'match on both sides', 'a dud', 'stay where they were left'].every((w) => EIGHTH.text.includes(w)), "the card doesn't tell the turn, or what a tile left alone becomes");
});

test("the fireworks read as a burst over the town: its rays out from its core, straight and aslant, the core raised in the middle; the town's roofs, the church's steeple at the right, and its houses; and the river, the burst's reflection raised on it", () => {
  equal([0, 2, 4, 6, 8, 10].map((y) => at(0, y)).join(' | '), '2,8,14 | 4,8,12 | 6,8,10 | 2,4,6,8,10,12,14 | 6,8,10 | 4,8,12,16', 'the burst, its rays out from its core, and the steeple');
  equal(`${[4, 6, 8].map((y) => at(2, y)).join(' | ')} / ${at(3, 6)}`, '8 | 4,6,8,10,12 | 8 / 8', 'the core, raised to its middle');
  equal(`${at(0, 12)} / ${at(1, 12)}`, '0,2,6,8,10,14,16 / 2,8,16', 'the roofs, their peaks raised');
  equal([14, 16, 18, 20].map((y) => at(0, y)).join(' | '), Array(4).fill('0,2,4,6,8,10,12,14,16').join(' | '), 'the houses, and the river, across the board');
  equal([18, 20].map((y) => at(2, y)).join(' | ') + ` / ${at(3, 18)}`, '6,8,10 | 8 / 8', "the burst's reflection, narrowing away down the water");
  const parts = {};
  for (let i = 0; i < FIREWORKS.count; i++) {
    const p = fireworksPart(FIREWORKS, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['burst-core', 'burst-red', 'burst-blue', 'burst-white', 'roof', 'steeple', 'brick', 'clapboard', 'stone', 'window', 'river', 'reflection'].map((p) => `${p} ${parts[p]}`).join(', '), 'burst-core 6, burst-red 18, burst-blue 10, burst-white 14, roof 10, steeple 1, brick 13, clapboard 9, stone 13, window 9, river 36, reflection 5', 'its parts, for its look');
  equal(EIGHTH.look, fireworksPart, 'the fireworks not tinted as their parts are');
});

test("the fireworks' deals can be won through the turn, and a player who takes pairs that match on both sides leaves no duds", () => {
  for (let seed = 1; seed <= 100; seed++) {
    const g = new Game(FIREWORKS, { seed, ...OPTIONS });
    let duds = null;
    for (const [a, b] of g.plan) {
      const m = g.match(a, b);
      check(m, `seed ${seed}: a pair of the deal's own order cannot be taken`);
      if (m.turned) duds = m.souls.length;
    }
    check(g.won, `seed ${seed}: not cleared`);
    equal(`${duds} ${g.sideName}`, '0 night', `seed ${seed}: the duds as night fell, and the side it ended on`);
  }
  return '100 deals';
});

test('a dud stays where it was left, held down as any tile is, and matches only another', () => {
  let duds = 0;
  let held = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const g = new Game(FIREWORKS, { seed, ...OPTIONS });
    // Pairs that don't match on the night's side, taken before night
    // falls, leave their partners alone there.
    while (g.turnAhead && g.pairs().length) {
      const pairs = g.pairs();
      g.match(...(pairs.find(([a, b]) => MATCH[g.sides[1][a]] !== MATCH[g.sides[1][b]]) || pairs[0]));
    }
    if (g.turnAhead) continue; // stuck before night fell
    const fizzled = [...FIREWORKS.x.keys()].filter((i) => g.present[i] && g.faces[i] === LOST);
    duds += fizzled.length;
    const down = fizzled.filter((i) => !isFree(FIREWORKS, g.present, i));
    held += down.length;
    for (const t of down) check(!g.isFree(t), `seed ${seed}: a dud held down, free`);
    check(g.pairs().every(([a, b]) => (g.faces[a] === LOST) === (g.faces[b] === LOST)), `seed ${seed}: a dud paired with a tile of another kind`);
  }
  check(duds > 0 && held > 0, `${duds} duds, ${held} held down: none to show held`);
  return `12 deals: ${duds} duds, ${held} of them covered or hemmed in`;
});

// Duds held down, a careless pair before night falls can leave one under
// its partner, and the board lost.
test('the hints find a way through the fireworks, from a move of your own, wherever one is still there', () => {
  let tried = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const g = new Game(FIREWORKS, { seed, ...OPTIONS });
    const own = g.pairs().find(([a, b]) => MATCH[g.sides[1][a]] !== MATCH[g.sides[1][b]]) || g.pairs()[0];
    g.match(...own);
    g.suggest();
    if (g.outlook !== 'win') continue;
    tried++;
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
  }
  check(tried >= 6, `only ${tried} of 10 boards stayed winnable`);
  return `${tried} of 10 boards stayed winnable, and the hints won them all`;
});

test("the fireworks' score is told in their own words, the fireworks with no duds, or so many, and night falling rings out with rockets and goes up in fireworks as the first one bursts", () => {
  const g = new Game(FIREWORKS, { seed: 4, ...OPTIONS });
  for (const [a, b] of g.plan) g.match(a, b);
  const rows = scoreOf(g, 0, TURNS.fireworks.score).rows.map((r) => r[0]);
  check(rows.includes('The fireworks with no duds'), `the rows: ${rows.join(', ')}`);
  const w = TURNS.fireworks;
  equal(`${w.ahead(3)} | ${w.after()} | ${w.soul}`, '🌆 <b>3</b> to the fireworks | 🎆 the fireworks | 🧨', 'the top bar, before and after');
  check(w.woke(2).includes('2 firecrackers fizzle') && w.woke(1).includes('1 firecracker fizzles') && w.woke(0) === 'Not one dud.', 'the turn, told');
  equal(w.ring(), 'nightfall', 'the sound of the turn');
  check(typeof Sound.prototype.nightfall === 'function', 'no sound of night falling');
  check(w.fireworks && w.fireworks.at < TURNS.newyear.fireworks.at && w.fireworks.sparks.length === 5, 'the fireworks going up, as the first rocket bursts');
  check(w.fireworks.sparks.every((s) => !/\p{Regional_Indicator}/u.test(s)), 'a flag in the sparks, shown as two letters where flags are not drawn');
});
