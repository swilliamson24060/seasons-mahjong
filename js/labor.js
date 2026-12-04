import { TIMECLOCK, HARDHAT, HAMMER } from './engine/layouts.js';

// Labor Day: a day's work, the eight-hour day the labor movement won, eight
// boards, an hour each from punching in at nine to quitting time, a trade
// at work in each, to be reached in turn as the beach season's chapters
// are. Its hours are named as the Long Night's are, a working day's where
// the Long Night's are a night's. The boards are to grow from 84 tiles to
// the full set of 144, nine across. The first, punching in, the time clock
// between its racks of time cards, is the gentle start, with no twist; and
// the last, quitting time, is to turn over halfway, as every holiday's last
// board does, as the whistle blows, a tile left without a partner kept on
// overtime. Each hour is as Thanksgiving's days are (thanksgiving.js says
// what each part is for), and PLAN.md has its boards and twists. Until
// Labor Day's own tiles are drawn, its boards wear Halloween's.

// The time clock's look, each tile's part by where it is, in half tiles:
// its oak case, rounded at its crown and its foot; the brass bezel round
// its dial, the white dial raised in it and the black hands raised on
// that; the brass plate of its card slot; and the racks either side, time
// cards standing in their pockets, a row of cards and a row of the rack's
// steel by turns, the top card in each pulled up.
export function clockPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  const [col, row] = [x / 2, y / 2];
  if (z === 2) return 'clock-hands';
  if (z === 1) return row === 5 ? 'card-up' : row === 7 ? 'clock-slot' : 'clock-dial';
  if (col <= 1 || col >= 7) return row % 2 ? 'time-card' : 'rack';
  if (row === 0) return 'clock-crown';
  if (row === 10) return 'clock-foot';
  if (row <= 3 && col >= 3 && col <= 5) return 'clock-bezel';
  return 'clock-case';
}

// The hard hat's look, each tile's part by where it is, in half tiles: its
// crown a builder's yellow, the ridge raised down its middle catching the
// light; its brim raised across the front of the crown, a deeper yellow,
// and the brim's front edge, curving under it, in its own shadow. A hazard
// keeps its part's look, and carries its sign, and caution stripes down
// both its sides (board.js).
export function hardHatPart(L, i) {
  const [y, z] = [L.y[i], L.z[i]];
  if (z === 3) return 'hat-ridge';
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
  if (y === 24) return 'hammer-cap';
  if (y >= 18) return 'hammer-grip';
  return 'hammer-handle';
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
];

// The hour of Labor Day a board is for, if it is one of its boards: played
// freely, by its address (#play/timeclock, #play/hardhat, #play/hammer), an
// hour's board plays by that hour's rules, the hard hat's hazards its own,
// and the hammer's nails.
export const laborOf = (layout) => LABOR_DAY.find((d) => d.layout === layout);
