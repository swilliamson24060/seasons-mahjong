// Make a sandwich, on Labor Day's lunch pail: a pair taken from either side
// of one tile, in its row on its layer, is a sandwich, the tile left
// between them its filling, for points. Its two tiles each free, each with
// the filling on one side, each has its other side open: a sandwich is a
// row's two ends taken together, once it's down to three tiles. Two tiles
// of a kind with one tile between them, further along a row, make one once
// the tiles round them have gone, and clearing the row round them is the
// player's to do.
//
// The deal makes a sandwich wherever it can as it plays the board through,
// till it has made so many (making), so that its own order makes them,
// and a shuffle's new deal the rest of them; the hints take one whenever
// one's there to take. Every sandwich it makes puts two tiles of a kind
// in a row with one between them, half the way to two kinds in a row
// each waiting on the other, as A B A B, which no player can take apart:
// made wherever it could be, as many as a dozen, a player taking pairs at
// random would win only half the boards, so the deal makes eight. Game
// counts the sandwiches and keeps each one's filling, and score.js what
// they earn.

// The filling a pair makes a sandwich round: the tile still on the board
// right beside both its tiles, between them, on their layer; or -1, when
// the pair makes none.
export function fillingOf(L, present, a, b) {
  for (const f of L.right[a]) if (present[f] && L.left[b].includes(f)) return f;
  for (const f of L.left[a]) if (present[f] && L.right[b].includes(f)) return f;
  return -1;
}

// The sandwiches a line of pairs makes, from the tiles present.
export function sandwichesIn(L, present, line) {
  const p = Uint8Array.from(present);
  let n = 0;
  for (const [a, b] of line) {
    if (fillingOf(L, p, a, b) >= 0) n++;
    p[a] = p[b] = 0;
  }
  return n;
}

// A deal that makes sandwiches (deal.js's prefer), as many as most: of the
// free tiles, a pair from either side of one tile tried first, wherever
// there's one, the first in their shuffle; and then the rest. Once the
// pairs taken so far have made most, just the free tiles, as they come.
export const making = (L, most = Infinity) => (free, present, order = []) => {
  if (most < Infinity) {
    const start = Uint8Array.from(present);
    for (const [a, b] of order) start[a] = start[b] = 1;
    if (sandwichesIn(L, start, order) >= most) return free;
  }
  for (let i = 0; i < free.length; i++) {
    for (let j = i + 1; j < free.length; j++) {
      if (fillingOf(L, present, free[i], free[j]) >= 0) return [free[i], free[j], ...free.filter((_, k) => k !== i && k !== j)];
    }
  }
  return free;
};
