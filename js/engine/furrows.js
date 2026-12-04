// Straight furrows, on Labor Day's tractor: the field is plowed a furrow
// at a time, straight along its rows. A row is a row of the board, across
// it, on every layer: the tiles whose tops are level. A pair with both its
// tiles in one row plows a furrow there; the next pair taken in that same
// row plows it straight on, for points, the more the longer the furrow
// runs: a step of its points for the furrow's second pair, two for its
// third, and so on. A pair from another row starts a new furrow there, and
// a pair with its tiles in two rows swerves, lifting the plow: no furrow,
// until a pair in one row starts another.
//
// Dealt as any board is, a pair in one row would come up on few turns, and
// two in a row hardly ever; so the deal plows as it plays the board through
// (plowing): the tiles in its furrow's row first, while two are free there,
// till the furrow's four pairs long, and then a row's tiles together, the
// row with the most free first, to start the next, till it has plowed so
// many. Plowed wherever it could be, the board's rows would be paired off
// within themselves, a row's ends taken together all the way in, and more
// boards would be lost; so the deal plows only so many furrows, and its
// own order plows them, and the hints follow it. The rows change nothing
// about when a tile can be taken. Game keeps the furrow being plowed and
// the pairs that plowed one on, and score.js what they earn.

// No furrow: the plow lifted, as the board starts and after a pair across
// two rows. A furrow is [row, pairs]: its row, by the tops of its tiles, in
// half tiles, and the pairs plowed along it so far.
export const LIFTED = Object.freeze([-1, 0]);

// The pairs in each furrow the deal plows.
export const FURROW = 4;

// The row a pair lies in, by its tiles' tops: or -1, its tiles in two rows.
export const rowOfPair = (L, a, b) => (L.y[a] === L.y[b] ? L.y[a] : -1);

// The furrow after a pair, from the furrow before it: plowed on, a pair
// longer, by a pair in its row; a new furrow, of the one pair, by a pair in
// another row; and lifted, by a pair across two.
export function plowed(L, [row, pairs], a, b) {
  const r = rowOfPair(L, a, b);
  if (r < 0) return LIFTED;
  return r === row ? [row, pairs + 1] : [r, 1];
}

// What a pair that leaves the furrow so long is worth, in steps of its
// points: one for the second pair of a furrow, two for its third, and so
// on; nothing for a pair starting one, or lifting the plow.
export const stepsFor = ([, pairs]) => Math.max(0, pairs - 1);

// Along an order of pairs, from the furrow before it: the pairs that plow a
// furrow on, the steps they're worth together, the longest furrow, the
// furrows plowed four pairs long, and the furrow after it.
export function plowingIn(L, order, furrow = LIFTED) {
  let on = 0;
  let steps = 0;
  let longest = furrow[1];
  let full = 0;
  for (const [a, b] of order) {
    furrow = plowed(L, furrow, a, b);
    if (furrow[1] >= 2) {
      on++;
      steps += stepsFor(furrow);
    }
    if (furrow[1] === FURROW) full++;
    longest = Math.max(longest, furrow[1]);
  }
  return { on, steps, longest, full, furrow };
}

// A deal that plows `count` furrows four pairs long: as it plays the board
// through (deal.js), it tries first the free tiles in its furrow's row,
// while two are free there, till the furrow's four pairs long; and else
// the free tiles a row at a time, the row with the most free first, so that
// the pair it takes starts a furrow where one can run on. Once its order has
// plowed them, it takes the free tiles as they come. `furrow` is the furrow
// being plowed before the deal, for a shuffle.
export const plowing = (L, count, furrow = LIFTED) => (free, present, order = []) => {
  const { full, furrow: now } = plowingIn(L, order, furrow);
  if (full >= count) return free;
  const rows = new Map();
  for (const t of free) {
    if (!rows.has(L.y[t])) rows.set(L.y[t], []);
    rows.get(L.y[t]).push(t);
  }
  const along = rows.get(now[0]);
  if (along && along.length >= 2 && now[1] < FURROW) return [...along, ...free.filter((t) => L.y[t] !== now[0])];
  const ranked = [...rows.entries()]
    .filter(([y, tiles]) => tiles.length >= 2 && y !== now[0])
    .map(([, tiles]) => tiles)
    .sort((p, q) => q.length - p.length);
  if (!ranked.length) return free;
  const first = new Set(ranked.flat());
  return [...ranked.flat(), ...free.filter((t) => !first.has(t))];
};
