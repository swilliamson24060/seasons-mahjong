import { test, check, equal } from './run.js';
import { parseLayout } from '../js/engine/layout.js';
import { fillingOf, sandwichesIn, making } from '../js/engine/sandwich.js';
import { FACE } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';

const facesOf = (...keys) => keys.map((key) => FACE[key]);
const byNumber = (list) => [...list].sort((a, b) => a - b).join();

// A row of five, 0 to 4; under it a row of four, 5 to 8; under that a row
// of two, 9 and 10; and a tile, 11, lying on the right end of the row of
// four.
const ROWS = parseLayout('rows', ['#####\n####.\n##...', '.....\n...#.']);
const ALL = new Uint8Array(12).fill(1);
const without = (...gone) => Uint8Array.from(ALL, (p, i) => (gone.includes(i) ? 0 : p));

// Faces for the rows, for a way through them: the first row's ends; then
// the two either side of its middle, a sandwich; the tile lying on the row
// of four with the left end of the row of two; the row of four's left end
// with the row of two's right; the ends of the row of four's last three,
// a sandwich; and the two fillings together.
const FACES = facesOf('eyes-1', 'eyes-2', 'eyes-6', 'eyes-2', 'eyes-1', 'eyes-4', 'eyes-5', 'eyes-6', 'eyes-5', 'eyes-3', 'eyes-4', 'eyes-3');
const LINE = [[0, 4], [1, 3], [11, 9], [5, 10], [6, 8], [2, 7]];

test('a pair from either side of one tile, in its row on its layer, the tile still there between them, makes a sandwich round it, its filling; and no other pair does', () => {
  equal(`${fillingOf(ROWS, ALL, 1, 3)} ${fillingOf(ROWS, ALL, 3, 1)} ${fillingOf(ROWS, ALL, 5, 7)} ${fillingOf(ROWS, ALL, 6, 8)}`, '2 2 6 7', 'the fillings of pairs from either side of one tile');
  equal(fillingOf(ROWS, ALL, 0, 1), -1, 'a pair side by side');
  equal(fillingOf(ROWS, ALL, 0, 3), -1, 'a pair with two tiles between them');
  equal(fillingOf(ROWS, without(2), 1, 3), -1, 'a pair either side of where a tile was');
  equal(fillingOf(ROWS, ALL, 1, 6), -1, 'a pair one above the other');
  equal(fillingOf(ROWS, ALL, 7, 11), -1, 'a pair with a tile from the layer above');
  equal(sandwichesIn(ROWS, ALL, LINE), 2, 'the sandwiches a way through the rows makes');
  equal(sandwichesIn(ROWS, ALL, [[0, 4], [1, 9], [3, 10]]), 0, "a way taking the sandwich's tiles with others");
});

test("the deal makes sandwiches wherever it can, as many as it's asked to and no more, so that its own order makes them", () => {
  const make = making(ROWS);
  equal(make([0, 5, 4, 9], ALL).join(), '0,5,4,9', 'no sandwich to make, the free tiles as they come');
  equal(make([5, 1, 9, 3], without(0, 4)).join(), '1,3,5,9', "the first row down to three, its ends first");
  const order = [[0, 4], [1, 3], [11, 9], [5, 10]];
  const present = without(0, 4, 1, 3, 11, 9, 5, 10);
  equal(making(ROWS, 2)([2, 8, 6], present, order).join(), '8,6,2', 'a second sandwich to make, of two');
  equal(making(ROWS, 1)([2, 8, 6], present, order).join(), '2,8,6', 'a second sandwich to make, with one asked for and made already');
  for (let seed = 1; seed <= 20; seed++) {
    const g = new Game(ROWS, { seed, sandwiches: 2 });
    equal(sandwichesIn(ROWS, ALL, g.plan), 2, `seed ${seed}: the sandwiches the deal's own order makes`);
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order`);
    check(g.won && g.sandwiches === 2, `seed ${seed}: the deal's own order not making its sandwiches`);
  }
});

test("a board with sandwiches is played by them: each is told as it's made, its filling kept till it's taken, an undo takes it back, and the hints make one whenever there's one to make", () => {
  const g = new Game(ROWS, { faces: FACES, sandwiches: 2 });
  const told = [];
  g.on('sandwich', ({ filling }) => told.push(filling));
  equal(`${g.packed} ${g.sandwiches}`, '2 0', 'the sandwiches as the board starts');
  check(g.match(0, 4) && g.sandwiches === 0, "the first row's ends, three tiles between them, no sandwich");
  check(g.match(1, 3), 'the pair either side of the middle not taken');
  equal(`${g.sandwiches} ${g.isFilling(2)} ${g.isFilling(1)}`, '1 true false', "a sandwich made round the first row's middle, its filling");
  g.undo();
  equal(`${g.sandwiches} ${g.isFilling(2)}`, '0 false', 'the undo taking the sandwich back');
  for (const [a, b] of LINE.slice(1, 5)) check(g.match(a, b), `the pair ${a} and ${b} not taken`);
  equal(`${g.sandwiches} ${byNumber([...ALL.keys()].filter((t) => g.isFilling(t)))}`, '2 2,7', 'two sandwiches, and their fillings');
  check(g.match(2, 7) && g.won, 'the fillings not taken together');
  equal(`${g.sandwiches} ${g.isFilling(2)}`, '2 false', 'the fillings taken, the sandwiches kept');
  equal(told.join(' | '), '2 | 2 | 7', 'the sandwiches, told as each is made, by its filling');
  const h = new Game(ROWS, { faces: FACES, sandwiches: 2 });
  h.match(0, 4);
  equal(JSON.stringify(h.makeSandwich([[11, 9], [1, 3], [5, 10], [6, 8], [2, 7]])), JSON.stringify([[1, 3], [11, 9], [5, 10], [6, 8], [2, 7]]), 'a way not making the sandwich there is to make, mended to make it now');
  equal(byNumber(h.hint()), '1,3', 'the hint, a sandwich to make');
  const k = new Game(ROWS, { faces: FACES, sandwiches: 2 });
  while (!k.won) {
    const pair = k.hint();
    check(pair && k.match(...pair), `the hint with ${k.left} tiles left`);
    if (!pair) break;
  }
  equal(`${k.won} ${k.sandwiches}`, 'true 2', 'the hints followed, every sandwich made');
  const plain = new Game(ROWS, { faces: FACES });
  check(plain.match(0, 4) && plain.match(1, 3), 'the pairs on a board with no sandwiches');
  check(plain.packed === 0 && plain.sandwiches === 0 && plain.fillings === null && !plain.isFilling(2), 'sandwiches on a board with none');
});
