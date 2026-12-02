import { test, check, equal } from './run.js';
import { parseLayout } from '../js/engine/layout.js';
import { BELL } from '../js/engine/layouts.js';
import { FACE } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';
import { topAt, lineFrom, crackedTiles, placesLeft } from '../js/engine/crack.js';
import { POINTS, scoreOf } from '../js/score.js';
import { dayOptions } from '../js/thanksgiving.js';
import { INDEPENDENCE } from '../js/independence.js';

const FOURTH = INDEPENDENCE[3];
const OPTIONS = dayOptions(FOURTH);
const facesOf = (...keys) => keys.map((key) => FACE[key]);
const row = (g) => scoreOf(g, 0).rows.find((r) => r[0] === 'Cracks drilled');

// A little bell: its crown, two tiles, over two rows of four, its lip the
// bottom one. 0 and 1 the crown; 2 to 5 the row over the lip; 6 to 9 the
// lip.
const LITTLE = parseLayout('little', ['.##.\n####\n####']);
const SHAPE = { lip: 4, crown: 0 };

// The crack climbing the little bell from the lip's second tile: up a
// tile to the right, then a tile back to the left, to the crown.
const climbing = () => ({ crack: { line: lineFrom(LITTLE, 2, 4, 0, 1), at: 0, tip: 7, since: 0 }, waitIn: 0, begun: 1 });

test("a crack climbs a row at a time from the lip to the crown, zigzagging a tile one way and the other where the board has a place, and its tip is the topmost tile still standing where it's reached", () => {
  equal(JSON.stringify(lineFrom(LITTLE, 2, 4, 0, 1)), '[[2,4],[4,2],[2,0]]', 'a tile to the right, then to the left');
  equal(JSON.stringify(lineFrom(LITTLE, 6, 4, 0, 1)), '[[6,4],[6,2],[4,0]]', 'no place to the right, so straight up; then to the left');
  const stack = parseLayout('stack', ['##', '##']);
  const present = Uint8Array.of(1, 1, 1, 1);
  equal(topAt(stack, present, [0, 0]), 2, 'the tile on top');
  present[2] = 0;
  equal(topAt(stack, present, [0, 0]), 0, 'and with it gone, the one under it');
  present[0] = 0;
  equal(topAt(stack, present, [0, 0]), -1, 'and with none, none');
});

test('a pair with the tile at the tip drills the crack to a stop, for points; left at its place long enough, it creeps up a tile; and an undo takes it back', () => {
  // 6 and 9 the lip's ends; 0 and 1 the crown; 2 and 5 the ends of the row
  // over the lip; 3 and 4 its middle; 7 and 8 the lip's middle.
  const faces = facesOf('eyes-3', 'eyes-3', 'eyes-4', 'eyes-5', 'eyes-5', 'eyes-4', 'eyes-1', 'eyes-6', 'eyes-6', 'eyes-1');
  const g = new Game(LITTLE, { faces, crack: { every: 2, ...SHAPE } });
  g.bell = climbing();
  const heard = [];
  g.on('crack', (e) => heard.push(e.crackDrilled ? 'drilled' : e.crackThrough ? 'through' : e.crackStarted ? 'started' : 'crept'));
  g.match(6, 9);
  equal(`${g.crackTip} ${g.bell.crack.since}`, '7 1', 'the tip still at the lip, a match on');
  equal(JSON.stringify(crackedTiles(LITTLE, g.present, g.bell.crack)), '[]', 'cracked behind its tip, at the lip');
  g.match(0, 1);
  equal(`${g.crackTip} ${g.bell.crack.at}`, '4 1', 'crept up a tile, two matches at the lip');
  equal(JSON.stringify(crackedTiles(LITTLE, g.present, g.bell.crack)), '[7]', 'the tile at the lip, cracked');
  equal(placesLeft(g.bell.crack), 2, 'the places it has still to climb');
  g.match(2, 5);
  equal(g.match(3, 4).crackDrilled, true, 'the pair with the tip, not drilling the crack');
  equal(`${g.cracksDrilled} ${g.bell.crack} ${g.bell.waitIn}`, '1 null 2', 'drilled, and the next crack two matches off');
  g.match(7, 8);
  check(g.won, 'not cleared');
  equal(heard.join(), 'crept,drilled', 'the crack heard');
  equal(`${row(g)[1]} ${row(g)[2]}`, `1 × ${POINTS.drill} ${POINTS.drill}`, 'the cracks drilled, and what they score');
  g.undo();
  g.undo();
  equal(`${g.cracksDrilled} ${g.crackTip}`, '0 4', 'two undone, the crack back, its tip on the row over the lip');
});

test('a crack with nothing left to climb past the crown cracks the bell through, for nothing, and a new one starts at the lip', () => {
  const faces = facesOf('eyes-3', 'eyes-3', 'eyes-4', 'eyes-5', 'eyes-5', 'eyes-4', 'eyes-1', 'eyes-6', 'eyes-6', 'eyes-1');
  const g = new Game(LITTLE, { faces, crack: { every: 1, ...SHAPE } });
  g.bell = climbing();
  check(g.match(6, 9).crackCrept && g.crackTip === 4, 'not crept up a tile, at once');
  check(g.match(0, 1).crackThrough, 'the crown gone, not cracked through');
  equal(`${g.cracksThrough} ${g.cracksDrilled} ${g.bell.crack}`, '1 0 null', 'cracked through, and none drilled');
  check(g.match(2, 5).crackStarted, 'no new crack started at the lip');
  check([7, 8].includes(g.crackTip), `the new crack's tip, ${g.crackTip}, not at the lip`);
  equal(row(g)[1], `0 × ${POINTS.drill}, 1 cracked through`, 'the score saying so');
});

test("the Liberty Bell's deals drill the cracks in their own order and win, following the hints drills as many, and a shuffle's new deal still wins, with the crack where it was", () => {
  let least = Infinity;
  let total = 0;
  let through = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const g = new Game(BELL, { seed, ...OPTIONS });
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: the deal's own order not winning`);
    least = Math.min(least, g.cracksDrilled);
    total += g.cracksDrilled;
    through += g.cracksThrough;
  }
  check(least >= 3, `a deal's own order drilling only ${least} cracks`);
  check(through <= 2, `the deals' own orders letting ${through} cracks through`);
  let hinted = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const g = new Game(BELL, { seed, ...OPTIONS });
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
    hinted += g.cracksDrilled;
  }
  check(hinted / 8 >= 5, `the hints drilling only ${hinted / 8} cracks a board`);
  const g = new Game(BELL, { seed: 4, ...OPTIONS });
  for (const [a, b] of g.plan.slice(0, 15)) g.match(a, b);
  const bell = JSON.stringify(g.bell);
  check(g.shuffle(), 'the shuffle');
  equal(JSON.stringify(g.bell), bell, 'the crack moved by the shuffle');
  for (const [a, b] of g.line.slice()) check(g.match(a, b), "a pair of the shuffle's new deal cannot be taken");
  check(g.won, "the shuffle's new deal not won");
  return `${(total / 100).toFixed(1)} cracks drilled in a deal's own order, ${least} at the least; ${(hinted / 8).toFixed(1)} following the hints`;
});
