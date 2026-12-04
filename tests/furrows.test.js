import { test, check, equal } from './run.js';
import { parseLayout } from '../js/engine/layout.js';
import { LIFTED, FURROW, rowOfPair, plowed, stepsFor, plowingIn, plowing } from '../js/engine/furrows.js';
import { FACE } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';

const facesOf = (...keys) => keys.map((key) => FACE[key]);
const byNumber = (list) => [...list].sort((a, b) => a - b).join();
const shown = (furrow) => JSON.stringify(furrow);

// A field of three rows: two of eight, 0 to 7 and 8 to 15, each free only
// at its ends; and under them a row of four, 16 to 19, in two twos, every
// one of them free.
const FIELD = parseLayout('field', ['########\n########\n##.##...']);
const ALL = new Uint8Array(20).fill(1);
const without = (...gone) => Uint8Array.from(ALL, (p, i) => (gone.includes(i) ? 0 : p));

// Faces for the field, for a way through it: the first row from its ends
// in, a furrow four pairs long; the second row's ends, a new furrow; two
// pairs each with a tile in the second row and one in the third, lifting
// the plow; the second row's ends again, a furrow of a pair; and two more
// pairs across the second row and the third.
const FACES = facesOf('eyes-1', 'eyes-2', 'eyes-3', 'eyes-4', 'eyes-4', 'eyes-3', 'eyes-2', 'eyes-1', 'eyes-5', 'eyes-6', 'eyes-8', 'eyes-9', 'bones-1', 'eyes-8', 'eyes-7', 'eyes-5', 'eyes-6', 'eyes-9', 'bones-1', 'eyes-7');
const LINE = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 15], [9, 16], [14, 19], [10, 13], [11, 17], [12, 18]];

test('a pair with both its tiles in one row plows a furrow there, the next pair from that row plows it on, a step of points more than the last, a pair from another row starts a new furrow, and a pair across two rows lifts the plow', () => {
  equal(`${rowOfPair(FIELD, 0, 7)} ${rowOfPair(FIELD, 15, 8)} ${rowOfPair(FIELD, 16, 19)} ${rowOfPair(FIELD, 0, 8)}`, '0 2 4 -1', 'the rows of pairs, in half tiles, and of a pair across two');
  equal(shown(plowed(FIELD, LIFTED, 0, 7)), '[0,1]', 'a furrow plowed, the plow lifted before it');
  equal(shown(plowed(FIELD, [0, 1], 1, 6)), '[0,2]', 'the furrow plowed on');
  equal(shown(plowed(FIELD, [0, 2], 8, 15)), '[2,1]', 'a new furrow, in another row');
  equal(shown(plowed(FIELD, [0, 2], 0, 8)), shown(LIFTED), 'the plow lifted by a pair across two rows');
  equal([LIFTED, [0, 1], [0, 2], [0, 3], [0, 4]].map(stepsFor).join(), '0,0,1,2,3', 'the steps of points a pair is worth, by the furrow it leaves');
  const along = plowingIn(FIELD, LINE);
  equal(`${along.on} ${along.steps} ${along.longest} ${along.full} ${shown(along.furrow)}`, `3 6 4 1 ${shown(LIFTED)}`, 'a way through the field: the pairs plowing on, their steps, the longest furrow, the furrows four pairs long, and the furrow after it');
  equal(shown(plowingIn(FIELD, [[2, 5]], [0, 2]).furrow), '[0,3]', 'a way on from a furrow being plowed');
  equal(FURROW, 4, 'the pairs in a furrow the deal plows');
});

test("the deal plows a furrow along its row while it can, till it's four pairs long, and starts each in the row with the most tiles free, as many as it's asked to and no more, so that its own order plows them", () => {
  const plow = plowing(FIELD, 2);
  equal(plow([0, 16, 8, 17, 7, 18, 15, 19], ALL).join(), '16,17,18,19,0,7,8,15', "no furrow yet, a row's free tiles together, the row with the most free first");
  equal(plow([8, 1, 16, 17, 6, 18, 15, 19], without(0, 7), [[0, 7]]).join(), '1,6,8,16,17,18,15,19', "a furrow plowed, its row's free tiles first");
  const four = [[0, 7], [1, 6], [2, 5], [3, 4]];
  const rest = without(0, 7, 1, 6, 2, 5, 3, 4);
  equal(plow([8, 16, 17, 18, 15, 19], rest, four).join(), '16,17,18,19,8,15', "the furrow four pairs long, the next started in the row with the most free");
  equal(plowing(FIELD, 1)([8, 16, 17, 18, 15, 19], rest, four).join(), '8,16,17,18,15,19', 'the furrow four pairs long, with one asked for, the free tiles as they come');
  for (let seed = 1; seed <= 20; seed++) {
    const g = new Game(FIELD, { seed, furrows: 2 });
    equal(plowingIn(FIELD, g.plan).full, 2, `seed ${seed}: the furrows four pairs long the deal's own order plows`);
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order`);
    check(g.won && g.fullFurrows === 2, `seed ${seed}: the deal's own order not plowing its furrows`);
  }
});

test("a board with furrows is played by them: the furrow's row lit, each pair in one row told, an undo putting the furrow back, and the hints plowing on whenever they can", () => {
  const g = new Game(FIELD, { faces: FACES, furrows: 1 });
  const told = [];
  g.on('furrow', ({ furrow, plowStep }) => told.push(`${furrow} ${plowStep}`));
  equal(`${g.furrowsDealt} ${shown(g.furrow)} ${g.inFurrow(0)}`, `1 ${shown(LIFTED)} false`, 'the furrow as the board starts, the plow lifted');
  check(g.match(0, 7), "the first row's ends not taken");
  equal(`${shown(g.furrow)} ${g.inFurrow(1)} ${g.inFurrow(6)} ${g.inFurrow(8)} ${g.inFurrow(0)} ${g.plowedOn}`, '[0,1] true true false false 0', "a furrow plowed in the first row, its tiles on the board lit");
  check(g.match(1, 6) && g.match(2, 5), 'the pairs along the first row not taken');
  equal(`${shown(g.furrow)} ${g.plowedOn} ${g.plowSteps} ${g.longestFurrow}`, '[0,3] 2 3 3', 'the furrow plowed on twice, a step and then two');
  g.undo();
  equal(`${shown(g.furrow)} ${g.plowedOn} ${g.plowSteps} ${g.longestFurrow}`, '[0,2] 1 1 2', 'the undo putting the furrow back');
  for (const [a, b] of LINE.slice(2)) check(g.match(a, b), `the pair ${a} and ${b} not taken`);
  check(g.won, 'the field not cleared');
  equal(`${g.plowedOn} ${g.plowSteps} ${g.fullFurrows} ${g.longestFurrow} ${shown(g.furrow)}`, `3 6 1 4 ${shown(LIFTED)}`, 'the furrows plowed: the pairs plowing on, their steps, the furrows four pairs long, the longest, and the plow lifted at the end');
  equal(told.join(' | '), '0,1 0 | 0,2 1 | 0,3 2 | 0,3 2 | 0,4 3 | 2,1 0 | 2,1 0', 'each pair in one row told, with the furrow it leaves and the steps it plowed on');
  const h = new Game(FIELD, { faces: FACES, furrows: 1 });
  h.match(0, 7);
  const way = [[8, 15], [1, 6], [2, 5], [3, 4], [9, 16], [14, 19], [10, 13], [11, 17], [12, 18]];
  equal(shown(h.plowOn(way)), shown([[1, 6], [8, 15], ...way.slice(2)]), 'a way not plowing on where it can, mended to plow on now');
  equal(shown(h.plowOn(way.slice(1))), shown(way.slice(1)), 'a way plowing on, kept');
  equal(byNumber(h.hint()), '1,6', 'the hint, plowing on');
  const k = new Game(FIELD, { faces: FACES, furrows: 1 });
  while (!k.won) {
    const pair = k.hint();
    check(pair && k.match(...pair), `the hint with ${k.left} tiles left`);
    if (!pair) break;
  }
  equal(`${k.won} ${k.plowedOn} ${k.plowSteps} ${k.fullFurrows}`, 'true 3 6 1', 'the hints followed, the first row plowed one furrow');
  const plain = new Game(FIELD, { faces: FACES });
  check(plain.match(0, 7) && plain.match(1, 6), 'the pairs on a board with no furrows');
  check(plain.furrowsDealt === 0 && plain.plowedOn === 0 && plain.plowSteps === 0 && shown(plain.furrow) === shown(LIFTED) && !plain.inFurrow(2), 'furrows on a board with none');
});
