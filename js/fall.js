import { SCHOOLBUS, APPLE, FAIR, MAZE } from './engine/layouts.js';

// The Start of Fall: from green to gold, September's turn from summer into
// fall, from the first day of school to the equinox on the 22nd, its signs
// coming one after another as the leaves turn, eight boards, a sign of fall
// each, to be reached in turn as the Start of Spring's chapters are. The
// boards are to grow from 84 tiles to the full set of 144, nine across.
// The first, back to school, the school bus pulling up, is the gentle
// start, with no twist; the second, apple picking, weighs the apples in, a
// basket of exactly ten pounds a peck (engine/weigh.js); the third, the
// county fair, keeps the Ferris wheel's cars for after dark, when its
// lights come on (engine/dusk.js); the fourth, the corn maze, has the way
// through it marked, from the gate to the middle, its steps taken in turn
// (engine/maze.js); and the last, the leaves turn, a maple, is to turn
// over halfway, as every holiday's last board does, from summer's green to
// fall's gold, a tile left without a partner still green. Each chapter is
// as Thanksgiving's days are (thanksgiving.js says what each part is for),
// and PLAN.md has its boards and twists. Until the Start of Fall's own
// tiles are drawn, its boards wear Halloween's.

// The school bus's look, each tile's part by where it is, in half tiles:
// across its roof its lights, red at the corners and amber inside them,
// and the sign between them; its windshield, two panes either side of its
// post, between the bus's yellow corners; the mirrors out on their arms;
// the stop arm swung out at its side, its sign red; the yellow front under
// the windshield; the black fenders either side of the hood; the hood
// raised over the front, a brighter yellow, the black grille raised on it
// and the headlights either side; the bumper raised across its foot, the
// shadow under it; and its tires.
export function busPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  const [col, row] = [x / 2, y / 2];
  if (z === 2) return 'bus-grille';
  if (z === 1) return row === 7 ? 'bus-bumper' : col === 2 || col === 6 ? 'bus-headlight' : 'bus-hood';
  if (row === 0) return col === 1 || col === 7 ? 'bus-light-red' : col === 2 || col === 6 ? 'bus-light-amber' : 'bus-sign';
  if (col === 0 || col === 8) return row === 4 ? 'bus-stop' : 'bus-mirror';
  if (row <= 2 && col >= 2 && col <= 6) return col === 4 ? 'bus-post' : 'bus-glass';
  if ((row === 5 || row === 6) && (col === 2 || col === 6)) return 'bus-fender';
  if (row === 7) return 'bus-shadow';
  if (row === 8) return 'bus-tire';
  return 'bus-body';
}

// The apple's look, each tile's part by where it is, in half tiles: the
// branch along the top row and the stem hanging from its end; the leaf out
// beside the stem, and the one raised on it; the apple's skin, round
// below, a brighter red raised in a dome over its middle and its top on
// that; and the shine on the dome's upper left, where the sun catches it.
export function applePart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  const [col, row] = [x / 2, y / 2];
  if (row === 0) return 'apple-branch';
  if (row === 1) return col === 4 ? 'apple-stem' : 'apple-leaf';
  if (z === 0) return 'apple-skin';
  if (z === 2) return col === 2.5 ? 'apple-shine' : 'apple-top';
  return col === 1.5 && row === 4.5 ? 'apple-shine' : 'apple-round';
}

// The county fair's look, each tile's part by where it is, in half tiles:
// the Ferris wheel's eight cars, red, gold, blue and green in turn round
// it, clockwise from the top; its rim raised round its edge and its spokes
// raised across it, white steel, the lattice under them a pale steel blue;
// its hub red, and the cap on it gold; its legs, splayed to the ground,
// white; the platform under the bottom car, its boards and its raised deck
// a warm wood; and the fairground's grass along the foot. After dark, the
// rim and the spokes are lit, and the cars' windows glow (css/game.css).
const CAR_COLOURS = { '8,0': 'red', '14,2': 'gold', '16,6': 'blue', '14,10': 'green', '8,12': 'red', '2,10': 'gold', '0,6': 'blue', '2,2': 'green' };

export function fairPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (z === 3) return 'fair-cap';
  if (z === 2) {
    if (x === 8 && y === 6) return 'fair-hub';
    return y === 2 || y === 10 || x === 3 || x === 13 ? 'fair-rim' : 'fair-spoke';
  }
  const car = z === 0 && CAR_COLOURS[`${x},${y}`];
  if (car) return `fair-car-${car}`;
  if (y === 16) return 'fair-ground';
  if (y === 14) return x === 2 || x === 14 ? 'fair-leg' : z === 1 ? 'fair-deck' : 'fair-platform';
  if (y === 12) return 'fair-leg';
  return 'fair-lattice';
}

// The cars round the Ferris wheel, by the look: the tiles kept for after
// dark.
export const CARS = [...FAIR.x.keys()].filter((i) => fairPart(FAIR, i).startsWith('fair-car'));

// The corn maze's look, each tile's part by where it is, in half tiles: the
// fence round the field, weathered wood, and the gate in it at the foot,
// painted red; the stacked hay bales either side of the way in; the tall
// corn raised in its rows, its leaves and tassels green going gold, and
// the stalks under them; the paths between, bare earth; and the middle, a
// clearing of straw.
export function mazePart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (y === 18) return 'maze-hay';
  if (y === 16) return x === 8 ? 'maze-gate' : 'maze-fence';
  if (y === 0 || x === 0 || x === 16) return 'maze-fence';
  if (z === 1) return 'maze-corn';
  if (L.above[i].length) return 'maze-stalk';
  return x === 8 && y === 8 ? 'maze-middle' : 'maze-path';
}

// The way through the corn maze, from the gate to the middle, a tile at
// each place along it, in half tiles: through the gate, right along the
// bottom path, up the right-hand side through the gaps in the rows of
// corn, left along the second path from the top, and down into the middle.
const WAY_PLACES = [[8, 16], [8, 14], [10, 14], [12, 14], [14, 14], [14, 12], [14, 10], [14, 8], [14, 6], [12, 6], [10, 6], [8, 6], [8, 8]];
export const WAY = WAY_PLACES.map(([x, y]) => [...MAZE.x.keys()].find((i) => MAZE.x[i] === x && MAZE.y[i] === y && MAZE.z[i] === 0));

export const FALL = [
  {
    name: 'The first chapter',
    title: 'Back to school',
    layout: SCHOOLBUS,
    rules: { treats: false, ghostsFloat: false },
    look: busPart,
    sky: ['#a8d3ec', '#264a30'],
    text: "The Start of Fall is September turning from green to gold, a board for each sign of fall, from the first day of school to the leaves turning at the equinox. First, the school bus pulls up. A tile is free when nothing lies on it and its left or right side is open, as the stop arm swung out at the bus's side is, and the mirrors out on their arms: take two free tiles that match.",
  },
  {
    name: 'The second chapter',
    title: 'Apple picking',
    layout: APPLE,
    rules: { treats: false, ghostsFloat: false, weighIn: true },
    look: applePart,
    sky: ['#f6e7b4', '#5e7a2c'],
    text: "Next, the orchard, its apples ripe for picking, and each pair picked goes into the basket on the scale: a pair of numbered tiles weighs its number in pounds, and a pair with no number weighs nothing. Fill the basket to exactly ten pounds and that's a peck, for 20 points 🧺, and it's emptied for the next. Take it over ten, and the apples spill, the pair that spilled them starting the next basket.",
    twist: 'Weigh them in 🧺: a pair of numbered tiles weighs its number in pounds, and others nothing. Fill the basket to exactly ten pounds for a peck, 20 points; over ten, the apples spill, and that pair starts the next basket.',
  },
  {
    name: 'The third chapter',
    title: 'The county fair',
    layout: FAIR,
    rules: { treats: false, ghostsFloat: false, dusk: { cars: CARS } },
    look: fairPart,
    sky: ['#f7cf8e', '#b4643a'],
    nightSky: ['#141d4a', '#4b2a5c'],
    text: "Then the county fair, and the Ferris wheel turning over the fairground, its cars hanging free round its rim. By day a car's tile is just a pair, but halfway through dusk falls 🌆, and the wheel's lights come on: from then on every car taken is a ride in lights, for 20 points 🎡. The cars hold nothing down, so keep them for after dark.",
    twist: "After dark 🎡: the Ferris wheel's lights come on at dusk, halfway through. A car's tile taken by day is just a pair; after dark, each car is a ride in lights, 20 points. The cars hang free, so keep them for later.",
  },
  {
    name: 'The fourth chapter',
    title: 'The corn maze',
    layout: MAZE,
    rules: { treats: false, ghostsFloat: false, maze: { way: WAY } },
    look: mazePart,
    sky: ['#c2e0f2', '#b8923e'],
    text: 'Then the corn maze, cut through a field of tall corn 🌽, with footprints marking the way through it, from the gate to the middle. Take the way\'s tiles in turn, from the gate: each one taken with its partner is a step along the way, for 10 points, the next one ringed, and the step onto the middle finds the way through, 50 more 🚩. A tile of the way taken out of turn is a wrong turn, just a pair.',
    twist: 'The way through 🌽: footprints mark the way from the gate to the middle. Take its tiles in turn: each is a step, 10 points, the next one ringed, and the middle 50 more. One taken out of turn is a wrong turn, just a pair.',
  },
];

// The chapter of the Start of Fall a board is for, if it is one of its
// boards: played freely, by its address (#play/schoolbus, #play/apple,
// #play/fair, #play/maze), a chapter's board plays by that chapter's
// rules.
export const fallOf = (layout) => FALL.find((d) => d.layout === layout);
