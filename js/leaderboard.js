import { HOURS, DRAWING } from './night.js';
import { DAYS } from './thanksgiving.js';
import { TWELVE_DAYS } from './christmas.js';
import { NEW_YEAR } from './newyear.js';
import { LOVE_STORY } from './valentines.js';
import { SPRING } from './spring.js';
import { SHOWERS } from './showers.js';
import { SUMMER } from './summer.js';
import { INDEPENDENCE } from './independence.js';
import { LABOR_DAY } from './labor.js';
import { FALL } from './fall.js';
import { GROUNDHOG_DAY, weekOf } from './groundhog.js';
import { TURTLE } from './engine/layouts.js';
import { Firebase, value } from './firebase.js';
import { FIREBASE } from './firebase-config.js';

// The leaderboard: a board for every board of every holiday, and the
// turtle's, listing each player's best score there, and for each holiday an
// overall, where a player's bests on its boards are added up: the Long
// Night's is the whole night. Players choose a name to be listed under,
// and their bests go up as they make them. firestore.rules keeps each
// player to their own entries, which can only get better, and takes no
// score a board couldn't give.
//
// Each entry holds the player's name, the season, the board and the score,
// with the time the score took; an overall, the season, the score and how
// many boards' bests it adds up. A season is a holiday, by its id, or the
// turtle.
//
// Groundhog Day's board is a new one every day, the same deal for
// everyone, so each day has a board of its own, named by its date, and its
// overall is the week's, Sunday to Saturday, named by its Sunday.
//
// The Long Night's boards began again with its second drawing, under new
// names: 6pm-2 to 6am-2, and night-2. The first drawing's boards, 6pm to
// 6am and night, are closed to new scores, and their entries, no longer
// shown, stay until their players take them down. So is turtle-classic, the
// board of the turtle that wider screens had until there was one for every
// screen; the one there is keeps turtle-upright, its name from then.

const hourOf = (hour) => HOURS[hour].name.toLowerCase().replace(/ /g, '');

// A holiday of boards played in turn: each board by its place, from 1, and
// its overall by the holiday's id.
const run = (id, days) => ({ boards: days.map((day, i) => ({ id: `${id}-${i + 1}`, day })), overall: id });

// Every season, by its id: its boards, each { id, day }, its id on the
// leaderboard and the day it is, or for the turtle the layout; and its
// overall's id, or null.
export const SEASONS = {
  halloween: { boards: HOURS.map((day, i) => ({ id: `${hourOf(i)}-${DRAWING}`, day })), overall: `night-${DRAWING}` },
  thanksgiving: run('thanksgiving', DAYS),
  christmas: run('christmas', TWELVE_DAYS),
  'new-year': run('new-year', NEW_YEAR),
  valentines: run('valentines', LOVE_STORY),
  spring: run('spring', SPRING),
  showers: run('showers', SHOWERS),
  summer: run('summer', SUMMER),
  independence: run('independence', INDEPENDENCE),
  labor: run('labor', LABOR_DAY),
  fall: run('fall', FALL),
  groundhog: { boards: [], overall: null, day: GROUNDHOG_DAY },
  turtle: { boards: [{ id: 'turtle-upright', layout: TURTLE }], overall: null },
};

// Groundhog Day's board for a day, and its overall for the week from a
// Sunday, each by its key, as '2027-02-02'.
export const dayBoard = (key) => `groundhog-${key}`;
export const weekBoard = (sunday) => `groundhog-week-${sunday}`;
export const isDayBoard = (board) => /^groundhog-\d{4}-\d\d-\d\d$/.test(board);

// The boards of a season as its leaderboard lists them, its overall last:
// each { where, name, about }, its id, what a row calls it, and a line on
// what it is. Groundhog Day's are the days of the week so far, up to the day
// given, by its key, and the week; the turtle has the one.
export function boardsOf(season, day) {
  const s = SEASONS[season];
  if (season === 'turtle') return [{ where: s.boards[0].id, name: 'The turtle', about: "Each player's best turtle." }];
  if (season === 'groundhog') {
    const week = weekOf(day);
    const said = (key, how) => new Date(`${key}T12:00`).toLocaleDateString('en-US', { weekday: 'long', ...how });
    const date = { month: 'long', day: 'numeric' };
    return [
      ...week.filter((key) => key <= day).map((key) => ({ where: dayBoard(key), name: said(key), about: `${said(key, date)}: the day's board, the same for everyone.` })),
      { where: weekBoard(week[0]), name: 'The week', about: `The week from ${said(week[0], date)}: each player's best each day, added up.` },
    ];
  }
  const about = season === 'halloween' ? "The whole night: each player's best at every hour, added up." : "Overall: each player's best on every board, added up.";
  return [...s.boards.map((b) => ({ where: b.id, name: b.day.name, about: `${b.day.name}: ${b.day.title}.` })), { where: s.overall, name: 'Overall', about }];
}

// The Long Night's boards: an hour's, and the whole night's.
export const boardOf = (hour) => SEASONS.halloween.boards[hour].id;
export const NIGHT = SEASONS.halloween.overall;

// Every board but Groundhog Day's, which come and go with the days, and
// every overall but its weeks'.
export const BOARDS = Object.values(SEASONS).flatMap((s) => [...(s.overall ? [s.overall] : []), ...s.boards.map((b) => b.id)]);

// The boards closed to new scores: the Long Night's first drawing's, and
// the classic turtle's.
export const CLOSED_BOARDS = ['night', ...HOURS.map((h, i) => hourOf(i)), 'turtle-classic'];

// A name as the leaderboard takes it: letters and digits from any language,
// with spaces, dots, apostrophes, hyphens and underscores after the first,
// and 16 in all at most. firestore.rules holds the same rule.
export const NAME = /^[\p{L}\p{N}][\p{L}\p{N} .'_-]{0,15}$/u;

// Words no name may hold, kept in rot13 so that the source does not spell
// them out: each checked as a word, and the worst also run together. The
// list is short, and the Firebase console can take down what it misses.
const rot13 = (s) => s.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 97 + 13) % 26) + 97));
const RUDE = new Set(
  'shpx fuvg phag ovgpu qvpx pbpx chffl juber fyhg gjng jnax jnaxre cevpx onfgneq nffubyr nefr nff cvff avttre avttn snttbg snt ergneq encr encvfg anmv uvgyre cravf intvan cbea frk obbo obbof gvgf phz wvmm qvyqb xvxr fcvp puvax'
    .split(' ')
    .map(rot13),
);
const WORST = 'shpx phag avttre avttn snttbg'.split(' ').map(rot13);

function rude(name) {
  const lower = name.toLowerCase();
  const squashed = lower.replace(/[^\p{L}]/gu, '');
  return lower.split(/[^\p{L}]+/u).some((w) => RUDE.has(w)) || WORST.some((w) => squashed.includes(w));
}

// A name as typed, with its spaces tidied.
export const tidy = (name) => name.trim().replace(/\s+/g, ' ');

// What is wrong with a name, or '' if nothing.
export function nameProblem(name) {
  if (!name) return 'Your name needs a letter or two.';
  if ([...name].length > 16) return 'That name is too long: 16 letters at most.';
  if (!NAME.test(name)) return 'Letters, numbers and spaces only, please, beginning with a letter or a number.';
  if (rude(name)) return 'Please choose another name.';
  return '';
}

export class Leaderboard {
  constructor(config = FIREBASE, options = {}) {
    this.on = Boolean(config.apiKey && config.projectId);
    this.firebase = this.on ? new Firebase(config, options) : null;
    this.refused = {}; // the bests the rules refused on this visit, by board: { name, score }
  }

  // The player's id on the leaderboard, once they have posted from here.
  get me() {
    return this.firebase ? this.firebase.uid : null;
  }

  // The best on a board, highest first: [{ id, name, score }].
  top(board, n = 10) {
    return this.firebase.query(`boards/${board}/scores`, {
      orderBy: [{ field: { fieldPath: 'score' }, direction: 'DESCENDING' }],
      limit: n,
    });
  }

  // Where a score stands on a board: first, after any that are higher.
  async rank(board, score) {
    const higher = { fieldFilter: { field: { fieldPath: 'score' }, op: 'GREATER_THAN', value: value(score) } };
    return 1 + (await this.firebase.count(`boards/${board}/scores`, { where: higher }));
  }

  // Posts the player's bests, each { board, season, name, score } with
  // `seconds` for a board, which the entry names, and `boards` for an
  // overall. Answers with the ones that are up. One the rules refuse may
  // still be good, as on a board just changed, until its new rules are
  // published, so it is worth sending again, but not over and over, in case
  // they never take it: it goes on the player's next visit, or as soon as it
  // is a better score or under another name.
  async post(entries) {
    entries = entries.filter(({ board, name, score }) => {
      const no = this.refused[board];
      return !(no && no.name === name && no.score === score);
    });
    if (!entries.length) return [];
    await this.firebase.idToken(); // signed in, so that the paths can name the player
    const uid = this.me;
    const fields = ({ board, ...entry }) => ('seconds' in entry ? { name: entry.name, season: entry.season, board, score: entry.score, seconds: entry.seconds } : entry);
    const codes = await this.firebase.write(entries.map((e) => ({ path: `boards/${e.board}/scores/${uid}`, fields: fields(e) })));
    entries.forEach(({ board, name, score }, k) => {
      if (codes[k] === 0) delete this.refused[board];
      if (codes[k] === 7) this.refused[board] = { name, score };
    });
    return entries.filter((e, k) => codes[k] === 0);
  }

  // Takes the player's entries down from every board, the closed ones too,
  // and from those given, Groundhog Day's they have posted to: so many at a
  // time.
  async leave(more = []) {
    if (!this.me) return;
    const uid = this.me;
    const boards = [...new Set([...BOARDS, ...CLOSED_BOARDS, ...more])];
    for (let k = 0; k < boards.length; k += 40) {
      await this.firebase.write(boards.slice(k, k + 40).map((board) => ({ path: `boards/${board}/scores/${uid}`, remove: true })));
    }
    this.refused = {};
  }
}
