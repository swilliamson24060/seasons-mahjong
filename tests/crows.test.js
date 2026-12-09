import { test, check, equal } from './run.js';
import { parseLayout } from '../js/engine/layout.js';
import { SCARECROW } from '../js/engine/layouts.js';
import { FACE } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';
import { solve } from '../js/engine/solver.js';
import { EVERY, FLOCK, himOf, flaps, crowsAfter, flocksIn, wholeFlocks, scattersAll, scaring, flockBefore, wayWithAt, perchOf } from '../js/engine/crows.js';
import { seeded } from '../js/engine/rng.js';
import { POINTS, scoreOf } from '../js/score.js';
import { dayOptions } from '../js/thanksgiving.js';
import { FALL } from '../js/fall.js';

const FIFTH = FALL[4];
const OPTIONS = dayOptions(FIFTH);
const facesOf = (...keys) => keys.map((key) => FACE[key]);
const row = (g) => scoreOf(g, 0).rows.find((r) => r[0] === 'Crows scattered');

// Six rows of eight tiles apart, all free: 0 and 1 a pair, 2 and 3, and so
// on; the scarecrow 0 to 4, so that 0 and 1, and 2 and 3, are pairs from
// him, and 4 and 5 a pair with only one tile of him.
const FIELD = parseLayout('field', [Array(6).fill('#.#.#.#.#.#.#.#').join('\n')]);
const KINDS = ['eyes', 'bones', 'graves'].flatMap((suit) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `${suit}-${n}`)).slice(0, 24);
const FIELD_FACES = facesOf(...KINDS.flatMap((k) => [k, k]));
const HIS = [0, 1, 2, 3, 4];

// Four tiles apart, all free, all one kind.
const FOUR = parseLayout('four', ['#.#.#.#']);
const FOUR_FACES = facesOf('eyes-1', 'eyes-1', 'eyes-1', 'eyes-1');

test("a pair from the scarecrow flaps his arms, both its tiles in him; a match scatters the crows first, then a crow lands every two matches, but after the board's last, and a seventh means they've eaten their fill; and the whole flocks a board can have scattered", () => {
  equal(`${EVERY} ${FLOCK}`, '2 6', 'a crow every two matches, and a flock of six');
  const him = himOf(5, [1, 3]);
  equal(Array.from(him).join(), '0,1,0,1,0', 'his tiles');
  check(flaps(him, 1, 3) && !flaps(him, 1, 2) && !flaps(him, 0, 2), 'a pair flapping his arms, both its tiles in him');
  const after = (...args) => JSON.stringify(crowsAfter(...args));
  equal(after(0, 1, false), '{"scattered":0,"whole":false,"landed":false,"fed":0,"after":0}', 'no crow after the first match');
  equal(after(0, 2, false), '{"scattered":0,"whole":false,"landed":true,"fed":0,"after":1}', 'a crow after the second');
  equal(after(6, 2, true), '{"scattered":6,"whole":true,"landed":true,"fed":0,"after":1}', 'a whole flock scattered, and a crow landing after');
  equal(after(4, 3, true), '{"scattered":4,"whole":false,"landed":false,"fed":0,"after":0}', 'four scattered, not a whole flock');
  equal(after(6, 2, false), '{"scattered":0,"whole":false,"landed":true,"fed":7,"after":0}', 'a seventh landing, and all seven eating their fill');
  equal(after(6, 1, false), '{"scattered":0,"whole":false,"landed":false,"fed":0,"after":6}', 'a whole flock waiting');
  equal(after(3, 4, true, false), '{"scattered":3,"whole":false,"landed":false,"fed":0,"after":0}', "none landing after the board's last pair");
  equal([12, 13, 14, 58].map((pairs) => wholeFlocks(pairs)).join(), '0,1,1,4', 'the whole flocks of boards of 12, 13, 14 and 58 pairs');
  equal(wholeFlocks(58, 3, 20), 3, 'the whole flocks still to be had, three crows in the corn after 20 matches');
  // Fourteen pairs, the thirteenth from him, as the flock is whole.
  const order = Array.from({ length: 14 }, (_, k) => [2 * k + 10, 2 * k + 11]);
  order[12] = [1, 3];
  const big = himOf(40, [1, 3]);
  equal(JSON.stringify(flocksIn(order, big)), '{"scattered":6,"whole":1,"fed":0,"crows":0}', 'a whole flock scattered');
  check(scattersAll(order, big), 'an order scattering a whole flock not scattering all it can');
  const early = order.slice();
  [early[2], early[12]] = [early[12], early[2]];
  equal(JSON.stringify(flocksIn(early, big)), '{"scattered":1,"whole":0,"fed":0,"crows":5}', 'scattered too soon');
  check(!scattersAll(early, big), 'an order scattering too soon scattering all it can');
  const none = [...order.slice(0, 12), ...Array.from({ length: 4 }, (_, k) => [2 * k + 50, 2 * k + 51])];
  equal(flocksIn(none, himOf(60, [1, 3])).fed, 7, 'a seventh crow landing after the fourteenth');
  equal(flockBefore(order.slice(0, 12), big), 6, 'the flock whole after twelve pairs');
  equal(flockBefore([[1, 3]], big, 6, 12), 0, 'the flock scattered');
});

test("the deal tries a pair from the scarecrow first as the flock is whole, and in the board's last two pairs with crows still there, and otherwise takes care that the first two it tries aren't both of him; and a crow's tile is chosen by the board's seed", () => {
  const him = himOf(8, [0, 1, 2]);
  const present = new Uint8Array(8).fill(1);
  equal(scaring(him)([0, 1, 5, 6], present, []).join(), '0,5,1,6', 'two of him tried first, with no crows');
  equal(scaring(him)([5, 0, 1, 6], present, []).join(), '5,0,1,6', 'one of him first, as it is');
  equal(scaring(him, 6, 12)([5, 0, 6, 1], present, []).join(), '0,1,5,6', 'his tried first, the flock whole');
  equal(scaring(him, 1, 3)([5, 0, 6, 1], Uint8Array.from([1, 1, 0, 0, 0, 1, 1, 0]), []).join(), '0,1,5,6', "his tried first in the last two pairs, a crow there");
  equal(scaring(him, 0, 4)([5, 0, 6, 1], Uint8Array.from([1, 1, 0, 0, 0, 1, 1, 0]), []).join(), '5,0,6,1', 'the last two pairs with no crows, as it is');
  equal(perchOf([], 1, 0), -1, 'no tile to land on');
  const spots = [3, 5, 8, 13];
  const first = perchOf(spots, 11, 0);
  check(spots.includes(first) && perchOf(spots, 11, 0) === first, "a crow's tile not one of the spots, or not the same again");
  check(new Set([0, 1, 2, 3, 4, 5, 6, 7].map((k) => perchOf(spots, 11, k))).size > 1, 'every crow on the same tile');
  // A pair put in a way at a place, the tiles it had been paired with
  // paired together.
  const way = [[0, 1], [2, 3], [4, 5]];
  equal(JSON.stringify(wayWithAt(way, [1, 3], 0, () => true)), '[[1,3],[0,2],[4,5]]', 'the pair put first');
  equal(JSON.stringify(wayWithAt(way, [4, 5], 0, () => true)), '[[4,5],[0,1],[2,3]]', 'a pair of the way brought up');
  equal(wayWithAt(way, [1, 3], 0, () => false), null, 'a way that loses');
});

test('crows land on free tiles of the corn every two matches and stay, a crow on a tile taken hopping on to another; a pair from him scatters them all, for points a crow and more for a whole flock; a seventh landing, they eat their fill and fly off; and an undo takes it all back', () => {
  const g = new Game(FIELD, { seed: 7, faces: FIELD_FACES, crows: { him: HIS } });
  check(g.isHim(0) && g.isHim(4) && !g.isHim(5), 'his tiles');
  check(g.flapping(0, 1) && g.flapping(2, 3) && !g.flapping(4, 5) && !g.flapping(6, 7), 'a pair flapping his arms, both its tiles in him');
  const heard = [];
  g.on('crows', ({ crows: c }) => heard.push([c.landed >= 0 && 'land', c.hopped.length && 'hop', c.scattered && `scatter ${c.scattered}`, c.whole && 'whole', c.fed && `fed ${c.fed}`].filter(Boolean).join(' ')));
  // The next pair of the corn with no crow on it.
  const corn = () => {
    for (let q = 2; q < 24; q++) if (g.present[2 * q] && !g.hasCrow(2 * q) && !g.hasCrow(2 * q + 1)) return [2 * q, 2 * q + 1];
    return null;
  };
  check(g.match(...corn()).crows.landed < 0 && !g.perches.length, 'a crow landing after the first match');
  const first = g.match(...corn()).crows;
  check(first.landed >= 0 && g.hasCrow(first.landed) && !g.isHim(first.landed) && g.isFree(first.landed), 'a crow not landing on a free tile of the corn');
  // The crow's own tile taken: it hops on to another.
  const t = first.landed;
  const hop = g.match(t, t ^ 1).crows;
  check(hop.hopped.length === 1 && hop.hopped[0][0] === t && g.hasCrow(hop.hopped[0][1]) && !g.hasCrow(t), "a crow on a tile taken not hopping on to another");
  while (g.matches < 12) g.match(...corn());
  equal(g.perches.length, 6, 'the crows after twelve matches');
  check(g.flockWhole && new Set(g.perches).size === 6 && g.perches.every((p) => g.present[p] && !g.him[p]), 'the flock not whole, six crows each on a tile of the corn');
  equal(g.flapTiles().join(), '0,1,2,3', 'his tiles that could scatter it');
  const before = g.perches.slice();
  const shoo = g.match(0, 1).crows;
  equal(JSON.stringify([shoo.scattered, shoo.whole, shoo.landed, shoo.fed, shoo.flock]), '[6,true,-1,0,0]', 'a whole flock scattered');
  equal(shoo.from.join(), before.join(), 'where the crows flew from');
  equal(`${g.crowsScattered} ${g.wholeFlocks} ${g.perches.length}`, '6 1 0', 'the crows scattered and the whole flock');
  equal(`${row(g)[1]} ${row(g)[2]}`, `6 crows, 1 whole flock ${6 * POINTS.crow + POINTS.wholeFlock}`, 'the crows scattered, and what they score');
  g.undo();
  equal(`${g.crowsScattered} ${g.wholeFlocks} ${g.perches.join()}`, `0 0 ${before.join()}`, 'the scatter undone');
  // Left in the corn, a seventh lands, and they eat their fill.
  g.match(...corn());
  equal(g.perches.length, 6, 'the flock after the thirteenth match');
  const feast = g.match(...corn()).crows;
  check(feast.fed === 7 && feast.from.length === 7 && feast.flock === 0 && !g.perches.length, 'the flock not eating its fill');
  equal(`${row(g)[1]} ${row(g)[2]}`, '0 crows, 7 ate their fill 0', 'the crows that ate their fill, for nothing');
  check(!g.match(0, 1).crows.scattered, 'crows scattered with none there');
  equal(heard.join(', '), 'land, hop, land, land, land, land, land, scatter 6 whole, land fed 7', 'what was heard');
  let last = null;
  for (let q = 1; q < 24; q++) if (g.present[2 * q]) last = g.match(2 * q, 2 * q + 1);
  check(g.won && last.crows.landed < 0, "not cleared, or a crow landing after the board's last pair");
  while (g.undo());
  equal(`${g.perches.length} ${g.perched} ${g.crowsScattered} ${g.wholeFlocks} ${g.crowsFed}`, '0 0 0 0 0', 'the crows all undone');
  // The same moves on the same board, the same crows.
  const again = new Game(FIELD, { seed: 7, faces: FIELD_FACES, crows: { him: HIS } });
  const twice = new Game(FIELD, { seed: 7, faces: FIELD_FACES, crows: { him: HIS } });
  for (let q = 3; q < 12; q++) {
    again.match(2 * q, 2 * q + 1);
    twice.match(2 * q, 2 * q + 1);
  }
  equal(again.perches.join(), twice.perches.join(), 'the crows landing elsewhere');
  check(!scoreOf(new Game(FIELD, { faces: FIELD_FACES }), 0).rows.some((r) => r[0] === 'Crows scattered'), 'a board with no scarecrow scored for crows');
});

test("the solver keeps tiles apart, none taken with another of them till so many pairs have been taken, and finds no way where it can't", () => {
  const position = new Game(FOUR, { faces: FOUR_FACES }).position();
  const two = Uint8Array.from([1, 1, 0, 0]);
  const parted = solve(FOUR, { ...position, apart: { tiles: two, until: 2 } });
  equal(parted.result, 'win', 'two of a kind of four kept apart');
  check(!parted.line.some(([a, b]) => two[a] && two[b]), 'the two taken together');
  const three = Uint8Array.from([1, 1, 1, 0]);
  equal(solve(FOUR, { ...position, apart: { tiles: three, until: 2 } }).result, 'lost', 'three of four of a kind kept apart for two pairs');
  const late = solve(FOUR, { ...position, apart: { tiles: three, until: 1 } });
  equal(late.result, 'win', 'three of four kept apart for the first pair');
  check(!(three[late.line[0][0]] && three[late.line[0][1]]), 'two of them taken first');
});

test("the scarecrow's deals scatter a whole flock each time in their own order and win; following the hints does too, from the start, and after pairs taken anyhow scatters all it still can; and a shuffle deals the same", () => {
  for (let seed = 1; seed <= 60; seed++) {
    const g = new Game(SCARECROW, { seed, ...OPTIONS });
    check(scattersAll(g.plan, g.him), `seed ${seed}: the deal's own order not scattering every whole flock`);
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won && g.wholeFlocks === 4 && !g.crowsFed, `seed ${seed}: the deal's own order winning with ${g.wholeFlocks} whole flocks, ${g.crowsFed} crows eating their fill`);
  }
  // The hints, following the deal's own order, and from a way of their
  // own.
  let whole = 0;
  for (let seed = 1; seed <= 3; seed++) {
    for (const own of [true, false]) {
      const g = new Game(SCARECROW, { seed, ...OPTIONS });
      if (!own) g.line = null;
      while (!g.won) {
        const pair = g.hint();
        check(pair && g.match(...pair), `seed ${seed}: the hint from the start with ${g.left} tiles left`);
        if (!pair) break;
      }
      check(g.won, `seed ${seed}: the hints from the start not winning`);
      if (own) check(g.wholeFlocks === 4 && !g.crowsFed, `seed ${seed}: the hints following the deal's own order scattering ${g.wholeFlocks} whole flocks`);
      else whole += g.wholeFlocks;
    }
  }
  check(whole >= 10, `the hints from a way of their own scattering ${whole} whole flocks in 3 boards`);
  // Pairs taken at random, but never from him, for a while, and then the
  // hints followed through.
  let scattered = 0;
  let most = 0;
  let played = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const g = new Game(SCARECROW, { seed, ...OPTIONS });
    const r = seeded(seed * 7919 + 1);
    for (let k = 0; k < 8; k++) {
      const pairs = g.pairs().filter(([a, b]) => !g.flapping(a, b));
      if (!pairs.length) break;
      g.match(...r.pick(pairs));
    }
    if (g.outlook === 'lost' || !g.wayAhead()) continue;
    played++;
    most += wholeFlocks(g.matches + g.left / 2, g.perches.length, g.matches);
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
    check(g.won, `seed ${seed}: the hints not winning`);
    scattered += g.wholeFlocks;
  }
  check(played >= 6 && scattered >= most - 2, `the hints scattering ${scattered} whole flocks of ${most}, in ${played} boards`);
  for (const seed of [5, 9]) {
    const g = new Game(SCARECROW, { seed, ...OPTIONS });
    for (const [a, b] of g.plan.slice(0, 12)) g.match(a, b);
    check(g.shuffle(), `seed ${seed}: the shuffle`);
    check(scattersAll(g.line, g.him, g.perches.length, g.matches), `seed ${seed}: the shuffle's new deal not scattering every whole flock`);
    for (const [a, b] of g.line.slice()) check(g.match(a, b), `seed ${seed}: a pair of the shuffle's new deal cannot be taken`);
    check(g.won && g.wholeFlocks === 4 && !g.crowsFed, `seed ${seed}: the shuffle's new deal not won scattering every whole flock`);
  }
  return `${scattered} of ${most} whole flocks following the hints after pairs taken anyhow, in ${played} boards; ${whole} of 12 from a way of their own`;
});
