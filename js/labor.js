import { TIMECLOCK } from './engine/layouts.js';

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
];

// The hour of Labor Day a board is for, if it is one of its boards: played
// freely, by its address (#play/timeclock), an hour's board plays by that
// hour's rules.
export const laborOf = (layout) => LABOR_DAY.find((d) => d.layout === layout);
