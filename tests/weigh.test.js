import { test, check, equal } from './run.js';
import { parseLayout } from '../js/engine/layout.js';
import { APPLE } from '../js/engine/layouts.js';
import { FACE, FACES } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';
import { PECK, weightOf, weighed, makeUp, layPecks, pecksIn } from '../js/engine/weigh.js';
import { seeded } from '../js/engine/rng.js';
import { POINTS, scoreOf } from '../js/score.js';
import { dayOptions } from '../js/thanksgiving.js';
import { FALL } from '../js/fall.js';

const SECOND = FALL[1];
const OPTIONS = dayOptions(SECOND);
const facesOf = (...keys) => keys.map((key) => FACE[key]);
const row = (g) => scoreOf(g, 0).rows.find((r) => r[0] === 'Weighed in');

// A row of ten, its ends free: 0 and 9, then 1 and 8, and so on in.
const ROW = parseLayout('row', ['##########']);

test("a pair weighs its number in pounds, and the winds, the dragons, the flowers and the moons nothing; exactly ten pounds is a peck, emptying the basket, and over ten spills it, the pair starting the next", () => {
  equal(PECK, 10, 'a peck, in pounds');
  equal(['eyes-1', 'bones-5', 'graves-9', 'vampire', 'lantern', 'nightshade', 'full-moon'].map((k) => weightOf(FACE[k])).join(), '1,5,9,0,0,0,0', 'the weights');
  const w = (lb, key) => {
    const { n, lb: after, peck, spilled } = weighed(lb, FACE[key]);
    return `${n} ${after}${peck ? ' peck' : ''}${spilled ? ' spilled' : ''}`;
  };
  equal(w(0, 'eyes-3'), '3 3', 'three pounds into an empty basket');
  equal(w(7, 'bones-3'), '3 0 peck', 'seven and three, a peck, the basket emptied');
  equal(w(7, 'graves-5'), '5 5 spilled', 'seven and five, over ten, spilled, the five starting the next');
  equal(w(7, 'vampire'), '0 7', 'a wind, weighing nothing');
  equal(w(0, 'full-moon'), '0 0', 'a moon into an empty basket, no peck');
});

test('the weights that make up a peck are found heaviest first, from those there are, or none', () => {
  const counts = [0, 2, 1, 1, 0, 0, 0, 0, 0, 0]; // two ones, a two and a three
  equal(makeUp(counts, 6).join(), '3,2,1', 'six, from three, two and one');
  equal(makeUp(counts, 2).join(), '2', 'two, the two itself');
  equal(makeUp(counts, 5).join(), '3,2', 'five, from three and two');
  equal(makeUp(counts, 8), null, 'eight, from no more than seven');
  equal(makeUp(counts, 0).join(), '', 'nothing, from nothing');
  equal(counts.join(), '0,2,1,1,0,0,0,0,0,0', 'the weights counted left as they were');
});

test("the deal lays its pairs along its own order, whole pairs moved from place to place, so that it still wins and fills what pecks it can, those that make up none last", () => {
  const order = [[0, 9], [1, 8], [2, 7], [3, 6], [4, 5]];
  const faces = Int16Array.from(facesOf('eyes-3', 'vampire', 'bones-7', 'graves-5', 'eyes-2', 'eyes-2', 'graves-5', 'bones-7', 'vampire', 'eyes-3'));
  for (let seed = 1; seed <= 20; seed++) {
    const laid = layPecks(order, faces, 0, seeded(seed));
    check(order.every(([a, b]) => FACES[laid[a]].kind === FACES[laid[b]].kind), `seed ${seed}: a pair of the order no longer a pair`);
    const weights = order.map(([a]) => weightOf(laid[a])).filter(Boolean);
    equal(`${weights.slice(0, 2).sort().join()} ${weights.slice(2).sort().join()}`, '3,7 2,5', `seed ${seed}: the three and seven first, a peck, then the five and the two, making up none`);
    const { pecks, spills, lb } = pecksIn(order, laid);
    equal(`${pecks} ${spills} ${lb}`, '1 0 7', `seed ${seed}: the peck filled, and seven left in the basket`);
  }
  // From a basket with apples in it, what fills it comes first.
  const laid = layPecks(order, faces, 5, seeded(1));
  equal(order.map(([a]) => weightOf(laid[a])).filter(Boolean)[0], 5, 'the five first, filling the basket of five');
  equal(pecksIn(order, laid, 5).pecks, 2, 'the basket of five filled, and the three and seven after it');
});

test('a pair of a numbered suit goes into the basket, exactly ten pounds a peck, for points, and over ten spilling it; a pair weighing nothing leaves it; an undo takes it back', () => {
  // 0 and 9 sixes, 1 and 8 fours, 2 and 7 a wind, 3 and 6 eights, 4 and 5 fives.
  const faces = facesOf('eyes-6', 'bones-4', 'vampire', 'graves-8', 'eyes-5', 'eyes-5', 'graves-8', 'vampire', 'bones-4', 'eyes-6');
  const g = new Game(ROW, { faces, weighIn: true });
  equal(`${g.basket} ${g.pecks} ${g.spills}`, '0 0 0', 'an empty basket');
  const heard = [];
  g.on('weigh', (e) => heard.push(`${e.weigh.n}${e.weigh.peck ? ' peck' : ''}${e.weigh.spilled ? ' spilled' : ''}`));
  check(g.match(0, 9).weigh.after === 6, 'the sixes not weighed in');
  check(g.fillsPeck(1) && g.fillsPeck(8) && !g.fillsPeck(3), 'the fours not the tiles to fill the peck');
  check(g.match(1, 8).weigh.peck, 'six and four not a peck');
  equal(`${g.basket} ${g.pecks}`, '0 1', 'the basket emptied, a peck weighed in');
  check(g.match(2, 7).weigh.n === 0 && g.basket === 0, 'the wind weighed something');
  check(g.match(3, 6).weigh.after === 8, 'the eights not weighed in');
  const spill = g.match(4, 5).weigh;
  check(spill.spilled && spill.before === 8 && spill.after === 5 && g.won, 'eight and five not spilling, the five starting the next basket');
  equal(heard.join(', '), '6, 4 peck, 8, 5 spilled', 'what was heard, the wind not');
  equal(`${row(g)[1]} ${row(g)[2]}`, `1 peck, spilled 1 time ${POINTS.peck}`, 'the peck, the spill, and what they score');
  g.undo();
  equal(`${g.basket} ${g.pecks} ${g.spills}`, '8 1 0', 'the spill undone, the eights back in the basket');
  g.undo();
  g.undo();
  g.undo();
  equal(`${g.basket} ${g.pecks} ${g.spills}`, '6 0 0', 'the peck undone, the sixes back in the basket');
  check(!scoreOf(new Game(ROW, { faces }), 0).rows.some((r) => r[0] === 'Weighed in'), 'a board not weighing in scored for it');
});

test("the apple's deals fill pecks in their own order and win, following the hints fills nearly as many, and a shuffle's new deal still wins, the basket as it was", () => {
  let least = Infinity;
  let total = 0;
  let spilt = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const g = new Game(APPLE, { seed, ...OPTIONS });
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: the deal's own order not winning`);
    least = Math.min(least, g.pecks);
    total += g.pecks;
    spilt += g.spills;
  }
  check(least >= 12, `a deal's own order filling only ${least} pecks`);
  let hinted = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const g = new Game(APPLE, { seed, ...OPTIONS });
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
    hinted += g.pecks;
  }
  check(hinted / 8 >= total / 100 - 1.5, `the hints filling ${hinted / 8} pecks a board, the deals' own order ${total / 100}`);
  const g = new Game(APPLE, { seed: 4, ...OPTIONS });
  for (const [a, b] of g.plan.slice(0, 15)) g.match(a, b);
  const basket = g.basket;
  check(g.shuffle(), 'the shuffle');
  equal(g.basket, basket, 'the basket moved by the shuffle');
  for (const [a, b] of g.line.slice()) check(g.match(a, b), "a pair of the shuffle's new deal cannot be taken");
  check(g.won, "the shuffle's new deal not won");
  return `${(total / 100).toFixed(1)} pecks of ${APPLE.count / 2} pairs in a deal's own order, ${least} at the least, spilling ${(spilt / 100).toFixed(1)} times; ${(hinted / 8).toFixed(1)} following the hints`;
});
