import { solve } from './solver.js';
import { turned } from './waves.js';

// Mesh the gears, on Labor Day's gears: a small brass gear above a big
// steel one, their teeth meshing in the row between them. A gear's rim is
// its teeth and the ring raised inside them, and a pair with a tile from
// each gear's rim meshes the gears, for points: they turn a notch, the
// small one one way and the big one the other, as meshed gears do, and
// carry the tiles round their rims a place, the teeth round the teeth and
// the ring round the ring, each tile taking the face of the one before it.
// A turn is kept only if the solver finds the board can still be won after
// it: the small gear clockwise and the big one against it first, and then
// the other way round; failing both, the gears stick, and nothing moves,
// though the mesh still counts. As with the waves (waves.js), the deal's
// own order is broken by the first turn, and the board is played on from
// there by the way the solver found, the hints meshing the gears whenever
// they can. The rims change nothing about when a tile can be taken. Game
// keeps the meshes and the turns, and score.js what the meshes earn.

// Each gear, given by the board's rules as its teeth and its rim, by their
// tiles, the gear that turns clockwise first: its two rings, the teeth and
// the rim, each in order clockwise round the gear from its top, round the
// middle of the two together.
export function gearsOf(L, gears) {
  return gears.map(({ teeth, rim }) => {
    const all = [...teeth, ...rim];
    const cx = all.reduce((s, t) => s + L.x[t], 0) / all.length;
    const cy = all.reduce((s, t) => s + L.y[t], 0) / all.length;
    const angle = (t) => (Math.atan2(L.x[t] - cx, cy - L.y[t]) + 2 * Math.PI) % (2 * Math.PI);
    return [teeth, rim].map((ring) => ring.slice().sort((a, b) => angle(a) - angle(b)));
  });
}

// Which gear's rim each of `count` tiles is in, by its place among the
// gears: or -1, in neither.
export function rimsOf(count, gears) {
  const out = new Int8Array(count).fill(-1);
  gears.forEach((rings, k) => {
    for (const t of rings.flat()) out[t] = k;
  });
  return out;
}

// Whether a pair meshes the gears: a tile from each gear's rim.
export const meshes = (rimOf, a, b) => rimOf[a] >= 0 && rimOf[b] >= 0 && rimOf[a] !== rimOf[b];

// The tiles each ring of the gears carries round: those still on the
// board, in order round it.
export const ringsLeft = (gears, present) => gears.map((rings) => rings.map((ring) => ring.filter((t) => present[t] === 1)));

// Whether the gears have anything to carry round: a ring with two tiles
// or more still on it.
export const canTurn = (rings) => rings.some((gear) => gear.some((ring) => ring.length >= 2));

// The faces with the gears turned a notch: `way` 1 for the first gear
// clockwise and the second against it, -1 for the other way round, each
// ring's tiles carried a place along it, each taking the face of the one
// before it.
export function turnedGears(faces, rings, way) {
  let out = faces;
  rings.forEach((gear, k) => {
    const clockwise = (k === 0) === (way === 1);
    for (const ring of gear) if (ring.length >= 2) out = turned(out, ring, clockwise ? 1 : ring.length - 1);
  });
  return out;
}

// The gears meshed from a position, turning a notch the first way round
// after which the board can still be won. Returns { faces, way, line }:
// the faces after the turn, which way the gears went, and a way to win
// from there; or null, the gears sticking, or with nothing to carry round.
export function turnGears(L, position, gears) {
  const rings = ringsLeft(gears, position.present);
  if (!canTurn(rings)) return null;
  for (const way of [1, -1]) {
    const faces = turnedGears(position.faces, rings, way);
    const { result, line } = solve(L, { ...position, faces }, { budget: 20000 });
    if (result === 'win') return { faces, way, line };
  }
  return null;
}
