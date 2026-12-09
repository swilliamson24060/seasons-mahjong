import { isFree } from './layout.js';
import { MATCH } from './tiles.js';

// In formation, on the Start of Fall's sixth board, flying south: the geese
// fly south in their V, the lead goose at its point and the rest back along
// its two arms, a goose on each arm at each place back from the point, the
// two of them wingmates. A pair with a tile from each arm, both from
// wingmates, the same place back, flies in formation, for points; the lead
// goose, at the point, is on neither arm, and a pair with a goose's tile
// taken with any other is out of formation, just a pair. The deal flies the
// geese in formation as it can (flying), so that its own order flies every
// tile of theirs it can with its wingmate's; and its faces are laid so that
// each pair of its own that flies has the other pair of its kind free
// beside it as it's taken (layFormation), four tiles of a kind free
// together, to be paired in formation or out of it, the player's to choose.
// Game counts the pairs that fly in formation, and score.js what they earn.
//
// A board's places are given tile by tile: -k for a tile of the kth goose
// back from the point on the left arm, k for one of the kth on the right,
// and 0 for the lead goose and every tile not a goose's on an arm.

// Whether a pair flies in formation: a tile from each arm, from wingmates.
export const inFormation = (places, a, b) => places[a] !== 0 && places[a] === -places[b];

// Whether a pair is out of formation: a goose's tile on an arm, taken with
// any tile but its wingmate's.
export const outOfFormation = (places, a, b) => (places[a] !== 0 || places[b] !== 0) && !inFormation(places, a, b);

// The pairs of an order that fly in formation.
export const formationIn = (places, order) => order.filter(([a, b]) => inFormation(places, a, b)).length;

// The most pairs that could fly in formation among the tiles present: at
// each place back, as many as the one of the two wingmates with fewer tiles
// has.
export function mostInFormation(places, present) {
  const count = new Map();
  for (let i = 0; i < places.length; i++) if (places[i] !== 0 && present[i]) count.set(places[i], (count.get(places[i]) || 0) + 1);
  let most = 0;
  for (const [k, n] of count) if (k > 0) most += Math.min(n, count.get(-k) || 0);
  return most;
}

// A deal that flies the geese in formation: as it plays the board through
// (deal.js), it tries first a free tile of a goose with a free tile of its
// wingmate, the first of each in its own shuffle; and a goose's tile whose
// wingmate has none free yet, but some still to come, it keeps till last,
// so that it waits for one.
export function flying(places) {
  const geese = new Map();
  places.forEach((k, i) => {
    if (k !== 0) geese.set(k, [...(geese.get(k) || []), i]);
  });
  return (free, present) => {
    const first = new Map();
    for (const t of free) if (places[t] !== 0 && !first.has(places[t])) first.set(places[t], t);
    for (const t of free) {
      const u = places[t] !== 0 ? first.get(-places[t]) : undefined;
      if (u !== undefined) return [t, u, ...free.filter((i) => i !== t && i !== u)];
    }
    const waits = (t) => places[t] !== 0 && (geese.get(-places[t]) || []).some((u) => present[u]);
    return [...free.filter((t) => !waits(t)), ...free.filter(waits)];
  };
}

// A deal's faces laid along its own order so that each pair of it that
// flies in formation has the other pair of its kind free as it's taken,
// where one can be had: a pair further along, not itself in formation,
// both its tiles free then, chosen from r. The rest of the faces go on the
// rest of the order as they come. Whole pairs of faces are moved from one
// place in the order to another, so that the order still wins. present is
// the tiles on the board as the order starts. Returns the faces.
export function layFormation(L, order, faces, places, present, r) {
  const out = Int16Array.from(faces);
  const byKind = new Map();
  for (const [a, b] of order) byKind.set(MATCH[faces[a]], [...(byKind.get(MATCH[faces[a]]) || []), [faces[a], faces[b]]]);
  const twos = r.shuffle([...byKind.values()].filter((pairs) => pairs.length === 2));
  const p = Uint8Array.from(present);
  const laid = new Set();
  order.forEach(([a, b], k) => {
    if (twos.length && inFormation(places, a, b)) {
      const beside = [];
      for (let j = k + 1; j < order.length; j++) {
        const [c, d] = order[j];
        if (!laid.has(j) && !inFormation(places, c, d) && isFree(L, p, c) && isFree(L, p, d)) beside.push(j);
      }
      if (beside.length) {
        const j = beside[r.int(beside.length)];
        const [mine, theirs] = twos.pop();
        [out[a], out[b]] = mine;
        [out[order[j][0]], out[order[j][1]]] = theirs;
        laid.add(k).add(j);
      }
    }
    p[a] = p[b] = 0;
  });
  const rest = r.shuffle([...twos.flat(), ...[...byKind.values()].filter((pairs) => pairs.length !== 2).flat()]);
  order.forEach(([a, b], k) => {
    if (!laid.has(k)) [out[a], out[b]] = rest.pop();
  });
  return out;
}
