// Rolling in, on Independence Day's fire engine: the engine rolls in from
// the left, its cab first. The board begins with its front, the columns
// nearest the cab, and every `every` matches the next column behind it
// rolls in, until it's all there. A tile's column is the strip a tile wide,
// counted from the board's left, that its left half lies in. A column still
// to come isn't on the board at all: it holds nothing down, and nothing can
// be taken from it. Once it rolls in, its tiles hold down the tiles beside
// them, as any tile does, so a tile at the back edge, free with nothing
// beside it yet, may be hemmed in. With no pair left to take while columns
// are still to come, the next rolls in at once.
//
// Game keeps the tiles still to come off the board, out of `present`, and
// puts them on it as they roll in. A deal is played through with them
// rolling in on time (deal.js's arrive), and the solver rolls them in as the
// pairs it takes bring them, and at once with no pair left (solver.js).
//
// The roll: { in, wait }: the columns in so far, counted from the front,
// and the matches until the next rolls in, 0 once they're all in.

// The board's columns, from the front, its right, to the back: each the
// tiles in it.
export function columnsOf(L) {
  const cols = new Map();
  for (let i = 0; i < L.count; i++) {
    const c = L.x[i] >> 1;
    if (!cols.has(c)) cols.set(c, []);
    cols.get(c).push(i);
  }
  return [...cols.keys()].sort((a, b) => b - a).map((c) => cols.get(c));
}

const next = (cols, roll, every) => ({ in: roll.in + 1, wait: roll.in + 1 < cols.length ? every : 0 });

// The roll as the board starts, with its first `start` columns in.
export function firstRoll(cols, { start, every }) {
  const n = Math.max(1, Math.min(start, cols.length));
  return { in: n, wait: n < cols.length ? every : 0 };
}

// The roll a match later: a match nearer the next column, which rolls in
// once it's due. Returns { roll, came }, came the tiles that rolled in.
export function rollAfter(cols, roll, every) {
  if (roll.in >= cols.length) return { roll, came: [] };
  if (roll.wait > 1) return { roll: { in: roll.in, wait: roll.wait - 1 }, came: [] };
  return { roll: next(cols, roll, every), came: cols[roll.in] };
}

// The next column rolling in at once, with no pair left to take; the wait
// for the one after it starts again. Returns { roll, came }.
export function rollNow(cols, roll, every) {
  if (roll.in >= cols.length) return { roll, came: [] };
  return { roll: next(cols, roll, every), came: cols[roll.in] };
}

// The tiles still to come, 1 for each.
export function toCome(L, cols, roll) {
  const out = new Uint8Array(L.count);
  for (let k = roll.in; k < cols.length; k++) for (const t of cols[k]) out[t] = 1;
  return out;
}

// When each tile still to come rolls in, in matches from now, as a deal
// plays the board through with none rolling in early (deal.js): the next
// column after `wait` matches, and each behind it `every` after the one
// before; 0 for a tile in already.
export function arrivals(L, cols, roll, every) {
  const at = new Int16Array(L.count);
  for (let k = roll.in; k < cols.length; k++) for (const t of cols[k]) at[t] = roll.wait + (k - roll.in) * every;
  return at;
}

// How far left the board is drawn, in tiles, while columns are still to
// come: the columns in so far sit at its left edge, as though the rest of
// the engine were still off the board, behind them.
export function shiftOf(L, cols, roll) {
  if (roll.in >= cols.length) return 0;
  return L.x[cols[roll.in - 1][0]] >> 1;
}
