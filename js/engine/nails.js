import { rowOf } from './layout.js';

// Hit the nail on the head, on Labor Day's hammer: nails stand up from a
// few tiles, each at the end of a row, on top of the board, so that its
// tile comes free with no tile beside it taken. Take a nail's own tile, in
// any pair, before any tile right beside it, and you've hit it on the head,
// for points; take a tile beside it first, while it's still standing, and
// that's a glancing blow, bending it, and its tile is just a tile. A tile
// in the middle of a row can come free only once a tile beside it has
// gone, so a nail there could never be hit, and none stands there.
//
// Game keeps the nails' tiles and how each stands: up, hit on the head or
// bent. A deal keeps the tiles beside a nail still up back until it's been
// hit (hammering), so its own order hits every nail, and a shuffle's new
// deal every nail still up; the hints keep to a way that does, where they
// can.

export const UP = 0;
export const HIT = 1;
export const BENT = 2;

// The tiles right beside a tile: to its left and its right, on its layer.
export const besideOf = (L, i) => [...L.left[i], ...L.right[i]];

// The tiles a nail can stand on: on top of the board, nothing lying on
// them, at the end of a row of two or more, so that each comes free with
// no tile beside it taken, and something beside it can still glance it.
export function nailSpots(L, present) {
  const out = [];
  for (let i = 0; i < L.count; i++) {
    if (!present[i] || L.above[i].some((j) => present[j])) continue;
    const left = L.left[i].some((j) => present[j]);
    const right = L.right[i].some((j) => present[j]);
    if (left !== right) out.push(i);
  }
  return out;
}

// The nails for a deal: so many spots, at random, no two in one row.
export function chooseNails(L, present, n, r) {
  const out = [];
  const rows = new Set();
  for (const i of r.shuffle(nailSpots(L, present))) {
    if (out.length >= n) break;
    const row = rowOf(L, i);
    if (row.some((t) => rows.has(t))) continue;
    out.push(i);
    for (const t of row) rows.add(t);
  }
  return out;
}

// What a pair does to the nails, given their tiles, how each stands, and
// the tiles present once the pair's taken: a nail still up on one of its
// tiles is hit on the head, and one still up beside one of its tiles, its
// own tile still on the board, is bent by a glancing blow. Returns the
// nails hit and bent, by their places in the list.
export function strike(L, nails, state, present, a, b) {
  const hit = [];
  const bent = [];
  nails.forEach((t, k) => {
    if (state[k] !== UP) return;
    if (t === a || t === b) hit.push(k);
    else if (present[t] && besideOf(L, t).some((u) => u === a || u === b)) bent.push(k);
  });
  return { hit, bent };
}

// How the nails stand after a line of pairs, from how they stand now and
// the tiles present.
export function struckBy(L, nails, state, present, line) {
  const s = Uint8Array.from(state);
  const p = Uint8Array.from(present);
  for (const [a, b] of line) {
    p[a] = p[b] = 0;
    const { hit, bent } = strike(L, nails, s, p, a, b);
    for (const k of hit) s[k] = HIT;
    for (const k of bent) s[k] = BENT;
  }
  return s;
}

// A deal that hits every nail still up (deal.js's prefer): the tiles beside
// one, while its tile's still on the board, kept back, out of the free
// tiles to take; but with nothing else left to pair, as with a nail and
// the tile beside it the last two free, they go together, the nail hit.
export const hammering = (L, nails) => (free, present) => {
  const held = new Set();
  for (const t of nails) if (present[t]) for (const u of besideOf(L, t)) held.add(u);
  if (!held.size) return free;
  const out = free.filter((t) => !held.has(t));
  return out.length >= 2 ? out : free;
};
