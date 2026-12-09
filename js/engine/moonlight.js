import { inLight } from './disco.js';
import { MATCH } from './tiles.js';

// By the light of the moon, on the Start of Fall's harvest moon: the moon
// rises up the board a row every few matches, its light on one row at a
// time, from the foot of the board to the top, and once it's over the top
// it sets again, back down a row at a time. A pair taken with both its
// tiles in the moonlit row is brought in by moonlight, for points. The
// light changes nothing about when a tile can be taken, so the deal's own
// order still wins: it brings two pairs in each time the moon moves, where
// it can, and keeps the tiles of the rows the moon is coming to. Game
// keeps the pairs brought in, and score.js what they earn.

export const EVERY = 4; // the matches the moon stays on a row
export const PLANTED = 2; // the pairs the deal brings in while it does

// The row the moon lights after so many matches: the foot of the board
// first, then a row higher every `every` matches up to the top, then back
// down a row at a time, and so on. Rows are whole tiles; positions are in
// half tiles (layout.js).
export function moonRowAt(L, matches, every = EVERY) {
  const rows = Math.ceil(L.height / 2);
  if (rows < 2) return 0;
  const step = Math.floor(matches / every) % (2 * rows - 2);
  return step < rows ? rows - 1 - step : step - rows + 1;
}

// Whether the moon, after so many matches, will next move up the board,
// rising, rather than down it, setting.
export function rising(L, matches, every = EVERY) {
  const next = matches - (matches % every) + every;
  return moonRowAt(L, next, every) < moonRowAt(L, matches, every);
}

// Whether a tile is in the moonlight on row `row`: whether its middle is,
// so that a tile half a row out of line is when half of it is, as in the
// disco ball's light (disco.js).
export function inMoonlight(L, i, row) {
  return inLight(L, i, row, 1);
}

// Whether a pair, both its tiles in the moonlit row, is brought in.
export function broughtIn(L, a, b, row) {
  return inMoonlight(L, a, row) && inMoonlight(L, b, row);
}

// How many pairs taking the pairs of `order` brings in by moonlight, the
// first of them the match after `start` matches.
export function broughtInBy(L, order, start = 0, every = EVERY) {
  return order.filter(([a, b], k) => broughtIn(L, a, b, moonRowAt(L, start + k, every))).length;
}

// For a deal (deal.js), from `start` matches on: two free tiles in the
// moonlit row tried together first, bringing in up to `planted` pairs each
// time the moon moves; otherwise the tiles of the next two rows it's coming
// to kept till last, and a lone free tile in the moonlit row after them,
// for another to come free beside it.
export function moonlit(L, every = EVERY, start = 0, planted = PLANTED) {
  return (free, present, order) => {
    const m = start + order.length;
    const from = m - (m % every);
    const row = moonRowAt(L, m, every);
    let have = 0;
    for (let k = Math.max(0, from - start); k < order.length; k++) if (broughtIn(L, ...order[k], row)) have++;
    const next = [moonRowAt(L, from + every, every), moonRowAt(L, from + 2 * every, every)];
    const soon = (t) => next.some((q) => inMoonlight(L, t, q));
    const lit = free.filter((t) => inMoonlight(L, t, row));
    const rest = free.filter((t) => !inMoonlight(L, t, row));
    const later = [...rest.filter((t) => !soon(t)), ...rest.filter(soon)];
    return have < planted && lit.length >= 2 ? [...lit, ...later] : [...later, ...lit];
  };
}

// The tiles worth keeping for the moon, after so many matches: those in
// the moonlit row, or a row it comes to in its next `ahead` moves, with
// another tile of their kind still on the board in that row, to be
// brought in together when it gets there.
export function forTheMoon(L, faces, present, matches, every = EVERY, ahead = 3) {
  const from = matches - (matches % every);
  const rows = new Set();
  for (let w = 0; w <= ahead; w++) rows.add(moonRowAt(L, from + w * every, every));
  const keep = new Uint8Array(L.count);
  for (const row of rows) {
    const byKind = new Map();
    for (let t = 0; t < L.count; t++) {
      if (!present[t] || !inMoonlight(L, t, row)) continue;
      const kind = MATCH[faces[t]];
      if (!byKind.has(kind)) byKind.set(kind, []);
      byKind.get(kind).push(t);
    }
    for (const tiles of byKind.values()) if (tiles.length > 1) for (const t of tiles) keep[t] = 1;
  }
  return keep;
}
