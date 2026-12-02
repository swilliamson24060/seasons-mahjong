import { FIFEDRUM, FLAG, BAND, BELL, ENGINE } from './engine/layouts.js';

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
// that grows as it's played (engine/rolling.js); the last, the fireworks,
// is planned to turn over halfway as night falls and the fireworks begin, a
// tile left without a partner a dud, a firecracker that fizzled. Each
// chapter is as Thanksgiving's days are (thanksgiving.js says what each
// part is for), and PLAN.md has its boards and twists. Until Independence
// Day's own tiles are drawn, its boards wear Halloween's.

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
  },
  {
    name: 'The third chapter',
    title: 'The marching band',
    layout: BAND,
    rules: { treats: false, ghostsFloat: false, march: true },
    look: bandPart,
    sky: ['#82b4e4', '#13274c'],
    text: "Here comes the marching band, the big bass drum booming, left, right! The band steps off on the left: take a pair with both its tiles on the board's left half, and it's a step in step, for 5 points 🥾, and the band steps next on the right; then on the left again. A pair from the other side, or with a tile on each, leaves the band waiting on the same foot.",
  },
  {
    name: 'The fourth chapter',
    title: 'The Liberty Bell',
    layout: BELL,
    rules: { treats: false, ghostsFloat: false, crack: { every: 3, lip: 16, crown: 2 } },
    look: bellPart,
    sky: ['#7eb0e0', '#12264a'],
    text: "Here comes the Liberty Bell on its float, the bell that rang for the Declaration of Independence. Its famous crack creeps up from the lip, a tile every three matches: take the tile at its tip, in a pair, and you drill the crack to a stop, as the bell's founders did, for 20 points 🔔. Let it climb past the crown and the bell's cracked through. Either way, a new crack starts at the lip.",
  },
  {
    name: 'The fifth chapter',
    title: 'The fire engine',
    layout: ENGINE,
    rules: { treats: false, ghostsFloat: false, roll: { start: 3, every: 3 } },
    look: enginePart,
    sky: ['#7aace0', '#112447'],
    text: "Here comes the fire engine, its ladder up, rolling in from the left, cab first! Every three matches another column of it rolls in behind, until it's all here 🚒. A column still to come isn't on the board yet, so a tile at the back edge is free with nothing beside it, until the next column rolls in and hems it in. With no pair left to take, the next column rolls in at once.",
  },
];

// The chapter of Independence Day a board is for, if it is one of its
// boards: played freely, by its address (#play/fifedrum), a chapter's
// board plays by that chapter's rules.
export const independenceOf = (layout) => INDEPENDENCE.find((d) => d.layout === layout);
