import { test, check, equal } from './run.js';
import { parseLayout, isFree } from '../js/engine/layout.js';
import { BALLOON } from '../js/engine/layouts.js';
import { FACE } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';
import { solve } from '../js/engine/solver.js';
import { hatTopOf, handlersOf, ropesOf, holdingOn } from '../js/engine/ropes.js';
import { POINTS, scoreOf } from '../js/score.js';
import { dayOptions } from '../js/thanksgiving.js';
import { INDEPENDENCE } from '../js/independence.js';

const SEVENTH = INDEPENDENCE[6];
const OPTIONS = dayOptions(SEVENTH);
const facesOf = (...keys) => keys.map((key) => FACE[key]);
const row = (g) => scoreOf(g, 0).rows.find((r) => r[0] === 'The big balloon');
const where = (L, t) => `${L.x[t]},${L.y[t]},${L.z[t]}`;

// Whether a way brings the balloon down: the top of the hat taken no later
// than the last handler still holding a rope.
const lands = (g, way) => {
  const k = way.findIndex((p) => p.includes(g.hatTop));
  let h = -1;
  way.forEach((p, j) => p.some((t) => g.holdsRope(t)) && (h = j));
  return k >= 0 && k <= h;
};

// A little balloon, three rows of three: the top of its hat, 1, in the
// middle of the top row, and at its foot two handlers, 6 and 7, standing
// apart, the rows above them 0 to 2 and 3 to 5.
const LITTLE = parseLayout('little', ['###\n###\n#.#']);

test("the balloon's own tile is the top of the hat, in the middle of the board's top row, and its handlers stand in the street at the foot, each over two of its tiles and free from the start, their ropes running up to the brim", () => {
  equal(where(BALLOON, hatTopOf(BALLOON)), '8,0,0', 'the top of the hat');
  const handlers = handlersOf(BALLOON);
  equal(handlers.map((h) => where(BALLOON, h)).join(' | '), '1,20,1 | 5,20,1 | 11,20,1 | 15,20,1', 'the handlers');
  const present = new Uint8Array(BALLOON.count).fill(1);
  check(handlers.every((h) => isFree(BALLOON, present, h)), 'a handler held down at the start');
  check(handlers.every((h) => BALLOON.below[h].length === 2 && BALLOON.below[h].every((t) => BALLOON.y[t] === 20)), 'a handler not standing over two of the street');
  check(!isFree(BALLOON, present, hatTopOf(BALLOON)), 'the top of the hat free from the start');
  const ropes = ropesOf(BALLOON);
  equal(ropes.map(([hands]) => hands.join()).join(' | '), '2,20,1 | 6,20,1 | 12,20,1 | 16,20,1', "the ropes, in the handlers' hands");
  check(ropes.every(([[x], [bx, by]]) => by === 18 && Math.abs(bx - 9) < Math.abs(x - 9)), 'a rope not running up to the underside of the brim, in toward the middle');
  equal(`${hatTopOf(LITTLE)} ${handlersOf(LITTLE).join()}`, '1 6,7', "the little balloon's top and handlers");
  const keep = holdingOn(1, [6, 7]);
  const all = Uint8Array.of(1, 1, 1, 1, 1, 1, 1, 1);
  equal(keep([0, 6, 2, 7], all).join(), '0,2,7', 'the first handler holding on not kept back');
  equal(keep([0, 1, 7], Uint8Array.of(1, 1, 1, 1, 1, 1, 0, 1)).join(), '1,0', 'the top of the hat not tried first, or the last handler not kept back');
  equal(keep([0, 6, 7], Uint8Array.of(1, 0, 1, 1, 1, 1, 1, 1)).join(), '0,6,7', 'a handler kept back with the top of the hat taken');
});

test("a handler's tile taken lets its rope go; the top of the hat taken while a rope still holds the balloon brings it down, for points, even with the last handler; let the last rope go first, and it floats away; and an undo puts it all back", () => {
  // The top of the hat, 1, comes free once 0 or 2 is taken.
  const faces = facesOf('eyes-1', 'eyes-2', 'eyes-3', 'eyes-2', 'eyes-4', 'eyes-3', 'eyes-1', 'eyes-4');
  const g = new Game(LITTLE, { faces, ropes: true });
  const heard = [];
  g.on('ropes', (e) => heard.push(`${e.ropesLet.join('+') || '-'}${e.hatDown ? ' down' : ''}${e.hatFlew ? ' flew' : ''}`));
  equal(`${g.ropesHeld} ${g.hatUp} ${g.holdsRope(6)} ${g.holdsRope(7)} ${g.holdsRope(0)}`, '2 true true true false', 'two ropes holding the balloon');
  equal(`${row(g)[1]} ${row(g)[2]}`, 'held by 2 ropes 0', 'the balloon held, and what it scores');
  check(g.match(0, 6), 'a handler taken');
  equal(`${g.ropesHeld} ${g.hatUp} ${g.holdsRope(6)}`, '1 true false', 'a rope let go');
  equal(row(g)[1], 'held by 1 rope', 'one rope holding the balloon');
  const down = g.match(1, 3);
  check(down && down.hatTaken && down.hatDown && !down.hatFlew, 'the top of the hat taken, a rope still holding it, not bringing the balloon down');
  equal(`${g.hatDown} ${g.hatUp} ${g.hatTakenAt} ${row(g)[1]} ${row(g)[2]}`, `true false 2 brought down ${POINTS.hat}`, 'the balloon brought down, and what it scores');
  g.undo();
  equal(`${g.hatDown} ${g.hatUp} ${g.hatTakenAt} ${row(g)[2]}`, 'false true -1 0', "the undo not putting the balloon back up, or not taking its points back");
  // The other handler let go first: the balloon floats away.
  check(g.match(2, 5) && g.match(4, 7), 'the other handler taken');
  equal(`${g.ropesHeld} ${g.hatUp} ${g.hatFlewAt} ${row(g)[1]} ${row(g)[2]}`, '0 false 3 floated away 0', 'the balloon not floated away');
  const late = g.match(1, 3);
  check(late && late.hatTaken && !late.hatDown && g.won && !g.hatDown, 'the top of the hat, taken after the balloon floated away, bringing it down');
  g.undo();
  g.undo();
  equal(`${g.ropesHeld} ${g.hatUp} ${g.hatFlewAt}`, '1 true -1', 'the undo not taking the handler back, holding the balloon again');
  equal(heard.join(' | '), '6 | - down | 7 flew', "the ropes let go, the balloon brought down and floating away, not heard");
  // The top of the hat taken with the last handler still brings it down.
  const last = new Game(LITTLE, { faces: facesOf('eyes-1', 'eyes-2', 'eyes-3', 'eyes-4', 'eyes-4', 'eyes-3', 'eyes-1', 'eyes-2'), ropes: true });
  check(last.match(0, 6), 'the first handler taken');
  const withLast = last.match(1, 7);
  check(withLast && withLast.hatDown && !withLast.hatFlew && last.hatDown && last.ropesHeld === 0, 'the top of the hat, taken with the last handler, not bringing the balloon down');
});

test("Uncle Sam's top hat's deals bring the balloon down in their own order, and win; the hints bring it down too, mending a way that would let every rope go first; and a shuffle's new deal still brings it down", () => {
  let at = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const g = new Game(BALLOON, { seed, ...OPTIONS });
    equal(`${g.ropesHeld} ${g.hatUp}`, '4 true', `seed ${seed}: the balloon held by four ropes`);
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won && g.hatDown, `seed ${seed}: the deal's own order not winning, bringing the balloon down`);
    at += g.hatTakenAt;
  }
  for (let seed = 1; seed <= 6; seed++) {
    const g = new Game(BALLOON, { seed, ...OPTIONS });
    // A match or two into the deal, its own order forgotten, so that the
    // hints find their own way.
    for (const [a, b] of g.plan.slice(0, seed % 3)) g.match(a, b);
    g.forget();
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
    check(g.won && g.hatDown, `seed ${seed}: the hints not bringing the balloon down`);
  }
  // The solver's own way through a deal, found without the ropes in mind,
  // now and then lets every rope go before the top of the hat is taken:
  // mended, it brings the balloon down, and still wins.
  let mended = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const g = new Game(BALLOON, { seed, ...OPTIONS });
    const { result, line } = solve(g.layout, g.position(), { budget: 20000 });
    check(result === 'win', `seed ${seed}: the solver finding no way through`);
    if (result !== 'win' || lands(g, line)) continue;
    const fixed = g.holdRopes(line);
    check(lands(g, fixed) && g.holds(fixed), `seed ${seed}: the way not mended to bring the balloon down`);
    mended++;
  }
  check(mended >= 5, `only ${mended} ways to mend`);
  const g = new Game(BALLOON, { seed: 3, ...OPTIONS });
  for (const [a, b] of g.plan.slice(0, 10)) g.match(a, b);
  check(g.hatUp, 'the balloon down before the shuffle');
  check(g.shuffle(), 'the shuffle');
  check(lands(g, g.line), "the shuffle's new deal not bringing the balloon down");
  for (const [a, b] of g.line.slice()) check(g.match(a, b), "a pair of the shuffle's new deal cannot be taken");
  check(g.won && g.hatDown, "the shuffle's new deal not won, the balloon brought down");
  return `100 deals, the top of the hat taken at match ${(at / 100).toFixed(1)} of 66 on average; ${mended} of the solver's 20 ways mended`;
});
