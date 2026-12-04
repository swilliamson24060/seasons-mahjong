import { test, check, equal } from './run.js';
import { parseLayout, isFree, rowOf } from '../js/engine/layout.js';
import { withHazards, hazardsOf, oneSideOpen } from '../js/engine/hazards.js';
import { FACE } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';

const facesOf = (...keys) => keys.map((key) => FACE[key]);
const byNumber = (list) => [...list].sort((a, b) => a - b).join();

// A row of five, 0 to 4; under it a row of four, 5 to 8; under that a row
// of two, 9 and 10; and a tile, 11, lying on the right end of the row of
// four. The second tile of the first row is a hazard, and so is the left
// end of the second.
const ROWS = parseLayout('rows', ['#####\n####.\n##...', '.....\n...#.']);
const HAZARDS = withHazards(ROWS, (L, i) => i === 1 || i === 5);
const ALL = new Uint8Array(12).fill(1);
const freeIn = (L, present) => [...L.x.keys()].filter((i) => present[i] && isFree(L, present, i)).join();
const without = (...gone) => Uint8Array.from(ALL, (p, i) => (gone.includes(i) ? 0 : p));

test("a hazard is free only when both its sides are open, as well as nothing lying on it, where any other tile needs only one; and a hazard at a row's end, its one side open from the start, still waits on its other", () => {
  equal(`${ROWS.x[11]},${ROWS.y[11]},${ROWS.z[11]}`, '6,2,1', 'the tile lying on the second row');
  equal([...HAZARDS.hazards].join(''), '010001000000', 'the hazards');
  equal(byNumber(hazardsOf(HAZARDS)), '1,5', 'the hazards, by their tiles');
  equal(freeIn(ROWS, ALL), '0,4,5,9,10,11', 'free by the usual rule');
  equal(freeIn(HAZARDS, ALL), '0,4,9,10,11', "free with the hazards: the second row's left end not");
  equal(freeIn(HAZARDS, without(0)), '4,9,10,11', 'the hazard beside the first row\'s end gone, one side open, and not free');
  check(oneSideOpen(HAZARDS, without(0), 1) && !oneSideOpen(HAZARDS, ALL, 1), 'one side open, not both, on the hazard in the first row');
  equal(freeIn(HAZARDS, without(0, 2, 3, 4)), '1,9,10,11', 'both its sides open, the hazard free');
  equal(freeIn(HAZARDS, without(6, 7, 8, 11)), '0,4,5,9,10', "the second row's hazard free once its one neighbour's gone");
  check(!oneSideOpen(HAZARDS, without(6), 5), "a hazard at a row's end, its one neighbour gone, said to be open on one side only");
  equal(`${HAZARDS.left[1]} ${HAZARDS.right[1]} | ${byNumber(HAZARDS.opens[0])} | ${byNumber(HAZARDS.opens[6])}`, '0 2 | 1 | 5,7', "the hazards' sides, the tiles beside them, and the tiles each frees going, as on any board");
});

test('a row holds one hazard at the most: two would each wait on the other to go first, and keep each other there, and every tile between them, for good', () => {
  equal(byNumber(rowOf(ROWS, 2)), '0,1,2,3,4', "a tile's row, the tiles beside it and beside them");
  equal(byNumber(rowOf(ROWS, 11)), '11', 'a tile on its own, its own row');
  let refused = '';
  try {
    withHazards(ROWS, (L, i) => i === 1 || i === 3);
  } catch (e) {
    refused = e.message;
  }
  check(refused.includes('two hazards in one row'), 'two hazards in one row taken');
  check(hazardsOf(ROWS).length === 0 && !ROWS.hazards, 'hazards on a board with none');
});

test('a board with hazards is played by them: the game, the hints and its own order keep to them, each hazard taken is a safe job, told as it is taken, and an undo takes it back', () => {
  // The first row's left end and the tile on top; the first row's right
  // end and the second's, uncovered; the next pair in from those ends; the
  // next again, opening the hazard in the first row on both sides and the
  // one at the second's end on its only side; each hazard then with a tile
  // of the last row.
  const g = new Game(HAZARDS, { faces: facesOf('eyes-1', 'eyes-5', 'eyes-4', 'eyes-3', 'eyes-2', 'eyes-6', 'eyes-4', 'eyes-3', 'eyes-2', 'eyes-5', 'eyes-6', 'eyes-1') });
  const told = [];
  g.on('safe', ({ madeSafe }) => told.push(madeSafe.join()));
  equal(byNumber(g.freeTiles()), '0,4,9,10,11', 'free as the board starts');
  equal(`${g.hazards.join()} ${g.safeJobs} ${g.hazardsLeft}`, '1,5 0 2', 'the hazards, the safe jobs done and the hazards left');
  const pair = g.hint();
  equal(pair && byNumber(pair), '0,11', 'the hint');
  check(g.match(0, 11) && g.match(4, 8), 'the first two pairs not taken');
  check(g.oneSideOpen(1) && !g.isFree(1) && !g.match(1, 9), 'the hazard taken with one side open');
  check(g.match(3, 7) && g.match(2, 6), 'the pairs in from the rows\' ends not taken');
  check(!g.oneSideOpen(1) && g.isFree(1) && g.isFree(5), 'the hazards not free with both sides open');
  check(g.match(1, 9), 'the first hazard not taken');
  equal(`${g.safeJobs} ${g.hazardsLeft} ${g.isHazard(1)} ${g.isHazard(5)}`, '1 1 false true', 'a safe job done, a hazard left');
  check(g.match(5, 10) && g.won, 'the board not won, the hazards last in their rows');
  equal(told.join(' | '), '1 | 5', 'the safe jobs, told as each pair takes a hazard');
  equal(`${g.safeJobs} ${g.hazardsLeft}`, '2 0', 'every hazard dealt with');
  g.undo();
  equal(`${g.safeJobs} ${g.hazardsLeft} ${g.isHazard(5)}`, '1 1 true', 'the undo not taking the safe job back');
  const plain = new Game(ROWS, { seed: 1 });
  check(plain.hazards === null && plain.safeJobs === 0 && plain.hazardsLeft === 0 && !plain.isHazard(1), 'hazards on a board with none');
});
