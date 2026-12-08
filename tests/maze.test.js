import { test, check, equal } from './run.js';
import { parseLayout } from '../js/engine/layout.js';
import { MAZE } from '../js/engine/layouts.js';
import { FACE } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';
import { solve } from '../js/engine/solver.js';
import { wayPlaces, nextStep, walk, stepsIn, following, keptInTurn } from '../js/engine/maze.js';
import { seeded } from '../js/engine/rng.js';
import { POINTS, scoreOf } from '../js/score.js';
import { dayOptions } from '../js/thanksgiving.js';
import { FALL } from '../js/fall.js';

const FOURTH = FALL[3];
const OPTIONS = dayOptions(FOURTH);
const facesOf = (...keys) => keys.map((key) => FACE[key]);
const row = (g) => scoreOf(g, 0).rows.find((r) => r[0] === 'The way through');

// A row of eight, its ends free: 0 and 7 ones, 1 and 6 twos, 2 and 5
// threes, 3 and 4 vampires.
const ROW = parseLayout('row', ['########']);
const FACES = facesOf('eyes-1', 'bones-2', 'graves-3', 'vampire', 'vampire', 'graves-3', 'bones-2', 'eyes-1');

// Four tiles apart, all free: 0 and 1 ones, 2 and 3 twos.
const APART = parseLayout('apart', ['#.#.#.#']);
const APART_FACES = facesOf('eyes-1', 'eyes-1', 'bones-2', 'bones-2');

test("the way's places; its next step, the first of its tiles still there; a pair along it, steps and wrong turns; and an order's", () => {
  const way = [3, 1, 4];
  equal(Array.from(wayPlaces(5, way)).join(), '-1,1,-1,0,2', 'the places along the way');
  const present = Uint8Array.from([1, 1, 1, 1, 1]);
  equal(nextStep(way, present), 0, 'the gate the next step');
  equal(nextStep(way, Uint8Array.from([1, 1, 1, 0, 1])), 1, 'the next step once the gate has gone');
  equal(nextStep(way, Uint8Array.from([1, 0, 1, 0, 0])), 3, 'the way walked');
  const places = wayPlaces(5, way);
  equal(JSON.stringify(walk(way, places, present, 0, 3, 0)), '{"steps":1,"wrong":0,"next":1,"found":false}', 'the next step with a tile off the way');
  equal(JSON.stringify(walk(way, places, present, 0, 1, 0)), '{"steps":0,"wrong":1,"next":0,"found":false}', 'a tile of the way out of turn');
  equal(JSON.stringify(walk(way, places, present, 0, 1, 3)), '{"steps":2,"wrong":0,"next":2,"found":false}', 'the next two together, two steps');
  equal(JSON.stringify(walk(way, places, Uint8Array.from([1, 0, 1, 0, 1]), 2, 4, 2)), '{"steps":1,"wrong":0,"next":3,"found":true}', 'the middle, the way found');
  equal(JSON.stringify(walk(way, places, present, 0, 3, 4)), '{"steps":1,"wrong":1,"next":1,"found":false}', 'the gate and the middle, a step and a wrong turn');
  equal(JSON.stringify(stepsIn(way, wayPlaces(6, way), [[3, 0], [4, 2], [1, 5]], new Uint8Array(6).fill(1))), '{"steps":2,"wrong":1,"found":false}', "an order's steps and wrong turns, the middle out of turn");
  equal(JSON.stringify(keptInTurn(way, present)), '[{"tile":1,"until":[3],"along":true},{"tile":4,"until":[3,1],"along":true}]', 'each kept while any before it is there');
  equal(JSON.stringify(keptInTurn(way, Uint8Array.from([1, 1, 1, 0, 1]))), '[{"tile":4,"until":[1],"along":true}]', 'the gate gone');
  // The deal's order: the next step first, then the tiles in its row.
  const L = parseLayout('rows', ['###\n###']);
  const prefer = following(L, [4, 0], wayPlaces(6, [4, 0]));
  equal(prefer([0, 2, 3, 5, 4], Uint8Array.from([1, 1, 1, 1, 1, 1])).join(), '4,3,5,2,0', 'the next step, its row, the rest, the way last');
});

test('a pair with the next tile of the way is a step along it, for points, and the step onto the middle finds the way through, for more; a tile of the way out of turn is a wrong turn, just a pair; an undo takes them back', () => {
  const g = new Game(ROW, { faces: FACES, maze: { way: [0, 2, 6] } });
  check(g.isNextStep(0) && g.onWay(2) && !g.isNextStep(2) && !g.onWay(1), 'the way and its next step');
  const heard = [];
  g.on('walk', (e) => heard.push(`${e.walk.steps} ${e.walk.wrong}${e.walk.found ? ' found' : ''}`));
  equal(g.match(0, 7).walk.steps, 1, 'the gate not a step');
  equal(`${g.steps} ${g.wayNext}`, '1 1', 'a step, and the next');
  equal(g.match(1, 6).walk.wrong, 1, 'the middle taken out of turn not a wrong turn');
  equal(`${g.wrongTurns} ${g.wayNext}`, '1 1', 'a wrong turn, and the way going on');
  const third = g.match(2, 5).walk;
  check(third.steps === 1 && !third.found && !g.wayFound, 'the last step not the middle, and the way not found');
  equal(g.wayNext, 3, 'the way walked');
  check(!g.isNextStep(2) && !g.onWay(2), 'a tile taken still on the way');
  g.match(3, 4);
  check(g.won, 'not cleared');
  equal(heard.join(', '), '1 0, 0 1, 1 0', 'what was heard');
  equal(`${row(g)[1]} ${row(g)[2]}`, `2 of 3 steps, 1 wrong turn ${2 * POINTS.footstep}`, 'the steps, the wrong turn, and what they score');
  for (let k = 0; k < 4; k++) g.undo();
  equal(`${g.steps} ${g.wrongTurns} ${g.wayNext}`, '0 0 0', 'the steps and the wrong turn undone');
  // The next two of the way together, two steps, the second the middle.
  const two = new Game(ROW, { faces: FACES, maze: { way: [0, 6, 1] } });
  two.match(0, 7);
  const both = two.match(1, 6).walk;
  check(both.steps === 2 && both.found && two.wayFound, 'two steps together, onto the middle, not the way found');
  equal(`${row(two)[1]} ${row(two)[2]}`, `3 of 3 steps, the middle reached ${3 * POINTS.footstep + POINTS.middle}`, 'the way found, and what it scores');
  two.undo();
  check(!two.wayFound && two.steps === 1, 'the way found not undone');
  check(!scoreOf(new Game(ROW, { faces: FACES }), 0).rows.some((r) => r[0] === 'The way through'), 'a board with no way scored for it');
});

test("the solver keeps each tile of the way back while one before it is there, but lets it go along with the one just before it, and takes one anyway only with slack, a wrong turn each", () => {
  const position = new Game(APART, { faces: APART_FACES }).position();
  const kept = (way) => keptInTurn(way, position.present);
  equal(solve(APART, { ...position, keep: [{ tile: 1, until: [0] }] }).result, 'lost', 'the last two of a kind, one kept for the other, taken together');
  const along = solve(APART, { ...position, keep: kept([0, 1]) });
  equal(along.result, 'win', 'the next two of the way not taken together');
  equal(JSON.stringify(stepsIn([0, 1], wayPlaces(4, [0, 1]), along.line, position.present)), '{"steps":2,"wrong":0,"found":true}', 'the two together, two steps');
  // The gate's only partner further along: a wrong turn whatever is done.
  equal(solve(APART, { ...position, keep: kept([0, 2, 1]) }).result, 'lost', 'a wrong turn taken without slack');
  const slack = solve(APART, { ...position, keep: kept([0, 2, 1]), slack: 1 });
  equal(slack.result, 'win', 'no way with a wrong turn to spare');
  equal(stepsIn([0, 2, 1], wayPlaces(4, [0, 2, 1]), slack.line, position.present).wrong, 1, 'the wrong turns taken');
});

test("the corn maze's deals take the way through in turn in their own order and win; following the hints takes it too, from the start, and after pairs taken anyhow takes all it still can; and a shuffle deals what's left of it in turn", () => {
  for (let seed = 1; seed <= 100; seed++) {
    const g = new Game(MAZE, { seed, ...OPTIONS });
    equal(JSON.stringify(stepsIn(g.way, g.wayAt, g.plan, g.present)), '{"steps":13,"wrong":0,"found":true}', `seed ${seed}: the deal's own order and the way`);
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won && g.steps === 13 && g.wayFound, `seed ${seed}: the deal's own order not winning with the way through`);
  }
  for (let seed = 1; seed <= 3; seed++) {
    const g = new Game(MAZE, { seed, ...OPTIONS });
    g.line = null;
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint from the start with ${g.left} tiles left`);
      if (!pair) break;
    }
    check(g.won && g.steps === 13, `seed ${seed}: the hints from the start taking ${g.steps} steps`);
  }
  // Pairs taken at random, but never a tile of the way, for a while, and
  // then the hints followed through, on the boards still to be won: two of
  // these eight the pairs taken leave lost.
  let steps = 0;
  let played = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const g = new Game(MAZE, { seed, ...OPTIONS });
    const r = seeded(seed * 7919 + 1);
    for (let k = 0; k < 8; k++) {
      const pairs = g.pairs().filter(([a, b]) => !g.onWay(a) && !g.onWay(b));
      if (!pairs.length) break;
      g.match(...r.pick(pairs));
    }
    if (g.outlook === 'lost' || !g.wayAhead()) continue;
    played++;
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
    check(g.won, `seed ${seed}: the hints not winning`);
    steps += g.steps;
  }
  check(played >= 6 && steps >= played * 11, `the hints taking ${steps} steps, in ${played} boards of 13`);
  const g = new Game(MAZE, { seed: 5, ...OPTIONS });
  for (const [a, b] of g.plan.slice(0, 12)) g.match(a, b);
  check(g.shuffle(), 'the shuffle');
  equal(stepsIn(g.way, g.wayAt, g.line, g.present).wrong, 0, "the shuffle's new deal taking the way out of turn");
  for (const [a, b] of g.line.slice()) check(g.match(a, b), "a pair of the shuffle's new deal cannot be taken");
  check(g.won && g.steps === 13 && g.wayFound, "the shuffle's new deal not won with the way through");
  return `${(steps / played).toFixed(1)} of 13 steps following the hints after pairs taken anyhow, in ${played} boards`;
});
