import { test, check, equal } from './run.js';
import { parseLayout } from '../js/engine/layout.js';
import { ENGINE } from '../js/engine/layouts.js';
import { FACE } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';
import { columnsOf, firstRoll, rollAfter, rollNow, toCome, arrivals, shiftOf } from '../js/engine/rolling.js';
import { dayOptions } from '../js/thanksgiving.js';
import { INDEPENDENCE } from '../js/independence.js';

const FIFTH = INDEPENDENCE[4];
const OPTIONS = dayOptions(FIFTH);
const facesOf = (...keys) => keys.map((key) => FACE[key]);
const ones = (marks) => [...marks.keys()].filter((i) => marks[i]).join();

// A little truck, two rows of four: 0 to 3 the top row, from the back to
// the front, and 4 to 7 the bottom one. Its columns from the front, its
// right: [3, 7], [2, 6], [1, 5] and [0, 4].
const LITTLE = parseLayout('little', ['####\n####']);

test('a board rolls in a column at a time from the front, its right, to the back, the columns still to come off it, the next after `every` matches, and the board drawn to the left while they come', () => {
  const cols = columnsOf(LITTLE);
  equal(cols.map((c) => c.join(' ')).join(', '), '3 7, 2 6, 1 5, 0 4', 'the columns, from the front');
  equal(columnsOf(ENGINE).map((c) => c.length).join(), '12,14,12,13,13,13,15,14,10', "the fire engine's columns, from its cab back");
  let roll = firstRoll(cols, { start: 2, every: 2 });
  equal(`${roll.in} ${roll.wait}`, '2 2', 'two columns in, and two matches until the next');
  equal(ones(toCome(LITTLE, cols, roll)), '0,1,4,5', 'the tiles still to come');
  equal(shiftOf(LITTLE, cols, roll), 2, 'the board drawn two tiles left');
  equal(Array.from(arrivals(LITTLE, cols, roll, 2)).join(), '4,2,0,0,4,2,0,0', 'when the next two columns come: 1 and 5 after two matches, 0 and 4 after four');
  let after = rollAfter(cols, roll, 2);
  equal(`${after.roll.in} ${after.roll.wait} [${after.came}]`, '2 1 []', 'a match on, none come');
  after = rollAfter(cols, after.roll, 2);
  equal(`${after.roll.in} ${after.roll.wait} [${after.came}]`, '3 2 [1,5]', 'and another, the next column in');
  roll = rollNow(cols, after.roll, 2).roll;
  equal(`${roll.in} ${roll.wait} ${shiftOf(LITTLE, cols, roll)}`, '4 0 0', 'the last at once, all in, and the board drawn where it is');
  equal(`${firstRoll(cols, { start: 9, every: 2 }).in} ${firstRoll(cols, { start: 0, every: 2 }).in}`, '4 1', 'a start of more columns than there are, or none');
});

test("a tile at the back edge is free with nothing beside it until the next column rolls in and hems it in; a tile still to come can't be taken; and an undo rolls the column out again", () => {
  // The middle columns' tiles, 2 and 6, are the pair to take once the next
  // column rolls in; 1 and 5 are free at the back edge until it does.
  const faces = facesOf('eyes-4', 'eyes-1', 'eyes-3', 'eyes-2', 'eyes-4', 'eyes-1', 'eyes-3', 'eyes-2');
  const g = new Game(LITTLE, { faces, roll: { start: 3, every: 1 } });
  const heard = [];
  g.on('roll', (e) => heard.push(`${e.rolledIn} ${e.rolledEarly} [${e.rollTiles}]`));
  equal(`${g.rollLeft} ${g.untilRoll} ${g.rollShift} ${g.left}`, '1 1 1 8', 'a column to come, a match until it does, the board drawn a tile left, and all eight tiles still to clear');
  check(g.isToCome(0) && g.isToCome(4) && !g.isToCome(1), 'the tiles still to come');
  check(g.isFree(1) && g.isFree(5), 'the tiles at the back edge not free, with nothing beside them');
  check(!g.match(0, 4), 'a pair still to come taken');
  const result = g.match(3, 7);
  equal(`${result.rolledIn} ${result.rolledEarly} [${result.rollTiles}]`, '1 0 [0,4]', 'the last column not rolled in, on time');
  check(!g.isFree(1) && !g.isFree(5), 'the tiles at the back edge not hemmed in');
  equal(`${g.rollLeft} ${g.untilRoll} ${g.rollShift}`, '0 0 0', 'all in, and the board drawn where it is');
  equal(heard.join(), '1 0 [0,4]', 'the roll heard');
  g.undo();
  check(g.isToCome(0) && g.isToCome(4) && g.isFree(1), 'the column not rolled out by the undo');
  equal(`${g.rollLeft} ${g.untilRoll} ${g.left}`, '1 1 8', 'the roll as it was');
  for (const [a, b] of [[3, 7], [2, 6], [0, 4], [1, 5]]) check(g.match(a, b), `${a} and ${b} cannot be taken`);
  check(g.won, 'not cleared');
});

test('with no pair left to take while columns are still to come, the next rolls in at once, and the wait for the one after it starts again', () => {
  // Taking 3 and 7, then 2 and 6, leaves 1 and 5 with no match until 0 and
  // 4 roll in.
  const faces = facesOf('eyes-1', 'eyes-1', 'eyes-3', 'eyes-2', 'eyes-4', 'eyes-4', 'eyes-3', 'eyes-2');
  const g = new Game(LITTLE, { faces, roll: { start: 3, every: 3 } });
  equal(g.match(3, 7).rolledIn, 0, 'a column rolled in before it was due');
  const result = g.match(2, 6);
  equal(`${result.rolledIn} ${result.rolledEarly} [${result.rollTiles}] ${g.rolledEarly}`, '1 1 [0,4] 1', 'the last column not rolled in at once');
  check(!g.stuck, 'stuck, with a column still to come');
  check(g.match(0, 1) && g.match(4, 5), 'the pairs it brought not taken');
  check(g.won, 'not cleared');
  g.undo();
  g.undo();
  g.undo();
  equal(`${g.rolledEarly} ${g.rollLeft} ${g.untilRoll}`, '0 1 2', 'the roll at once not undone');
  // With no pair at the start, a column rolls in before the first match.
  const none = new Game(LITTLE, { faces: facesOf('eyes-2', 'eyes-1', 'eyes-3', 'eyes-1', 'eyes-4', 'eyes-3', 'eyes-4', 'eyes-2'), roll: { start: 2, every: 3 } });
  equal(`${none.rolledEarly} ${none.rollLeft} ${none.untilRoll}`, '1 1 3', 'no pair at the start, and no column rolled in at once');
});

test("the fire engine's deals win in their own order, each column rolling in on time, all of it in after eighteen matches; the hints win; and a shuffle with columns still to come deals them too, and still wins", () => {
  let free = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const g = new Game(ENGINE, { seed, ...OPTIONS });
    if (seed === 1) equal(`${g.rollLeft} ${g.untilRoll} ${g.rollShift} ${g.present.reduce((n, p) => n + p, 0)} ${g.left}`, '6 3 6 38 116', 'six columns to come, three matches until the next, the board drawn six tiles left, and 38 of its 116 tiles on it');
    free += g.freeTiles().length;
    g.plan.forEach(([a, b], k) => {
      check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
      if (k === 17) equal(g.rollLeft, 0, `seed ${seed}: columns still to come after eighteen matches`);
    });
    check(g.won, `seed ${seed}: the deal's own order not winning`);
    equal(g.rolledEarly, 0, `seed ${seed}: a column rolling in at once in the deal's own order`);
  }
  for (let seed = 1; seed <= 6; seed++) {
    const g = new Game(ENGINE, { seed, ...OPTIONS });
    // A match or two into the deal, its own order forgotten, so that the
    // hints find their own way, the next column part-way due.
    for (const [a, b] of g.plan.slice(0, seed % 3)) g.match(a, b);
    g.forget();
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
  }
  const g = new Game(ENGINE, { seed: 3, ...OPTIONS });
  for (const [a, b] of g.plan.slice(0, 7)) g.match(a, b);
  const roll = JSON.stringify(g.roll);
  const coming = ones(g.tilesToCome());
  check(g.shuffle(), 'the shuffle');
  equal(JSON.stringify(g.roll), roll, 'the roll moved by the shuffle');
  equal(ones(g.tilesToCome()), coming, 'the tiles still to come changed by the shuffle');
  for (const [a, b] of g.line.slice()) check(g.match(a, b), "a pair of the shuffle's new deal cannot be taken");
  check(g.won, "the shuffle's new deal not won");
  return `100 deals; ${(free / 100).toFixed(0)} tiles free at the start`;
});
