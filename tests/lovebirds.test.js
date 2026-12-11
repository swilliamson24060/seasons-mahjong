import { test, check, equal } from './run.js';
import { parseLayout } from '../js/engine/layout.js';
import { DOVES } from '../js/engine/layouts.js';
import { FACE, MATCH, SUIT } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';
import { POINTS, scoreOf } from '../js/score.js';
import { dayOptions } from '../js/thanksgiving.js';
import { TWELVE_DAYS, dayOfChristmas } from '../js/christmas.js';

const SECOND = TWELVE_DAYS[1];
const facesOf = (...keys) => keys.map((key) => FACE[key]);

// A row of tiles set apart, each free.
const row = (faces, lovebirds = true) => new Game(parseLayout('row', [Array(faces.length).fill('#').join('.')]), { faces: facesOf(...faces), lovebirds });

test('a pair of the same suit as the pair just before it is a pair of lovebirds, in couples, and undo takes it back', () => {
  const g = row(['eyes-7', 'eyes-7', 'eyes-3', 'eyes-3', 'eyes-5', 'eyes-5', 'eyes-2', 'eyes-2', 'bones-4', 'bones-4', 'bones-4', 'bones-4', 'graves-9', 'graves-9']);
  let cooed = 0;
  g.on('lovebirds', () => cooed++);
  check(g.match(0, 1) && !g.lastMatch().lovebirds && g.lovebirds === 0, 'the first pair is lovebirds');
  check(g.match(2, 3).lovebirds && g.lovebirds === 1 && cooed === 1, "a pair of the same suit, another number, straight after, isn't lovebirds");
  check(g.match(4, 5) && g.lovebirds === 1, 'the pair after a couple joins it');
  check(g.match(6, 7).lovebirds && g.lovebirds === 2, "the next pair of the suit isn't a new couple");
  check(g.match(12, 13) && g.lovebirds === 2, 'a pair of another suit is lovebirds');
  check(g.match(8, 9) && g.lovebirds === 2, 'a pair after one of another suit is lovebirds');
  check(g.match(10, 11).lovebirds && g.lovebirds === 3, "a kind's other pair straight after its first, of the same suit, isn't lovebirds");
  equal(scoreOf(g, 0).rows.find((r) => r[0] === 'Lovebirds')[2], 3 * POINTS.lovebirds, 'what they score');
  equal(POINTS.lovebirds, 10, 'the points for a pair of lovebirds');
  g.undo();
  equal(g.lovebirds, 2, 'an undo of the lovebirds takes them back');
  g.undo();
  equal(g.lovebirds, 2, 'an undo of another pair keeps them');
  check(g.match(10, 11) && g.lovebirds === 2, 'a pair after one of another suit is lovebirds, after an undo');
});

test('the winds, the dragons, the flowers and the moons are of no suit, so two pairs of them are never lovebirds, and a board without them counts none', () => {
  const honours = row(['vampire', 'vampire', 'vampire', 'vampire', 'vampire', 'vampire', 'werewolf', 'werewolf', 'lantern', 'lantern', 'brew', 'brew', 'nightshade', 'foxglove', 'hemlock', 'wolfsbane', 'new-moon', 'full-moon', 'waxing-moon', 'waning-moon', 'eyes-1', 'eyes-1']);
  for (const [a, b] of [[0, 1], [2, 3], [6, 7], [8, 9], [10, 11], [12, 13], [14, 15], [16, 17], [18, 19], [20, 21], [4, 5]]) check(honours.match(a, b), `a pair of ${a} and ${b} can't be taken`);
  equal(honours.lovebirds, 0, 'lovebirds among the tiles of no suit');
  const plain = row(['eyes-1', 'eyes-1', 'eyes-2', 'eyes-2'], false);
  plain.match(0, 1);
  plain.match(2, 3);
  equal(plain.lovebirds, 0, 'lovebirds on a board without them');
  check(!scoreOf(plain, 0).rows.some((r) => r[0] === 'Lovebirds'), 'a Lovebirds row on a board without them');
});

test('the second day is two turtle doves, on a heart of 88 tiles, nine across, with lovebirds', () => {
  equal(SECOND.title, 'Two turtle doves', "the second day's gift");
  equal(dayOfChristmas(DOVES), SECOND, "the heart's day");
  equal(DOVES.count, 88, 'tiles');
  equal(DOVES.width / 2, 9, 'tiles across');
  equal(DOVES.depth, 3, 'layers');
  equal(JSON.stringify(dayOptions(SECOND)), JSON.stringify({ treats: false, ghostsFloat: false, lovebirds: true }), 'its rules');
  check(TWELVE_DAYS[0].layout.count < DOVES.count, 'no more tiles than the first day');
});

test("the second day's deals can be won in the order they were dealt, and that order always takes a pair of lovebirds", () => {
  const options = dayOptions(SECOND);
  let found = 0;
  let most = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(DOVES, { seed, ...options });
    const kinds = g.plan.map(([a]) => MATCH[g.faces[a]]);
    // Dealt as it always was: its own order takes a kind's two pairs one
    // straight after the other.
    check(kinds.some((k, i) => i > 0 && k === kinds[i - 1]), `seed ${seed}: no kind's two pairs in a row in the deal's order`);
    // Its lovebirds: pairs of a suit straight after a pair of the same
    // suit, in couples.
    let inPlan = 0;
    let coupled = false;
    kinds.forEach((k, i) => {
      coupled = i > 0 && !coupled && SUIT[k] !== null && SUIT[k] === SUIT[kinds[i - 1]];
      if (coupled) inPlan++;
    });
    check(inPlan >= 1, `seed ${seed}: no lovebirds in the deal's order`);
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: not cleared`);
    equal(g.lovebirds, inPlan, `seed ${seed}: lovebirds`);
    found += inPlan;
    most = Math.max(most, inPlan);
  }
  return `200 deals; the deal's own order takes ${(found / 200).toFixed(1)} pairs of lovebirds, ${most} at most`;
});
