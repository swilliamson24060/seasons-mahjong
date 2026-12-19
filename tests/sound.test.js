import { test, check, equal } from './run.js';
import { Sound, RIVER, LAST_LINE, GATHER, TWELVE_DAYS, verse, AULD, CHORUS, LAST_TOAST, SPRING, WINTER, LIEBESTRAUM, SECOND_TIME, DREAM_LINE, DREAM_HARMONY, PRELUDE, PRELUDE_LEFT, SECOND_PHRASE, RAINDROP, GYMNOPEDIE, GYMNOPEDIE_LEFT, SPRING_SONG, SPRING_SONG_LEFT, THEME_AGAIN, BARCAROLLE, BARCAROLLE_LEFT, BARCAROLLE_FROM, TRIO, TRIO_LEFT, SECOND_HALF, LAST_PHRASE, RAILROAD, LAST_LEG, OCTOBER, OCTOBER_LEFT, RUN_UP } from '../js/ui/sound.js';
import { THEMES } from '../js/themes.js';

// A Sound playing into an offline context, `seconds` long, for Thanksgiving
// or another holiday: what it plays is rendered, to be measured as numbers.
async function render(set, seconds, play) {
  const ctx = new OfflineAudioContext(1, Math.ceil(48000 * seconds), 48000);
  ctx.resume = async () => {}; // nothing to resume before rendering
  const s = new Sound();
  s.muted = false;
  s.use(set);
  s.start(ctx);
  play(s);
  return (await ctx.startRendering()).getChannelData(0);
}

const peakOf = (data) => data.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

// The pitch of a note, by where it best matches itself a period on, near
// the period expected, a little after its start.
function pitchOf(data, rate, expected) {
  const from = Math.floor(rate * 0.05);
  const span = Math.floor(rate * 0.25);
  const corr = (lag) => {
    let s = 0;
    for (let i = from; i < from + span; i++) s += data[i] * data[i + lag];
    return s;
  };
  let lag = 0;
  let best = -Infinity;
  for (let l = Math.floor(rate / (expected * 1.15)); l <= Math.ceil((rate * 1.15) / expected); l++) {
    const c = corr(l);
    if (c > best) [best, lag] = [c, l];
  }
  const [a, c] = [corr(lag - 1), corr(lag + 1)];
  return rate / (lag + (a - c) / (2 * (a - 2 * best + c)));
}

test("Thanksgiving's song is its tune as written: fourteen bars of 6/8, its last line from the second Over the river", () => {
  const eighths = (list) => list.reduce((n, [, e]) => n + e, 0);
  equal(RIVER.length, 58, 'notes');
  equal(eighths(RIVER), 14 * 6, 'eighths');
  equal(eighths(RIVER.slice(0, LAST_LINE)), 8 * 6, 'eighths before the last line');
  equal(RIVER.slice(LAST_LINE, LAST_LINE + 10).join(' '), RIVER.slice(0, 10).join(' '), 'the last line beginning as the first does');
  equal(RIVER.at(-1)[0], 60, 'ending on middle C, its keynote');
});

test("We Gather Together's four voices keep time together, sixteen bars of 3/4 from an upbeat, and end on D major", () => {
  for (const [k, voice] of GATHER.entries()) equal(voice.reduce((n, [, b]) => n + b, 0), 16 * 3, `voice ${k + 1}'s beats, the last bar a beat short for the upbeat`);
  check(GATHER.every((voice) => [2, 6, 9].includes(voice.at(-1)[0] % 12)), 'the last chord not D major');
  equal(GATHER[3].at(-1)[0] % 12, 2, 'the bass ending on D');
});

test("each holiday's music goes with its tiles, every holiday having its own, and the turtle its own, and Halloween's for any tiles without", () => {
  const s = new Sound();
  for (const set of [...THEMES.map(({ id }) => id), 'turtle']) {
    s.use(set);
    equal(s.set, set, set);
  }
  s.use('seasons');
  equal(s.set, 'halloween', 'tiles with no music of their own');
});

test("Chopin's Raindrop keeps time: eight bars of 4/4, the theme and the theme again, the A flat falling through it, ending on D flat", () => {
  const beats = (notes) => notes.reduce((n, [, b]) => n + b, 0);
  check(Math.abs(beats(PRELUDE) - 8 * 4) < 1e-9, `${beats(PRELUDE)} beats, not eight bars`);
  check(Math.abs(beats(PRELUDE.slice(0, SECOND_PHRASE)) - 4 * 4) < 1e-9, 'the theme again not from the fifth bar');
  equal(PRELUDE.slice(0, 10).join(' '), PRELUDE.slice(SECOND_PHRASE, SECOND_PHRASE + 10).join(' '), 'the theme the second time opening as the first does');
  equal(PRELUDE_LEFT.length, 8, "the left hand's bars");
  check(PRELUDE_LEFT.flat().every(([eighth]) => eighth >= 0 && eighth < 8), 'a note of the left hand outside its bar');
  const drops = PRELUDE_LEFT.flat().filter(([, notes]) => notes.includes(RAINDROP)).length;
  check(drops >= 24, `the A flat falling only ${drops} times`);
  equal(RAINDROP % 12, 8, 'the raindrop an A flat');
  equal(PRELUDE.at(-1)[0] % 12, 1, 'ending on D flat');
  check(PRELUDE.every(([note]) => [1, 3, 5, 6, 8, 10, 0, 2].includes(note % 12)), "a note outside D flat's scale, but for the run's D");
});

test("Mendelssohn's Spring Song keeps time: fifteen bars of 2/4, the theme to its half close on E and the theme again to its close on A", () => {
  const beats = (notes) => notes.reduce((n, [, b]) => n + b, 0);
  equal(beats(SPRING_SONG), 15 * 2, 'beats: fifteen bars');
  equal(beats(SPRING_SONG.slice(0, THEME_AGAIN)), 8 * 2, 'the theme again not from the ninth bar');
  equal(SPRING_SONG.slice(0, 10).join(' '), SPRING_SONG.slice(THEME_AGAIN, THEME_AGAIN + 10).join(' '), 'the theme the second time opening as the first does');
  equal(SPRING_SONG.slice(0, 8).map(([note]) => note).join(' '), '73 74 75 76 81 76 74 73', 'the opening: C sharp, running up through D and D sharp to E, the leap to A, and down through E and D to C sharp');
  equal(SPRING_SONG[THEME_AGAIN - 1][0] % 12, 4, 'the theme coming to its half close on E');
  const outside = [...new Set(SPRING_SONG.map(([note]) => note).filter((note) => ![9, 11, 1, 2, 4, 6, 8].includes(note % 12)))].sort((a, b) => a - b);
  equal(outside.join(' '), '70 72 75', "the notes outside A major's scale: the runs' A sharp, B sharp and D sharp");
  equal(SPRING_SONG.at(-1)[0] % 12, 9, 'ending on A');
  equal(SPRING_SONG_LEFT.length, 15, "the left hand's bars");
  check(SPRING_SONG_LEFT.every(([, chord]) => chord.length >= 3), 'a bar without its chord');
  equal(SPRING_SONG_LEFT.map(([bass]) => 'C C# D D# E F F# G G# A A# B'.split(' ')[bass % 12]).join(' '), 'A C# D B G# A F# E A C# D A# B E A', 'the bass, bar by bar');
});

test("Offenbach's Barcarolle keeps time: two bars rocking on D, then sixteen of the tune in 6/8, the first phrase twice to its close on F sharp and the second, in thirds, twice to its close on A", () => {
  const eighths = (notes) => notes.reduce((n, [, e]) => n + e, 0);
  equal(BARCAROLLE_FROM, 3, 'the bar the tune begins in');
  equal(eighths(BARCAROLLE), 16 * 6, 'eighths: sixteen bars');
  equal(BARCAROLLE_LEFT.length, 18, "the left hand's bars, the two rocking on D among them");
  equal(BARCAROLLE.slice(0, 9).map(([note]) => note).join(' '), '66 67 67 66 66 64 67 67 66', 'the opening: F sharp, G, G, F sharp, and F sharp, E, G, G, F sharp');
  let bar = 0;
  const starts = [];
  for (let k = 0, e = 0; k < BARCAROLLE.length; e += BARCAROLLE[k++][1]) if (e === bar * 6) starts[bar++] = k;
  equal(starts.length, 16, 'the tune starting each of its bars on a note');
  const phrase = (from, to) => BARCAROLLE.slice(starts[from - BARCAROLLE_FROM], to < 18 ? starts[to + 1 - BARCAROLLE_FROM] : undefined).join(' ');
  equal(phrase(3, 6).split(' ').slice(0, 14).join(' '), phrase(7, 10).split(' ').slice(0, 14).join(' '), 'the first phrase the second time opening as the first does');
  equal(phrase(11, 14), phrase(15, 18), 'the second phrase twice');
  equal(BARCAROLLE[starts[10 - BARCAROLLE_FROM]].join(), '66,6', 'the first phrase closing on F sharp');
  equal(BARCAROLLE.at(-1).join(), '69,6', 'the second closing on A');
  check(BARCAROLLE.every(([note]) => [2, 4, 6, 7, 9, 11, 1].includes(note % 12)), "a note outside D major's scale");
  equal(BARCAROLLE_LEFT.map(([bass]) => 'C C# D D# E F F# G G# A A# B'.split(' ')[bass % 12]).join(' '), 'D D D D D D D D D D D A A D D A A D', 'the bass, bar by bar: D, and A under the second phrase');
  check(BARCAROLLE_LEFT.every(([, chord]) => chord.length >= 2), 'a bar without its chord');
});

test("the beach season's music is all heard, and none too loud", async () => {
  const sounds = {
    'a match': [2, (s) => s.match()],
    'a chapter cleared': [11, (s) => s.win()],
    'the beach season seen through, at sunset': [24, (s) => s.win({ day: 7, last: true })],
    'the waves washing in, for a shuffle': [2, (s) => s.shuffle()],
    "a seagull's cry, for a hint": [1.2, (s) => s.hint()],
    "an ice cream van's chime, for a treat": [2, (s) => s.treat()],
    'a wave washing a sandcastle away, with no pairs left': [2.6, (s) => s.stuck()],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('summer', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${Math.min(...peaks).toFixed(2)} to ${Math.max(...peaks).toFixed(2)}`;
});

test("Sousa's trio keeps time: an upbeat and thirty-two bars of 2/2, its second half opening as its first does, to its close on A flat", () => {
  const quarters = (notes) => notes.reduce((n, [, q]) => n + q, 0);
  equal(quarters(TRIO), 2 + 32 * 4, 'quarters: an upbeat of a half note and thirty-two bars');
  equal(TRIO_LEFT.length, 32, "the left hand's bars");
  check(TRIO_LEFT.every((bar) => bar.length === 4), "a bar of the left hand that isn't four quarters");
  equal(TRIO.slice(0, 8).map(([note]) => note).join(' '), '75 75 73 72 72 71 72 72', 'the opening: the upbeat on E flat, then E flat, D flat, C, and C, B, C, C');
  equal(quarters(TRIO.slice(0, SECOND_HALF)), 2 + 15 * 4 + 2, "the second half not taken up on the sixteenth bar's third beat");
  equal(quarters(TRIO.slice(0, LAST_PHRASE)), 2 + 23 * 4 + 2, "the last phrase not taken up on the twenty-fourth bar's third beat");
  equal(TRIO.slice(SECOND_HALF, SECOND_HALF + 13).join(' '), TRIO.slice(0, 13).join(' '), 'the second half opening as the first does');
  equal(TRIO[LAST_PHRASE].join(), '68,2', 'the last phrase taken up on A flat');
  const notes = TRIO.filter(([note]) => note);
  equal(notes.at(-1)[0] % 12, 8, 'ending on A flat');
  check(TRIO_LEFT.at(-1)[0].every((note) => [8, 0, 3].includes(note % 12)), "the tune's last note not over A flat's chord");
  const outside = [...new Set(notes.flatMap(([note, , under = []]) => [note, ...under]).filter((note) => ![8, 10, 0, 1, 3, 5, 7].includes(note % 12)))].sort((a, b) => a - b);
  equal(outside.join(' '), '69 71', "the notes outside A flat major's scale: its A natural, and its B natural, or C flat");
  equal(TRIO_LEFT.map((bar) => 'C Db D Eb E F Gb G Ab A Bb B'.split(' ')[Math.min(...[].concat(bar[0])) % 12]).join(' '), 'Ab Ab Ab Ab Ab Ab Bb Bb Bb Bb Bb Bb Ab Db Eb G Ab Ab Ab Ab G G F F E E Eb C C Ab G Ab', 'the bass, bar by bar, its F flat as E');
});

test('the calliope plays in tune, as near as a steam whistle comes: each whistle a little out its own way, but none by more than 15 cents', async () => {
  const rate = 48000;
  const cents = [];
  for (const midi of [56, 63, 68, 72, 75, 80]) {
    const expected = 440 * 2 ** ((midi - 69) / 12);
    const data = await render('independence', 0.6, (s) => s.calliope(midi, 0, 0.5, 0.1, s.master));
    const off = 1200 * Math.log2(pitchOf(data.subarray(rate * 0.05), rate, expected) / expected);
    cents.push(off);
    check(Math.abs(off) < 15, `${midi}: ${off.toFixed(1)} cents out`);
  }
  return `${cents.map((c) => c.toFixed(1)).join(', ')} cents`;
});

test("Independence Day's music is all heard, and none too loud", async () => {
  const sounds = {
    'a match': [1, (s) => s.match()],
    "a match on the tune's chord": [1, (s) => {
      s.next = 30;
      s.match();
    }],
    'a chapter cleared': [10, (s) => s.win()],
    'the parade seen through': [18.5, (s) => s.win({ day: 7, last: true })],
    'a string of firecrackers, for a shuffle': [1.4, (s) => s.shuffle()],
    "the drum major's whistle, for a hint": [0.8, (s) => s.hint()],
    'a slice of watermelon, for a treat': [1.6, (s) => s.treat()],
    'a dud, with no pairs left': [2.2, (s) => s.stuck()],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('independence', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${Math.min(...peaks).toFixed(2)} to ${Math.max(...peaks).toFixed(2)}`;
});

test("Independence Day's count, march, crack, fire engine, chains, big balloon and fireworks are heard, and not too loud: a pair counted off, the nine, a full count, a step in step on each foot, the crack starting, creeping, drilled and cracking the bell through, a column of the fire engine rolling in, and the last, its bell ringing, a chain breaking, and the last, a bugle call, a rope let go, the balloon brought down and floating away, and night falling as the fireworks begin", async () => {
  const sounds = {
    'a pair counted off': [0.6, (s) => s.countOff(3)],
    'the nine, a full count': [2.2, (s) => s.countOff(9)],
    'a step on the left, the bass drum': [1, (s) => s.step('left')],
    'a step on the right, the sousaphone': [1, (s) => s.step('right')],
    'a crack starting at the lip': [0.4, (s) => s.crackStarts()],
    'a crack creeping up': [0.5, (s) => s.crackCreeps()],
    'a crack drilled, and the bell ringing clear': [4, (s) => s.crackDrilled()],
    'the bell cracked through': [1.2, (s) => s.crackThrough()],
    'a column of the fire engine rolling in': [0.8, (s) => s.rollIn()],
    'the whole fire engine here, its bell ringing': [2.5, (s) => s.rollIn(true)],
    'a chain breaking': [1, (s) => s.chainBreaks()],
    'every chain broken, a bugle call': [2.2, (s) => s.chainBreaks(true)],
    'a rope let go': [0.6, (s) => s.ropeLet()],
    'a rope let go, the balloon down': [0.6, (s) => s.ropeLet(true)],
    'the balloon brought down': [1.4, (s) => s.hatDown()],
    'the balloon floating away': [3.2, (s) => s.hatFlies()],
    'night falling, the fireworks beginning': [3.4, (s) => s.nightfall()],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('halloween', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${peaks.map((p) => p.toFixed(2)).join(', ')}`;
});

test("I've Been Working on the Railroad keeps time: sixteen bars of 4/4, the same bar opening its first two lines, its last line from the thirteenth bar, through the German sixth to its close on G, the voices under the tune throughout", () => {
  const quarters = (notes) => notes.reduce((n, [, q]) => n + q, 0);
  equal(quarters(RAILROAD), 16 * 4, 'quarters: sixteen bars');
  const starts = [];
  for (let k = 0, q = 0; k < RAILROAD.length; q += RAILROAD[k++][1]) if (q === starts.length * 4) starts.push(k);
  equal(starts.length, 16, 'the tune starting each of its bars on a note or a rest, none tied over');
  equal(RAILROAD.slice(0, 6).map(([note]) => note).join(' '), '67 62 67 62 67 69', 'the opening: G, D, G, D, G, A');
  equal(RAILROAD.slice(starts[4], starts[5]).join(' '), RAILROAD.slice(0, starts[1]).join(' '), 'the second line opening as the first does');
  equal(LAST_LEG, starts[12], 'the last line not from the thirteenth bar');
  equal(RAILROAD[LAST_LEG].join(), '64,1.5,60,55,48', "the last line taken up on E over C's chord");
  equal(RAILROAD[starts[13] + 1].join(), '67,2,61,58,51', 'the German sixth, E flat, G, B flat and C sharp, not before the close');
  const notes = RAILROAD.filter(([note]) => note);
  equal(notes.at(-1)[0], 67, 'ending on G');
  check(notes.at(-1)[2].every((note) => [7, 11, 2].includes(note % 12)), "the tune's last note not over G's chord");
  check(RAILROAD.every(([note, , under = []]) => !note || (under.length >= 2 && under.every((n) => n < note))), 'a note of the tune without the voices under it');
  const outside = [...new Set(RAILROAD.flatMap(([note, , under = []]) => [note, ...under]).filter((note) => note && ![7, 9, 11, 0, 2, 4, 6].includes(note % 12)))].sort((a, b) => a - b);
  equal(outside.join(' '), '51 53 58 61 63 68', "the notes outside G major's scale: the German sixth's E flat and B flat, the F under the tune's G sharp, A's C sharp, and B's D sharp");
  equal(starts.map((k) => 'C C# D D# E F F# G G# A A# B'.split(' ')[Math.min(...RAILROAD[k][2]) % 12]).join(' '), 'G G C G G G A D D G C B C D D G', "the bass, bar by bar, the baritones' G where the basses wait");
});

test('the harmonica plays in tune, a bent note sliding down into it', async () => {
  const rate = 48000;
  const cents = [];
  for (const [midi, bend] of [[55, 0], [62, 0], [67, 0], [71, 0], [72, 0], [64, 2], [68, 1]]) {
    const expected = 440 * 2 ** ((midi - 69) / 12);
    const data = await render('labor', 0.7, (s) => s.harmonica(midi, 0, 0.6, 0.1, s.master, { draw: Boolean(bend), bend }));
    const off = 1200 * Math.log2(pitchOf(data.subarray(rate * 0.05), rate, expected) / expected);
    cents.push(off);
    check(Math.abs(off) < 5, `${midi}${bend ? ', bent' : ''}: ${off.toFixed(1)} cents out`);
  }
  return `${cents.map((c) => c.toFixed(1)).join(', ')} cents`;
});

test("Labor Day's music is all heard, and none too loud", async () => {
  const bent = RAILROAD.slice(0, RAILROAD.findIndex(([note]) => note === 68)).filter(([note]) => note).length;
  const sounds = {
    'a match': [1, (s) => s.match()],
    'a match on the bent G sharp': [1, (s) => {
      s.next = bent;
      s.match();
    }],
    'an hour cleared': [8, (s) => s.win()],
    'the day seen through': [30.5, (s) => s.win({ day: 7, last: true })],
    'the next shift punching in, for a shuffle': [1.8, (s) => s.shuffle()],
    "a hammer's two taps, for a hint": [0.6, (s) => s.hint()],
    "the toolbox's latches snapping open, for a treat": [1.6, (s) => s.treat()],
    'the machines winding down, with no pairs left': [2.4, (s) => s.stuck()],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('labor', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${Math.min(...peaks).toFixed(2)} to ${Math.max(...peaks).toFixed(2)}`;
});

test("Tchaikovsky's October keeps time: eight bars of 4/4 and the close, tied over into the second, sixth and eighth; its first phrase sighing down from F to a half close on A, its second running up to its high A twice and falling by half steps from D to A, to the close on D over D minor's chord, the left hand under it all the way", () => {
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  const onsets = [];
  let q = 0;
  for (const [, quarters] of OCTOBER) {
    onsets.push(q);
    q += quarters;
  }
  check(near(q, 8 * 4 + 2), `${q} quarters, not eight bars and the close held two`);
  const tied = [...Array(9).keys()].filter((bar) => !onsets.some((at) => near(at, bar * 4))).map((bar) => bar + 1);
  equal(tied.join(' '), '2 6 8', 'the bars beginning on a note tied over from the bar before');
  const notes = OCTOBER.filter(([note]) => note).map(([note]) => note);
  const from = (k, n) => OCTOBER.slice(k).filter(([note]) => note).slice(0, n).map(([note]) => note).join(' ');
  equal(notes.slice(0, 2).join(' '), '77 76', 'the opening sigh, F down to E');
  check(near(onsets[RUN_UP], 16), 'the second phrase not from the fifth bar');
  equal(OCTOBER[RUN_UP - 1][0], 73, 'the first phrase coming to rest on C sharp');
  check(OCTOBER_LEFT[3].at(-1)[1].every((note) => [9, 1, 4].includes(note % 12)), "the half close not over A's chord");
  equal(from(RUN_UP, 6), '69 71 73 74 76 81', 'the run up: A, B, C sharp, D and E to the high A');
  const highA = OCTOBER.findIndex(([note]) => note === 81);
  equal(from(highA + 1, 6), from(RUN_UP, 6), 'the run up again');
  const fall = OCTOBER.findIndex((_, k) => OCTOBER.slice(k, k + 6).map(([note]) => note).join(' ') === '74 73 72 71 70 69');
  check(fall >= 0 && onsets[fall + 1] > 28 && onsets[fall + 1] < 32, 'the tune not falling by half steps from D to A in the eighth bar');
  equal(OCTOBER.at(-1).join(), '62,2', 'the close on D, held');
  equal(OCTOBER_LEFT.at(-1)[0][1].map((note) => note % 12).sort((a, b) => a - b).join(), '2,5,9', "the close not over D minor's chord");
  const graced = OCTOBER.filter(([, , graces]) => graces).map(([note, , graces]) => [...graces, note].join(' '));
  equal(graced.join(', '), '74 76 74, 64 65 64', 'the grace notes, a turn about D in the seventh bar and about E in the eighth');
  const all = [...OCTOBER.flatMap(([note, , graces = []]) => [note, ...graces]), ...OCTOBER_LEFT.flat().flatMap(([, chord]) => chord)].filter(Boolean);
  const outside = [...new Set(all.map((note) => note % 12).filter((pc) => ![2, 4, 5, 7, 9, 10, 0].includes(pc)))].sort((a, b) => a - b);
  equal(outside.map((pc) => 'C C# D D# E F F# G G# A A# B'.split(' ')[pc]).join(' '), 'C# F# G# B', "the notes outside D minor's scale: its leading note, C sharp; F sharp, in D's seventh; G sharp, leading up to A; and B, on the way up to C sharp");
  equal(OCTOBER_LEFT.length, 9, "the left hand's bars");
  check(OCTOBER_LEFT.every((bar) => bar.every(([beat, chord, held]) => beat >= 0 && beat + held <= 4 && chord.length)), 'a strike of the left hand outside its bar');
  let alone = 0;
  OCTOBER.forEach(([note], k) => {
    if (!note) return;
    const under = OCTOBER_LEFT.flatMap((bar, b) => bar.filter(([beat, , held]) => b * 4 + beat < onsets[k] + 1e-6 && onsets[k] < b * 4 + beat + held - 1e-6).flatMap(([, chord]) => chord));
    if (!under.length) alone++;
    check(under.every((n) => n < note), `the left hand above the tune's ${note}, at ${onsets[k].toFixed(2)}`);
  });
  equal(alone, 3, 'the notes of the tune with the left hand resting under them: G sharp and A in the second bar, and the B flat played again in the third');
});

test('the cello plays in tune, from its open C string up', async () => {
  const rate = 48000;
  const cents = [];
  for (const midi of [36, 50, 57, 62, 69]) {
    const expected = 440 * 2 ** ((midi - 69) / 12);
    const data = await render('fall', 0.7, (s) => s.cello(midi, 0, 0.6, 0.1, s.master));
    const off = 1200 * Math.log2(pitchOf(data, rate, expected) / expected);
    cents.push(off);
    check(Math.abs(off) < 5, `${midi}: ${off.toFixed(1)} cents out`);
  }
  return `${cents.map((c) => c.toFixed(1)).join(', ')} cents`;
});

test("the Start of Fall's music is all heard, and none too loud", async () => {
  const graced = OCTOBER.slice(0, OCTOBER.findIndex(([, , graces]) => graces)).filter(([note]) => note).length;
  const sounds = {
    'a match': [1.2, (s) => s.match()],
    'a match on a note with its grace notes': [1.3, (s) => {
      s.next = graced;
      s.match();
    }],
    'a board cleared': [19, (s) => s.win()],
    'the Fall seen through': [34, (s) => s.win({ day: 7, last: true })],
    'the apple cart upset, for a shuffle': [1.9, (s) => s.shuffle()],
    "an owl's hoot, for a hint": [0.9, (s) => s.hint()],
    'the barn door rolled open, for a treat': [2.9, (s) => s.treat()],
    'the crows cawing, with no pairs left': [2.3, (s) => s.stuck()],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('fall', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${peaks.map((p) => p.toFixed(2)).join(', ')}`;
});

test("Labor Day's safe jobs are heard, and not too loud: a hazard taken on the hard hat, two raps on it and the all-clear, and the last of them dealt with, the brass", async () => {
  const sounds = {
    'a safe job': [0.9, (s) => s.safeJob()],
    'every hazard dealt with, the brass': [2.2, (s) => s.safeJob(true)],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('halloween', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${peaks.map((p) => p.toFixed(2)).join(', ')}`;
});

test("Labor Day's nails are heard, and not too loud: on the hammer, a nail hit on the head, ringing, with every nail hit the brass, and a glancing blow bending one, a dull clank", async () => {
  const sounds = {
    'a nail hit on the head': [0.9, (s) => s.nailHit()],
    'every nail hit, the brass': [2.1, (s) => s.nailHit(true)],
    'a glancing blow bending a nail': [0.6, (s) => s.nailBent()],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('halloween', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${peaks.map((p) => p.toFixed(2)).join(', ')}`;
});

test("Labor Day's sandwiches are heard, and not too loud: on the lunch pail, a sandwich made, the bread pressed down on the lettuce's crunch and a ding for lunch, and with the pail's own made, the brass", async () => {
  const sounds = {
    'a sandwich made': [0.9, (s) => s.sandwich()],
    "the pail's own sandwiches made, the brass": [2.0, (s) => s.sandwich(true)],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('halloween', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${peaks.map((p) => p.toFixed(2)).join(', ')}`;
});

test("Labor Day's furrows are heard, and not too loud: on the tractor, a furrow started, the plow biting into the soil; plowed on, the engine pulling and the soil turning over, with a bell; and at four pairs, the horn", async () => {
  const sounds = {
    'a furrow started': [0.6, (s) => s.furrow(1)],
    'a furrow plowed on': [1.0, (s) => s.furrow(2)],
    'a furrow four pairs long, the horn': [1.2, (s) => s.furrow(4)],
    'a furrow seven pairs long': [1.0, (s) => s.furrow(7)],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('halloween', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${peaks.map((p) => p.toFixed(2)).join(', ')}`;
});

test("Labor Day's gears are heard, and not too loud: meshed, their teeth engaging with a clunk and a ratchet of clicks as they turn; and stuck, a jarring grind stopping dead", async () => {
  const sounds = {
    'the gears meshed, turning a notch': [0.8, (s) => s.mesh('turned')],
    'the gears meshed, and stuck': [0.8, (s) => s.mesh('stuck')],
    'the gears meshed, with nothing to turn': [0.5, (s) => s.mesh('meshed')],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('halloween', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${peaks.map((p) => p.toFixed(2)).join(', ')}`;
});

test("Labor Day's locomotive is heard, and not too loud: a pair under steam, the engine's chuff; a stoking, the shovel and the fire roaring up, with the whistle when it brings the steam just to full, and a puff up the stack when some coal goes over; and the steam run out, a sigh", async () => {
  const sounds = {
    'a pair under steam': [0.3, (s) => s.steam('chuff')],
    'the fire stoked': [1, (s) => s.steam('stoke')],
    'the fire stoked just to full': [1.4, (s) => s.steam('full')],
    'the fire stoked over full': [1, (s) => s.steam('lost')],
    'the steam run out': [1.1, (s) => s.steam('out')],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('halloween', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  const silent = peakOf(await render('halloween', 0.3, (s) => s.steam(null)));
  check(silent === 0, `a pair with the fire out and no coal heard, at ${silent.toFixed(3)}`);
  return `peaks ${peaks.map((p) => p.toFixed(2)).join(', ')}`;
});

test("the Start of Fall's apple picking is heard, and not too loud: a pair weighed in, two apples into the basket and the scale's spring; a peck, the scale's bell rung twice; and a spill, the apples tumbling out of the basket and rolling away", async () => {
  const sounds = {
    'a pair weighed in': [0.4, (s) => s.weigh('weigh')],
    'a peck weighed in': [1.2, (s) => s.weigh('peck')],
    'the basket spilled': [1, (s) => s.weigh('spill')],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('halloween', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${peaks.map((p) => p.toFixed(2)).join(', ')}`;
});

test("the Start of Fall's county fair is heard, and not too loud: dusk, the switch thrown, the power humming up, the bulbs popping on round the wheel and the band organ's chord; and a ride in lights, the organ's two bright notes, three for a pair of cars", async () => {
  const sounds = {
    'dusk falling': [2, (s) => s.dusk()],
    'a ride in lights': [0.8, (s) => s.ride(1)],
    'a pair of cars': [0.9, (s) => s.ride(2)],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('halloween', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${peaks.map((p) => p.toFixed(2)).join(', ')}`;
});

test("the Start of Fall's corn maze is heard, and not too loud: a step along the way, two footsteps on the straw and the corn rustling; the middle reached, a hand bell rung there; and a wrong turn, footsteps stopping short and the corn closing in", async () => {
  const sounds = {
    'a step along the way': [0.8, (s) => s.walk('step')],
    'the middle reached': [2.6, (s) => s.walk('found')],
    'a wrong turn': [1.1, (s) => s.walk('wrong')],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('halloween', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${peaks.map((p) => p.toFixed(2)).join(', ')}`;
});

test("the Start of Fall's scarecrow is heard, and not too loud: a crow landing, a caw and its wings settling; the crows scattered, his sleeves flapping, wings clattering off and caws, and bells after a whole flock; and the crows that ate their fill flying off, slow caws and wings beating away", async () => {
  const sounds = {
    'a crow landing': [0.6, (s) => s.crows('land')],
    'the crows scattered': [1.1, (s) => s.crows('scatter')],
    'a whole flock scattered': [2.4, (s) => s.crows('whole')],
    'the crows eating their fill': [1.5, (s) => s.crows('fed')],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('halloween', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${peaks.map((p) => p.toFixed(2)).join(', ')}`;
});

test("the Start of Fall's flying south is heard, and not too loud: the goose next in line readied, a bright honk; the lead handed over smoothly, two geese honking back and forth and their wings beating together; and the lead changing raggedly, a lone honk and wings out of step", async () => {
  const sounds = {
    'the goose next in line readied': [0.5, (s) => s.lead('ready')],
    'the lead handed over smoothly': [1.1, (s) => s.lead('smooth')],
    'the lead changing raggedly': [1, (s) => s.lead('ragged')],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('halloween', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${peaks.map((p) => p.toFixed(2)).join(', ')}`;
});

test("the Start of Fall's harvest moon is heard, and not too loud: a pair brought in by moonlight, a soft peal of three bells; and the moon moving a row, an owl hooting in the night", async () => {
  const sounds = {
    'a pair brought in': [1.4, (s) => s.moonlight()],
    'the moon moving': [1.6, (s) => s.owl()],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('halloween', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${peaks.map((p) => p.toFixed(2)).join(', ')}`;
});

test("Labor Day's quitting time is heard, and not too loud: the factory's whistle blowing the end of the shift, one long blast of steam, three notes together, and the steam let go after it", async () => {
  const peak = peakOf(await render('halloween', 3, (s) => s.quittingTime()));
  check(peak > 0.02, `the whistle: too quiet, at ${peak.toFixed(3)}`);
  check(peak < 0.95, `the whistle: too loud, at ${peak.toFixed(2)}`);
  return `peak ${peak.toFixed(2)}`;
});

test("the Start of Fall's leaves turning is heard, and not too loud: a breeze rising through the maple's crown and dying away, its leaves rustling, and a few notes falling as the first gold leaves drift down", async () => {
  const peak = peakOf(await render('halloween', 3.5, (s) => s.mapleTurns()));
  check(peak > 0.02, `the maple turning: too quiet, at ${peak.toFixed(3)}`);
  check(peak < 0.95, `the maple turning: too loud, at ${peak.toFixed(2)}`);
  return `peak ${peak.toFixed(2)}`;
});

test("Satie's first Gymnopédie keeps time: four bars of chords, then the tune's two phrases, twenty-one bars of 3/4, a bass and a chord to each", () => {
  const beats = (notes) => notes.reduce((n, [, b]) => n + b, 0);
  equal(beats(GYMNOPEDIE), 21 * 3, 'beats: twenty-one bars');
  equal(GYMNOPEDIE_LEFT.length, 21, "the left hand's bars");
  equal(GYMNOPEDIE[0].join(), '0,12', 'four bars of chords before the tune');
  const tune = GYMNOPEDIE.filter(([note]) => note).map(([note]) => note);
  equal(tune.slice(0, 10).join(' '), '78 81 79 78 73 71 73 74 69 66', 'the first phrase, F sharp, A, G, F sharp, C sharp, B, C sharp, D, A, and the long F sharp');
  equal(tune.slice(10, 19).join(' '), tune.slice(0, 9).join(' '), 'the second phrase opening as the first does');
  equal(GYMNOPEDIE.at(-1).join(), '64,9', 'the second phrase coming to rest on E');
  check(GYMNOPEDIE_LEFT.slice(0, 16).every(([bass], k) => bass === (k % 2 ? 38 : 43)), 'the bass not rocking between G and D');
  check(GYMNOPEDIE_LEFT.every(([, chord]) => chord.length >= 2), 'a bar without its chord');
});

test("the turtle's music is all heard, and none too loud", async () => {
  const sounds = {
    'a match': [2.4, (s) => s.match()],
    'a board cleared': [16, (s) => s.win()],
    'the pond stirred, for a shuffle': [1, (s) => s.shuffle()],
    "a frog's croak, for a hint": [0.6, (s) => s.hint()],
    'a koi leaping, for a treat': [2.4, (s) => s.treat()],
    'the turtle tucking into his shell, with no pairs left': [0.8, (s) => s.stuck()],
    'dusk on the pond': [3.6, (s) => s.dusk()],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('turtle', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${Math.min(...peaks).toFixed(2)} to ${Math.max(...peaks).toFixed(2)}`;
});

test("April Showers' music is all heard, and none too loud", async () => {
  const sounds = {
    'a match': [2.4, (s) => s.match()],
    'a chapter cleared': [16, (s) => s.win({ day: 0 })],
    'the season seen through': [27, (s) => s.win({ day: 7, last: true })],
    'a spring shower, for a shuffle': [1.2, (s) => s.shuffle()],
    'a raindrop on the window, for a hint': [1, (s) => s.hint()],
    'a rainbow, for a treat': [2.4, (s) => s.treat()],
    'thunder far off, with no pairs left': [2.8, (s) => s.stuck()],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('showers', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${Math.min(...peaks).toFixed(2)} to ${Math.max(...peaks).toFixed(2)}`;
});

test("the Start of Spring's music is all heard, and none too loud", async () => {
  const sounds = {
    'a match': [2.4, (s) => s.match()],
    'a chapter cleared': [13, (s) => s.win({ day: 0 })],
    'the season seen through': [23, (s) => s.win({ day: 7, last: true })],
    'a March gust, for a shuffle': [1.6, (s) => s.shuffle()],
    "a robin's chirp, for a hint": [0.8, (s) => s.hint()],
    "a kite's string, for a treat": [2.6, (s) => s.treat()],
    "the lion's roar, with no pairs left": [2, (s) => s.stuck()],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('spring', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${Math.min(...peaks).toFixed(2)} to ${Math.max(...peaks).toFixed(2)}`;
});

test("Liszt's Liebestraum keeps time: an upbeat and twelve bars of 6/4, its harmony a chord to each half bar, ending on A flat", () => {
  const beats = (notes) => notes.reduce((n, [, b]) => n + b, 0);
  equal(beats(LIEBESTRAUM), 1 + 12 * 6, 'beats: an upbeat and twelve bars');
  equal(DREAM_HARMONY.length, 12 * 2, 'chords, one to each half bar');
  check(DREAM_HARMONY.every(([, ripple]) => ripple.length === 5), "a chord not rippling through its half bar, an eighth a note after the bass's");
  equal(beats(LIEBESTRAUM.slice(0, SECOND_TIME)), 6 * 6, "the second time's upbeat on the sixth bar's last beat");
  equal(beats(LIEBESTRAUM.slice(0, DREAM_LINE)), 1 + 8 * 6, 'the last line from the ninth bar');
  equal(LIEBESTRAUM.slice(1, 9).join(' '), LIEBESTRAUM.slice(SECOND_TIME + 1, SECOND_TIME + 9).join(' '), 'the second time opening as the first does');
  equal(Math.max(...LIEBESTRAUM.map(([note]) => note)), 77, 'the high F the second time rises to');
  equal(LIEBESTRAUM.at(-1).join(), '68,6', 'ending on A flat, held');
  const [bass, ripple] = DREAM_HARMONY.at(-1);
  check([bass, ...ripple].every((note) => [8, 0, 3].includes(note % 12)), 'the last chord not A flat major');
  equal(bass % 12, 8, 'the bass ending on A flat');
});

test('the harp plays in tune', async () => {
  let worst = 0;
  for (const midi of [44, 56, 68, 72, 77]) {
    const data = await render('valentines', 0.5, (s) => s.harp(midi, 0));
    const expected = 440 * 2 ** ((midi - 69) / 12);
    const cents = 1200 * Math.log2(pitchOf(data, 48000, expected) / expected);
    worst = Math.max(worst, Math.abs(cents));
    check(Math.abs(cents) < 8, `note ${midi} out by ${cents.toFixed(1)} cents`);
  }
  return `within ${worst.toFixed(1)} cents`;
});

test("Valentine's sounds are all heard, and none too loud", async () => {
  const sounds = {
    'a match': [2, (s) => s.match()],
    'a chapter cleared': [17, (s) => s.win({ day: 0 })],
    'the question popped and answered': [26, (s) => s.win({ day: 7, last: true })],
    'a shuffle': [1, (s) => s.shuffle()],
    'a hint': [1.6, (s) => s.hint()],
    'a treat': [2, (s) => s.treat()],
    'no pairs left': [2.2, (s) => s.stuck()],
    "Cupid's arrow": [2, (s) => s.arrow()],
    'love at first sight': [2.4, (s) => s.love()],
    'a heart broken': [2.2, (s) => s.heartbreak()],
    'half a sweet nothing': [1.6, (s) => s.halfSaid()],
    'a sweet nothing said': [2.4, (s) => s.sweetNothing()],
    'a sweet nothing unsaid': [2.2, (s) => s.unsaid()],
    'a rose opening': [2, (s) => s.bloom()],
    'a rose for the bouquet': [2.4, (s) => s.gathered()],
    'a bud snipped': [2.6, (s) => s.snip()],
    'a rose wilting': [2.4, (s) => s.wilt()],
    'a candlelit pair': [2.4, (s) => s.candlelit()],
    'the candles burning down': [2.4, (s) => s.flicker()],
    'the candles guttering out': [2.8, (s) => s.gutter()],
    'a bite of chocolate': [1.2, (s) => s.bite()],
    'a chocolate savoured': [2.6, (s) => s.savoured()],
    'a chocolate just eaten': [2, (s) => s.justEaten()],
    'an XOXO': [3, (s) => s.xoxo()],
    'the question popped': [3.6, (s) => s.question()],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('valentines', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${Math.min(...peaks).toFixed(2)} to ${Math.max(...peaks).toFixed(2)}`;
});

test("Vivaldi's Spring and Winter keep time, their voices together, Spring ending on E major and Winter on F minor", () => {
  const beats = (voice) => voice.reduce((n, [, b]) => n + b, 0);
  for (const [k, voice] of SPRING.entries()) equal(beats(voice), 25.5, `Spring's voice ${k + 1}'s beats`);
  for (const [k, voice] of WINTER.entries()) equal(beats(voice), 24, `Winter's voice ${k + 1}'s beats`);
  equal(SPRING[0].filter(([note]) => note).length, 50, "Spring's tune, a note for each match");
  equal(`${SPRING[0].at(-1)[0]} ${SPRING[2].at(-1)[0]}`, '76 40', 'Spring ending on E, over a low E');
  check(WINTER.every((voice) => [5, 8, 0].includes(voice.at(-1)[0] % 12)), "Winter's last notes not F minor's");
});

test('the harpsichord plays in tune', async () => {
  let worst = 0;
  for (const midi of [52, 64, 76, 83]) {
    const data = await render('groundhog', 0.5, (s) => s.harpsichord(midi, 0));
    const expected = 440 * 2 ** ((midi - 69) / 12);
    const cents = 1200 * Math.log2(pitchOf(data, 48000, expected) / expected);
    worst = Math.max(worst, Math.abs(cents));
    check(Math.abs(cents) < 8, `note ${midi} out by ${cents.toFixed(1)} cents`);
  }
  return `within ${worst.toFixed(1)} cents`;
});

test("Groundhog Day's sounds are all heard, and none too loud", async () => {
  const sounds = {
    'a match': [1.6, (s) => s.match()],
    'an early spring': [16, (s) => s.win({ day: 0, last: true, spring: true })],
    'six more weeks of winter': [15, (s) => s.win({ day: 0, last: true })],
    'a shuffle': [1, (s) => s.shuffle()],
    'a hint': [0.8, (s) => s.hint()],
    'a treat': [2, (s) => s.treat()],
    'no pairs left': [1.2, (s) => s.stuck()],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('groundhog', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${Math.min(...peaks).toFixed(2)} to ${Math.max(...peaks).toFixed(2)}`;
});

test('Auld Lang Syne keeps time: an upbeat and sixteen bars of 4/4, verse and chorus, its last line and its chorus from where they begin', () => {
  const beats = (notes) => notes.reduce((n, [, b]) => n + b, 0);
  equal(AULD.length, 56, 'notes');
  equal(beats(AULD), 1 + 15 * 4 + 3, 'beats: an upbeat, and the last bar a beat short for it');
  equal(beats(AULD.slice(0, CHORUS + 1)) % 4, 1, 'the chorus coming in on the last beat of a bar');
  equal(beats(AULD.slice(0, LAST_TOAST + 1)) % 4, 1, 'its last line too');
  equal(beats(AULD.slice(LAST_TOAST)), 16, "the last line's beats");
  equal(AULD.slice(CHORUS + 1, CHORUS + 5).join(' '), AULD.slice(LAST_TOAST + 1, LAST_TOAST + 5).join(' '), "the chorus and its last line opening alike, as the song's lines do");
  equal(AULD.at(-1).join(), '65,3', 'ending on F, its keynote, held');
});

test("New Year's sounds are all heard, and none too loud", async () => {
  const sounds = {
    'a match': [2.5, (s) => s.match()],
    'a cleared board': [13, (s) => s.win({ day: 3 })],
    "New Year's Day cleared, the countdown seen through": [25, (s) => s.win({ day: 10, last: true })],
    'midnight': [6.5, (s) => s.newYear()],
    'a shuffle': [1, (s) => s.shuffle()],
    'a hint': [1.2, (s) => s.hint()],
    'a treat': [1.6, (s) => s.treat()],
    'no pairs left': [1.2, (s) => s.stuck()],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('new-year', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${Math.min(...peaks).toFixed(2)} to ${Math.max(...peaks).toFixed(2)}`;
});

test("The Twelve Days of Christmas keeps time, each verse counting its gifts down to the partridge in a pear tree", () => {
  const beats = (phrases) => phrases.reduce((n, [notes]) => n + notes.reduce((m, [, b]) => m + b, 0), 0);
  // An upbeat, then whole bars of 4/4 and 3/4: the first verse's sixteen
  // beats, and three more for each gift a later one adds, four for the
  // turtle doves and eight for the five gold rings.
  const expected = { 1: 16, 2: 20, 3: 23, 4: 26, 5: 34, 6: 37, 12: 55 };
  for (const [day, n] of Object.entries(expected)) equal(beats(verse(Number(day))), n, `the ${day} verse's beats`);
  equal(beats(verse(9, true)), 37, "a cleared board's ninth verse, the ninth gift and then from the rings down");
  equal(TWELVE_DAYS.length, 39, "the fifth verse's notes, for the matches");
  for (let day = 1; day <= 12; day++) equal(verse(day).at(-1)[0].at(-1).join(), '65,3', `the ${day} verse ending on F, its keynote, held`);
});

test("Christmas's sounds are all heard, and none too loud", async () => {
  const sounds = {
    'a match': [2, (s) => s.match()],
    'the first day cleared': [8, (s) => s.win({ day: 0 })],
    'the sixth day cleared': [16, (s) => s.win({ day: 5 })],
    'Twelfth Night, the twelve days seen through': [28, (s) => s.win({ day: 11, last: true })],
    'a turtle cleared': [15, (s) => s.win()],
    'a shuffle': [1, (s) => s.shuffle()],
    'a hint': [1.5, (s) => s.hint()],
    'a treat': [2.5, (s) => s.treat()],
    'no pairs left': [0.6, (s) => s.stuck()],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('christmas', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${Math.min(...peaks).toFixed(2)} to ${Math.max(...peaks).toFixed(2)}`;
});

test("Thanksgiving's banjo plays in tune", async () => {
  let worst = 0;
  for (const midi of [60, 64, 67, 72, 84]) {
    const data = await render('thanksgiving', 0.5, (s) => s.banjo(midi, 0));
    const expected = 440 * 2 ** ((midi - 69) / 12);
    const cents = 1200 * Math.log2(pitchOf(data, 48000, expected) / expected);
    worst = Math.max(worst, Math.abs(cents));
    check(Math.abs(cents) < 8, `note ${midi} out by ${cents.toFixed(1)} cents`);
  }
  return `within ${worst.toFixed(1)} cents`;
});

test("Thanksgiving's sounds are all heard, and none too loud", async () => {
  const sounds = {
    'a match': [0.6, (s) => s.match()],
    'a cleared board': [9, (s) => s.win()],
    'the week seen through': [27, (s) => s.win({ day: 7, last: true })],
    'a shuffle': [1, (s) => s.shuffle()],
    'a hint': [1.5, (s) => s.hint()],
    'a treat': [2.2, (s) => s.treat()],
    'no pairs left': [0.8, (s) => s.stuck()],
    'the nap': [1.6, (s) => s.nap()],
    'waking': [1, (s) => s.wake()],
    'a touchdown': [2, (s) => s.touchdown()],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('thanksgiving', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${Math.min(...peaks).toFixed(2)} to ${Math.max(...peaks).toFixed(2)}`;
});

test("the Start of Spring is heard, and not too loud: a snowball landing and snow knocked off on the thaw, on the first robin each note of her song sung back, a new song sung, a song sung back and one broken, on the kite the wind turning and a pair catching it, on luck of the Irish a four-leaf clover showing, found and blown away, on spring cleaning a row swept clean and one cleared out of turn, on day and night an equinox pair, and March going out like a lamb", async () => {
  const sounds = {
    'a snowball landing': [0.6, (s) => s.snowball()],
    'snow knocked off': [1.6, (s) => s.knockOff()],
    'her first note sung back': [0.5, (s) => s.songNote(0)],
    'her last note sung back': [0.5, (s) => s.songNote(2)],
    'a new song': [1.8, (s) => s.robinSings()],
    'a song sung back': [2.6, (s) => s.songSungBack()],
    'a song broken': [0.5, (s) => s.tutTut()],
    'the wind turning': [1.4, (s) => s.gust()],
    'a pair catching the wind': [0.5, (s) => s.catchWind()],
    'a four-leaf clover showing': [1.2, (s) => s.cloverShows()],
    'a stroke of luck': [2.4, (s) => s.luck()],
    'a clover blown away': [0.8, (s) => s.cloverLost()],
    'a row swept clean': [1.8, (s) => s.sweep()],
    'a row cleared out of turn': [0.7, (s) => s.dust()],
    'an equinox pair': [2.4, (s) => s.equinox()],
    'March going out like a lamb': [3.6, (s) => s.lamb()],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('spring', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${Math.min(...peaks).toFixed(2)} to ${Math.max(...peaks).toFixed(2)}`;
});

test("the beach season's tide, sand crab, waves, cherry, sun, stairs, sunset and sounds are heard, and not too loud: the tide coming in a row and going out one, a crab coming out, startled home and going home on its own, a wave rolling in, the cherry saved or eaten too soon, a cool pair, tiles burning in the sun, footsteps on the lighthouse's stairs, the sun setting into the sea, and its shuffle, hint, treat and no pairs left: the waves washing in, a seagull's cry, an ice cream van's chime and a wave washing a sandcastle away", async () => {
  const peaks = [];
  const sounds = {
    'the tide coming in': [1.8, (s) => s.tideIn()],
    'the tide going out': [1.6, (s) => s.tideOut()],
    'a crab coming out': [0.8, (s) => s.crabOut()],
    'a crab startled home': [1.6, (s) => s.crabStartled()],
    'a crab going home': [0.8, (s) => s.crabHome()],
    'a wave rolling in': [2, (s) => s.waveRolls()],
    'the cherry saved': [2.4, (s) => s.cherrySaved()],
    'the cherry eaten too soon': [0.8, (s) => s.cherryLost()],
    'a cool pair': [0.6, (s) => s.coolPair()],
    'tiles burning in the sun': [1, (s) => s.sunburn()],
    "footsteps on the lighthouse's stairs": [0.8, (s) => s.stairs()],
    'the sun setting into the sea': [3.6, (s) => s.sunset()],
    'the waves washing in, for a shuffle': [2, (s) => s.washIn()],
    "a seagull's cry, for a hint": [1.2, (s) => s.gullCry()],
    "an ice cream van's chime, for a treat": [2, (s) => s.iceCreamVan()],
    'a wave washing a sandcastle away, with no pairs left': [2.6, (s) => s.washedAway()],
  };
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('halloween', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${peaks.map((p) => p.toFixed(2)).join(', ')}`;
});

test("April Showers' rain is heard, and not too loud: a raindrop landing, one caught and one dripping off the rim, splashes in the puddle, from the first to the tenth in a row, the rainbow's colours caught, the seedlings watered, blooming, picked and pulled up, the watering can filled, poured and tipped empty, a bee buzzing and making honey, and May morning, as April turns to May", async () => {
  const sounds = {
    'a raindrop landing': [0.6, (s) => s.raindrop()],
    'a raindrop caught': [1.2, (s) => s.catchDrop()],
    'a raindrop dripping off': [0.8, (s) => s.drip()],
    'a splash': [0.8, (s) => s.splash(1)],
    'a fourth splash in a row': [1, (s) => s.splash(4)],
    'a tenth splash in a row': [1, (s) => s.splash(10)],
    'red caught': [1.6, (s) => s.colour(0)],
    'violet caught': [1.6, (s) => s.colour(5)],
    'a seedling watered': [0.8, (s) => s.water()],
    'a seedling blooming': [1.8, (s) => s.blossom()],
    'a bloom picked': [2, (s) => s.picked()],
    'a seedling pulled up': [0.8, (s) => s.pulled()],
    'the can filled': [0.8, (s) => s.fill(3)],
    'the can poured': [1.6, (s) => s.sprinkle()],
    'the can tipped empty': [0.6, (s) => s.clank()],
    'the bee buzzing': [0.6, (s) => s.buzz()],
    'honey made': [1.4, (s) => s.honey()],
    'May morning': [3, (s) => s.mayDay()],
  };
  const peaks = [];
  for (const [name, [seconds, play]] of Object.entries(sounds)) {
    const peak = peakOf(await render('showers', seconds, play));
    peaks.push(peak);
    check(peak > 0.02, `${name}: too quiet, at ${peak.toFixed(3)}`);
    check(peak < 0.95, `${name}: too loud, at ${peak.toFixed(2)}`);
  }
  return `peaks ${Math.min(...peaks).toFixed(2)} to ${Math.max(...peaks).toFixed(2)}`;
});
