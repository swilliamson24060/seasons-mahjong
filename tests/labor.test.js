import { test, check, equal } from './run.js';
import * as layouts from '../js/engine/layouts.js';
import { TIMECLOCK } from '../js/engine/layouts.js';
import { Game } from '../js/engine/game.js';
import { dayOptions } from '../js/thanksgiving.js';
import { LABOR_DAY, laborOf, clockPart } from '../js/labor.js';
import { theme } from '../js/themes.js';

const FIRST = LABOR_DAY[0];

// Its hours, in turn, from punching in to quitting time.
const HOURS = ['9 am', '10 am', '11 am', 'Noon', '1 pm', '2 pm', '3 pm', '4 pm'];

// The tiles on a layer in a row, given in half tiles, by where each starts
// across.
const at = (L, z, y) => [...L.x.keys()].filter((i) => L.z[i] === z && L.y[i] === y).map((i) => L.x[i]).join();

// The time cards pulled up at the tops of the racks, out on their own.
const pulledUp = () => [...TIMECLOCK.x.keys()].filter((i) => clockPart(TIMECLOCK, i) === 'card-up');

test('Labor Day is told by the hour from 9 am, each hour its own board, none more than nine tiles across, and not ready until all eight are made', () => {
  for (const d of LABOR_DAY) {
    check(d.layout && d.title && d.text && d.sky, `${d.name} is not made`);
    check(d.layout.width / 2 <= 9, `${d.name}'s board is ${d.layout.width / 2} tiles across`);
  }
  equal(new Set(LABOR_DAY.map((d) => d.layout)).size, LABOR_DAY.length, 'boards, one an hour');
  check(LABOR_DAY.length <= HOURS.length, 'more hours than an eight-hour day');
  equal(LABOR_DAY.map((d) => d.name).join(', '), HOURS.slice(0, LABOR_DAY.length).join(', '), 'its hours, in turn');
  check(LABOR_DAY.length === HOURS.length || !theme('labor').ready, 'Labor Day ready before all eight of its boards are made');
  return `${LABOR_DAY.length} of 8 made`;
});

test('9 am is punching in, the gentle start: the time clock, 84 tiles on three layers, nine across, and no twist', () => {
  equal(FIRST.name, '9 am', "the first hour's name");
  equal(FIRST.title, 'Punching in', "the first hour's title");
  equal(laborOf(TIMECLOCK), FIRST, "the time clock's hour");
  check(Object.keys(layouts).includes('TIMECLOCK'), 'the time clock plays by its address, #play/timeclock');
  equal(TIMECLOCK.count, 84, 'tiles');
  equal(TIMECLOCK.width / 2, 9, 'tiles across');
  equal(TIMECLOCK.height / 2, 11, 'tiles down');
  equal(TIMECLOCK.depth, 3, 'layers');
  equal(JSON.stringify(dayOptions(FIRST)), JSON.stringify({ treats: false, ghostsFloat: false }), 'no twist');
  check(!FIRST.twist, 'the gentle start has a twist to tell');
});

test('the time clock reads as one: its case rounded at its crown and its foot, its dial raised on its head with the hands on it, the plate of its card slot, and a rack of time cards either side, the top card in each pulled up', () => {
  equal([0, 2, 8].map((y) => at(TIMECLOCK, 0, y)).join(' | '), '6,8,10 | 4,6,8,10,12 | 4,6,8,10,12', 'its crown, and its head');
  for (let y = 10; y <= 18; y += 2) equal(at(TIMECLOCK, 0, y), '0,2,4,6,8,10,12,14,16', `its case's row ${y / 2}, between the racks`);
  equal(at(TIMECLOCK, 0, 20), '4,6,8,10,12', 'its foot');
  equal([2, 4, 6].map((y) => at(TIMECLOCK, 1, y)).join(' | '), '8 | 6,8,10 | 8', 'the dial, raised on its head');
  equal(at(TIMECLOCK, 2, 4), '8', 'the hands, raised on the dial');
  equal(at(TIMECLOCK, 1, 14), '6,8,10', "the plate of its card slot, raised on its case");
  equal(at(TIMECLOCK, 1, 10), '0,16', 'a card pulled up at the top of each rack');
  const parts = {};
  for (let i = 0; i < TIMECLOCK.count; i++) {
    const p = clockPart(TIMECLOCK, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['clock-crown', 'clock-case', 'clock-foot', 'clock-bezel', 'clock-dial', 'clock-hands', 'clock-slot', 'rack', 'time-card', 'card-up'].map((p) => `${p} ${parts[p]}`).join(', '), 'clock-crown 3, clock-case 36, clock-foot 5, clock-bezel 9, clock-dial 5, clock-hands 1, clock-slot 3, rack 8, time-card 12, card-up 2', 'its parts, for its look');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), TIMECLOCK.count, 'every tile a part');
  equal(FIRST.look, clockPart, 'the time clock not tinted as its parts are');
});

test("the time clock's deals can be won in the order they were dealt, with the cards pulled up at the tops of the racks free from the start", () => {
  const options = dayOptions(FIRST);
  let free = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(TIMECLOCK, { seed, ...options });
    free += g.freeTiles().length;
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: not cleared`);
  }
  const g = new Game(TIMECLOCK, { seed: 1, ...options });
  equal(pulledUp().length, 2, 'the cards pulled up');
  for (const i of pulledUp()) check(g.isFree(i), 'a card pulled up at the top of a rack is not free at the start');
  check(FIRST.text.includes('as the cards pulled up at the tops of the racks are'), "the card doesn't tell the free-tile rule by the cards pulled up");
  return `200 deals; ${(free / 200).toFixed(0)} tiles free at the start`;
});
