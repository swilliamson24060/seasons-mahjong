// Rings, on the board of five gold rings: each is the square its tiles go
// round, given as [left, top, across, down] in tiles from the board's top
// left. A tile is a ring's when it lies on that square's edge, on any
// layer, so where two rings cross, the tiles there are both rings'; a tile
// poking through a ring's hole is not that ring's. Once every tile of a
// ring has been taken, it turns to gold. With jewels, as the fifth day of
// Christmas has them, each ring has one: a tile of its own, and it turns
// to gold only if its jewel is left till the rest of it is taken, going in
// the pair that takes the last of it; taken any sooner, the ring stays
// plain.

// The tiles of each ring, in the order the squares are given.
export function ringTiles(L, squares) {
  return squares.map(([left, top, across, down]) => {
    const x0 = 2 * left;
    const y0 = 2 * top;
    const x1 = 2 * (left + across);
    const y1 = 2 * (top + down);
    const tiles = [];
    for (let i = 0; i < L.count; i++) {
      const [x, y] = [L.x[i], L.y[i]];
      const inside = x >= x0 && x + 2 <= x1 && y >= y0 && y + 2 <= y1;
      const inHole = x >= x0 + 2 && x + 2 <= x1 - 2 && y >= y0 + 2 && y + 2 <= y1 - 2;
      if (inside && !inHole) tiles.push(i);
    }
    return tiles;
  });
}

// Each ring's jewel: one of its tiles picked at random, from those that
// are its alone, not where it crosses another ring, and lie on the bottom
// layer with nothing on them, so that the jewel is seen from the start and
// holds none of its ring down. Waiting till last, a jewel keeps a side shut
// on the tiles in a row with it, which must then go from the row's other
// end: so where it can be, it is one whose row is all its own ring's, and
// keeps back no other ring; and where it can't, as with the middle of the
// five gold rings, whose every such tile is a corner beside a tile where it
// crosses another ring, one beside the ring that comes latest in rank, the
// order the deal takes the rings in. -1 for a ring with no such tile.
export function jewelsOf(L, rings, r, rank = rings.map((_, k) => k)) {
  const inRings = new Map(); // how many rings each tile is in
  for (const tiles of rings) for (const t of tiles) inRings.set(t, (inRings.get(t) || 0) + 1);
  const own = (t) => inRings.get(t) === 1;
  // The tiles side by side with t on its layer, out to either end.
  const row = (t) => [L.left, L.right].flatMap((side) => {
    const out = [];
    for (let u = side[t][0]; u !== undefined; u = side[u][0]) out.push(u);
    return out;
  });
  // How late in rank the rings are whose tiles lie beside t, but for k.
  const latest = (t, k) => Math.max(-1, ...[...L.left[t], ...L.right[t]].flatMap((u) => rings.flatMap((tiles, j) => (j !== k && tiles.includes(u) ? [rank.indexOf(j)] : []))));
  return rings.map((tiles, k) => {
    const ring = new Set(tiles);
    const seen = tiles.filter((t) => own(t) && L.z[t] === 0 && L.above[t].length === 0);
    const apart = seen.filter((t) => row(t).every((u) => ring.has(u) && own(u)));
    if (apart.length) return r.pick(apart);
    const last = Math.max(...seen.map((t) => latest(t, k)));
    const can = seen.filter((t) => latest(t, k) === last);
    return can.length ? r.pick(can) : -1;
  });
}

// Whether a way sets each jewel last of its ring, in the pair that takes
// the last of it: none of the ring's other tiles taken after the jewel.
// rings are the rings' tiles, jewels their jewels, and present the tiles
// still on the board; a ring whose jewel is gone, or has none, asks
// nothing.
export function jewelsLast(way, rings, jewels, present) {
  return rings.every((tiles, k) => {
    const j = jewels[k];
    if (j < 0 || !present[j]) return true;
    const at = way.findIndex(([a, b]) => a === j || b === j);
    const ring = new Set(tiles);
    return way.every(([a, b], m) => m <= at || !(ring.has(a) || ring.has(b)));
  });
}

// How the board of gold rings is dealt: a ring at a time, so that a ring's
// tiles are paired with each other where they can be, and a ring can be
// cleared before the board is. The free tiles of the ring with the fewest
// tiles left go first, then those lying on its tiles or beside them, which
// hold them down, and the rest after; rank is the order the rings go in
// when they have as many left, shuffled with each deal. A ring with none of
// those free to take waits, its last tiles hemmed in, and the next goes
// first. With jewels, each ring's jewel is left out of the free tiles until
// it is the last of its ring still there, so that the deal's own order sets
// every jewel last. deal.js says how it is used, and a shuffle deals the
// tiles left the same way.
export function ringByRing(L, rings, rank, jewels = null) {
  const sets = rings.map((tiles) => new Set(tiles));
  return (all, present) => {
    const waits = (t) => {
      const k = jewels.indexOf(t);
      return k >= 0 && rings[k].some((u) => u !== t && present[u]);
    };
    const free = jewels ? all.filter((t) => !waits(t)) : all;
    const left = rings.map((tiles) => tiles.reduce((n, t) => n + present[t], 0));
    for (const k of rank.slice().sort((p, q) => left[p] - left[q])) {
      if (!left[k]) continue;
      const holding = new Set();
      for (const t of rings[k]) if (present[t]) for (const j of [...L.above[t], ...L.left[t], ...L.right[t]]) holding.add(j);
      const place = (t) => (sets[k].has(t) ? 0 : holding.has(t) ? 1 : 2);
      if (free.some((t) => place(t) < 2)) return [0, 1, 2].flatMap((n) => free.filter((t) => place(t) === n));
    }
    return free;
  };
}
