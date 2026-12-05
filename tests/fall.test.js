import { test, check, equal } from './run.js';
import * as layouts from '../js/engine/layouts.js';
import { SCHOOLBUS } from '../js/engine/layouts.js';
import { Game } from '../js/engine/game.js';
import { dayOptions } from '../js/thanksgiving.js';
import { FALL, fallOf, busPart } from '../js/fall.js';
import { theme } from '../js/themes.js';

const FIRST = FALL[0];

// Its chapters, in turn, from back to school to the leaves turning.
const CHAPTERS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'].map((n) => `The ${n} chapter`);

// The tiles on a layer in a row, given in half tiles, by where each starts
// across.
const at = (L, z, y) => [...L.x.keys()].filter((i) => L.z[i] === z && L.y[i] === y).map((i) => L.x[i]).join();

// The school bus's tiles of a part.
const partOf = (part) => [...SCHOOLBUS.x.keys()].filter((i) => busPart(SCHOOLBUS, i) === part);

test('the Start of Fall is told in chapters, each its own board, none more than nine tiles across, and not ready until all eight are made', () => {
  for (const d of FALL) {
    check(d.layout && d.title && d.text && d.sky, `${d.name} is not made`);
    check(d.layout.width / 2 <= 9, `${d.name}'s board is ${d.layout.width / 2} tiles across`);
  }
  equal(new Set(FALL.map((d) => d.layout)).size, FALL.length, 'boards, one a chapter');
  check(FALL.length <= CHAPTERS.length, 'more than eight chapters');
  equal(FALL.map((d) => d.name).join(', '), CHAPTERS.slice(0, FALL.length).join(', '), 'its chapters, in turn');
  check(FALL.length === CHAPTERS.length || !theme('fall').ready, 'the Start of Fall ready before all eight of its boards are made');
  return `${FALL.length} of 8 made`;
});

test('the first chapter is back to school, the gentle start: the school bus, 84 tiles on three layers, nine across, and no twist', () => {
  equal(FIRST.name, 'The first chapter', "the first chapter's name");
  equal(FIRST.title, 'Back to school', "the first chapter's title");
  equal(fallOf(SCHOOLBUS), FIRST, "the school bus's chapter");
  check(Object.keys(layouts).includes('SCHOOLBUS'), 'the school bus plays by its address, #play/schoolbus');
  equal(SCHOOLBUS.count, 84, 'tiles');
  equal(SCHOOLBUS.width / 2, 9, 'tiles across');
  equal(SCHOOLBUS.height / 2, 9, 'tiles down');
  equal(SCHOOLBUS.depth, 3, 'layers');
  equal(JSON.stringify(dayOptions(FIRST)), JSON.stringify({ treats: false, ghostsFloat: false }), 'no twist');
  check(!FIRST.twist, 'the gentle start has a twist to tell');
});

test('the school bus reads as one, seen from the front: the lights and the sign across its roof, its windshield, the mirrors out on their arms, the stop arm swung out at its side, its hood raised, the grille on it, and the bumper raised across its foot, over its tires', () => {
  equal([0, 2, 4, 6, 8].map((y) => at(SCHOOLBUS, 0, y)).join(' | '), '2,4,6,8,10,12,14 | 2,4,6,8,10,12,14 | 0,2,4,6,8,10,12,14,16 | 2,4,6,8,10,12,14 | 2,4,6,8,10,12,14,16', 'its roof, its windshield with the mirrors out either side, and the stop arm out at its side');
  for (let y = 10; y <= 14; y += 2) equal(at(SCHOOLBUS, 0, y), '2,4,6,8,10,12,14', `its front's row ${y / 2}`);
  equal(at(SCHOOLBUS, 0, 16), '2,4,12,14', 'its tires');
  equal([8, 10, 12, 14].map((y) => at(SCHOOLBUS, 1, y)).join(' | '), '6,8,10 | 4,6,8,10,12 | 6,8,10 | 2,4,6,8,10,12,14', 'the hood, the headlights either side of it, and the bumper, raised');
  equal([8, 10, 12].map((y) => at(SCHOOLBUS, 2, y)).join(' | '), '8 | 8 | 8', 'the grille, raised on the hood');
  const parts = {};
  for (let i = 0; i < SCHOOLBUS.count; i++) {
    const p = busPart(SCHOOLBUS, i);
    parts[p] = (parts[p] || 0) + 1;
  }
  equal(['bus-light-red', 'bus-light-amber', 'bus-sign', 'bus-glass', 'bus-post', 'bus-mirror', 'bus-stop', 'bus-body', 'bus-fender', 'bus-shadow', 'bus-tire', 'bus-hood', 'bus-headlight', 'bus-bumper', 'bus-grille'].map((p) => `${p} ${parts[p]}`).join(', '), 'bus-light-red 2, bus-light-amber 2, bus-sign 3, bus-glass 8, bus-post 2, bus-mirror 2, bus-stop 1, bus-body 28, bus-fender 4, bus-shadow 7, bus-tire 4, bus-hood 9, bus-headlight 2, bus-bumper 7, bus-grille 3', 'its parts, for its look');
  equal(Object.values(parts).reduce((a, b) => a + b, 0), SCHOOLBUS.count, 'every tile a part');
  equal(partOf('bus-stop').map((i) => `${SCHOOLBUS.x[i]},${SCHOOLBUS.y[i]}`).join(), '16,8', 'the stop arm, swung out at the side of the bus the driver sits on, at the right as it faces us');
  equal(FIRST.look, busPart, 'the school bus not tinted as its parts are');
});

test("the school bus's deals can be won in the order they were dealt, with the stop arm and the mirrors free from the start", () => {
  const options = dayOptions(FIRST);
  let free = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const g = new Game(SCHOOLBUS, { seed, ...options });
    free += g.freeTiles().length;
    for (const [a, b] of g.plan) check(g.match(a, b), `seed ${seed}: a pair of the deal's own order cannot be taken`);
    check(g.won, `seed ${seed}: not cleared`);
  }
  const g = new Game(SCHOOLBUS, { seed: 1, ...options });
  const out = [...partOf('bus-stop'), ...partOf('bus-mirror')];
  equal(out.length, 3, 'the stop arm and the mirrors');
  for (const i of out) check(g.isFree(i), `${busPart(SCHOOLBUS, i)} is not free at the start`);
  check(FIRST.text.includes("as the stop arm swung out at the bus's side is, and the mirrors out on their arms"), "the card doesn't tell the free-tile rule by the stop arm and the mirrors");
  check(free / 200 >= 26 && free / 200 <= 35, `${(free / 200).toFixed(0)} tiles free at the start, where the gentle starts have 26 to 35`);
  return `200 deals; ${(free / 200).toFixed(0)} tiles free at the start`;
});
