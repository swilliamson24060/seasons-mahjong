// Left, right, on Independence Day's marching band: the big bass drum
// marches by, left, right. The board's left half is the band's left and
// its right half its right, either side of its middle, which no tile lies
// on. The band steps off on the left: a pair with both its tiles on the
// side the band steps on next is a step in step, for points, and the band
// steps next on the other side. A pair from the other side, or with a tile
// on each, leaves the band waiting on the same foot, as the flag's count
// waits on its number: the step is never broken, only waited on. So after
// a pair from one side, whether it stepped or waited, the band steps next
// on the other.
//
// It's a cousin of Valentine's hugs and kisses (xoxo.js), whose kisses and
// hugs taken in turn, four in a row, make an XOXO; here every pair taken
// in turn is a step. Dealt as any board is, half its pairs would have a
// tile on each side; so the deal takes the sides in turn along its own
// order (marching), so that the hints keep in step. The sides change
// nothing about when a tile can be taken. Game keeps the foot the band
// steps on next and the steps in step, and score.js what they earn.

// The side a tile is on: 'left', its middle left of the board's, 'right',
// right of it, or null, on it.
export function sideOf(L, i) {
  const centre = L.x[i] + 1;
  const middle = L.width / 2;
  return centre < middle ? 'left' : centre > middle ? 'right' : null;
}

// The side a pair is from: the side both its tiles are on, or null, a tile
// on each, or on the middle.
export function pairSide(L, a, b) {
  const s = sideOf(L, a);
  return s !== null && s === sideOf(L, b) ? s : null;
}

// The other foot.
export const other = (foot) => (foot === 'left' ? 'right' : 'left');

// The foot the band steps on next after a pair, from the foot it was to
// step on: the other side's, after a pair from one side, whether it was a
// step or not; or the same, after a pair across.
export function footAfter(L, foot, a, b) {
  const s = pairSide(L, a, b);
  return s ? other(s) : foot;
}

// The steps in step an order of pairs takes, from the foot the band steps
// on first.
export function stepsIn(L, order, foot = 'left') {
  let steps = 0;
  for (const [a, b] of order) {
    if (pairSide(L, a, b) === foot) steps++;
    foot = footAfter(L, foot, a, b);
  }
  return steps;
}

// A deal that keeps in step: as it plays the board through (deal.js), it
// tries first the free tiles on the side the band steps on next, and the
// other side's after; or the other side's first, when the side whose step
// it is hasn't two free tiles to pair. `foot` is the foot the band steps
// on next before the deal, for a shuffle.
export const marching = (L, foot = 'left') => (free, present, order) => {
  let due = foot;
  for (const [a, b] of order) due = footAfter(L, due, a, b);
  const mine = free.filter((t) => sideOf(L, t) === due);
  const rest = free.filter((t) => sideOf(L, t) !== due);
  return mine.length >= 2 ? [...mine, ...rest] : [...rest, ...mine];
};
