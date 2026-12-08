// The way through, on the Start of Fall's corn maze: footprints mark the way
// through the maze, from the gate to the middle, a tile at each place along
// it. A pair with the next tile of the way, from the gate, is a step along
// it, for points, and the step onto the middle finds the way through, for
// more. A tile of the way taken out of turn is a wrong turn, just a pair,
// and the way goes on from the next of its tiles still there: the next step
// is always the first tile of the way still on the board. The way changes
// nothing about when a tile can be taken.
//
// The deal takes the way's tiles in turn in its own order (following),
// trying the next of them first whenever it's free and clearing the row it
// lies in before other tiles, so that its steps come all through the
// board's first half; a shuffle deals what's left of the way the same way;
// and the hints keep to a way that takes the way's tiles in turn, the
// solver holding each back while one before it is still there, or where
// that can't be done, to one with as few wrong turns as the solver finds.
// Game keeps the steps and the wrong turns, and score.js what the steps
// earn.

// Each tile's place along the way, from 0 at the gate, or -1 for a tile not
// on it.
export function wayPlaces(count, way) {
  const out = new Int16Array(count).fill(-1);
  way.forEach((t, k) => (out[t] = k));
  return out;
}

// The place of the next step from `from` on: the first tile of the way
// still present, or the way's length once none is.
export function nextStep(way, present, from = 0) {
  let k = from;
  while (k < way.length && !present[way[k]]) k++;
  return k;
}

// What taking tiles a and b does along the way, the next step being at
// `next`, with the tiles present before the pair is taken: { steps, wrong,
// next, found }, the steps it takes in turn, the tiles of the way it takes
// out of turn, the place of the next step after it, and whether it stepped
// onto the middle. A pair with the next two tiles of the way takes two
// steps.
export function walk(way, places, present, next, a, b) {
  let steps = 0;
  let wrong = 0;
  let found = false;
  for (const k of [places[a], places[b]].filter((k) => k >= 0).sort((p, q) => p - q)) {
    if (k === next) {
      steps++;
      if (k === way.length - 1) found = true;
      next = nextStep(way, present, k + 1);
    } else wrong++;
  }
  return { steps, wrong, next, found };
}

// What taking the pairs of an order does along the way, from the tiles
// present before it: { steps, wrong, found }.
export function stepsIn(way, places, order, present) {
  const p = Uint8Array.from(present);
  let steps = 0;
  let wrong = 0;
  let found = false;
  for (const [a, b] of order) {
    const w = walk(way, places, p, nextStep(way, p), a, b);
    steps += w.steps;
    wrong += w.wrong;
    found ||= w.found;
    p[a] = p[b] = 0;
  }
  return { steps, wrong, found };
}

// A deal that takes the way's tiles in turn: as it plays the board through
// (deal.js), it tries the next of them first, whenever it's free; then the
// other tiles in its row, which clear the way to it along the row; then the
// rest; and the way's other tiles last.
export const following = (L, way, places) => (free, present) => {
  const next = way[nextStep(way, present)];
  if (next === undefined) return free;
  const off = free.filter((t) => places[t] < 0);
  return [...free.filter((t) => t === next), ...off.filter((t) => L.y[t] === L.y[next]), ...off.filter((t) => L.y[t] !== L.y[next]), ...free.filter((t) => places[t] >= 0 && t !== next)];
};

// For the solver, the way's tiles still present held back in turn: each
// kept while any before it is still there, but free to go along with the
// one just before it, its partner, the two of them two steps (solver.js).
// The solver's slack lets so many of them be taken anyway, wrong turns.
export function keptInTurn(way, present) {
  const left = way.filter((t) => present[t]);
  return left.slice(1).map((tile, k) => ({ tile, until: left.slice(0, k + 1), along: true }));
}
