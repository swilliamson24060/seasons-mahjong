import { test, check, equal } from './run.js';
import { parseLayout } from '../js/engine/layout.js';
import { BAND } from '../js/engine/layouts.js';
import { FACE } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';
import { sideOf, pairSide, other, footAfter, stepsIn } from '../js/engine/march.js';
import { POINTS, scoreOf } from '../js/score.js';
import { dayOptions } from '../js/thanksgiving.js';
import { INDEPENDENCE } from '../js/independence.js';

const THIRD = INDEPENDENCE[2];
const OPTIONS = dayOptions(THIRD);
const facesOf = (...keys) => keys.map((key) => FACE[key]);
const row = (g) => scoreOf(g, 0).rows.find((r) => r[0] === 'Steps in step');

// Two rows of four, either side of the middle, each with its ends free:
// 0 to 3 on the left, 4 to 7 on the right.
const TWO = parseLayout('two', ['####.####']);

test("a tile is on the board's left or its right, either side of its middle; a pair is from one side, both its tiles on it, or across", () => {
  equal([...TWO.x.keys()].map((i) => sideOf(TWO, i)).join(), 'left,left,left,left,right,right,right,right', 'the sides');
  equal(sideOf(parseLayout('threes', ['###', '###']), 1), null, 'a tile on the middle, on neither side');
  equal([pairSide(TWO, 0, 3), pairSide(TWO, 5, 6), pairSide(TWO, 3, 4)].join(), 'left,right,', 'from the left, from the right, and across');
  equal(`${other('left')} ${other('right')}`, 'right left', 'the other foot');
  equal([footAfter(TWO, 'left', 0, 3), footAfter(TWO, 'right', 0, 3), footAfter(TWO, 'left', 3, 4)].join(), 'right,right,left', 'after a pair from the left, the right, stepped or not; after one across, the same');
  equal(stepsIn(TWO, [[0, 3], [1, 2], [4, 7], [5, 6]]), 2, 'left, left again, right, right again: two steps in step');
  equal(stepsIn(TWO, [[4, 7], [0, 3], [5, 6], [1, 2]]), 3, 'a pair from the right first, waited on, then left, right, left');
});

test('a pair from the side the band steps on next is a step in step, for points, and the band steps next on the other side; any other pair waits; an undo takes it back', () => {
  // 0 and 3 the left's ends, 1 and 2 its middle; 4 and 7 the right's ends,
  // 5 and 6 its middle.
  const faces = facesOf('eyes-1', 'eyes-2', 'eyes-2', 'eyes-1', 'bones-1', 'bones-2', 'bones-2', 'bones-1');
  const g = new Game(TWO, { faces, march: true });
  equal(`${g.marchFoot} ${g.marchSteps}`, 'left 0', 'stepping off on the left');
  const heard = [];
  g.on('step', (e) => heard.push(e.stepped));
  equal(g.match(0, 3).stepped, 'left', 'a pair from the left, on the left foot');
  equal(g.marchFoot, 'right', 'the right foot next');
  equal(g.match(1, 2).stepped, null, 'a pair from the left again, a step');
  equal(g.marchFoot, 'right', 'the band not waiting on the right');
  equal(g.match(4, 7).stepped, 'right', 'a pair from the right, on the right foot');
  equal(g.match(5, 6).stepped, null, 'a pair from the right again, a step');
  check(g.won, 'not cleared');
  equal(`${g.marchSteps} ${heard.join()}`, '2 left,right', 'the steps in step, and heard');
  equal(`${row(g)[1]} ${row(g)[2]}`, `2 × ${POINTS.step} ${2 * POINTS.step}`, 'the steps in step, and what they score');
  g.undo();
  g.undo();
  equal(`${g.marchFoot} ${g.marchSteps}`, 'right 1', 'two undone, the band back on the right foot, one step in step');
});

test('a pair across, a tile from each side, leaves the band on the same foot', () => {
  const faces = facesOf('eyes-1', 'eyes-2', 'eyes-3', 'eyes-4', 'eyes-1', 'eyes-2', 'eyes-3', 'eyes-4');
  const g = new Game(TWO, { faces, march: true });
  for (const [a, b] of [[0, 4], [3, 7], [1, 5], [2, 6]]) check(g.match(a, b) && g.marchFoot === 'left', `the pair ${a} and ${b} moving the band off its left foot`);
  check(g.won && g.marchSteps === 0, 'a step in step across');
});

test("the marching band's deals keep in step in their own order and win, following the hints keeps in step as often, and a shuffle's new deal still wins, from the foot the band was on", () => {
  let least = Infinity;
  let total = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const g = new Game(BAND, { seed, ...OPTIONS });
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: the deal's own order not winning`);
    least = Math.min(least, g.marchSteps);
    total += g.marchSteps;
  }
  check(least >= 40, `a deal's own order keeping in step only ${least} times of 50`);
  let hinted = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const g = new Game(BAND, { seed, ...OPTIONS });
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
    hinted += g.marchSteps;
  }
  check(hinted / 8 >= 45, `the hints keeping in step only ${hinted / 8} times a board`);
  const g = new Game(BAND, { seed: 4, ...OPTIONS });
  for (const [a, b] of g.plan.slice(0, 15)) g.match(a, b);
  const foot = g.marchFoot;
  check(g.shuffle(), 'the shuffle');
  equal(g.marchFoot, foot, 'the foot moved by the shuffle');
  check(stepsIn(BAND, g.line, foot) >= 25, `the shuffle's new deal keeping in step only ${stepsIn(BAND, g.line, foot)} times of 35`);
  for (const [a, b] of g.line.slice()) check(g.match(a, b), "a pair of the shuffle's new deal cannot be taken");
  check(g.won, "the shuffle's new deal not won");
  return `${(total / 100).toFixed(1)} steps in step of 50 pairs in a deal's own order, ${least} at the least; ${(hinted / 8).toFixed(1)} following the hints`;
});
