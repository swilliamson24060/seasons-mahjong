import { isFree } from './layout.js';
import { MATCH } from './tiles.js';
import { touching } from './flock.js';

// Broken chains, on Independence Day's Lady Liberty, who stands over the
// broken chains of tyranny: a few tiles start in chains, and a tile in
// chains can't be taken, free or not. Once another pair of its kind has been
// taken, its chain breaks, and it can be taken in its turn, with the last
// tile of its kind. So a tile in chains is always of a kind with all four
// of its tiles still on the board, two pairs, and no two tiles in chains
// are of one kind: a pair of two of them could never be taken.
//
// Game keeps the tiles in chains, and breaks a chain as a pair of its kind
// is taken. A deal is played through never taking a tile in chains in the
// first pairs of its order, nor two of them together, and then its faces
// are laid on its order so that each tile in chains is in the second pair
// of a kind whose first comes before it (layChains); a shuffle's new deal
// does so too, the chains staying where they are. The solver, the hints
// and a line kept for them take a tile in chains only once a pair of its
// kind has gone.

// The tiles to put in chains: so many on top of the board, nothing on them,
// a third of them free from the start, so that a chain shows at once on a
// tile that would otherwise be free to take; none touching another or lying
// on one, so that the chains are spread over the board.
export function chainPlaces(L, present, n, r) {
  const top = [];
  for (let i = 0; i < L.count; i++) if (present[i] && L.above[i].every((j) => !present[j])) top.push(i);
  const free = r.shuffle(top.filter((i) => isFree(L, present, i)));
  const held = r.shuffle(top.filter((i) => !isFree(L, present, i)));
  const apart = (i, j) => !touching(L, i, j) && !L.below[i].includes(j) && !L.below[j].includes(i);
  const out = [];
  const take = (list, upTo) => {
    for (const i of list) {
      if (out.length >= upTo) return;
      if (!out.includes(i) && out.every((j) => apart(i, j))) out.push(i);
    }
  };
  take(free, Math.ceil(n / 3));
  take(held, n);
  take(free, n);
  return out;
}

// When a deal may first take each tile: a tile in chains only once as many
// pairs have been taken as there are tiles in chains, so that each can be
// given a kind whose other pair comes before it, not in chains (layChains);
// any other tile as ice, if any, allows.
export function chainDelay(count, chains, ice = null) {
  let n = 0;
  for (let i = 0; i < count; i++) n += chains[i];
  return Int16Array.from({ length: count }, (_, i) => Math.max(ice ? ice[i] : 0, chains[i] ? n : 0));
}

// The pairs of faces for a deal's order, laid so that each pair of the order
// with a tile in chains comes after the other pair of its kind: a kind with
// two pairs gives one to the pair in chains and the other to a pair before
// it with no tile in chains. The rest go where they fall. Returns the pairs
// of faces in the order's order, or null when there aren't kinds enough, or
// pairs before enough.
export function layChains(order, pairs, chains, r) {
  const byKind = new Map();
  for (const p of pairs) {
    const k = MATCH[p[0]];
    if (!byKind.has(k)) byKind.set(k, []);
    byKind.get(k).push(p);
  }
  const twice = r.shuffle([...byKind.keys()].filter((k) => byKind.get(k).length >= 2));
  const out = new Array(order.length).fill(null);
  const before = []; // pairs of the order so far, with no tile in chains, still without faces
  for (let k = 0; k < order.length; k++) {
    const [a, b] = order[k];
    if (!chains[a] && !chains[b]) {
      before.push(k);
      continue;
    }
    if (!twice.length || !before.length) return null;
    const [first, second] = byKind.get(twice.pop()).splice(0, 2);
    out[before.splice(r.int(before.length), 1)[0]] = first;
    out[k] = second;
  }
  const rest = r.shuffle([...byKind.values()].flat());
  for (let k = 0; k < order.length; k++) if (out[k] === null) out[k] = rest.pop();
  return out;
}
