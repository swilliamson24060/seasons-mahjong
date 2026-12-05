import { test, check, equal } from './run.js';
import { parseLayout } from '../js/engine/layout.js';
import { FULL, STOKE, coalOf, stokes, upTheStack, steamAfter, steamIn } from '../js/engine/steam.js';
import { FACE } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';

const facesOf = (...keys) => keys.map((key) => FACE[key]);
const byNumber = (list) => [...list].sort((a, b) => a - b).join();

// A yard of twenty tiles in four rows of five, standing apart, every one
// free; 0 and 1 are coal, 0 taken with 2 and 1 with 3, and the other
// sixteen are eight plain pairs, each two tiles side by side.
const YARD = parseLayout('yard', ['#.#.#.#.#\n.........\n#.#.#.#.#\n.........\n#.#.#.#.#\n.........\n#.#.#.#.#']);
const FACES = facesOf('eyes-1', 'eyes-2', 'eyes-1', 'eyes-2', 'eyes-3', 'eyes-3', 'eyes-4', 'eyes-4', 'eyes-5', 'eyes-5', 'eyes-6', 'eyes-6', 'eyes-7', 'eyes-7', 'eyes-8', 'eyes-8', 'eyes-9', 'eyes-9', 'bones-1', 'bones-1');
const PLAIN = [[4, 5], [6, 7], [8, 9], [10, 11], [12, 13], [14, 15], [16, 17], [18, 19]];
const options = { faces: FACES, ghostsFloat: false, treats: false, steam: { coal: [0, 1] } };
const coalPair = ([a, b]) => a < 2 || b < 2;

test('a pair with a tile of coal stokes the fire; the steam after a pair is three notches up, to full at the most, or a notch down, to none at the least; and over an order of pairs, the steam left, the pairs taken with steam up, the stokings and the coal that went up the stack', () => {
  equal(`${FULL} ${STOKE}`, '6 3', 'the gauge full, and a stoking');
  const coal = coalOf(6, [1, 4]);
  equal(Array.from(coal).join(), '0,1,0,0,1,0', "each tile's coal");
  equal(`${stokes(coal, 0, 1)} ${stokes(coal, 4, 2)} ${stokes(coal, 1, 4)} ${stokes(coal, 0, 2)}`, 'true true true false', 'the pairs stoking the fire');
  equal([[6, false], [1, false], [0, false], [0, true], [2, true], [3, true], [5, true], [6, true]].map(([s, stoked]) => steamAfter(s, stoked)).join(), '5,0,0,3,5,6,6,6', 'the steam after a pair, burnt or stoked');
  equal([0, 3, 4, 5, 6].map(upTheStack).join(), '0,0,1,2,3', 'the notches of a stoking going up the stack, over full');
  const P = [0, 2];
  const C = [1, 2];
  const r = steamIn([P, P, P, P, P, P, P, C, P, C, C], coal);
  equal(`${r.steam} ${r.up} ${r.stoked} ${r.lost}`, '6 9 3 2', 'the steam after an order: six pairs burning it out, one with none, one rekindling it, and two more stokings, the last over full');
  equal(steamIn([C, P], coal, 0).up, 1, 'from no steam, the stoking with none up, and the pair after it with some');
});

test('on a locomotive, each pair taken with steam up is counted, burning a notch, and a pair with coal stokes the fire instead, three notches up, to full, the rest up the stack, each told; an undo takes it back; and the hints stoke at half or below and leave the coal above it', () => {
  const g = new Game(YARD, options);
  const told = [];
  g.on('steam', ({ a, b, steam: s }) => told.push(`${byNumber([a, b])} ${s.up ? 'up' : 'out'} ${s.stoked ? 'stoked' : 'burnt'} ${s.before}-${s.after}${s.lost ? ` lost ${s.lost}` : ''}`));
  equal(`${g.isCoal(0)} ${g.isCoal(1)} ${g.isCoal(2)} ${g.stoking(0, 2)} ${g.stoking(3, 1)} ${g.stoking(4, 5)}`, 'true true false true true false', 'the coal, and the pairs stoking the fire');
  equal(`${g.steam} ${g.underSteam} ${g.stokings} ${g.coalLost}`, '6 0 0 0', 'the steam full as the board starts');
  check(!coalPair(g.hint()), `the hint at full steam stoking the fire: ${g.hint()}`);
  for (const pair of PLAIN.slice(0, 3)) g.match(...pair);
  equal(g.steam, 3, 'the steam after three pairs');
  check(coalPair(g.hint()), `the hint at half steam not stoking the fire: ${g.hint()}`);
  for (const pair of PLAIN.slice(3, 7)) g.match(...pair);
  equal(`${g.steam} ${g.underSteam}`, '0 6', 'the steam run out, six pairs taken with it up');
  check(coalPair(g.hint()), `the hint with the fire out not stoking it: ${g.hint()}`);
  const r = g.match(0, 2);
  equal(`${r.steam.up} ${r.steam.stoked} ${r.steam.lost} ${r.steam.before} ${r.steam.after}`, 'false true 0 0 3', 'the fire rekindled, with no steam up as the pair was taken');
  g.match(...PLAIN[7]);
  g.match(1, 3);
  check(g.won, 'the yard not cleared');
  equal(`${g.steam} ${g.underSteam} ${g.stokings} ${g.coalLost}`, '5 8 2 0', 'the steam at the end, the pairs taken with it up, the stokings and the coal lost');
  equal(told.join(' | '), '4,5 up burnt 6-5 | 6,7 up burnt 5-4 | 8,9 up burnt 4-3 | 10,11 up burnt 3-2 | 12,13 up burnt 2-1 | 14,15 up burnt 1-0 | 16,17 out burnt 0-0 | 0,2 out stoked 0-3 | 18,19 up burnt 3-2 | 1,3 up stoked 2-5', 'each pair told');
  g.undo();
  g.undo();
  g.undo();
  equal(`${g.steam} ${g.underSteam} ${g.stokings} ${g.coalLost}`, '0 6 0 0', 'the undo, the steam not put back');
  const h = new Game(YARD, options);
  h.match(0, 2);
  const over = h.match(1, 3);
  equal(`${over.steam.lost} ${h.steam} ${h.coalLost}`, '3 6 6', 'the coal stoked at full, all of it up the stack');
  h.undo();
  equal(`${h.steam} ${h.coalLost} ${h.stokings}`, '6 3 1', 'the undo, the coal lost not taken back');
  const k = new Game(YARD, options);
  const stoked = [];
  while (!k.won) {
    const pair = k.hint();
    check(pair && k.match(...pair), `the hint with ${k.left} tiles left`);
    if (!pair) break;
    if (coalPair(pair)) stoked.push(k.lastMatch().steam);
  }
  equal(`${stoked.join()} ${k.underSteam} ${k.coalLost}`, '3,3 10 0', 'the hints followed, stoking at half steam each time, keeping it up the whole way, none of the coal lost');
  const plain = new Game(YARD, { faces: FACES, ghostsFloat: false, treats: false });
  const p = plain.match(0, 2);
  check(p && p.steam === null && plain.coal === null && !plain.isCoal(0) && !plain.stoking(0, 2) && plain.underSteam === 0, 'steam on a board with none');
});
