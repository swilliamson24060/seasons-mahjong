import { TIMECLOCK, HARDHAT, HAMMER, LUNCHPAIL, TRACTOR, GEARS, LOCOMOTIVE, FACTORY } from './engine/layouts.js';

// Labor Day: a day's work, the eight-hour day the labor movement won, eight
// boards, an hour each from punching in at nine to quitting time, a trade
// at work in each, to be reached in turn as the beach season's chapters
// are. Its hours are named as the Long Night's are, a working day's where
// the Long Night's are a night's. The boards grow from 80 tiles to the
// full set of 144, none more than eight across. The first, punching in,
// the time clock between its racks of time cards, is the gentle start,
// with no twist; and the last, quitting time, the factory at the end of
// the day, turns over halfway, as every holiday's last board does, as the
// whistle blows, a tile left without a partner kept on overtime. Each hour
// is as Thanksgiving's days are (thanksgiving.js says what each part is
// for). The deals from noon to three take both pairs of every kind they
// take (wholeKinds, game.js), as Christmas's days from the second on do:
// drawn eight across, the lunch pail, the tractor, the gears and the
// locomotive would otherwise take more kinds only once, leaving fewer
// pairs to be taken with the wrong partner, and be easier than they were.
// PLAN.md has its boards and twists. Its boards wear Labor Day's own
// tiles (ui/labor-faces.js), hex nuts, nails and time cards, four at work
// and the tools of their trades, and lunch from the pail.

// The time clock's look, each tile's part by where it is, in half tiles:
// its oak case, rounded at its crown and its foot; the brass bezel round
// its dial, the white dial raised in it and the black hands raised on
// that; the brass plate of its card slot, raised; and the racks either
// side, the rack's steel and the time cards standing out of its pockets, a
// row of each by turns, the top card at each edge pulled up.
export function clockPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  const rack = x <= 2 || x >= 12;
  if (z === 2) return rack ? 'card-up' : 'clock-hands';
  if (z === 1) return rack ? 'time-card' : y === 10 ? 'clock-slot' : 'clock-dial';
  if (rack && y >= 4) return 'rack';
  if (y === 0) return 'clock-crown';
  if (y === 16) return 'clock-foot';
  if (y <= 6 && (x === 6 || x === 8)) return 'clock-bezel';
  return 'clock-case';
}

// The hard hat's look, each tile's part by where it is, in half tiles: its
// crown a builder's yellow, the ridge raised down its middle catching the
// light; its brim raised across the front of the crown, a deeper yellow,
// and the brim's front edge, curving under it, in its own shadow. A hazard
// keeps its part's look, and carries its sign, and caution stripes down
// both its sides (board.js).
export function hardHatPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (z === 2 && x === 7) return 'hat-ridge';
  if (y === 12) return 'hat-brim-edge';
  if (y === 10) return z === 1 ? 'hat-brim' : 'hat-brim-edge';
  return 'hat-crown';
}

// The hammer's look, each tile's part by where it is, in half tiles: its
// head's steel, raised round the eye catching the light, its striking face
// at the left polished bright, and the claw at the right in its own
// shadow; the hickory handle; the rubber grip; and the cap at its foot. A
// nail keeps its tile's look, and stands up from its top left (board.js).
export function hammerPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (y <= 4 && x <= 2) return 'hammer-face';
  if (y <= 4 && x >= 14) return 'hammer-claw';
  if (y <= 2) return z === 2 ? 'hammer-eye' : 'hammer-head';
  if (y === 16) return 'hammer-cap';
  if (y >= 10) return 'hammer-grip';
  return 'hammer-handle';
}

// The lunch pail's look, each tile's part by where it is, in half tiles:
// the rubber grip of its handle, and the wire it's on; its lid's green,
// raised in its dome catching the noon sun, brightest at its crown; the
// lid's edge, darker, where it shuts, and the two latches raised on it,
// chrome; and the box, its front raised in a panel. A sandwich's filling
// keeps its tile's look, and has a sandwich at its top left (board.js).
export function lunchPailPart(L, i) {
  const [y, z] = [L.y[i], L.z[i]];
  if (y === 0) return 'lunch-grip';
  if (y === 2) return 'lunch-wire';
  if (z === 2) return 'lunch-crown';
  if (y <= 6) return z === 1 ? 'lunch-dome' : 'lunch-lid';
  if (y === 8) return z === 1 ? 'lunch-latch' : 'lunch-rim';
  return z === 1 ? 'lunch-panel' : 'lunch-box';
}

// The tractor's look, each tile's part by where it is, in half tiles: the
// black exhaust stack rising from the hood; the steering wheel, and the
// seat with its back; the red fender over the big back wheel, and the red
// hood running forward to the grille, both raised, with the dash between
// the seat and the hood and the engine under the hood; the frame between
// the wheels; the wheels' black tires, raised, and their cream rims and
// their silver hubs raised on them; and the plowed field below. The furrow
// being plowed lights its row (board.js).
export function tractorPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (z === 2) return x === 4 || x === 12 ? 'tractor-hub' : 'tractor-rim';
  if (z === 1) return y >= 8 ? 'tractor-tire' : y === 6 && x < 8 ? 'tractor-fender' : x === 14 ? 'tractor-grille' : 'tractor-hood';
  if (y <= 2) return x === 12 ? 'tractor-stack' : x === 2 ? 'tractor-seat' : 'tractor-steering';
  if (y >= 14) return 'tractor-field';
  if (x === 14 && y <= 8) return 'tractor-grille';
  if (y === 4) return x === 0 ? 'tractor-fender' : x === 2 ? 'tractor-seat' : x <= 6 ? 'tractor-dash' : 'tractor-hood';
  if (y === 6) return x <= 8 ? 'tractor-fender' : x === 10 ? 'tractor-engine' : 'tractor-hood';
  if (y === 8 && x >= 10) return 'tractor-engine';
  return 'tractor-frame';
}

// The gears' look, each tile's part by where it is, in half tiles: the
// small gear brass, above the row where the gears mesh and on that row's
// second and fourth tiles, and the big one steel, below it and on that
// row's first, third and fifth.
// Each gear's rim, its teeth round its edge and the ring raised inside
// them, polished bright: the rim meshes and turns (gears.js). Inside the
// rims, darker, the plate under the small gear's ring and the big gear's,
// under its spokes; and the hubs raised on top, dark iron, the axles the
// gears turn on.
export function gearsPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (y < 6 || (y === 6 && x % 4 === 1)) {
    if (z === 2) return 'gear-small-hub';
    if (z === 1) return 'gear-small-rim';
    return y === 0 || y === 3 || y === 6 ? 'gear-small-tooth' : 'gear-small-plate';
  }
  if (z === 2) return 'gear-big-hub';
  if (z === 1) return y === 8 || y === 14 || x === 2 || x === 12 ? 'gear-big-rim' : 'gear-big-spoke';
  return y === 6 || y === 16 || x === 0 || x === 14 ? 'gear-big-tooth' : 'gear-big-plate';
}

// The gears, as their rules give them for meshing and turning (gears.js):
// the small gear and then the big one, each its teeth and its rim, by
// their tiles, as their look has them.
const gearTiles = (part) => [...GEARS.x.keys()].filter((i) => gearsPart(GEARS, i) === part);
export const GEAR_RIMS = ['small', 'big'].map((gear) => ({ teeth: gearTiles(`gear-${gear}-tooth`), rim: gearTiles(`gear-${gear}-rim`) }));

// The locomotive's look, each tile's part by where it is, in half tiles:
// the stack, and the steam rising from it and drifting back; the rails
// under it all; the tender behind, the coal heaped on it, its green sides
// and its two wheels; at the front, the headlamp, the smokebox and the
// cowcatcher below them; the drivers, their hubs raised on them; the cab,
// its roof, its lit window and its red sides; the domes along the
// boiler's top; the frame under the boiler; and the boiler.
export function locoPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (x === 12 && y <= 4) return 'loco-stack';
  if (y <= 2) return 'loco-steam';
  if (y === 16) return 'loco-rail';
  if (x <= 2) return y <= 9 ? 'loco-coal' : y === 14 ? 'loco-wheel' : 'loco-tender';
  if (x === 14) return y === 4 ? 'loco-lamp' : y <= 10 ? 'loco-smokebox' : 'loco-pilot';
  if (y >= 12) return z === 1 ? 'loco-hub' : 'loco-wheel';
  if (x <= 6) return y === 4 ? 'loco-roof' : y === 6 ? 'loco-window' : 'loco-cab';
  if (y === 4) return 'loco-dome';
  return y === 10 ? 'loco-frame' : 'loco-boiler';
}

// The tender's coal, as the locomotive's rules give it for stoking the
// fire (steam.js): its tiles, as its look has them.
export const COAL = [...LOCOMOTIVE.x.keys()].filter((i) => locoPart(LOCOMOTIVE, i) === 'loco-coal');

// The factory's look, each tile's part by where it is, in half tiles: the
// chimney, its cap at its top; the smoke drifting from it and the
// whistle's steam going up; the whistle; the glass under each peak of the
// sawtooth roof, and the roof, its two teeth rising in half steps to their
// peaks; the cornice, the clock raised on it; along the foot of the board
// the yard, the fence raised on it and a lamp raised on two of its posts;
// the piers standing out from the front, and the factory's sign; the arch
// over the gate in the band between the floors; and the brick, the gate
// between the lower windows, and the tall windows.
export function factoryPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (x === 0 && y <= 6) return z === 2 && y === 0 ? 'factory-cap' : 'factory-chimney';
  if (y === 0) return x === 14 ? 'factory-steam' : 'factory-smoke';
  if (x === 14 && y === 2) return 'factory-whistle';
  if (y < 8) return y === 4 && x % 6 === 0 ? 'factory-glass' : 'factory-roof';
  if (y === 8) return z === 2 ? 'factory-clock' : 'factory-cornice';
  if (y === 16) return ['factory-yard', 'factory-fence', 'factory-lamp'][z];
  if (z === 2) return x === 2 || x === 12 ? 'factory-pier' : 'factory-sign';
  const gate = x === 6 || x === 8;
  if (y === 12) return z === 1 && gate ? 'factory-arch' : 'factory-brick';
  if (y === 14 && gate) return 'factory-gate';
  return x >= 4 && x <= 10 ? 'factory-window' : 'factory-brick';
}

export const LABOR_DAY = [
  {
    name: '9 am',
    title: 'Punching in',
    layout: TIMECLOCK,
    rules: { treats: false, ghostsFloat: false },
    look: clockPart,
    sky: ['#9fc2e0', '#26324a'],
    text: "Labor Day honors the work, and the eight-hour day: a board an hour, from punching in to the whistle. At nine, it's the time clock by the gate, its racks of time cards either side. A tile is free when nothing lies on it and its left or right side is open, as the cards pulled up at the tops of the racks are, out on their own: take two free tiles that match.",
  },
  {
    name: '10 am',
    title: 'The hard hat',
    layout: HARDHAT,
    rules: { treats: false, ghostsFloat: false },
    look: hardHatPart,
    sky: ['#8ec5f0', '#1f4a7a'],
    text: "By ten, the hard hats are on, out on the building site, and it's safety first. Eight tiles carry a hazard sign ⚠️, and a hazard is free only when both its sides are open, its left and its right, as well as nothing lying on it: one side clear isn't clear enough. Each hazard taken is a safe job, for 20 points.",
    twist: 'Safety first ⚠️: a hazard is free only when both its sides are open, left and right, as well as nothing lying on it. Each hazard taken is a safe job, for 20 points.',
  },
  {
    name: '11 am',
    title: 'The hammer',
    layout: HAMMER,
    rules: { treats: false, ghostsFloat: false, nails: 8 },
    look: hammerPart,
    sky: ['#f2c98a', '#5a3a1e'],
    text: "By eleven, the framing's going up, and it's time to hit the nail on the head. Nails stand up from eight tiles, each at the end of its row: take a nail's tile, in any pair, before the tile beside it, and that's a nail hit on the head, for 20 points. Take the tile beside it first, and it's a glancing blow: the nail bends, and its tile is just a tile.",
    twist: 'Hit the nail on the head 🔨: take a nail\'s tile before the tile beside it, for 20 points. Take the tile beside it first, and a glancing blow bends the nail.',
  },
  {
    name: 'Noon',
    title: 'The lunch pail',
    layout: LUNCHPAIL,
    rules: { treats: false, ghostsFloat: false, wholeKinds: true, sandwiches: 8 },
    look: lunchPailPart,
    sky: ['#b8e2ff', '#2f6fae'],
    text: "Noon, and the lunch pail's open: time to make a sandwich. Take a pair from either side of one tile, in its row, and that's a sandwich, the tile left between them its filling, for 20 points. Two tiles of a kind with one tile between them make one, once the row's cleared down to the three of them.",
    twist: 'Make a sandwich 🥪: take a pair from either side of one tile, in its row, and that\'s a sandwich, the tile between them its filling, for 20 points.',
  },
  {
    name: '1 pm',
    title: 'The tractor',
    layout: TRACTOR,
    rules: { treats: false, ghostsFloat: false, wholeKinds: true, furrows: 3 },
    look: tractorPart,
    sky: ['#c9e6fb', '#3f7fb5'],
    text: "By one, the tractor's out in the field, plowing it in straight furrows. A pair with both its tiles in one row of the board plows a furrow there, and its row lights up; the next pair from that same row plows the furrow on, for 10 points, the one after for 20, and so on. A pair from another row starts a new furrow, and a pair with a tile in each of two rows lifts the plow.",
    twist: 'Straight furrows 🚜: a pair in one row plows a furrow, its row lit. Each next pair from that row plows it on, for 10 points, then 20, 30 and on.',
  },
  {
    name: '2 pm',
    title: 'The gears',
    layout: GEARS,
    rules: { treats: false, ghostsFloat: false, wholeKinds: true, gears: GEAR_RIMS },
    look: gearsPart,
    sky: ['#cfdcd6', '#2f4a44'],
    text: "By two, the factory's machines are running, a small brass gear driving a big steel one. Each gear's rim, its teeth and the ring raised inside them, shines bright. A pair with a tile from each gear's rim meshes the gears, for 20 points, and they turn a notch, the small one one way and the big one the other, carrying the tiles round their rims a place. The gears never leave a board that can't be won: with no way to turn that would, they stick.",
    twist: "Mesh the gears ⚙️: a pair with a tile from each gear's bright rim meshes them, for 20 points, and they turn a notch, carrying the tiles round their rims a place.",
  },
  {
    name: '3 pm',
    title: 'The locomotive',
    layout: LOCOMOTIVE,
    rules: { treats: false, ghostsFloat: false, wholeKinds: true, steam: { coal: COAL } },
    look: locoPart,
    sky: ['#f0dcb4', '#4f5d73'],
    text: "By three, the freight's pulling out of the yard, and the fireman's keeping up steam. The boiler starts full, six notches on its gauge. A pair taken with steam up is worth 5 points more, and burns a notch of it; a pair with coal from the tender stokes the fire instead, three notches up, to full. Stoke at half or below, or the coal goes up the stack.",
    twist: "Keep up steam ♨️: each pair burns a notch of steam, and is worth 5 points more while there's any. A pair with coal from the tender stokes it three notches instead, up to full.",
  },
  {
    name: '4 pm',
    title: 'Quitting time',
    layout: FACTORY,
    rules: { treats: false, ghostsFloat: false, turn: 1 / 2 },
    words: 'quitting',
    look: factoryPart,
    sky: ['#f4c072', '#6a4658'],
    text: "By four, the shift's nearly done, and the whole factory's watching the clock. Halfway through, the whistle blows for quitting time, and every tile turns over to the evening's side. Hold the moon, or Space, to see it coming, and before then, take pairs that match on both sides. A tile left without a partner is kept on overtime ⏰: tiles on overtime match each other, and stay where they were left.",
    twist: 'Quitting time 🏭: halfway through, the whistle blows and every tile turns over: hold the moon 🌙, or Space, to peek, and take pairs that match on both sides. Tiles left without a partner are kept on overtime ⏰, and match each other.',
  },
];

// The hour of Labor Day a board is for, if it is one of its boards: played
// freely, by its address (#play/timeclock, #play/hardhat, #play/hammer,
// #play/lunchpail, #play/tractor, #play/gears, #play/locomotive,
// #play/factory), an hour's board plays by that hour's rules, the hard
// hat's hazards its own, the hammer's nails, the lunch pail's sandwiches,
// the tractor's furrows, the gears' meshing, the locomotive's steam and
// the factory's whistle at quitting time.
export const laborOf = (layout) => LABOR_DAY.find((d) => d.layout === layout);
