import { FIFEDRUM, FLAG, BAND, BELL, ENGINE, LIBERTY, BALLOON, FIREWORKS } from './engine/layouts.js';

// Independence Day: the parade, eight boards from the fife and drum at its
// head to the fireworks after dark, a float or a band of marchers each, to
// be reached in turn as the beach season's chapters are. The boards are to
// grow from 84 tiles to the full set of 144, nine across, but for the
// marching band, eight across, so that no tile lies on its middle. The
// first, the fife and drum, is the gentle start, with no twist; on the
// second, the flag, the marchers count off, one to nine, a pair of the
// next number in turn counting off (engine/countoff.js); on the third, the
// marching band, the band marches left, right, a pair from the side it
// steps on next a step in step (engine/march.js); on the fourth, the
// Liberty Bell, its crack creeps up it, to be drilled to a stop by taking
// the tile at its tip (engine/crack.js); on the fifth, the fire engine
// rolls in from the left, cab first, a column at a time, the first board
// that grows as it's played (engine/rolling.js); on the sixth, Lady
// Liberty, a few tiles start in chains, each broken by a pair of its kind
// (engine/chains.js); on the seventh, the big balloon, Uncle Sam's top hat,
// its handlers hold it down by its ropes, and its top, taken while a rope
// still holds it, brings it down (engine/ropes.js); and the last, the
// fireworks over the town, turns over halfway, as every holiday's last
// board does, as night falls and the fireworks begin, a tile left without
// a partner a dud, a firecracker that fizzled, held down where it's left.
// Each chapter is as Thanksgiving's days are (thanksgiving.js says what
// each part is for), and PLAN.md has its boards and twists. Its boards wear
// Independence Day's own tiles (ui/independence-faces.js) wherever they're
// played.

// The fife and drum's look, each tile's part by where it is, in half
// tiles: the drumsticks crossed over the drum, the beads at their tips;
// the drum's red hoops, top and bottom; its blue shell, the rope laced
// round it crossing and crossing again; the gold eagle painted on its
// middle, raised; and the fife lying in front of it, its finger holes in
// the middle of it.
export function drumPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (y === 20) return x >= 6 && x <= 10 ? 'fife-hole' : 'fife';
  if (y < 6) return y === 0 ? 'drumstick-tip' : 'drumstick';
  if (y === 6 || y === 16) return 'drum-hoop';
  if (z === 2) return 'drum-eagle';
  const row = (y - 6) / 2;
  const col = x / 2;
  return (col + row) % 4 === 0 || (col - row + 40) % 4 === 0 ? 'drum-rope' : 'drum-shell';
}

// The flag's look, each tile's part by where it is, in half tiles: the
// gold ball at the top of the pole, the pole and its stand; the canton's
// blue, raised at the flag's top left, and the stars raised on it; and the
// stripes, red and white by turns from the top.
export function flagPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (y === 20) return 'flag-stand';
  if (x === 0) return y === 0 ? 'finial' : 'flagpole';
  if (z === 2) return 'flag-star';
  if (x <= 8 && y <= 8) return 'canton';
  return ((y - 2) / 2) % 2 ? 'stripe-white' : 'stripe-red';
}

// The marching band's look, each tile's part by where it is, in half
// tiles: the drummer's tall shako over the drum; the drum's red hoop round
// its white head, and the blue star raised on it; and the drummer's legs
// under it, in the band's navy trousers, his white spats and black shoes.
export function bandPart(L, i) {
  const [y, z] = [L.y[i], L.z[i]];
  if (y === 0) return 'shako';
  if (y === 20) return 'band-shoe';
  if (y === 18) return 'band-spat';
  if (y >= 14) return 'band-trousers';
  if (z >= 2) return 'bass-star';
  return z === 1 ? 'bass-head' : 'drum-hoop';
}

// The Liberty Bell's look, each tile's part by where it is, in half tiles:
// its wooden yoke across the top, and its crown under it, iron; the bell
// bronze, its face raised, the inscription band round it paler and its
// flared lip darker; and the float's deck under it hung with bunting, red,
// white and blue by turns.
export function bellPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (y === 0) return 'yoke';
  if (y === 2) return 'bell-crown';
  if (y === 20) return ['bunting-red', 'bunting-white', 'bunting-blue'][(x / 2) % 3];
  if (y === 6) return 'bell-band';
  if (y >= 14) return 'bell-lip';
  return z > 0 ? 'bell-face' : 'bell-side';
}

// The fire engine's look, each tile's part by where it is, in half tiles:
// its ladder, silver, up from the turntable at the back, its rungs raised;
// the cab at the front, red, the light bar on its roof, its windows, and
// its bell, brass, on the chrome bumper; the body behind it, the
// compartments raised, the chrome rail along its top, and the gold stripe
// along its side, cab and all; and its wheels, black.
export function enginePart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  const col = x / 2;
  const row = y / 2;
  if (row === 10) return 'wheel';
  if (row < 5) return z > 0 ? 'ladder-rung' : 'ladder';
  if (row === 8 && z === 2) return 'engine-stripe';
  if (col >= 6) {
    if (row === 5) return z === 2 ? 'light-bar' : 'cab';
    if (row === 6 && col > 6) return 'cab-window';
    if (row === 9 && col === 8) return z > 0 ? 'fire-bell' : 'bumper';
    return 'cab';
  }
  if (row === 5) return 'turntable';
  if (row === 6 && z === 2) return 'engine-rail';
  return z === 1 ? 'compartment' : 'engine-red';
}

// Lady Liberty's look, each tile's part by where it is: the torch's flame,
// raised, and its gold cup over her hand at the top left, her arm raised
// from the shoulder; the crown's spikes round her head, lighter than its
// band; her face; the tablet held on the right; her robe, its folds
// raised, falling to her feet, the broken chain either side of them; and
// the float's deck, hung with bunting, raised in the middle.
export function libertyPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  const col = x / 2;
  const row = y / 2;
  if (row === 10) return z > 0 ? 'liberty-plinth' : ['bunting-red', 'bunting-white', 'bunting-blue'][col % 3];
  if (col === 1 && row <= 1) return 'liberty-flame';
  if (col === 1 && row === 2) return 'liberty-torch';
  if ((col === 1 && row === 3) || (col === 2 && row === 4)) return 'liberty-arm';
  if (row === 1 || (row === 2 && (col === 3 || col === 7))) return 'liberty-ray';
  if (row === 2) return 'liberty-crown';
  if (row === 3) return 'liberty-face';
  if (col >= 7 && row >= 4 && row <= 7) return 'liberty-tablet';
  if (row === 9) return z === 0 && (col <= 2 || col >= 6) ? 'liberty-chain' : 'liberty-robe';
  return z === 1 ? 'liberty-fold' : 'liberty-robe';
}

// The big balloon's look, each tile's part by where it is, in half tiles:
// Uncle Sam's top hat, its top pale; its crown in red and white stripes,
// running up it; the band round its foot blue, the stars raised on it
// white; and its brim navy; and below, the street grey, the handlers
// standing in it in gold.
export function hatPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (y === 20) return z > 0 ? 'handler' : 'street';
  if (y === 16) return 'hat-brim';
  if (y === 0) return 'hat-top';
  if (y === 14) return z === 3 || (z === 1 && (x === 4 || x === 12)) ? 'hat-star' : 'hat-band';
  return (x / 2) % 2 ? 'hat-white' : 'hat-red';
}

// The fireworks' look, each tile's part by where it is, in half tiles: the
// burst's gold core, raised in its middle; its rays red straight out and
// blue aslant, round the core and out from it, their tips white; the
// roofs, and the steeple on the church at the right; the houses' walls,
// brick, clapboard and the church's stone, the windows of their top
// floors; and the river, the burst's reflection raised on it. Until night
// falls they're the town at dusk, waiting for the fireworks; once it has,
// the town goes dark, and the burst lights up, red, white and blue, with
// its reflection in the river and the windows (game.css).
export function fireworksPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  if (y >= 18) return z >= 2 ? 'reflection' : 'river';
  if (y === 10 && x === 16) return 'steeple';
  if (y === 12) return 'roof';
  if (y >= 14) {
    if (y === 14 && !L.above[i].length) return 'window';
    return x <= 4 ? 'brick' : x <= 10 ? 'clapboard' : 'stone';
  }
  const [dx, dy] = [x - 8, y - 6];
  if (z >= 2 && Math.abs(dx) <= 2 && Math.abs(dy) <= 2) return 'burst-core';
  if (y === 0 || y === 10 || Math.abs(dx) === 6) return 'burst-white';
  return dx === 0 || dy === 0 ? 'burst-red' : 'burst-blue';
}

export const INDEPENDENCE = [
  {
    name: 'The first chapter',
    title: 'The fife and drum',
    layout: FIFEDRUM,
    rules: { treats: false, ghostsFloat: false },
    look: drumPart,
    sky: ['#8bbbe8', '#15294f'],
    text: "It's the Fourth of July, and here comes the parade, the fife and drum at its head, the drummer's sticks crossed over his drum. A tile is free when nothing lies on it and its left or right side is open, as the tips of the drumsticks are, out on their own: take two free tiles that match.",
  },
  {
    name: 'The second chapter',
    title: 'The flag',
    layout: FLAG,
    rules: { treats: false, ghostsFloat: false, countOff: true },
    look: flagPart,
    sky: ['#86b8e6', '#14284e'],
    text: "Here comes Old Glory, flying high, and the marchers behind her count off as they pass, one to nine. Take a pair of the next number, of any suit, and it counts off, for 10 points 🥁: after the nine, they start again at one. A pair of another number, or of none, leaves the count where it was, and a number with none of its tiles left is passed over.",
    twist: 'Count off, one to nine 🥁: a pair of the next number, of any suit, scores 10 points and moves the count on, back to one after the nine. Other pairs leave it where it was, and a number with no tiles left is passed over.',
  },
  {
    name: 'The third chapter',
    title: 'The marching band',
    layout: BAND,
    rules: { treats: false, ghostsFloat: false, march: true },
    look: bandPart,
    sky: ['#82b4e4', '#13274c'],
    text: "Here comes the marching band, the big bass drum booming, left, right! The band steps off on the left: take a pair with both its tiles on the board's left half, and it's a step in step, for 5 points 🥾, and the band steps next on the right; then on the left again. A pair from the other side, or with a tile on each, leaves the band waiting on the same foot.",
    twist: "Left, right 🥾: a pair with both its tiles on the board's left half is a step in step, 5 points, and the band steps next on the right, then the left again. A pair from the other side, or with a tile on each, leaves it waiting.",
  },
  {
    name: 'The fourth chapter',
    title: 'The Liberty Bell',
    layout: BELL,
    rules: { treats: false, ghostsFloat: false, crack: { every: 3, lip: 16, crown: 2 } },
    look: bellPart,
    sky: ['#7eb0e0', '#12264a'],
    text: "Here comes the Liberty Bell on its float, the bell that rang for the Declaration of Independence. Its famous crack creeps up from the lip, a tile every three matches: take the tile at its tip, in a pair, and you drill the crack to a stop, as the bell's founders did, for 20 points 🔔. Let it climb past the crown and the bell's cracked through. Either way, a new crack starts at the lip.",
    twist: "The crack 🔔 creeps up from the bell's lip a tile every three matches: take the tile at its tip, in a pair, to drill it to a stop, for 20 points. Past the crown, the bell's cracked through. Either way, a new crack starts at the lip.",
  },
  {
    name: 'The fifth chapter',
    title: 'The fire engine',
    layout: ENGINE,
    rules: { treats: false, ghostsFloat: false, roll: { start: 3, every: 3 } },
    look: enginePart,
    sky: ['#7aace0', '#112447'],
    text: "Here comes the fire engine, its ladder up, rolling in from the left, cab first! Every three matches another column of it rolls in behind, until it's all here 🚒. A column still to come isn't on the board yet, so a tile at the back edge is free with nothing beside it, until the next column rolls in and hems it in. With no pair left to take, the next column rolls in at once.",
    twist: "The fire engine 🚒 rolls in from the left, a column every three matches, or at once when there's no pair left to take. Until the next column rolls in, a tile at the back edge is free with nothing beside it.",
  },
  {
    name: 'The sixth chapter',
    title: 'Lady Liberty',
    layout: LIBERTY,
    rules: { treats: false, ghostsFloat: false, chains: 8 },
    look: libertyPart,
    sky: ['#76a8dc', '#102245'],
    text: "Here comes Lady Liberty on her float, her torch raised high and a broken chain at her feet! Eight tiles start in chains ⛓️, and a tile in chains can't be taken, free or not. Take another pair of its kind, and its chain breaks, for 20 points 🔓: the tile's set free, to be taken in its turn, with the last tile of its kind.",
    twist: "Eight tiles start in chains ⛓️, and a tile in chains can't be taken, free or not. Take another pair of its kind, and its chain breaks, for 20 points: it's set free, to go with the last tile of its kind.",
  },
  {
    name: 'The seventh chapter',
    title: 'The big balloon',
    layout: BALLOON,
    rules: { treats: false, ghostsFloat: false, ropes: true },
    look: hatPart,
    sky: ['#72a4d8', '#0f2043'],
    text: "Here comes the big balloon, Uncle Sam's top hat, floating high over the parade, its four handlers holding it down by its ropes 🪢. Take a handler's tile, and that rope's let go. The balloon's own tile is the very top of the hat 🎈: take it while a rope still holds the balloon, and you've brought it down, for 50 points. Let the last rope go first, and it floats away.",
    twist: "Four handlers hold the balloon down by its ropes 🪢; taking a handler's tile lets that rope go. Take the top of the hat 🎈 while a rope still holds it, for 50 points. Let the last rope go first, and it floats away.",
  },
  {
    name: 'The eighth chapter',
    title: 'The fireworks',
    layout: FIREWORKS,
    rules: { treats: false, ghostsFloat: false, turn: 1 / 2 },
    words: 'fireworks',
    look: fireworksPart,
    sky: ['#2c3a75', '#d98a6a'],
    text: "The parade's gone by, and the whole town's out along the river, waiting for the fireworks. Halfway through, night falls, the fireworks begin, and every tile turns over to the night's side. Hold the moon, or Space, to see it coming, and before then, take pairs that match on both sides. A tile left without a partner is a dud 🧨, a firecracker that fizzled: duds match each other, and stay where they were left.",
    twist: 'At nightfall, halfway through, the fireworks begin and every tile turns over: hold the moon 🌙, or Space, to peek, and take pairs that match on both sides. Tiles left without a partner are duds 🧨, which match each other.',
  },
];

// The chapter of Independence Day a board is for, if it is one of its
// boards: played freely, by its address (#play/fifedrum), a chapter's
// board plays by that chapter's rules.
export const independenceOf = (layout) => INDEPENDENCE.find((d) => d.layout === layout);
