// Safety first, on Labor Day's hard hat: a few tiles carry a hazard sign,
// and a hazard is free only when both its sides are open, as well as
// nothing lying on it, where any other tile needs only one side open.
// withHazards marks them on a layout, and the free-tile rule (layout.js)
// keeps to the marks, so that the game, the solver, the deal and the hints
// all keep to them, as they keep to the lighthouse's stairs (stairs.js),
// and nothing else need know them. Each hazard taken is a safe job, for
// points (score.js).

// A layout whose tiles for which isHazard(L, i) holds are hazards: hazards
// marks them, 1 for a hazard. Two hazards in one row would hold each other
// there for good, and every tile between them, as each waits on the other
// to go first: so a row may have one at the most, and a layout that gives
// it two is refused.
export function withHazards(L, isHazard) {
  const hazards = Uint8Array.from({ length: L.count }, (_, i) => (isHazard(L, i) ? 1 : 0));
  const seen = new Uint8Array(L.count);
  for (let i = 0; i < L.count; i++) {
    if (!hazards[i] || seen[i]) continue;
    for (const t of rowOf(L, i)) {
      if (t !== i && hazards[t]) throw new Error(`${L.name} has two hazards in one row, at (${L.x[i]}, ${L.y[i]}) and (${L.x[t]}, ${L.y[t]}) on layer ${L.z[i]}`);
      seen[t] = 1;
    }
  }
  return { ...L, hazards };
}

// The tiles in a tile's row: the tiles beside it, those beside them, and
// so on, on its layer.
export function rowOf(L, i) {
  const row = new Set([i]);
  for (const t of row) for (const u of [...L.left[t], ...L.right[t]]) row.add(u);
  return [...row];
}

// The hazards on a layout, by their tiles: none on a board without them.
export const hazardsOf = (L) => (L.hazards ? [...L.x.keys()].filter((i) => L.hazards[i] === 1) : []);

// Whether a hazard has nothing lying on it and one of its sides open, but
// not both: free by the usual rule, though not by its own, one side clear
// not clear enough.
export function oneSideOpen(L, present, i) {
  if (!L.hazards || L.hazards[i] !== 1 || L.above[i].some((j) => present[j])) return false;
  const open = (side) => side.every((j) => !present[j]);
  return open(L.left[i]) !== open(L.right[i]);
}
