import { SCHOOLBUS, APPLE, FAIR, MAZE, SCARECROW, GEESE, MOON, MAPLE } from './engine/layouts.js';
import { EVERY } from './engine/moonlight.js';
import { EVERY as TIRES } from './engine/lead.js';

// The Start of Fall: from green to gold, September's turn from summer into
// fall, from the first day of school to the equinox on the 22nd, its signs
// coming one after another as the leaves turn, eight boards, a sign of fall
// each, to be reached in turn as the Start of Spring's chapters are. The
// boards grow from 80 tiles to the full set of 144, none more than eight
// across. The first, back to school, the school bus pulling up, is the
// gentle start, with no twist; the second, apple picking, weighs the apples
// in, a basket of exactly ten pounds a peck (engine/weigh.js); the third,
// the county fair, keeps the Ferris wheel's cars for after dark, when its
// lights come on (engine/dusk.js); the fourth, the corn maze, has the way
// through it marked, from the gate to the middle, its steps taken in turn
// (engine/maze.js); the fifth, the scarecrow, has crows landing in the
// corn, scattered by a pair from the scarecrow himself (engine/crows.js);
// the sixth, flying south, has the geese in their V taking turns at its
// point, a pair with a tile of the goose next in line handing the lead over
// smoothly (engine/lead.js); the seventh, the harvest moon, has the moon's
// light on a row at a time, rising up the board and setting again, a pair
// from the moonlit row brought in by moonlight (engine/moonlight.js); and
// the last, the leaves turn, a maple in its full crown, turns over halfway,
// as every holiday's last board does, from summer's green to fall's gold, a
// tile left without a partner still green, a leaf that hasn't turned. Each
// chapter is as Thanksgiving's days are (thanksgiving.js says what each
// part is for), and PLAN.md has its boards and twists. Its boards wear the
// Start of Fall's own tiles (ui/fall-faces.js) wherever they're played.

// The school bus's look, each tile's part by where it is, in half tiles:
// across its roof its lights, the red raised at the corners and amber
// inside them, and the sign between them; its windshield, two panes either
// side of its post, raised between them; the mirrors out on their arms;
// the stop arm swung out at its side, its sign red; the yellow front under
// the windshield; the black fenders at its sides, over its tires; the hood
// raised over the front, a brighter yellow, the black grille raised on it
// and the headlights either side; the bumper raised across its foot, the
// shadow under it; and its tires.
export function busPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  const row = y / 2;
  if (z === 2) return 'bus-grille';
  if (z === 1) {
    if (row === 0) return 'bus-light-red';
    if (row <= 2) return 'bus-post';
    return row === 7 ? 'bus-bumper' : x === 3 || x === 11 ? 'bus-headlight' : 'bus-hood';
  }
  if (row === 0) return x === 2 || x === 12 ? 'bus-light-red' : x === 4 || x === 10 ? 'bus-light-amber' : 'bus-sign';
  if (x === 0 || x === 14) return row === 4 ? 'bus-stop' : 'bus-mirror';
  if (row <= 2) return 'bus-glass';
  if ((row === 5 || row === 6) && (x === 2 || x === 12)) return 'bus-fender';
  if (row === 7) return 'bus-shadow';
  if (row === 8) return 'bus-tire';
  return 'bus-body';
}

// The apple's look, each tile's part by where it is, in half tiles: the
// branch along the top row and the stem hanging from its end; the leaf out
// beside the stem, and the one raised on it; the apple's skin, round
// below, a brighter red raised in a dome over its middle and its top on
// that; and the shine at the upper left of the dome and of its top, where
// the sun catches it.
export function applePart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (y === 0) return 'apple-branch';
  if (y === 2) return x === 7 ? 'apple-stem' : 'apple-leaf';
  if (z === 0) return 'apple-skin';
  if (z === 2) return x === 5 && y === 8 ? 'apple-shine' : 'apple-top';
  return x === 3 && y === 7 ? 'apple-shine' : 'apple-round';
}

// The county fair's look, each tile's part by where it is, in half tiles:
// the Ferris wheel's eight cars, red, gold, blue and green in turn round
// it, clockwise from the top; its rim raised round its edge and its spokes
// raised across it, white steel, the lattice under them and between them
// a pale steel blue; its hub red; its legs, splayed to the ground, white;
// the platform under the bottom car, its boards and its raised deck a warm
// wood; and the fairground's grass along the foot, the white fence raised
// along it. After dark, the rim and the spokes are lit, and the cars'
// windows glow (css/game.css).
const CAR_COLOURS = { '7,0': 'red', '13,2': 'gold', '14,6': 'blue', '13,10': 'green', '7,12': 'red', '1,10': 'gold', '0,6': 'blue', '1,2': 'green' };

export function fairPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (z === 2) {
    if (x === 7 && y === 6) return 'fair-hub';
    if (y === 2 || y === 10 || x === 3 || x === 11) return 'fair-rim';
    return x === 7 || y === 6 ? 'fair-spoke' : 'fair-lattice';
  }
  const car = z === 0 && CAR_COLOURS[`${x},${y}`];
  if (car) return `fair-car-${car}`;
  if (y === 16) return z === 1 ? 'fair-fence' : 'fair-ground';
  if (y === 14) return x === 1 || x === 13 ? 'fair-leg' : z === 1 ? 'fair-deck' : 'fair-platform';
  if (y === 12) return 'fair-leg';
  return 'fair-lattice';
}

// The cars round the Ferris wheel, by the look: the tiles kept for after
// dark.
export const CARS = [...FAIR.x.keys()].filter((i) => fairPart(FAIR, i).startsWith('fair-car'));

// The corn maze's look, each tile's part by where it is, in half tiles: the
// fence round the field, weathered wood, and the gate in it at the foot,
// painted red; the hay bales either side of the way in, stacked; the tall
// corn raised two high in its rows, its leaves and tassels green going
// gold, and the stalks under them; the paths between, bare earth; and the
// middle, a clearing of straw.
export function mazePart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (y === 16) return 'maze-hay';
  if (y === 14) return x === 8 ? 'maze-gate' : 'maze-fence';
  if (y === 0 || x === 0 || x === 14) return 'maze-fence';
  if (L.above[i].length) return 'maze-stalk';
  if (z > 0) return 'maze-corn';
  return x === 6 && y === 8 ? 'maze-middle' : 'maze-path';
}

// The way through the corn maze, from the gate to the middle, a tile at
// each place along it, in half tiles: through the gate, right along the
// bottom path, up the right-hand side through the gaps in the rows of
// corn, left along the second path from the top, and down into the middle.
const WAY_PLACES = [[8, 14], [8, 12], [10, 12], [12, 12], [12, 10], [12, 8], [12, 6], [10, 6], [8, 6], [6, 6], [6, 8]];
export const WAY = WAY_PLACES.map(([x, y]) => [...MAZE.x.keys()].find((i) => MAZE.x[i] === x && MAZE.y[i] === y && MAZE.z[i] === 0));

// The scarecrow's look, each tile's part by where it is, in half tiles: his
// straw hat, raised, its crown raised again across it and the red band
// round it, its brim out wide; his head, a sack, raised, its face raised on
// it; his arms out along the post's crossbar, his sleeves plaid and the
// straw of his hands raised at either end; his shirt, a patch raised on it,
// and his trousers denim, three tiles wide down the middle, the straw of
// his feet under them either side of his post, raised from between them to
// the ground; and the corn round him, the tall corn raised either side of
// him, its tassels along the top, and the ground at its foot.
export function scarecrowPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  const row = y / 2;
  if (z === 2) return y < 4 ? 'scarecrow-hat' : y < 8 ? 'scarecrow-face' : 'scarecrow-patch';
  if (z === 1) {
    if (row === 0) return 'scarecrow-hat';
    if (row === 1) return 'scarecrow-band';
    if (row === 2) return 'scarecrow-head';
    if (row === 3) return x === 0 || x === 14 ? 'scarecrow-straw' : 'scarecrow-sleeve';
    if (row === 7) return x === 7 ? 'scarecrow-post' : x === 5 || x === 9 ? 'scarecrow-straw' : 'scarecrow-tall';
    if (row === 8) return x === 7 ? 'scarecrow-post' : 'scarecrow-tall';
    if (x >= 5 && x <= 9) return row === 6 ? 'scarecrow-trousers' : 'scarecrow-shirt';
    return row === 4 ? 'scarecrow-tassel' : 'scarecrow-tall';
  }
  if (row === 0) return 'scarecrow-hat';
  if (row === 1) return 'scarecrow-brim';
  if (row === 2) return 'scarecrow-head';
  if (row === 3) return 'scarecrow-crossbar';
  return row === 8 ? 'scarecrow-ground' : 'scarecrow-corn';
}

// The scarecrow himself, by the look: his hat, his head, his arms, his
// shirt and trousers, and the straw of his hands and feet; a pair from him,
// both its tiles in him, scatters the crows. His post and the corn are
// not him.
const HIMSELF = ['hat', 'brim', 'band', 'head', 'face', 'straw', 'sleeve', 'shirt', 'patch', 'trousers'].map((p) => `scarecrow-${p}`);
export const HIM = [...SCARECROW.x.keys()].filter((i) => HIMSELF.includes(scarecrowPart(SCARECROW, i)));

// Whether a tile is a goose's, in the V: the lead goose at its point, over
// the middle of the horizon, and the rest back along its arms, a row higher
// and a tile further out each, in whole tiles, the rows they fly in half a
// tile over.
const isGoose = (col, row) => row >= 1 && row <= 4 && Math.abs(col - 3.5) === 4 - row;

// The geese's look, each tile's part by where it is, in half tiles: the
// geese in their V, each its wings spread in the sky, its body raised on
// them and its head on that; the sky, deepest at the top and hazy over the
// horizon, a low cloud raised in it either side under the arms; along the
// horizon the far hills, the woodlot raised on them in its fall colours,
// maples and aspens by turns, its nearer trees raised again, and the farm,
// its silo and the cap on it, and its red barn, its roof and its door on
// it; and the fields, green pasture, then plowed, then the stubble, raised,
// its hay bales raised on it.
export function geesePart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  const [col, row] = [x / 2, y / 2];
  if (isGoose(col, row)) return z === 2 ? 'geese-head' : z === 1 ? 'geese-body' : 'geese-wings';
  if (row < 5) return z > 0 ? 'geese-cloud' : row === 0 ? 'geese-high' : row < 3 ? 'geese-sky' : 'geese-haze';
  if (row === 5) {
    if (col === 7) return z === 2 ? 'geese-cap' : z === 1 ? 'geese-silo' : 'geese-hills';
    return z > 0 ? ((col + z) % 2 ? 'geese-aspen' : 'geese-maple') : 'geese-hills';
  }
  if (z === 2) return row === 6 ? 'geese-roof' : row === 7 ? 'geese-door' : 'geese-bale';
  if (z === 1) return row === 8 ? 'geese-stubble' : col === 7 ? 'geese-silo' : 'geese-barn';
  return row === 6 ? 'geese-pasture' : row === 7 ? 'geese-plowed' : 'geese-stubble';
}

// The geese in the order they take the point of their V, each its tiles
// from the bottom up, its wings, its body and its head: the lead goose, at
// the point, leading as the board starts; then the first goose back on the
// left arm and the first on the right, the second back on each, and so on
// down the arms to the third (engine/lead.js).
export const LINE = [
  [3.5, 4],
  [2.5, 3],
  [4.5, 3],
  [1.5, 2],
  [5.5, 2],
  [0.5, 1],
  [6.5, 1],
].map(([col, row]) => [...GEESE.x.keys()].filter((i) => GEESE.x[i] === col * 2 && GEESE.y[i] === row * 2).sort((a, b) => GEESE.z[a] - GEESE.z[b]));

// The harvest moon's seas on its face, by where they are, in half tiles;
// and whether a place on the sky is under the moon, raised on it, four
// tiles across at its top and its foot and six between.
const SEAS = new Set(['4,4', '6,4', '8,6']);
const underMoon = (x, y) => (y === 0 || y === 8 ? x >= 4 && x <= 10 : x >= 2 && x <= 12);

// The harvest moon's look, each tile's part by where it is, in half tiles:
// the night sky, deep blue at the top and lighter down to the horizon, a
// star raised in each top corner; the moon raised on it, full and golden,
// its face raised on that, its seas deeper, and its glow on the sky round
// it, and behind it; the barn's roof raised over the moon's lower edge,
// and the lower slopes of it raised over the gable; the barn below, its
// hayloft door and its big doors raised on its walls; the far hills either
// side of it at the horizon, and the fields under them, a corn shock
// raised in each; and the pumpkin patch in front, four pumpkins raised on
// it either side of the lane from the barn's doors to the foot.
export function moonPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (z === 2) return y === 8 ? 'moon-roof' : SEAS.has(`${x},${y}`) ? 'moon-sea' : 'moon-disc';
  if (z === 1) {
    if (y <= 8) return x === 0 || x === 14 ? 'moon-star' : 'moon-disc';
    if (y === 12) return x === 7 ? 'moon-loft' : 'moon-shock';
    return y === 10 ? 'moon-roof' : y === 14 ? 'moon-door' : 'moon-pumpkin';
  }
  if (y <= 8) {
    if (y === 0 && (x === 0 || x === 14)) return 'moon-night';
    return y === 8 && !underMoon(x, y) ? 'moon-dusk' : 'moon-glow';
  }
  if (y === 16) return x === 6 || x === 8 ? 'moon-lane' : 'moon-patch';
  if (x >= 4 && x <= 10) return y === 10 ? 'moon-gable' : 'moon-barn';
  return y === 10 ? 'moon-hills' : 'moon-field';
}

// The maple's look, each tile's part by where it is, in half tiles: its
// crown, darkest at its edge, where its leaves are in the shade, and
// brighter a layer at a time up to its top, in the sun; its trunk, raised
// from its roots; its roots; and the grass round them at the foot. Once
// the leaves turn, the crown goes from summer's greens to fall's colours,
// red at its edge and gold at its top (game.css).
export function maplePart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (y >= 14) {
    if (z === 1) return 'maple-trunk';
    if (x === 6 || x === 8) return y === 14 ? 'maple-trunk' : 'maple-roots';
    return 'maple-grass';
  }
  if (z === 2 && x >= 5 && x <= 9 && y >= 4 && y <= 8) return 'maple-top';
  return ['maple-edge', 'maple-leaves', 'maple-crown'][z];
}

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
  {
    name: 'The fifth chapter',
    title: 'The scarecrow',
    layout: SCARECROW,
    rules: { treats: false, ghostsFloat: false, crows: { him: HIM } },
    look: scarecrowPart,
    sky: ['#d3dee6', '#a07a30'],
    text: "Then the scarecrow 👒, out on his post in the cornfield with his arms out, and the crows come for the corn: one lands on a free tile every two matches, and stays. Only he can scare them: a pair from the scarecrow himself, both its tiles in him, flaps his arms and scatters every crow at once, 10 points a crow, and a whole flock of six 30 more. Let a seventh land, and they've eaten their fill and fly off, for nothing.",
    twist: 'Scatter the crows 👒: a crow lands in the corn every two matches. A pair from the scarecrow, both its tiles in him, scatters them all, 10 points a crow, and a whole flock of six 30 more. A seventh, and they eat their fill and fly off.',
  },
  {
    name: 'The sixth chapter',
    title: 'Flying south',
    layout: GEESE,
    rules: { treats: false, ghostsFloat: false, lead: { geese: LINE, every: TIRES } },
    look: geesePart,
    sky: ['#a9cbe8', '#8e6c36'],
    text: "Then the geese 🪿, honking high over the fields as they fly south in their V, the lead goose at its point breaking the wind for the rest. Every five matches it tires and drops back, and the goose next in line takes the point, ringed till then: the first back on the left arm, then on the right, and so on down the arms. Take a pair with its tile before the lead tires, the other tile any of its kind, and the lead is handed over smoothly, for 15 points. Miss it, and the lead changes anyway, raggedly, for nothing.",
    twist: 'Changing the lead 🪿: every five matches the lead goose tires and drops back, and the goose next in line, ringed, takes the point. A pair with its tile before then, the other tile any of its kind, hands the lead over smoothly, 15 points.',
  },
  {
    name: 'The seventh chapter',
    title: 'The harvest moon',
    layout: MOON,
    rules: { treats: false, ghostsFloat: false, moonlight: EVERY },
    look: moonPart,
    sky: ['#1d2a5c', '#5a4026'],
    text: "Then the harvest moon 🌕, full and low over the barn, so bright the harvest can be brought in by its light. Its light lies across the board a row at a time, from the foot: every four matches the moon rises a row, up to the top, and then sets again, back down. Take a pair with both its tiles in the moonlit row, and it's brought in by moonlight, for 10 points. Keep the pairs in the rows it's coming to.",
    twist: 'By the light of the moon 🌕: the moonlight lies across a row, rising a row every four matches from the foot to the top, then setting again. A pair with both its tiles in the moonlit row is brought in, 10 points.',
  },
  {
    name: 'The eighth chapter',
    title: 'The leaves turn',
    layout: MAPLE,
    rules: { treats: false, ghostsFloat: false, turn: 1 / 2 },
    words: 'leaves',
    look: maplePart,
    sky: ['#9fd0ec', '#3f6a2e'],
    turnedSky: ['#c9873a', '#5a2410'],
    text: "And last, the leaves turn 🍁. The maple's in its full crown, still summer's green, and halfway through, it turns: every tile turns over from summer's green to fall's gold. Hold the moon, or Space, to see it coming, and before then, take pairs that match on both sides. A tile left without a partner is still green 🍃, a leaf that hasn't turned: green leaves match each other, and stay where they were left.",
    twist: "The leaves turn 🍁: halfway, every tile turns over from summer's green to fall's gold: hold the moon 🌙, or Space, to peek, and take pairs that match on both sides. Tiles left without a partner are still green 🍃, and match each other.",
  },
];

// The chapter of the Start of Fall a board is for, if it is one of its
// boards: played freely, by its address (#play/schoolbus, #play/apple,
// #play/fair, #play/maze, #play/scarecrow, #play/geese, #play/moon,
// #play/maple), a chapter's board plays by that chapter's rules, the
// maple's turning over from summer's green to fall's gold.
export const fallOf = (layout) => FALL.find((d) => d.layout === layout);
