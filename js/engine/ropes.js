// Hold the ropes, on Independence Day's big balloon: Uncle Sam's top hat,
// a great balloon high over the parade, held down by its handlers' ropes.
// Each handler is a tile standing in the street at the foot of the board, a
// rope running from it up to the hat's brim, and taking a handler's tile
// lets that rope go. The balloon's own tile is the very top of the hat:
// taken while a rope still holds the balloon, it brings it down, for
// points, even taken with the last handler; once the last rope's let go
// first, the balloon floats away, and its tile is just a tile. The deal
// brings it down in its own order (holdingOn, below), and the hints keep to
// a way that does, where they can.

// The balloon's own tile: the top of the hat, in the middle of the board's
// top row, the highest there.
export function hatTopOf(L) {
  const mid = L.width / 2 - 1; // the middle place across, in half tiles
  let top = -1;
  for (let t = 0; t < L.count; t++) if (L.y[t] === 0 && L.x[t] === mid && (top < 0 || L.z[t] > L.z[top])) top = t;
  return top;
}

// The handlers: the tiles on the top layer of the board's foot, standing in
// the street, from left to right.
export function handlersOf(L) {
  const foot = Math.max(...L.y);
  const atFoot = [...L.y.keys()].filter((t) => L.y[t] === foot);
  const high = Math.max(...atFoot.map((t) => L.z[t]));
  return atFoot.filter((t) => L.z[t] === high).sort((a, b) => L.x[a] - L.x[b]);
}

// Where each handler's rope runs, in half tiles: from the middle of the top
// of its tile, in its hands, up to the underside of the brim, the board's
// lowest row above the street, a little in toward the middle, as a
// balloon's handling lines spread out below it. Returns [[x, y, z], [x, y]]
// for each handler, its end and the brim's.
export function ropesOf(L) {
  const handlers = handlersOf(L);
  const foot = Math.max(...L.y);
  const brim = Math.max(...[...L.y].filter((y) => y < foot));
  const mid = L.width / 2;
  return handlers.map((h) => {
    const x = L.x[h] + 1;
    return [
      [x, foot, L.z[h]],
      [x + (mid - x) / 4, brim + 2],
    ];
  });
}

// A deal that brings the balloon down (deal.js's prefer): while the top of
// the hat is still to take, the first handler still holding on is kept
// back, out of the free tiles to take, and the top of the hat, once free,
// is tried first. A handler holds nothing down but the street under it, so
// keeping one back keeps no other tile from coming free.
export const holdingOn = (hatTop, handlers) => (free, present) => {
  if (!present[hatTop]) return free;
  const kept = handlers.find((h) => present[h]);
  const out = kept === undefined ? free : free.filter((t) => t !== kept);
  const k = out.indexOf(hatTop);
  return k > 0 ? [hatTop, ...out.slice(0, k), ...out.slice(k + 1)] : out;
};
