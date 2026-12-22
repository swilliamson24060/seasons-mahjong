import { test, check, equal } from './run.js';
import { HOURS, gameOptions } from '../js/night.js';
import { dayOptions } from '../js/thanksgiving.js';
import { Game } from '../js/engine/game.js';
import { POINTS, par, scoreOf, mostOf } from '../js/score.js';
import { Leaderboard, SEASONS, BOARDS, CLOSED_BOARDS, NIGHT, NAME, boardOf, boardsOf, dayBoard, weekBoard, isDayBoard, nameProblem, tidy } from '../js/leaderboard.js';

const rot13 = (s) => s.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 97 + 13) % 26) + 97));

test('a name may be in any language, 16 letters at most, and nothing rude', () => {
  for (const name of ['Sam', 'Zoë', 'Mary-Kate', "Jo O'Neil", 'R2D2', 'Ángel', '小明', 'Cassandra', 'Glass Bass', 'x'.repeat(16)]) {
    equal(nameProblem(name), '', name);
  }
  for (const name of ['', 'x'.repeat(17), '<b>Sam</b>', '-Sam', 'Sam!', `Sir ${rot13('nff')}`, rot13('s h p x')]) {
    check(nameProblem(name), `"${name}" should not do`);
  }
  equal(tidy('  Sam   the  Brave '), 'Sam the Brave', 'tidied');
});

// Each board of a season, as the game deals it: the hours of the night by
// the night's rules, a holiday's days by theirs, and the turtle as it is.
const dealt = (season, b, k, seed = 1) => {
  const options = season === 'halloween' ? gameOptions(k) : b.day ? dayOptions(b.day) : {};
  return new Game(b.day ? b.day.layout : b.layout, { seed, ...options });
};
const fastest = ([tiles, p, most]) => most + POINTS.second * (p - tiles / 2);

test("every board of every holiday has a leaderboard, and so does the turtle; each holiday has an overall, Groundhog Day a day's and a week's", () => {
  const sizes = Object.fromEntries(Object.entries(SEASONS).map(([season, s]) => [season, s.boards.length]));
  equal(JSON.stringify(sizes), JSON.stringify({ halloween: 13, thanksgiving: 8, christmas: 12, 'new-year': 11, valentines: 8, spring: 8, showers: 8, summer: 8, independence: 8, labor: 8, fall: 8, groundhog: 0, turtle: 1 }), "each season's boards");
  equal(new Set(BOARDS).size, BOARDS.length, 'different boards');
  equal(BOARDS.length, 101 + 11, 'every board but the board of the day, and every overall but the week');
  equal(boardOf(6), 'midnight-2', 'the midnight board, of the second drawing');
  equal(NIGHT, 'night-2', "the night's board");
  equal(SEASONS.christmas.boards[2].id, 'christmas-3', 'the third day of Christmas');
  equal(SEASONS.christmas.overall, 'christmas', "Christmas's overall");
  equal(SEASONS.turtle.boards[0].id, 'turtle-upright', "the turtle's board, by its name from when there were two");
  equal(SEASONS.turtle.overall, null, 'the turtle has no overall');
  equal(CLOSED_BOARDS.join(), [...[NIGHT, ...SEASONS.halloween.boards.map((b) => b.id)].map((b) => b.replace(/-2$/, '')), 'turtle-classic'].join(), "the boards closed: the night's first drawing's, and the classic turtle's");
  check(!CLOSED_BOARDS.some((b) => BOARDS.includes(b)), 'a closed board still in the game');
  equal(dayBoard('2027-02-02'), 'groundhog-2027-02-02', "Groundhog Day's board, on Groundhog Day");
  equal(weekBoard('2027-01-31'), 'groundhog-week-2027-01-31', 'its week, from the Sunday');
  check(isDayBoard(dayBoard('2027-02-02')) && !isDayBoard(weekBoard('2027-01-31')) && !BOARDS.some(isDayBoard), 'a day is not a week, nor any other board');
});

test("a season's leaderboard lists its boards in their order, by the names on its card, and its overall last; Groundhog Day's, the week's days so far, and the week", () => {
  const listed = (season, day = '2027-02-02') => boardsOf(season, day);
  for (const [season, s] of Object.entries(SEASONS)) {
    const rows = listed(season);
    equal(new Set(rows.map((r) => r.name)).size, rows.length, `${season}: a name for each board`);
    check(rows.every((r) => r.about.endsWith('.')), `${season}: a line on each board`);
    if (!s.overall) continue;
    equal(rows.map((r) => r.where).join(), [...s.boards.map((b) => b.id), s.overall].join(), `${season}'s boards, and its overall`);
    equal(rows.map((r) => r.name).join(), [...s.boards.map((b) => b.day.name), 'Overall'].join(), `${season}'s names`);
  }
  equal(JSON.stringify(listed('christmas')[2]), JSON.stringify({ where: 'christmas-3', name: 'The third day', about: 'The third day: Three French hens.' }), 'the third day of Christmas');
  equal(listed('halloween').at(-1).about, "The whole night: each player's best at every hour, added up.", "the night's overall");
  equal(JSON.stringify(listed('turtle').map((r) => [r.where, r.name])), '[["turtle-upright","The turtle"]]', 'the turtle, on its own');

  // A Tuesday: the days to come have no board yet.
  const tuesday = listed('groundhog');
  equal(tuesday.map((r) => r.name).join(), 'Sunday,Monday,Tuesday,The week', 'the week so far');
  equal(tuesday.map((r) => r.where).join(), [...['2027-01-31', '2027-02-01', '2027-02-02'].map(dayBoard), weekBoard('2027-01-31')].join(), 'their boards');
  equal(tuesday[2].about, "Tuesday, February 2: the day's board, the same for everyone.", 'the day');
  equal(tuesday[3].about, "The week from Sunday, January 31: each player's best each day, added up.", 'the week');
  equal(listed('groundhog', '2027-01-31').map((r) => r.name).join(), 'Sunday,The week', 'on a Sunday');
  equal(listed('groundhog', '2027-02-06').length, 8, 'on a Saturday, all seven days and the week');
});

test('firestore.rules knows every board as the game does: its tiles, its par, and the most it can score; and every overall; a closed board takes no more scores', async () => {
  const rules = await (await fetch('firestore.rules')).text();
  const body = rules.slice(rules.indexOf('function boardsOf(season)'), rules.indexOf('function groundhogBoard()'));
  const listed = {};
  for (const [, season, block] of body.matchAll(/season == '([\w-]+)' \? \{([^}]*)\}/g)) {
    listed[season] = Object.fromEntries([...block.matchAll(/'([\w-]+)': \[(\d+), (\d+), (\d+)\]/g)].map(([, b, ...n]) => [b, n.map(Number)]));
  }
  const overalls = Object.fromEntries([...rules.slice(rules.indexOf('function overalls()')).matchAll(/'([\w-]+)': \['([\w-]*)', (\d+), (\d+)\]/g)].map(([, season, b, n, most]) => [season, [b, Number(n), Number(most)]]));
  let boards = 0;
  for (const [season, s] of Object.entries(SEASONS)) {
    if (season === 'groundhog') continue;
    equal(Object.keys(listed[season] || {}).join(), s.boards.map((b) => b.id).join(), `${season}'s boards in firestore.rules`);
    let all = 0;
    s.boards.forEach((b, k) => {
      const g = dealt(season, b, k);
      const n = [g.tableCount, par(g), mostOf(g)];
      equal(String(listed[season][b.id]), String(n), `${b.id} in firestore.rules`);
      equal(mostOf(dealt(season, b, k, 2)), n[2], `${b.id}: the most it can score, the same on another deal`);
      all += fastest(n);
      boards++;
    });
    if (s.overall) equal(String(overalls[season]), String([s.overall, s.boards.length, all]), `${season}'s overall in firestore.rules`);
    else check(!(season in overalls), `${season} has an overall`);
  }
  const g = new Game(SEASONS.groundhog.day.layout, { seed: 1, ...dayOptions(SEASONS.groundhog.day) });
  const day = [g.tableCount, par(g), mostOf(g)];
  equal(rules.match(/function groundhogBoard\(\) \{\s*return \[([\d, ]+)\];/)[1], day.join(', '), "Groundhog Day's board in firestore.rules");
  equal(String(overalls.groundhog), String(['', 7, 7 * fastest(day)]), "Groundhog Day's week in firestore.rules");
  for (const b of CLOSED_BOARDS) check(!rules.includes(`'${b}'`), `${b}, closed, still takes scores`);
  equal(rules.match(/name\.matches\("([^"]+)"\)/)[1].replace(/\\\\/g, '\\'), NAME.source, 'the rule for names');
  return `${boards} boards and Groundhog Day's, ${Object.keys(overalls).length} overalls; a night of ${overalls.halloween[2].toLocaleString()} at most`;
});

test('no way of playing a board scores more than the most it can, its speed aside', () => {
  let n = 0;
  let close = 0;
  const seasons = Object.entries(SEASONS).filter(([season]) => season !== 'groundhog');
  const all = [...seasons.flatMap(([season, s]) => s.boards.map((b, k) => [season, b, k])), ['groundhog', { day: SEASONS.groundhog.day }, 0]];
  for (const [season, b, k] of all) {
    const most = mostOf(dealt(season, b, k));
    for (const how of ['hints', 'random']) {
      const g = dealt(season, b, k, 3);
      let r = 7;
      for (let m = 0; g.left && m < 200; m++) {
        const pairs = g.pairs();
        if (!pairs.length) break;
        r = (r * 1103515245 + 12345) % 2147483648;
        g.match(...(how === 'hints' ? g.suggest() : pairs[r % pairs.length]));
      }
      const score = scoreOf(g, Infinity).total;
      check(score <= most, `${b.id || season} played by the ${how}: ${score}, more than ${most}`);
      if (score === most) close++;
      n++;
    }
  }
  return `${n} boards played, ${close} to the most they can score`;
});

// A stand-in for Firebase's REST APIs: it answers as they do, and keeps
// every request for the test to look at. Its rules refuse every score on the
// boards in `refuses`, the night's to begin with.
function fakeFirebase() {
  const calls = [];
  const refuses = new Set([NIGHT]);
  let tokens = 0;
  const fetch = async (url, { headers, body }) => {
    const call = { url, headers, body: headers['Content-Type'] === 'application/json' ? JSON.parse(body) : body };
    calls.push(call);
    const json = (status, answer) => ({ ok: status === 200, status, json: async () => answer });
    if (url.includes('accounts:signUp')) return json(200, { idToken: `token${++tokens}`, refreshToken: 'refresh1', expiresIn: '3600', localId: 'me' });
    if (url.includes('securetoken')) return json(200, { id_token: `token${++tokens}`, refresh_token: 'refresh2', expires_in: '3600', user_id: 'me' });
    if (url.endsWith(':batchWrite')) return json(403, { error: { status: 'PERMISSION_DENIED' } }); // as Firestore answers players
    if (url.endsWith(':commit')) {
      const [w] = call.body.writes;
      const refused = w.update && refuses.has(w.update.name.split('/boards/')[1].split('/')[0]);
      return json(refused ? 403 : 200, refused ? { error: { status: 'PERMISSION_DENIED' } } : { writeResults: [{}] });
    }
    if (url.endsWith(':runQuery')) {
      const doc = (id, name, score) => ({ document: { name: `projects/p/databases/(default)/documents/boards/${boardOf(0)}/scores/${id}`, fields: { name: { stringValue: name }, score: { integerValue: String(score) } } } });
      return json(200, [doc('ann', 'Ann', 1200), doc('me', 'Sam', 900), { readTime: 'now' }]);
    }
    if (url.endsWith(':runAggregationQuery')) return json(200, [{ result: { aggregateFields: { n: { integerValue: '4' } } } }]);
    return json(404, { error: { message: 'no such thing' } });
  };
  const kept = new Map();
  const store = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) };
  return { calls, refuses, fetch, store };
}

test('the leaderboard signs in once, writes only as the player, and reads the boards', async () => {
  const fake = fakeFirebase();
  const board = new Leaderboard({ apiKey: 'key', projectId: 'p' }, fake);
  check(board.on && board.me === null, 'on, and no one yet');
  const entries = [
    { board: boardOf(0), season: 'halloween', name: 'Sam', score: 900, seconds: 300 },
    { board: NIGHT, season: 'halloween', name: 'Sam', score: 900, boards: 1 },
  ];
  equal((await board.post(entries)).map((e) => e.board).join(), boardOf(0), 'one up, and one refused');
  equal(board.me, 'me', 'signed in');
  const [signUp, ...writes] = fake.calls;
  check(signUp.url.includes('accounts:signUp?key=key'), 'signed up anonymously');
  check(writes.length === 2 && writes.every((c) => c.url.endsWith(':commit') && c.body.writes.length === 1), 'a commit for each entry');
  equal(writes[0].headers.Authorization, 'Bearer token1', 'written as the player');
  const [hour, night] = writes.map((c) => c.body.writes[0]);
  equal(hour.update.name, `projects/p/databases/(default)/documents/boards/${boardOf(0)}/scores/me`, "the player's own entry");
  equal(hour.update.fields.score.integerValue, '900', 'the score');
  equal(Object.keys(hour.update.fields).sort().join(), 'board,name,score,season,seconds', "a board's entry: the player's name, the season, the board, the score, and its seconds");
  equal(`${hour.update.fields.season.stringValue} ${hour.update.fields.board.stringValue}`, `halloween ${boardOf(0)}`, 'the season and the board');
  equal(hour.updateTransforms[0].fieldPath, 'at', "stamped with the server's time");
  equal(Object.keys(night.update.fields).sort().join(), 'boards,name,score,season', "an overall: the name, the season, the score, and the boards added up");

  await board.post(entries);
  equal(fake.calls.filter((c) => c.url.includes('signUp')).length, 1, 'signed in only once');

  const top = await board.top(boardOf(0));
  equal(JSON.stringify(top[0]), JSON.stringify({ id: 'ann', name: 'Ann', score: 1200 }), 'the first place');
  const query = fake.calls.at(-1);
  check(query.url.endsWith(`/documents/boards/${boardOf(0)}:runQuery`), 'the board asked');
  equal(query.headers.Authorization, undefined, 'read by anyone');
  equal(query.body.structuredQuery.orderBy[0].direction, 'DESCENDING', 'highest first');
  equal(query.body.structuredQuery.limit, 10, 'ten of them');
  await board.top(boardOf(0), 1);
  equal(fake.calls.at(-1).body.structuredQuery.limit, 1, 'or the best alone');
  equal(await board.rank(boardOf(0), 1000), 5, 'four higher');

  const again = new Leaderboard({ apiKey: 'key', projectId: 'p' }, fake);
  equal(again.me, 'me', 'the same player on the next visit');
  const before = fake.calls.length;
  await again.leave([dayBoard('2027-02-02'), weekBoard('2027-01-31')]);
  const leaving = fake.calls.slice(before);
  const renewals = leaving.filter((c) => c.url.includes('securetoken'));
  check(renewals.length === 1 && renewals[0].body.includes('refresh_token=refresh1'), 'the sign-in renewed once for all the writes, not made again');
  const gone = leaving.filter((c) => c.body.writes && c.body.writes[0].delete.endsWith('/scores/me')).map((c) => c.body.writes[0].delete.split('/boards/')[1].split('/')[0]);
  equal(gone.sort().join(), [...BOARDS, ...CLOSED_BOARDS, dayBoard('2027-02-02'), weekBoard('2027-01-31')].sort().join(), "taken off every board, the closed ones, and Groundhog Day's they were on");
});

test("a score the rules refuse isn't up: it goes again on the player's next visit, and on this one only if it is better or under another name", async () => {
  const fake = fakeFirebase();
  const board = new Leaderboard({ apiKey: 'key', projectId: 'p' }, fake);
  const best = { board: NIGHT, season: 'halloween', name: 'Sam', score: 900, boards: 1 };
  const post = async (on, entry) => {
    const before = fake.calls.filter((c) => c.url.endsWith(':commit')).length;
    const up = await on.post([entry]);
    return `${fake.calls.filter((c) => c.url.endsWith(':commit')).length - before} sent, ${up.length} up`;
  };
  equal(await post(board, best), '1 sent, 0 up', 'refused');
  equal(JSON.stringify(board.refused), JSON.stringify({ [NIGHT]: { name: 'Sam', score: 900 } }), 'known to be refused');
  equal(await post(board, best), '0 sent, 0 up', 'the same again');
  equal(await post(board, { ...best, name: 'Pat' }), '1 sent, 0 up', 'under another name');
  equal(await post(board, { ...best, score: 950 }), '1 sent, 0 up', 'a better one');
  fake.refuses.clear(); // the new rules are published
  equal(await post(board, { ...best, score: 950 }), '0 sent, 0 up', 'the same again, on this visit');
  const next = new Leaderboard({ apiKey: 'key', projectId: 'p' }, fake);
  equal(await post(next, { ...best, score: 950 }), '1 sent, 1 up', 'on the next visit');
  equal(Object.keys(next.refused).length, 0, 'none refused there');
  equal(await post(board, { ...best, score: 990 }), '1 sent, 1 up', 'a better one, on this visit');
  equal(Object.keys(board.refused).length, 0, 'no longer refused');

  fake.refuses.add(NIGHT);
  await board.post([best]);
  await board.leave();
  equal(Object.keys(board.refused).length, 0, 'forgotten on leaving the leaderboard');
});

test('with no Firebase project there is no leaderboard', () => {
  equal(new Leaderboard({ apiKey: '', projectId: '' }).on, false, 'off');
});
