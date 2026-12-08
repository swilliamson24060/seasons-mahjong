import { test, check, equal } from './run.js';
import { parseLayout } from '../js/engine/layout.js';
import { FAIR } from '../js/engine/layouts.js';
import { FACE } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';
import { duskAfter, carsOf, carsIn, ridesAlong } from '../js/engine/dusk.js';
import { seeded } from '../js/engine/rng.js';
import { POINTS, scoreOf } from '../js/score.js';
import { dayOptions } from '../js/thanksgiving.js';
import { FALL } from '../js/fall.js';

const THIRD = FALL[2];
const OPTIONS = dayOptions(THIRD);
const facesOf = (...keys) => keys.map((key) => FACE[key]);
const row = (g) => scoreOf(g, 0).rows.find((r) => r[0] === 'Rides in lights');

// Two cars hanging on their own, at either end of a row of six: the cars
// 0 and 7, the row 1 to 6, its ends free.
const WHEEL = parseLayout('wheel', ['#.######.#']);

test('dusk falls halfway through, after half the pairs; a pair has none, one or two cars in it; and an order takes its cars by day or after dark', () => {
  equal([4, 49, 50, 72].map(duskAfter).join(), '2,25,25,36', 'dusk, after so many pairs');
  const cars = carsOf(8, [0, 7]);
  equal(cars.join(''), '10000001', 'the cars, 1 for each');
  equal([carsIn(cars, 1, 2), carsIn(cars, 0, 3), carsIn(cars, 0, 7)].join(), '0,1,2', 'the cars in a pair');
  const order = [[0, 1], [2, 6], [7, 3], [4, 5]];
  equal(JSON.stringify(ridesAlong(order, cars, 2)), '{"rides":1,"byDay":1}', 'one car taken by day, and one after dark');
  equal(JSON.stringify(ridesAlong(order.slice(2), cars, 2, 2)), '{"rides":1,"byDay":0}', 'from two pairs in, all after dark');
});

test("a car's tile taken by day is just a pair; the pair that sees the day out brings dusk; and after dark a car is a ride in lights, for points; an undo takes it back, and the night with it", () => {
  // 0 and 1 ones, 2 and 6 twos, 7 and 3 threes, 4 and 5 vampires.
  const faces = facesOf('eyes-1', 'eyes-1', 'bones-2', 'graves-3', 'vampire', 'vampire', 'bones-2', 'graves-3');
  const g = new Game(WHEEL, { faces, dusk: { cars: [0, 7] } });
  equal(`${g.duskAt} ${g.untilDusk} ${g.dark}`, '2 2 false', 'dusk after two of its four pairs');
  check(g.isCar(0) && g.isCar(7) && !g.isCar(1), 'the cars not the cars');
  const heard = [];
  g.on('ride', (e) => heard.push(`${e.ride.cars} ${e.ride.lit ? 'lit' : 'by day'}`));
  g.on('dusk', () => heard.push('dusk'));
  check(!g.match(0, 1).ride.lit && g.carsByDay === 1, 'the car taken by day a ride');
  equal(g.untilDusk, 1, 'a match to dusk');
  check(g.match(2, 6).ride.dusk && g.dark, 'the second pair not bringing dusk');
  check(g.match(7, 3).ride.lit && g.rides === 1, 'the car taken after dark not a ride');
  check(!g.isCar(7), 'a car taken still a car');
  g.match(4, 5);
  check(g.won, 'not cleared');
  equal(heard.join(', '), '1 by day, dusk, 1 lit', 'what was heard');
  equal(`${row(g)[1]} ${row(g)[2]}`, `1 ride, 1 car taken by day ${POINTS.ride}`, 'the ride, the car by day, and what they score');
  g.undo();
  g.undo();
  equal(`${g.rides} ${g.carsByDay} ${g.dark}`, '0 1 true', 'the ride undone, still after dark');
  g.undo();
  equal(`${g.rides} ${g.carsByDay} ${g.dark} ${g.untilDusk}`, '0 1 false 1', 'dusk undone, the day back');
  g.undo();
  equal(`${g.carsByDay} ${g.untilDusk}`, '0 2', 'the car by day undone');
  // A pair of two cars after dark is two rides.
  const two = new Game(WHEEL, { faces: facesOf('eyes-1', 'bones-2', 'vampire', 'graves-3', 'graves-3', 'vampire', 'bones-2', 'eyes-1'), dusk: { cars: [0, 7] } });
  two.match(1, 6);
  two.match(2, 5);
  equal(two.match(0, 7).ride.cars, 2, 'a pair of two cars');
  equal(two.rides, 2, 'two rides in lights');
  check(!scoreOf(new Game(WHEEL, { faces }), 0).rows.some((r) => r[0] === 'Rides in lights'), 'a board with no cars scored for rides');
});

test("the fair's deals keep every car for after dark in their own order and win; following the hints keeps them too, after pairs taken anyhow; and a shuffle by day keeps what's left", () => {
  for (let seed = 1; seed <= 100; seed++) {
    const g = new Game(FAIR, { seed, ...OPTIONS });
    equal(JSON.stringify(ridesAlong(g.plan, g.cars, g.duskAt)), '{"rides":8,"byDay":0}', `seed ${seed}: the deal's own order and the cars`);
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won && g.rides === 8, `seed ${seed}: the deal's own order not winning with every ride`);
  }
  // Pairs taken at random, but never a car, for a while, and then the
  // hints followed through.
  let kept = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const g = new Game(FAIR, { seed, ...OPTIONS });
    const r = seeded(seed ^ 0x2545f491);
    for (let k = 0; k < 12; k++) {
      const pairs = g.pairs().filter(([a, b]) => !g.isCar(a) && !g.isCar(b));
      if (!pairs.length) break;
      g.match(...r.pick(pairs));
    }
    if (g.outlook === 'lost' || !g.wayAhead()) continue;
    while (!g.won) {
      const pair = g.hint();
      check(pair && g.match(...pair), `seed ${seed}: the hint with ${g.left} tiles left`);
      if (!pair) break;
    }
    if (g.won) kept += g.rides;
  }
  check(kept >= 8 * 7, `the hints keeping ${kept} cars for after dark, in 8 boards of 8`);
  const g = new Game(FAIR, { seed: 4, ...OPTIONS });
  for (const [a, b] of g.plan.slice(0, 10)) g.match(a, b);
  check(g.shuffle(), 'the shuffle');
  equal(ridesAlong(g.line, g.cars, g.duskAt, g.matches).byDay, 0, "the shuffle's new deal taking a car by day");
  for (const [a, b] of g.line.slice()) check(g.match(a, b), "a pair of the shuffle's new deal cannot be taken");
  check(g.won && g.rides === 8, "the shuffle's new deal not won with every ride");
  return `${kept / 8} of 8 cars kept for after dark following the hints`;
});
