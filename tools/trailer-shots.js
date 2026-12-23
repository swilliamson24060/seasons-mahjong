// The trailer's timeline, for tools/trailer.html: a trip round the year in
// twelve scenes and ninety seconds. Each scene has its start and its end, in
// seconds; its shots of boards, cut to notes of the holiday's own tune, in
// seconds from the scene's start; and its words, beside the boards.
//
// A shot: its board, from its holiday's own list; when it's on; how many
// matches are made before it; when the rest are made, from its start; and
// for a board that turns over, after how many matches it does, sooner than
// in the game, where most wait until halfway, so that it still looks like
// what it is as it turns; and any other rule of its board's quickened, as
// the fire engine's columns are, rolling in with every match.

import * as layouts from '../js/engine/layouts.js';
import { HOURS, gameOptions } from '../js/night.js';
import { DAYS, dayOptions } from '../js/thanksgiving.js';
import { TWELVE_DAYS } from '../js/christmas.js';
import { NEW_YEAR } from '../js/newyear.js';
import { GROUNDHOG_DAY } from '../js/groundhog.js';
import { LOVE_STORY } from '../js/valentines.js';
import { SPRING } from '../js/spring.js';
import { SHOWERS } from '../js/showers.js';
import { SUMMER } from '../js/summer.js';
import { INDEPENDENCE } from '../js/independence.js';
import { LABOR_DAY } from '../js/labor.js';
import { FALL } from '../js/fall.js';

const day = (faces, d, shot) => ({ layout: d.layout, options: dayOptions(d), look: d.look || null, sky: d.sky, turnedSky: d.turnedSky, faces, seed: 2026, ...shot });
const hour = (h, shot) => ({ layout: HOURS[h].layout, options: gameOptions(h), look: null, sky: HOURS[h].sky, faces: 'halloween', ...shot });
const every = (from, gap, count) => Array.from({ length: count }, (_, k) => +(from + k * gap).toFixed(3));

const BEAT = 0.62; // Auld Lang Syne's
const count = [0, 1, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6].map((b) => (b ? +(0.1 + b * BEAT).toFixed(2) : 0)); // the 10 to the 2, faster and faster
export const MIDNIGHT = 0.1 + 9 * BEAT;
export const CHORD = 5.62; // the Toccata's last chord, as the tiles turn over
export const ROCKETS = 6.1;
export const LEAVES = 5.4;

export const SCENES = [
  { id: 'title', from: 0, to: 7 },
  {
    id: 'turtle', from: 7, to: 15, accent: '#ffe08a',
    shots: [{ layout: layouts.TURTLE, options: {}, look: null, faces: 'turtle', sky: ['#2f6650', '#0e221b'], seed: 2026, from: 0, to: 8, before: 0, at: [0.95, 2.65, 3.5, 5.2, 6.05, 6.9], close: true }],
    words: [{ text: 'Match\npairs.', from: 0.5, to: 4 }, { text: 'Clear\nthe board.', from: 4.4, to: 8 }],
  },
  {
    id: 'countdown', from: 15, to: 23, accent: '#f2c14e',
    shots: [
      ...count.slice(0, 9).map((from, k) => day('new-year', NEW_YEAR[k], { from, to: count[k + 1], before: 0, at: [] })),
      day('new-year', NEW_YEAR[9], { from: count[9], to: 8, turnAt: 5, before: 3, at: [0.7, MIDNIGHT - count[9]], flash: true, sparks: ['✨', '🎉', '✨', '🥳', '🎉', '✨'] }),
    ],
    words: [{ text: 'Count down\nto midnight', from: 0.3, to: 8 }],
  },
  {
    id: 'hearts', from: 23, to: 31, accent: '#ff9dbd',
    shots: [
      day('groundhog', GROUNDHOG_DAY, { from: 0, to: 3.85, before: 0, at: [0.9, 1.6, 2.3, 3.0] }),
      day('valentines', LOVE_STORY[1], { from: 3.85, to: 8, before: 0, at: [0.7, 1.35, 2.1, 2.9] }),
    ],
    words: [{ text: 'A new board\nevery\nGroundhog Day.', from: 0.25, to: 2.1, size: 66, accent: '#a9dcfb' }, { text: 'Every day.', from: 2.2, to: 3.85, accent: '#a9dcfb' }, { text: 'Then Cupid\ntakes aim.', from: 4.2, to: 8 }],
  },
  {
    id: 'spring', from: 31, to: 39, accent: '#c9f0a8',
    shots: [
      day('spring', SPRING[0], { from: 0, to: 2.5, before: 0, at: [0.7, 1.3, 1.9] }),
      day('spring', SPRING[7], { from: 2.5, to: 5, turnAt: 2, before: 1, at: [0.6], dawn: true }),
      day('showers', SHOWERS[3], { from: 5, to: 8, before: 0, at: every(0.9, 0.08, 25) }),
    ],
    words: [{ text: 'In like\na lion,', from: 0.3, to: 2.5 }, { text: 'out like\na lamb.', from: 2.9, to: 5 }, { text: 'Then come\nthe showers.', from: 5.3, to: 8, accent: '#d5c4ff', size: 78 }],
  },
  {
    id: 'beach', from: 39, to: 46, accent: '#ffe08a',
    shots: [
      day('summer', SUMMER[1], { from: 0, to: 2.26, before: 0, at: [0.6, 1.2, 1.75] }),
      day('summer', SUMMER[3], { from: 2.26, to: 4.42, before: 2, at: [0.5, 1.05, 1.6] }),
      day('summer', SUMMER[7], { from: 4.42, to: 7, before: 0, at: [0.6, 1.2, 1.8] }),
    ],
    words: [{ text: 'Spend a day\nat the beach', from: 0.3, to: 7, size: 80 }],
  },
  {
    id: 'parade', from: 46, to: 54, accent: '#fff3d6',
    shots: [
      day('independence', INDEPENDENCE[1], { from: 0, to: 2.1, before: 0, at: [0.6, 1.1, 1.6] }),
      day('independence', INDEPENDENCE[4], { from: 2.1, to: 5.1, before: 0, at: every(0.45, 0.42, 5), rules: { roll: { start: 3, every: 1 } } }),
      day('independence', INDEPENDENCE[7], { from: 5.1, to: 8, turnAt: 4, before: 3, at: [ROCKETS - 5.1], flash: true, sparks: ['✨', '⭐', '✨', '🎉', '✨', '⭐'] }),
    ],
    words: [{ text: 'Join\nthe parade', from: 0.3, to: 8 }],
  },
  {
    id: 'labor', from: 54, to: 62, accent: '#ffc27a',
    shots: [
      day('labor', LABOR_DAY[6], { from: 0, to: 3.6, before: 1, at: [0.9, 1.5, 2.1, 2.7], passes: true }),
      day('fall', FALL[7], { from: 3.6, to: 8, turnAt: 4, before: 2, at: [0.7, LEAVES - 3.6] }),
    ],
    words: [{ text: "Put in\na day's work.", from: 0.3, to: 3.6, size: 78 }, { text: 'Watch the\nleaves turn.', from: 4, to: 8, size: 84 }],
  },
  {
    id: 'night', from: 62, to: 70, accent: '#ff9f1c',
    shots: [
      hour(0, { from: 0, to: 1.46, before: 1, at: [0.45, 0.95], seed: 31 }),
      hour(4, { from: 1.46, to: 2.9, before: 2, at: [0.4, 0.9], seed: 32 }),
      hour(10, { from: 2.9, to: 4.74, before: 1, at: [0.45, 0.95, 1.45], seed: 33 }),
      hour(6, { from: 4.74, to: 8, turnAt: 6, before: 4, at: [0.4, CHORD - 4.74], seed: 34, moon: true, flash: true }),
    ],
    words: [{ text: 'Thirteen\nhours.', from: 0.35, to: 4.74 }, { text: 'One long\nnight.', from: CHORD + 0.35, to: 8 }],
  },
  {
    id: 'feast', from: 70, to: 78, accent: '#ffd08a',
    shots: [
      day('thanksgiving', DAYS[1], { from: 0, to: 3.4, before: 0, at: every(0.5, 0.22, 12) }),
      day('christmas', TWELVE_DAYS[4], { from: 3.4, to: 8, before: 4, at: every(0.5, 0.108, 32) }),
    ],
    words: [{ text: 'Every board\nhas its own\nshape.', from: 0.3, to: 3.4, size: 76 }, { text: 'Nearly all\nhave a twist.', from: 3.7, to: 8, size: 76, accent: '#ffb3ba' }],
  },
  { id: 'phone', from: 78, to: 84, accent: '#f4cf6b', words: [{ text: 'Phone or\ncomputer.', from: 0.3, to: 6, size: 84, top: 210 }] },
  { id: 'end', from: 84, to: 90 },
];
export const LENGTH = 90;
