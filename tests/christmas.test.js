import { test, check, equal } from './run.js';
import { PEARTREE } from '../js/engine/layouts.js';
import { Game } from '../js/engine/game.js';
import { MATCH } from '../js/engine/tiles.js';
import { seeded } from '../js/engine/rng.js';
import { dayOptions } from '../js/thanksgiving.js';
import { TWELVE_DAYS, dayOfChristmas } from '../js/christmas.js';

const FIRST = TWELVE_DAYS[0];

test("Christmas's days each have their board, none more than eight tiles across, each its own", () => {
  for (const d of TWELVE_DAYS) {
    check(d.layout && d.title && d.text && d.sky, `${d.name} is not made`);
    check(d.layout.width / 2 <= 8, `${d.name}'s board is ${d.layout.width / 2} tiles across`);
  }
  equal(new Set(TWELVE_DAYS.map((d) => d.layout)).size, TWELVE_DAYS.length, 'boards, one a day');
  check(TWELVE_DAYS.length <= 12, `${TWELVE_DAYS.length} days, more than twelve`);
});

test('the first day is a partridge in a pear tree, the gentle start: the fewest tiles of the twelve, and no twist', () => {
  equal(FIRST.title, 'A partridge in a pear tree', "the first day's gift");
  equal(dayOfChristmas(PEARTREE), FIRST, "the pear tree's day");
  equal(PEARTREE.count, 56, 'tiles');
  equal(PEARTREE.width / 2, 8, 'tiles across');
  equal(PEARTREE.depth, 2, 'layers');
  check(TWELVE_DAYS.every((d) => d === FIRST || d.layout.count > PEARTREE.count), 'the fewest tiles of the twelve');
  equal(JSON.stringify(dayOptions(FIRST)), JSON.stringify({ treats: false, ghostsFloat: false }), 'no twist');
});

test("the first day's deals can be won in the order they were dealt, with its pears free from the start", () => {
  const options = dayOptions(FIRST);
  let free = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(PEARTREE, { seed, ...options });
    free += g.freeTiles().length;
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: not cleared`);
  }
  // The pears hang on their own, half a tile below the boughs.
  const pears = [...PEARTREE.y.keys()].filter((i) => PEARTREE.y[i] % 2 === 1);
  equal(pears.length, 2, 'pears');
  const g = new Game(PEARTREE, { seed: 1, ...options });
  for (const i of pears) check(g.isFree(i), 'a pear is not free at the start');
  return `200 deals; ${(free / 200).toFixed(0)} tiles free at the start`;
});

test("from the second day on, each day's deal takes both pairs of every kind it takes, so that a pair can be taken with the wrong partner, and a board lost", () => {
  for (const d of TWELVE_DAYS) {
    for (let seed = 1; seed <= 20; seed++) {
      const g = new Game(d.layout, { seed, ...dayOptions(d) });
      for (const side of g.sides) {
        const tiles = new Map();
        for (const f of side) if (f >= 0) tiles.set(MATCH[f], (tiles.get(MATCH[f]) || 0) + 1);
        equal([...new Set(tiles.values())].join(), d === FIRST ? '2' : '4', `${d.name}, seed ${seed}: the tiles of each kind`);
      }
    }
  }
  // A player taking pairs at random, on the same deals of every day: the
  // first, the gentle start, every kind once, is won however it is played.
  const r = seeded(7);
  const won = TWELVE_DAYS.map((d) => {
    let n = 0;
    for (let seed = 1; seed <= 100; seed++) {
      const g = new Game(d.layout, { seed, ...dayOptions(d) });
      for (let pairs = g.pairs(); pairs.length && !g.won; pairs = g.pairs()) g.match(...pairs[r.int(pairs.length)]);
      n += g.won ? 1 : 0;
    }
    return n;
  });
  equal(won[0], 100, "the first day's boards won at random");
  for (const [k, n] of won.entries()) if (k > 0) check(n < 100, `${TWELVE_DAYS[k].name}'s boards always won at random`);
  return `a player taking pairs at random wins ${won.join(', ')} of 100 deals of each day`;
});
