import { test, check, equal } from './run.js';
import { parseLayout } from '../js/engine/layout.js';
import { gearsOf, rimsOf, meshes, ringsLeft, canTurn, turnedGears, turnGears } from '../js/engine/gears.js';
import { FACE, MATCH } from '../js/engine/tiles.js';
import { Game } from '../js/engine/game.js';

const facesOf = (...keys) => keys.map((key) => FACE[key]);
const byNumber = (list) => [...list].sort((a, b) => a - b).join();
const kinds = (g, tiles) => tiles.map((t) => MATCH[g.faces[t]]).join();

// Two gears side by side, each a diamond of four tiles round its middle,
// every one free but where one lies on it: the first gear's top 0, its
// right 3, its foot 6 and its left 2; and the second's top 1, its right 5,
// its foot 7 and its left 4. On the tops of both, 0 and 1, lie 8 and 9,
// holding them down until they're taken.
const WORKS = parseLayout('works', ['..#.....#..\n...........\n#...#.#...#\n...........\n..#.....#..', '..#.....#..']);
const GEARS = [
  { teeth: [2, 6, 0, 3], rim: [] },
  { teeth: [7, 4, 5, 1], rim: [] },
];
const options = { ghostsFloat: false, treats: false, gears: GEARS };

// Faces for the works, the pair 3 and 4 meshing the gears in each. On the
// first, the gears turn the first way round, the first gear clockwise and
// the second against it. On the second, that way would bring 2's face to
// the top of the first gear, under 8, its partner, so they turn the other
// way. And on the third, the other way would bring 7's face to the top of
// the second gear, under 9, its partner, too: the gears stick.
const FIRST_WAY = facesOf('eyes-2', 'eyes-4', 'eyes-4', 'eyes-3', 'eyes-3', 'eyes-2', 'eyes-1', 'eyes-5', 'eyes-1', 'eyes-5');
const OTHER_WAY = facesOf('eyes-2', 'eyes-4', 'eyes-1', 'eyes-3', 'eyes-3', 'eyes-5', 'eyes-4', 'eyes-2', 'eyes-1', 'eyes-5');
const STUCK = facesOf('eyes-2', 'eyes-4', 'eyes-1', 'eyes-3', 'eyes-3', 'eyes-2', 'eyes-4', 'eyes-5', 'eyes-1', 'eyes-5');

test("a gear's rings, its teeth and its rim, go round it clockwise from its top; a pair with a tile from each gear's rim meshes them; and turned a notch, each ring's tiles take the faces of those before them, the first gear clockwise and the second against it, or the other way round", () => {
  equal(WORKS.count, 10, 'tiles in the works');
  const gears = gearsOf(WORKS, GEARS);
  equal(gears.map((rings) => rings.map((ring) => ring.join()).join(' / ')).join(' | '), '0,3,6,2 /  | 1,5,7,4 / ', 'each ring in order round its gear, from its top');
  equal(gearsOf(WORKS, [{ teeth: [6, 0], rim: [2, 3] }]).map((rings) => rings.map((ring) => ring.join()).join(' / ')).join(), '0,6 / 3,2', 'teeth and a rim, each in order round the gear');
  const rimOf = rimsOf(WORKS.count, gears);
  equal(Array.from(rimOf).join(), '0,1,0,0,1,1,0,1,-1,-1', "each tile's gear, by its rim");
  equal(`${meshes(rimOf, 3, 4)} ${meshes(rimOf, 0, 7)} ${meshes(rimOf, 3, 6)} ${meshes(rimOf, 5, 7)} ${meshes(rimOf, 6, 8)}`, 'true true false false false', 'pairs meshing the gears, and pairs not');
  const all = new Uint8Array(10).fill(1);
  const left = ringsLeft(gears, Uint8Array.from(all, (p, i) => (i === 3 || i === 4 ? 0 : p)));
  equal(left.map((rings) => rings[0].join()).join(' | '), '0,6,2 | 1,5,7', 'the tiles each ring carries round, those still on the board');
  check(canTurn(left), 'gears with tiles to carry round');
  check(!canTurn(ringsLeft(gears, Uint8Array.from(all, (p, i) => (i === 0 || i === 1 || i > 7 ? 1 : 0)))), 'gears with a tile on each, carrying nothing round');
  const faces = facesOf('eyes-1', 'bones-1', 'eyes-2', 'eyes-3', 'bones-2', 'bones-3', 'eyes-4', 'bones-4', 'eyes-5', 'bones-5');
  const name = (f) => Object.keys(FACE).find((key) => FACE[key] === f);
  equal(Array.from(turnedGears(faces, gears, 1)).map(name).join(), 'eyes-2,bones-3,eyes-4,eyes-1,bones-1,bones-4,eyes-3,bones-2,eyes-5,bones-5', 'the first gear turned clockwise and the second against it');
  equal(Array.from(turnedGears(faces, gears, -1)).map(name).join(), 'eyes-3,bones-2,eyes-1,eyes-4,bones-4,bones-1,eyes-2,bones-3,eyes-5,bones-5', 'the first gear turned against the clock and the second with it');
});

test('meshed, the gears turn the first way round after which the board can still be won, or else stick, and with nothing on their rims to carry round they have nothing to turn', () => {
  const gears = gearsOf(WORKS, GEARS);
  const after = (faces) => ({ faces, present: Uint8Array.from({ length: 10 }, (_, i) => (i === 3 || i === 4 ? 0 : 1)) });
  equal(turnGears(WORKS, after(FIRST_WAY), gears).way, 1, 'the gears turned the first way round');
  equal(turnGears(WORKS, after(OTHER_WAY), gears).way, -1, 'the gears turned the other way round, the first leaving a board that cannot be won');
  equal(turnGears(WORKS, after(STUCK), gears), null, 'the gears turned, either way leaving a board that cannot be won');
  const bare = { faces: FIRST_WAY, present: Uint8Array.from({ length: 10 }, (_, i) => (i === 0 || i === 1 || i > 7 ? 1 : 0)) };
  equal(turnGears(WORKS, bare, gears), null, 'the gears turned with nothing to carry round');
});

test("on a board of gears, a pair meshing them is told and counted, the gears turning a notch, the tiles round their rims carried a place, so that the board can still be won; an undo turns them back; and the hints mesh them whenever they can", () => {
  const g = new Game(WORKS, { faces: FIRST_WAY, ...options });
  const told = [];
  g.on('mesh', ({ a, b, gears, gearsStuck }) => told.push(`${byNumber([a, b])} ${gears ? gears.way : 0} ${gearsStuck}`));
  equal(`${g.meshing(3, 4)} ${g.meshing(6, 8)} ${g.rimOfTile(3)} ${g.rimOfTile(4)} ${g.rimOfTile(8)}`, 'true false 0 1 -1', "the pairs meshing the gears, and each tile's rim");
  equal(byNumber(g.hint()), '3,4', 'the hint, meshing the gears');
  const before = Array.from(g.faces);
  const r = g.match(3, 4);
  check(r && r.mesh && r.gears && !r.gearsStuck, 'the pair not meshing the gears, or the gears not turning');
  equal(`${r.gears.way} ${r.gears.tiles.map((rings) => rings.map((ring) => ring.join()).join(' / ')).join(' | ')}`, '1 0,6,2 | 1,5,7', 'which way the gears turned, and the tiles they carried round');
  equal(r.gears.before.join(), before.join(), 'the faces before the turn');
  equal(kinds(g, [0, 6, 2, 1, 5, 7]), [2, 0, 6, 5, 7, 1].map((t) => MATCH[before[t]]).join(), "the first gear's faces carried a place clockwise, the second's a place against the clock");
  check(g.outlook === 'win' && g.holds(g.line), 'no way to win after the gears turned');
  equal(`${g.meshes} ${g.gearTurns} ${g.gearsStuck}`, '1 1 0', 'the meshes, the turns and the meshes stuck');
  check(!g.match(2, 8).mesh, 'a pair with only one tile on a rim meshing the gears');
  g.undo();
  g.undo();
  equal(`${Array.from(g.faces).join()} ${g.meshes} ${g.gearTurns}`, `${before.join()} 0 0`, 'the undo, the gears not turned back');
  const o = new Game(WORKS, { faces: OTHER_WAY, ...options });
  equal(o.match(3, 4).gears.way, -1, 'the gears not turning the other way round');
  const s = new Game(WORKS, { faces: STUCK, ...options });
  const stuck = s.match(3, 4);
  check(stuck.mesh && !stuck.gears && stuck.gearsStuck, 'the gears not sticking');
  equal(`${Array.from(s.faces).join()} ${s.meshes} ${s.gearTurns} ${s.gearsStuck}`, `${STUCK.join()} 1 0 1`, 'the gears stuck, nothing moving, the mesh still counted');
  s.undo();
  equal(`${s.meshes} ${s.gearsStuck}`, '0 0', 'the undo, the mesh and the sticking not taken back');
  equal(told.join(' | '), '3,4 1 false', 'the mesh told');
  for (const faces of [FIRST_WAY, OTHER_WAY, STUCK]) {
    const k = new Game(WORKS, { faces, ...options });
    while (!k.won) {
      const pair = k.hint();
      check(pair && k.match(...pair), `the hint with ${k.left} tiles left`);
      if (!pair) break;
    }
    check(k.won && k.meshes >= 1, `the hints followed, the board not won, meshing the gears ${k.meshes} times`);
  }
  const plain = new Game(WORKS, { faces: FIRST_WAY, ghostsFloat: false, treats: false });
  const p = plain.match(3, 4);
  check(p && !p.mesh && !p.gears && plain.gears === null && plain.meshes === 0 && plain.rimOfTile(2) === -1, 'gears on a board with none');
});
