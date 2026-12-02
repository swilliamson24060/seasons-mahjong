import { test, check, equal } from './run.js';
import { parseLayout, isFree } from '../js/engine/layout.js';
import { LIBERTY } from '../js/engine/layouts.js';
import { FACE, MATCH } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';
import { seeded } from '../js/engine/rng.js';
import { touching } from '../js/engine/flock.js';
import { chainPlaces, chainDelay, layChains } from '../js/engine/chains.js';
import { POINTS, scoreOf } from '../js/score.js';
import { dayOptions } from '../js/thanksgiving.js';
import { INDEPENDENCE } from '../js/independence.js';

const SIXTH = INDEPENDENCE[5];
const OPTIONS = dayOptions(SIXTH);
const facesOf = (...keys) => keys.map((key) => FACE[key]);
const ones = (marks) => [...marks.keys()].filter((i) => marks[i]).join();
const row = (g) => scoreOf(g, 0).rows.find((r) => r[0] === 'Chains broken');

// A little float, two rows of four: 0 to 3 the top row and 4 to 7 the
// bottom one, the tiles at the ends of each row free.
const LITTLE = parseLayout('little', ['####\n####']);

test('the tiles put in chains are on top of the board, nothing on them, a third of them free from the start, and none touching another or lying on one', () => {
  const present = new Uint8Array(LIBERTY.count).fill(1);
  let free = 0;
  for (let seed = 1; seed <= 50; seed++) {
    const out = chainPlaces(LIBERTY, present, 8, seeded(seed));
    equal(out.length, 8, `seed ${seed}: the tiles in chains`);
    check(out.every((i) => LIBERTY.above[i].length === 0), `seed ${seed}: a tile in chains under another`);
    check(out.filter((i) => isFree(LIBERTY, present, i)).length >= 3, `seed ${seed}: fewer than a third of the tiles in chains free from the start`);
    check(out.every((i) => out.every((j) => i === j || (!touching(LIBERTY, i, j) && !LIBERTY.below[i].includes(j)))), `seed ${seed}: two tiles in chains touching`);
    free += out.filter((i) => isFree(LIBERTY, present, i)).length;
  }
  return `${(free / 50).toFixed(1)} of the eight free from the start`;
});

test("a deal takes a tile in chains only once as many pairs have gone as there are tiles in chains, and lays a kind's second pair on it, its first coming before it", () => {
  equal(Array.from(chainDelay(4, Uint8Array.of(1, 0, 1, 0))).join(), '2,0,2,0', 'two in chains, not taken in the first two pairs');
  equal(Array.from(chainDelay(4, Uint8Array.of(1, 0, 0, 0), Int16Array.of(0, 3, 0, 0))).join(), '1,3,0,0', 'and a frozen tile as its ice allows');
  const order = [
    [0, 1],
    [2, 3],
    [4, 5],
    [6, 7],
  ];
  const twice = [facesOf('eyes-1', 'eyes-1'), facesOf('eyes-1', 'eyes-1'), facesOf('eyes-2', 'eyes-2'), facesOf('eyes-2', 'eyes-2')];
  const chains = Uint8Array.of(0, 0, 0, 0, 1, 0, 0, 1);
  for (let seed = 1; seed <= 20; seed++) {
    const laid = layChains(order, twice.slice(), chains, seeded(seed));
    const kind = (k) => MATCH[laid[k][0]];
    check(kind(2) !== kind(3), `seed ${seed}: the two pairs in chains of one kind`);
    check([kind(0), kind(1)].includes(kind(2)) && [kind(0), kind(1)].includes(kind(3)), `seed ${seed}: a pair in chains with its kind's other pair after it`);
  }
  equal(layChains(order, twice.slice(), Uint8Array.of(1, 0, 0, 0, 0, 0, 0, 0), seeded(1)), null, 'the first pair in chains, with none before it');
  const once = [facesOf('eyes-1', 'eyes-1'), facesOf('eyes-2', 'eyes-2'), facesOf('eyes-3', 'eyes-3'), facesOf('eyes-4', 'eyes-4')];
  equal(layChains(order, once, chains, seeded(1)), null, 'a pair in chains, and no kind with two pairs');
});

test("a tile in chains can't be taken, free or not, until a pair of its kind is taken, which breaks its chain, for points; the hints leave it; and an undo puts it back in chains", () => {
  // The eyes-1s at the ends of the rows, all four free, 4 in chains.
  const faces = facesOf('eyes-1', 'eyes-2', 'eyes-2', 'eyes-1', 'eyes-1', 'eyes-3', 'eyes-3', 'eyes-1');
  const g = new Game(LITTLE, { faces, chains: [4] });
  const heard = [];
  g.on('chains', (e) => heard.push(e.unchained.join()));
  equal(`${ones(g.chains)} ${g.chainsLeft} ${g.chainsBroken}`, '4 1 0', 'a tile in chains, and none broken');
  check(g.open(4) && !g.isFree(4), 'the tile in chains free to take');
  check(!g.match(4, 7), 'the tile in chains taken');
  const hint = g.hint();
  check(hint && !hint.includes(4), `the hint, ${hint}, taking the tile in chains`);
  equal(g.match(0, 3).unchained.join(), '4', "a pair of its kind not breaking the tile's chain");
  check(g.isFree(4), 'the tile set free, not free to take');
  equal(`${g.chainsLeft} ${g.chainsBroken} ${heard.join()}`, '0 1 4', 'the chain broken, and heard');
  equal(`${row(g)[1]} ${row(g)[2]}`, `1 of 1 ${POINTS.chain}`, 'the chains broken, and what they score');
  g.undo();
  check(g.inChains(4) && !g.isFree(4), 'the undo not putting the tile back in chains');
  equal(`${g.chainsBroken} ${row(g)[2]}`, '0 0', "the undo not taking the chain's points back");
  for (const [a, b] of [
    [0, 7],
    [3, 4],
    [1, 2],
    [5, 6],
  ]) {
    check(g.match(a, b), `${a} and ${b} cannot be taken`);
  }
  check(g.won && g.chainsBroken === 1, 'not cleared, the chain broken');
});

test("Lady Liberty's deals put eight tiles in chains, each of a kind of its own with all four of its tiles on the board, and win in their own order, breaking every chain; the hints win; and a shuffle keeps the tiles in chains where they are, and still wins", () => {
  let open = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const g = new Game(LIBERTY, { seed, ...OPTIONS });
    const chained = [...g.chains.keys()].filter((i) => g.chains[i]);
    equal(chained.length, 8, `seed ${seed}: the tiles in chains`);
    const kinds = chained.map((i) => MATCH[g.faces[i]]);
    equal(new Set(kinds).size, 8, `seed ${seed}: two tiles in chains of one kind`);
    check(kinds.every((k) => g.faces.filter((f) => MATCH[f] === k).length === 4), `seed ${seed}: a tile in chains of a kind without all four of its tiles`);
    open += chained.filter((i) => g.open(i)).length;
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: the deal's own order not winning`);
    equal(g.chainsBroken, 8, `seed ${seed}: the chains broken`);
  }
  for (let seed = 1; seed <= 6; seed++) {
    const g = new Game(LIBERTY, { seed, ...OPTIONS });
    // A match or two into the deal, its own order forgotten, so that the
    // hints find their own way.
    for (const [a, b] of g.plan.slice(0, seed % 3)) g.match(a, b);
    g.forget();
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
  }
  const g = new Game(LIBERTY, { seed: 3, ...OPTIONS });
  for (const [a, b] of g.plan.slice(0, 10)) g.match(a, b);
  const chains = ones(g.chains);
  check(g.chainsLeft > 0, 'every chain broken before the shuffle');
  check(g.shuffle(), 'the shuffle');
  equal(ones(g.chains), chains, 'the tiles in chains moved by the shuffle');
  const present = (k) => [...g.present.keys()].filter((i) => g.present[i] && MATCH[g.faces[i]] === k).length;
  check([...g.chains.keys()].filter((i) => g.chains[i]).every((i) => present(MATCH[g.faces[i]]) === 4), 'a tile in chains dealt a kind without all four of its tiles on the board');
  for (const [a, b] of g.line.slice()) check(g.match(a, b), "a pair of the shuffle's new deal cannot be taken");
  check(g.won && g.chainsBroken === 8, "the shuffle's new deal not won, every chain broken");
  return `100 deals; ${(open / 100).toFixed(1)} of the eight free to take at the start, but for their chains`;
});
