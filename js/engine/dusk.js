// After dark, on the Start of Fall's county fair: the Ferris wheel's cars
// hang free round its rim, and at dusk, halfway through the board, its
// lights come on. A car's tile taken by day is just a pair; taken after
// dark, each car is a ride in lights, for points, two in a pair of cars.
//
// The cars hang free: nothing lies on them, nothing sits beside them, and
// they lie on nothing, so they can be taken at any time and hold nothing
// down while they wait, and keeping them for after dark costs nothing but
// their partners. The deal keeps them through the day, as New Year's Day
// keeps its sweets through January (sweets.js), so that its own order
// takes every car after dark; a shuffle by day does the same with what's
// left of it; and the hints put a pair with a car off till after dusk where
// their way still wins, or else find a way of their own, the solver holding
// the cars till dusk as it holds ice. Game keeps the cars and the rides, and
// score.js what the rides earn.

// When dusk falls on a board of so many pairs: after half of them.
export const duskAfter = (pairs) => Math.round(pairs / 2);

// Each tile's car, 1 or 0, by the board's rules' list of the cars.
export function carsOf(count, cars) {
  const out = new Uint8Array(count);
  for (const t of cars) out[t] = 1;
  return out;
}

// The cars in a pair: 0, 1 or 2.
export const carsIn = (cars, a, b) => cars[a] + cars[b];

// What taking the pairs of an order does with the cars, from `matches`
// pairs taken, dusk falling after `at`: { rides, byDay }, the cars it takes
// after dark and those it takes by day.
export function ridesAlong(order, cars, at, matches = 0) {
  let rides = 0;
  let byDay = 0;
  order.forEach(([a, b], k) => {
    if (matches + k >= at) rides += carsIn(cars, a, b);
    else byDay += carsIn(cars, a, b);
  });
  return { rides, byDay };
}
