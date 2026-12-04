import { test, check, equal } from './run.js';
import { parseLayout, rowOf } from '../js/engine/layout.js';
import { UP, HIT, BENT, besideOf, nailSpots, chooseNails, strike, struckBy, hammering } from '../js/engine/nails.js';
import { FACE } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';
import { solve } from '../js/engine/solver.js';
import { seeded } from '../js/engine/rng.js';

const facesOf = (...keys) => keys.map((key) => FACE[key]);
const byNumber = (list) => [...list].sort((a, b) => a - b).join();

// A row of five, 0 to 4; under it a row of four, 5 to 8; under that a row
// of two, 9 and 10; and a tile, 11, lying on the right end of the row of
// four.
const ROWS = parseLayout('rows', ['#####\n####.\n##...', '.....\n...#.']);
const ALL = new Uint8Array(12).fill(1);
const without = (...gone) => Uint8Array.from(ALL, (p, i) => (gone.includes(i) ? 0 : p));

// Faces for the rows with nails on 0 and 9: the nail at the first row's
// left end matches the tile beside the nail at the last row's, and that
// nail matches the first row's right end.
const FACES = facesOf('eyes-1', 'eyes-4', 'eyes-5', 'eyes-6', 'eyes-2', 'eyes-3', 'eyes-5', 'eyes-6', 'eyes-4', 'eyes-2', 'eyes-1', 'eyes-3');
const HITS_BOTH = [[9, 4], [0, 10], [11, 5], [1, 8], [2, 6], [3, 7]];
const BENDS_ONE = [[0, 10], [9, 4], [11, 5], [1, 8], [2, 6], [3, 7]];

test("nails stand only where they can be hit on the head: on top of the board, at the end of a row, a tile beside them on one side only; and no more than one to a row", () => {
  equal(byNumber(nailSpots(ROWS, ALL)), '0,4,5,9,10', 'the spots, the tile lying on the row of four keeping its end from being one');
  equal(byNumber(nailSpots(ROWS, without(11))), '0,4,5,8,9,10', 'the spots, the tile lying on the row of four gone');
  equal(byNumber(nailSpots(ROWS, without(0))), '1,4,5,9,10', 'the spots, the first row with its end gone');
  equal(`${byNumber(besideOf(ROWS, 9))} | ${byNumber(besideOf(ROWS, 2))} | ${byNumber(besideOf(ROWS, 11))}`, '10 | 1,3 | ', 'the tiles right beside a tile, on its layer');
  for (let seed = 1; seed <= 20; seed++) {
    const nails = chooseNails(ROWS, ALL, 8, seeded(seed));
    equal(nails.length, 3, `seed ${seed}: nails, one in each row with a spot`);
    equal(new Set(nails.map((t) => byNumber(rowOf(ROWS, t)))).size, 3, `seed ${seed}: two nails in one row`);
    check(nails.every((t) => nailSpots(ROWS, ALL).includes(t)), `seed ${seed}: a nail not on a spot`);
  }
  equal(chooseNails(ROWS, ALL, 2, seeded(1)).length, 2, 'two nails asked for');
});

test("a nail's own tile taken, in any pair, before the tile beside it hits it on the head; the tile beside it taken first, with its own still on the board, bends it with a glancing blow; and a deal keeps the tiles beside a nail back until it's been hit", () => {
  const nails = [0, 9];
  equal(JSON.stringify(strike(ROWS, nails, [UP, UP], without(0, 10), 0, 10)), '{"hit":[0],"bent":[1]}', 'a pair with one nail, beside the other');
  equal(JSON.stringify(strike(ROWS, nails, [UP, UP], without(9, 10), 9, 10)), '{"hit":[1],"bent":[]}', 'a nail taken with the tile beside it, hit');
  equal(JSON.stringify(strike(ROWS, nails, [UP, BENT], without(0, 10), 0, 10)), '{"hit":[0],"bent":[]}', 'a nail already bent, not bent again');
  equal(JSON.stringify(strike(ROWS, nails, [HIT, UP], without(4, 9), 4, 9)), '{"hit":[1],"bent":[]}', 'a nail hit, and one still up');
  equal([...struckBy(ROWS, nails, [UP, UP], ALL, HITS_BOTH)].join(), `${HIT},${HIT}`, 'each nail taken before the tile beside it');
  equal([...struckBy(ROWS, nails, [UP, UP], ALL, BENDS_ONE)].join(), `${HIT},${BENT}`, 'the tile beside a nail taken first');
  equal([...struckBy(ROWS, nails, [UP, UP], ALL, [[9, 10]])].join(), `${UP},${HIT}`, 'a nail taken with the tile beside it, in one pair');
  const keep = hammering(ROWS, [9]);
  equal(byNumber(keep([0, 4, 9, 10], ALL)), '0,4,9', 'the tile beside a nail kept back');
  equal(byNumber(keep([9, 10], ALL)), '9,10', 'a nail and the tile beside it the last two free, taken together');
  equal(byNumber(keep([0, 4, 10], without(9))), '0,4,10', 'the tile beside a nail taken, free to go');
  for (let seed = 1; seed <= 20; seed++) {
    const g = new Game(ROWS, { seed, nails: 3 });
    equal(g.nails.length, 3, `seed ${seed}: nails`);
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order`);
    check(g.won && g.nailsHit === 3 && g.nailsBent === 0, `seed ${seed}: the deal's own order not hitting every nail on the head`);
  }
});

test('a board with nails is played by them: each nail hit or bent is told as it is, an undo stands it back up, and the hints and the solver keep to a way that hits every nail still up', () => {
  const g = new Game(ROWS, { faces: FACES, nails: [0, 9] });
  const told = [];
  g.on('nails', ({ nailsHit, nailsBent }) => told.push(`${nailsHit.join()}/${nailsBent.join()}`));
  equal(`${g.nailsHit} ${g.nailsBent} ${g.nailsUp} ${byNumber(g.standingNails)}`, '0 0 2 0,9', 'the nails as the board starts');
  check(g.nailUp(0) && g.nailUp(9) && !g.nailUp(10) && !g.nailBent(9), 'the nails standing up');
  check(g.besideNail(10) && g.besideNail(1) && !g.besideNail(0) && !g.besideNail(4), 'the tiles beside a nail');
  check(g.match(0, 10), 'a nail taken with the tile beside the other');
  equal(`${g.nailsHit} ${g.nailsBent} ${g.nailsUp}`, '1 1 0', 'one hit, one bent');
  check(!g.nailUp(9) && g.nailBent(9) && !g.besideNail(1), 'the nail bent, and its own tile just a tile');
  check(g.match(9, 4), 'the bent nail taken');
  equal(`${g.nailsHit} ${g.nailsBent}`, '1 1', 'a bent nail not hit');
  g.undo();
  g.undo();
  equal(`${g.nailsHit} ${g.nailsBent} ${g.nailsUp}`, '0 0 2', 'the undos standing the nails back up');
  check(g.match(9, 4) && g.match(0, 10), 'each nail taken before the tile beside it');
  equal(`${g.nailsHit} ${g.nailsBent}`, '2 0', 'both hit on the head');
  equal(told.join(' | '), '0/9 | 9/ | 0/', 'the nails, told as each is hit or bent, and nothing told for a bent nail taken');
  const h = new Game(ROWS, { faces: FACES, nails: [0, 9] });
  equal(JSON.stringify(h.hitNails(BENDS_ONE)), JSON.stringify(HITS_BOTH), 'a way bending a nail, mended to hit it');
  while (!h.won) {
    const pair = h.hint();
    check(pair && h.match(...pair), `the hint with ${h.left} tiles left`);
    if (!pair) break;
  }
  equal(`${h.won} ${h.nailsHit} ${h.nailsBent}`, 'true 2 0', 'the hints followed, every nail hit');
  const kept = solve(ROWS, { ...new Game(ROWS, { faces: FACES }).position(), keep: [{ tile: 10, until: 9 }, { tile: 1, until: 0 }] });
  equal(kept.result, 'win', "the solver's way, keeping tiles back");
  const when = (t) => kept.line.findIndex((p) => p.includes(t));
  check(when(9) <= when(10) && when(0) <= when(1), "the solver's way taking a tile kept back first");
  const plain = new Game(ROWS, { seed: 1 });
  check(plain.nails === null && plain.nailsHit === 0 && plain.nailsUp === 0 && !plain.nailUp(0) && !plain.besideNail(1), 'nails on a board with none');
});
