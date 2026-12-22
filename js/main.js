import { Game } from './engine/game.js';
import * as layouts from './engine/layouts.js';
import { HOURS, gameOptions, DRAWING } from './night.js';
import { DAYS, dayOf, dayOptions } from './thanksgiving.js';
import { TWELVE_DAYS, dayOfChristmas } from './christmas.js';
import { NEW_YEAR, newYearOf } from './newyear.js';
import { GROUNDHOG_DAY, groundhogOf, dayKey, daySeed, streakOf, weekOf } from './groundhog.js';
import { LOVE_STORY, chapterOf } from './valentines.js';
import { SHOWERS, showerOf } from './showers.js';
import { SPRING, springOf } from './spring.js';
import { SUMMER, summerOf } from './summer.js';
import { INDEPENDENCE, independenceOf } from './independence.js';
import { LABOR_DAY, laborOf } from './labor.js';
import { FALL, fallOf } from './fall.js';
import { FULL, STOKE } from './engine/steam.js';
import { PECK } from './engine/weigh.js';
import { EVERY, FLOCK } from './engine/crows.js';
import { BANDS } from './engine/colours.js';
import { WINDS } from './engine/wind.js';
import { GIFTS, TURNS, wordsOf } from './words.js';
import { ballDrop } from './ui/ball.js';
import { KINDS, MATCH, GHOST } from './engine/tiles.js';
import { sprite, symbolId, faceName, kindName, FACE_SETS } from './ui/faces.js';
import { Board } from './ui/board.js';
import { legible } from './ui/daylight.js';
import { Magnifier } from './ui/magnifier.js';
import { Sound } from './ui/sound.js';
import { POINTS, par, scoreOf, coinWorth, toastWorth } from './score.js';
import { Leaderboard, SEASONS, NIGHT, boardOf, boardsOf, dayBoard, weekBoard, isDayBoard, nameProblem, tidy } from './leaderboard.js';
import { THEMES, theme, boardsFor, isOpen, openToAll, opensOn, today, short, menuList, mendSeen } from './themes.js';

const MIDNIGHT = HOURS.findIndex((h) => h.name === 'Midnight');

// The treats the board in play gives, and how its turning over is told,
// in its holiday's words (words.js).
let gifts = GIFTS.halloween;
let turnWords = TURNS.midnight;

// On New Year's 7, how close a pair came to the lucky coin, as a sign.
const HEAT = { hot: '🔥', warm: '🌡️', cold: '🧊' };

// On April Showers' rainbow, each band's colour, as a sign, red to violet.
const DOTS = ['🔴', '🟠', '🟡', '🟢', '🔵', '🟣'];

// The set of faces the board in play's tiles wear, and are named by
// (faces.js): Halloween's on the night's boards, Thanksgiving's on the
// week's, Christmas's on the twelve days', New Year's on its countdown and
// New Year's Day, Groundhog Day's on its board of the day, Valentine's on
// its love story, April Showers' on its chapters, the turtle's own on the
// turtle, and on the rest outside them, the holiday chosen's (freeFaces).
let faceSet = 'halloween';

// Every layout by the name an address can give it, for free play: #play/raven/12345.
const FREE = Object.fromEntries(Object.entries(layouts).map(([k, L]) => [k.toLowerCase(), L]));

const $ = (id) => document.getElementById(id);
const newSeed = () => Math.floor(Math.random() * 1e9);
const sound = new Sound();

let game = null;
let board = null;
let hour = -1; // the hour of the Long Night being played, or -1
let runDay = -1; // the day being played of a run of days, Thanksgiving week, Christmas's twelve or New Year's boards, or -1; with hour, both -1 for free play
let runId = null; // the run that day is of: 'thanksgiving', 'christmas', 'new-year', 'groundhog', 'valentines', 'spring', 'showers', 'summer', 'independence', 'labor' or 'fall' (RUNS)
let boardDate = null; // on Groundhog Day, the day the board in play is the board of, as its key
let moves = []; // what has been done on this board, to play it back after a reload
let elapsed = 0; // seconds played before the clock last started
let started = 0; // when the clock last started, or 0 while it is held
let nap = null; // on a board with a nap, { from, to }: the clock stops from the one match to the other
let finished = false;
let woke = 0;
let prompted = false;

// What is kept between visits: the holiday chosen last, whose look the page
// and the turtle wear, and what was on the table, the night's board, a
// run's or the one played freely, to go back to; the latest hour of the
// Long Night reached, the best time and the best score for each hour, with
// the time that score took;
// the same for Thanksgiving week, for Christmas's twelve days, for New
// Year's boards and for Valentine's chapters, by the day, and for Groundhog
// Day's board by the date,
// with how often each day's was cleared;
// the boards in play, the night's, the week's, the twelve days' and the one
// outside them all, each as its seed and its moves; and the player's name on
// the leaderboard, with what is up there (`up`), and the player's best on
// each board since every board came onto it (`tops`); and the drawing of the
// night's boards those bests were made on.
let saved = {
  theme: 'halloween',
  table: null, // 'halloween', a run's id or 'free'
  drawing: DRAWING,
  reached: 0,
  best: {},
  scores: {},
  times: {},
  playing: null,
  week: { reached: 0, best: {}, scores: {}, times: {}, playing: null },
  twelve: { reached: 0, best: {}, scores: {}, times: {}, playing: null },
  newyear: { reached: 0, best: {}, scores: {}, times: {}, playing: null },
  valentines: { reached: 0, best: {}, scores: {}, times: {}, playing: null },
  spring: { reached: 0, best: {}, scores: {}, times: {}, playing: null },
  showers: { reached: 0, best: {}, scores: {}, times: {}, playing: null },
  summer: { reached: 0, best: {}, scores: {}, times: {}, playing: null },
  independence: { reached: 0, best: {}, scores: {}, times: {}, playing: null },
  labor: { reached: 0, best: {}, scores: {}, times: {}, playing: null },
  fall: { reached: 0, best: {}, scores: {}, times: {}, playing: null },
  groundhog: { reached: 0, best: {}, scores: {}, times: {}, playing: null, days: {} },
  free: null,
  name: '',
  declined: false,
  up: {},
  tops: {},
};
try {
  const kept = JSON.parse(localStorage.getItem('seasons.night'));
  // Bests made on an earlier drawing of the night's boards start over, as
  // its leaderboard did, but every hour reached stays open. What is up on
  // the leaderboard stays known, so that it can be taken down.
  if (kept && kept.drawing !== DRAWING) Object.assign(kept, { drawing: DRAWING, best: {}, scores: {}, times: {} });
  // A board played freely that the game no longer has, as the upright turtle
  // a phone had of its own, is a turtle now, with no moves on it.
  if (kept && kept.free && !FREE[kept.free.key]) Object.assign(kept.free, { key: 'turtle', turnAt: 0, moves: [], elapsed: 0 });
  saved = { ...saved, ...kept };
} catch {}
delete saved.holidays; // the holidays a player once chose to play: now every one is there to choose
delete saved.allHolidays;
delete saved.posted; // what was sent to the leaderboard, taken or refused: only what was taken is `up`, so every best goes again once

function store() {
  const onTable = hour >= 0 ? saved.playing : runDay >= 0 ? RUNS[runId].progress().playing : saved.free; // while it is not yet cleared
  if (onTable) onTable.elapsed = played();
  try {
    localStorage.setItem('seasons.night', JSON.stringify(saved));
  } catch {}
}

document.body.prepend(sprite());

// Holding a tile shows it up close: from the start on a phone, whose tiles
// are small, and on anything by the switch on the night's card.
const magnifier = new Magnifier();
let magnifying = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;
try {
  const kept = localStorage.getItem('seasons.magnifier');
  if (kept) magnifying = kept === 'on';
} catch {}

// Tiles that can't be taken yet are dimmed, so that only the free ones need
// looking over: from the start, unless switched off on the night's card.
let dimming = true;
try {
  dimming = localStorage.getItem('seasons.dim') !== 'off';
} catch {}
$('board').classList.toggle('dimming', dimming);

// Every board, any day: once the word is given, in the box under the
// menu's switches, every holiday can be played whatever the date, and every
// board of each, its days and the Long Night's hours, reached or not, while
// the switch that takes the box's place is on. The word is kept in rot13,
// as leaderboard.js keeps the words no name may hold, so that the source
// does not spell it out.
const WORD = 'qnaxr';
const rot13 = (s) => s.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 97 + 13) % 26) + 97));
let wordGiven = false; // whether the word has been given here, so that the switch shows
let everyBoard = false; // and whether the switch is on
try {
  const kept = localStorage.getItem('seasons.every');
  wordGiven = Boolean(kept);
  everyBoard = kept === 'on';
} catch {}

// Whether a holiday's boards can be played today: it is open to this
// player, to all or to one who has seen it so in the Holidays menu, or every
// board is.
const playable = (t) => everyBoard || isOpen(t, today(), saved.seen);

const leaderboard = new Leaderboard();

// The numbers the marchers count off on Independence Day's flag, in words.
const COUNT_WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

// ------------------------------------------------------------- the boards

// Sets up a board: deals it from its seed, plays back any moves already
// made on it, and puts it on the page. The board it takes the place of is
// kept first, with all the time played on it.
function play({ layout, options, seed, replay = [], playedFor = 0, at = -1, onDay = -1, ofRun = null, treatSet = 'halloween', treatBar = true, napAt = null, turnSet = 'midnight', faces = 'halloween', look = null, twist = '' }) {
  if (game && !finished) store();
  hideCard();
  hour = at;
  runDay = onDay;
  runId = onDay >= 0 ? ofRun : null;
  nap = napAt;
  faceSet = faces;
  sound.use(faces); // the holiday's music with its tiles
  sound.hush(); // the last board's music fading
  speak({ turnSet, treatSet }, treatBar);
  game = new Game(layout, { seed, ...options });
  // The moves already made are played back, up to any pair that no longer
  // fits the deal, as after an update that deals a board afresh, as the
  // fifth day of Christmas's was when its rings took jewels: the board goes
  // on from there. If not one pair fits, as when the turtle was drawn again,
  // it is another board altogether, and starts over: dealt afresh, with no
  // hint or shuffle used on it, and its clock at nothing.
  let kept = 0;
  while (kept < replay.length && redo(replay[kept]) !== false) kept++;
  if (kept < replay.length && !replay.slice(0, kept).some(([what]) => what === 'm')) {
    game = new Game(layout, { seed, ...options });
    kept = playedFor = 0;
  }
  moves = replay.slice(0, kept);
  $('fridge').hidden = !game.fridgeSize;
  if (!game.fridgeSize) $('fridge').querySelector('.slots').replaceChildren(); // no containers left over from a board that had them
  const fridge = game.fridgeSize ? $('fridge').querySelector('.slots') : null;
  board = new Board($('board'), game, { say: toast, sound, magnifier: magnifying ? magnifier : null, keyName: gifts.keyName, fridge, faceSet, look });
  game.on('match', ({ a, b }) => {
    sound.match();
    board.float(`+${POINTS.pair}`, b);
    record(['m', a, b]);
    if (nap && game.matches === nap.from) {
      sound.nap();
      toast(`The feast is over, and everyone dozes off: the clock stops for the next ${nap.to - nap.from} matches.`);
    } else if (nap && game.matches === nap.to && !game.won) {
      sound.wake();
      toast('Everyone wakes up, and the clock runs again.');
    }
    napClock();
  });
  game.on('undo', () => {
    sound.undo();
    record(['u']);
    if (finished) {
      finished = false; // taking back the last match of a cleared board starts the clock again
      run();
    }
    napClock();
  });
  game.on('save', ({ tile }) => record(['f', tile]));
  game.on('shuffle', ({ cat }) => {
    sound.shuffle();
    if (!cat) board.float(signed(POINTS.shuffle), -1, true);
    record([cat ? 'c' : 's']);
  });
  game.on('key', (i) => record(['k', i]));
  game.on('thaw', () => sound.thaw());
  game.on('list', ({ b, crossed }) => {
    const left = game.listLeft.length;
    sound.listed();
    if (!left) setTimeout(() => sound.treat(), 250);
    setTimeout(() => board.float(`+${POINTS.listed + (left ? 0 : POINTS.list)}`, b), 500); // after the pair's own points
    toast(left ? `Crossed off the list: ${kindName(crossed, faceSet)}. ${left} more to find.` : `That's the whole list: ${POINTS.list} more points.`);
  });
  game.on('checkout', () => {
    const left = game.listLeft.length;
    if (left) toast(`Checkout: ${left === 1 ? 'one thing' : `${left} things`} left on the list.`);
  });
  game.on('bought', ({ b }) => {
    sound.listed();
    setTimeout(() => board.float(`+${POINTS.buster}`, b), 500); // after the pair's own points
    toast(`Doorbuster! It's yours: ${POINTS.buster} points.`);
  });
  game.on('grab', ({ grab }) => {
    sound.grab();
    toast(`Another shopper grabbed a doorbuster: ${dealName(grab[0])}.`);
  });
  game.on('touchdown', ({ b }) => {
    sound.touchdown();
    setTimeout(() => board.float(`+${POINTS.touchdown}`, b), 500); // after the pair's own points
    toast(`Touchdown! ${POINTS.touchdown} points.`);
  });
  game.on('lovebirds', ({ b }) => {
    sound.coo();
    setTimeout(() => board.float(`+${POINTS.lovebirds}`, b), 500); // after the pair's own points
    toast(`Lovebirds! ${POINTS.lovebirds} more points.`);
  });
  game.on('flock', ({ b }) => {
    sound.flutter();
    setTimeout(() => board.float(`+${POINTS.flock}`, b), 500); // after the pair's own points
    toast(`Birds of a feather! ${POINTS.flock} points.`);
  });
  game.on('hatch', ({ hatched }) => {
    sound.cheep();
    for (const t of hatched) setTimeout(() => board.float('🐣', t), 300);
    const names = hatched.map((t) => faceName(game.faces[t], faceSet));
    toast(names.length > 1 ? `${names.length} eggs hatched: ${names.slice(0, -1).join(', ')} and ${names.at(-1)}.` : `An egg hatched: ${names[0]}.`);
  });
  game.on('gold', ({ b, gold }) => {
    const n = gold.length;
    sound.ring();
    setTimeout(() => board.float(`+${n * POINTS.ring}`, b), 500); // after the pair's own points
    toast(`${n > 1 ? `${['Two', 'Three', 'Four', 'Five'][n - 2]} gold rings` : 'A gold ring'}! ${n * POINTS.ring} points.`);
  });
  game.on('plain', ({ plain }) => {
    sound.sour();
    toast(`Too soon: ${plain.length > 1 ? 'those rings' : 'that ring'} will stay plain. A jewel waits till the rest of its ring is taken.`);
  });
  game.on('gosling', ({ b, brood }) => {
    if (!brood) {
      sound.cheep();
      setTimeout(() => board.float('🐣', b), 300);
      return;
    }
    sound.honk();
    setTimeout(() => board.float(`+${POINTS.brood}`, b), 500); // after the pair's own points
    const n = game.rules.goslings;
    toast(`A line of ${['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] ?? n} goslings! ${POINTS.brood} points.`);
  });
  game.on('swan', ({ b, swan, swamOff }) => {
    if (swan) {
      sound.swan();
      setTimeout(() => board.float(`+${POINTS.swan}`, b), 500); // after the pair's own points
      toast(`A swan and her reflection! ${POINTS.swan} points.`);
      return;
    }
    sound.ripple();
    toast(swamOff > 1 ? 'Two swans swam off: their tiles went without their reflections.' : 'A swan swam off: her tile went without its reflection.');
  });
  game.on('milk', ({ b, milked, soured, spilt }) => {
    const lost = [spilt && (spilt > 1 ? `${spilt} pails spilt` : 'a pail spilt'), soured && (soured > 1 ? `${soured} pails went sour` : 'a pail went sour')].filter(Boolean).join(', and ');
    if (milked) {
      sound.milk();
      setTimeout(() => board.float(`+${milked * POINTS.milk}`, b), 500); // after the pair's own points
      toast(`Fresh milk! ${milked * POINTS.milk} points.${lost ? ` But ${lost}.` : ''}`);
      return;
    }
    sound.sour();
    toast(spilt ? `Oops: ${lost}. A pail's two tiles go together.` : `Too late: ${lost}.`);
  });
  game.on('pipe', ({ b, piped }) => {
    const n = piped.length;
    sound.bagpipe();
    for (const t of piped) setTimeout(() => board.float('🎶', t), 200);
    setTimeout(() => board.float(`+${n * POINTS.piped}`, b), 500); // after the pair's own points
    toast(`The piper plays, and ${n === 2 ? 'two follow' : n === 1 ? 'one follows' : `${n} follow`} him out! ${n * POINTS.piped} points.`);
  });
  game.on('leap', ({ b, leapt }) => {
    sound.fanfare();
    setTimeout(() => board.float(`+${leapt * POINTS.leap}`, b), 500); // after the pair's own points
    toast(`${leapt > 1 ? 'Two lords leapt out' : 'A lord leapt out'}! ${leapt * POINTS.leap} points.`);
  });
  // On New Year's 9: a lit pair scores, and a rocket goes up with a whistle
  // and bursts, the tiles round it sparkling as they light up.
  game.on('firework', ({ b, litPair, rockets, lit }) => {
    const words = [];
    if (litPair) {
      sound.sparkle();
      setTimeout(() => board.float(`+${POINTS.lit}`, b), 500); // after the pair's own points
      words.push(`A lit pair! ${POINTS.lit} points.`);
    }
    if (rockets.length) {
      sound.firework();
      for (const t of rockets) board.float('🎆', t);
      setTimeout(() => board.litUp(lit), 450); // as it bursts
      const what = rockets.length > 1 ? 'Two rockets burst' : 'A rocket bursts';
      words.push(lit.length ? `${what}, lighting up ${lit.length} ${lit.length === 1 ? 'tile' : 'tiles'}.` : `${what}, with nothing left round it to light.`);
    }
    toast(words.join(' '));
  });
  // On New Year's 7: each pair says how close it came to the lucky coin,
  // over where it was taken, until the coin turns up, gleaming, in its tile.
  game.on('coin', ({ b, found, heat }) => {
    if (found) {
      const worth = coinWorth(game.foundAt);
      sound.coin();
      board.float('🪙', game.coin);
      setTimeout(() => board.float(`+${worth}`, game.coin), 500);
      toast(`You found the lucky coin! ${worth} points.`);
      return;
    }
    sound.heat(heat);
    board.float(HEAT[heat], b);
  });
  // On New Year's 3: a pair taken from the row the star crossed makes its
  // wish, and every so many matches another star crosses.
  game.on('star', ({ b, wish, starDue, star }) => {
    const words = [];
    if (wish) {
      sound.wish();
      board.float('🌠', b);
      setTimeout(() => board.float(`+${POINTS.wish}`, b), 500); // after the pair's own points
      words.push(`Your wish comes true! ${POINTS.wish} points.`);
    }
    if (starDue && star) {
      setTimeout(() => sound.star(), wish ? 400 : 0);
      board.starCrossed();
      words.push('A shooting star! Make a wish: take a pair from the row it crossed.');
    }
    if (words.length) toast(words.join(' '));
  });
  // On Valentine's pierced heart: the couple Cupid's arrow struck, taken
  // together, is love at first sight, and one of them taken with another
  // tile breaks a heart; and every so many matches he lets fly again, a
  // couple still smitten getting over it.
  game.on('arrow', ({ b, love, heartbreak, arrow, overIt }) => {
    const words = [];
    if (love) {
      sound.love();
      board.float('💘', b);
      setTimeout(() => board.float(`+${POINTS.love}`, b), 500); // after the pair's own points
      words.push(`Love at first sight! ${POINTS.love} points.`);
    }
    if (heartbreak) {
      sound.heartbreak();
      board.float('💔', b);
      words.push('A smitten tile went off with another: a broken heart.');
    }
    if (overIt) words.push('The smitten couple got over it.');
    if (arrow) {
      setTimeout(() => sound.arrow(), love || heartbreak ? 450 : 0);
      board.struck(arrow);
      words.push(`Cupid lets fly again: take the two smitten tiles together within ${game.arrowEvery} matches.`);
    }
    if (words.length) toast(words.join(' '));
  });
  // On Valentine's hugs and kisses: kisses and hugs taken in turn, four in
  // a row, make an XOXO, and a run of two or more is broken by two of a
  // kind together or a pair with a tile in each letter.
  game.on('xoxo', ({ b, kiss, xoxoMade }) => {
    if (xoxoMade) {
      sound.xoxo();
      board.float('💋', b);
      setTimeout(() => board.float(`+${POINTS.xoxo}`, b), 500); // after the pair's own points
      toast(`XOXO! Hugs and kisses: ${POINTS.xoxo} points.`);
      return;
    }
    toast(kiss ? `Two ${kiss === 'X' ? 'kisses' : 'hugs'} together: the XOXO starts again.` : 'A pair with a tile in each letter: the XOXO starts again.');
  });
  // On April Showers' umbrella: a pair with the tile a raindrop is on
  // catches it, drops run past the rim and drip off, and every so many
  // matches another lands on the peak.
  game.on('rain', ({ catches, drips, newDrop }) => {
    const words = [];
    if (catches.length) {
      const pts = catches.length * POINTS.raindrop;
      sound.catchDrop();
      for (const t of catches) board.float('💧', t);
      setTimeout(() => board.float(`+${pts}`, catches[0]), 500); // after the pair's own points
      words.push(`${catches.length > 1 ? 'Two raindrops' : 'A raindrop'} caught! ${pts} points.`);
    }
    if (drips) {
      setTimeout(() => sound.drip(), catches.length ? 400 : 0);
      words.push(drips > 1 ? 'Two raindrops dripped off the rim.' : 'A raindrop dripped off the rim.');
    }
    if (newDrop) {
      setTimeout(() => sound.raindrop(), catches.length || drips ? 700 : 0);
      words.push("A raindrop lands on the umbrella's peak.");
    }
    toast(words.join(' '));
  });
  // On April Showers' rain boots: a pair from the puddle splashes, higher
  // with each one straight after another, and a pair from anywhere else
  // lets the puddle settle.
  game.on('splash', ({ b, splashed, settled }) => {
    if (splashed) {
      const pts = splashed * POINTS.splash;
      sound.splash(splashed);
      board.splashed(b);
      board.float('💦', b);
      setTimeout(() => board.float(`+${pts}`, b), 500); // after the pair's own points
      const what = splashed > 1 ? `Splash! ${splashed} in a row: ${pts} points.` : `Splash! ${pts} points.`;
      toast(game.puddleLeft >= 2 ? `${what} Another from the puddle straight after splashes higher.` : what);
      return;
    }
    toast(`The puddle settles${settled > 1 ? ` after ${settled} splashes in a row` : ''}: the next splash starts again at ${POINTS.splash}.`);
  });
  // On April Showers' seed tray: a pair taken beside a seedling waters it,
  // one watered enough blooms, and a bloom taken is picked, while a seedling
  // taken before it blooms is pulled up.
  game.on('garden', ({ b, watered, blossomed, picked, pulled }) => {
    const words = [];
    if (picked.length) {
      const pts = picked.length * POINTS.bloom;
      sound.picked();
      for (const t of picked) board.float('🌷', t);
      setTimeout(() => board.float(`+${pts}`, b), 500); // after the pair's own points
      words.push(`${picked.length > 1 ? 'Two blooms' : 'A bloom'} picked! ${pts} points.`);
    }
    if (pulled.length) {
      sound.pulled();
      words.push(pulled.length > 1 ? 'Two seedlings pulled up before they bloomed.' : 'A seedling pulled up before it bloomed: just a tile.');
    }
    if (watered.length) {
      setTimeout(() => (blossomed.length ? sound.blossom() : sound.water()), picked.length || pulled.length ? 450 : 0);
      board.wateredSeedlings(watered, blossomed);
      for (const t of watered) board.float('💧', t);
      if (blossomed.length) words.push(`${blossomed.length > 1 ? 'Two seedlings bloom' : 'A seedling blooms'} 🌷: pick ${blossomed.length > 1 ? 'them' : 'it'} with a tile of its kind for ${POINTS.bloom} points.`);
      else if (!words.length) words.push(watered.length > 1 ? 'Two seedlings watered.' : `Watered: ${game.thirst(game.garden.seedlings.indexOf(watered[0]))} more and it blooms.`);
    }
    toast(words.join(' '));
  });
  // On April Showers' flower bed: a pair with the tulip the bee is on makes
  // honey, and with every match she flies to another.
  game.on('bee', ({ honey, beeFrom }) => {
    if (honey) {
      sound.honey();
      board.float('🍯', beeFrom);
      setTimeout(() => board.float(`+${POINTS.honey}`, beeFrom), 500); // after the pair's own points
      toast(`Honey! ${POINTS.honey} points.${game.bee.at >= 0 ? ' The bee flies on to another tulip.' : ' The bee flies off: every tulip is picked.'}`);
    } else if (game.bee.at >= 0) sound.buzz();
  });
  // On the Start of Spring's thaw: a pair taken beside a snowed tile knocks
  // its snow off, and every so many matches a snowball lands.
  game.on('snow', ({ snowball, knocked }) => {
    if (knocked.length) {
      sound.knockOff();
      for (const t of knocked) board.float(`+${POINTS.snow}`, t);
      toast(`You knocked the snow off${knocked.length > 1 ? ` ${knocked.length} tiles` : ''}: ${POINTS.snow * knocked.length} points.`);
    }
    if (snowball >= 0) {
      setTimeout(() => sound.snowball(), knocked.length ? 450 : 0);
      board.float('❄️', snowball);
      if (game.snowLanded === 1 || !knocked.length) toast(game.snowLanded === 1 ? `A snowball! It snows a tile in, so it can't be taken: take a pair beside it to knock the snow off, for ${POINTS.snow} points, or it melts in ${game.snowMelt} matches.` : 'A snowball lands, and snows a tile in.');
    }
  });
  // On the Start of Spring's first robin: a pair of her next note sings it
  // back, and her three in her order her song, for points; one of her kinds
  // out of turn breaks a song begun; and she sings a new song once one is
  // sung back, or can't be.
  game.on('song', ({ b, songNote, songSung, songBroke, newSong }) => {
    const { song, at, sung, songs } = game.robin;
    if (songSung) {
      sound.songSungBack();
      board.float('🎶', b);
      setTimeout(() => board.float(`+${POINTS.song}`, b), 500); // after the pair's own points
      toast(`You sang her song back! ${POINTS.song} points.${song ? ` Her next song: ${songWords(song)}.` : ' She has sung herself out.'}`);
    } else if (songBroke) {
      sound.tutTut();
      if (newSong) toast(song ? `Out of turn: that breaks her song, and she can't sing it again, so she sings a new one: ${songWords(song)}.` : 'Out of turn: that breaks her song, and she has sung herself out.');
      else toast(`Out of turn: that breaks her song, and she starts it again${at ? ', with that pair as her first note' : ''}: ${songWords(song)}.`);
    } else if (newSong) {
      sound.robinSings();
      toast(song ? `She can't finish that song now, with no pair of it left, so she sings a new one: ${songWords(song)}.` : 'The robin has sung herself out.');
    } else if (songNote) {
      sound.songNote(at - 1);
      board.float('🎵', b);
      if (sung === 0 && songs === 1 && at === 1) toast(`Her first note, sung back! Now a pair of ${kindName(song[1], faceSet)}, then ${kindName(song[2], faceSet)}.`);
    }
  });
  // On the Start of Spring's day and night: a pair with a tile from the day
  // side and one from the night side, an equinox pair.
  game.on('equinox', ({ b }) => {
    sound.equinox();
    setTimeout(() => board.float(`+${POINTS.equinox} 🌓`, b), 450); // after the pair's own points
    if (game.equinoxPairs === 1) toast(`Day meets night! A pair with a tile from each side is an equinox pair: ${POINTS.equinox} points.`);
  });
  // On the Start of Spring's spring cleaning: a row swept clean from the top
  // down, every row above it swept already, or one cleared out of turn.
  game.on('sweep', ({ b, swept, sweptOut }) => {
    if (swept.length) {
      const points = swept.reduce((n, r) => n + game.sweepRows.rows[r].length, 0) * POINTS.sweep;
      sound.sweep();
      setTimeout(() => board.float(`+${points} 🧹`, b), 500); // after the pair's own points
      const first = game.rowsSweptClean === swept.length;
      toast(`${swept.length > 1 ? `${swept.length} rows swept clean` : 'Swept clean'}! ${points} points.${game.rowToSweep >= 0 ? (first ? ' Now the next row down.' : '') : ' Every row is clean.'}`);
    } else if (sweptOut.length) {
      sound.dust();
      toast(`That row's cleared, but a row above it isn't swept yet, so it scores nothing. Clean from the top down.`);
    }
  });
  // On the Start of Spring's luck of the Irish: a four-leaf clover found, its
  // tile taken while it keeps, or blown away, and another hiding; and one
  // showing, as its tile comes free.
  game.on('clover', ({ b, cloverFound, cloverLost, cloverShown }) => {
    if (cloverFound >= 0) {
      sound.luck();
      board.float('🍀', cloverFound);
      setTimeout(() => board.float(`+${POINTS.luck}`, b), 500); // after the pair's own points
      toast(`A stroke of luck! ${POINTS.luck} points.${game.clover ? ' Another four-leaf clover hides on the shamrock.' : ''}`);
    } else if (cloverLost >= 0) {
      sound.cloverLost();
      toast(`The four-leaf clover blew away.${game.clover ? ' Another hides on the shamrock.' : ''}`);
    }
    if (cloverShown >= 0) {
      setTimeout(() => sound.cloverShows(), cloverFound >= 0 || cloverLost >= 0 ? 600 : 0);
      if (cloverFound < 0 && cloverLost < 0) toast(game.cloversHidden === 1 ? `A four-leaf clover! Take its tile, with a tile of its kind, within ${matchWords(game.cloverWithin)}, for a stroke of luck.` : `A four-leaf clover! Take it within ${matchWords(game.cloverWithin)}.`);
    }
  });
  // On the Start of Spring's kite: a pair with a tile on the edge the wind
  // blows on catches the wind, and every four matches the wind turns.
  game.on('wind', ({ b, caughtWind, windTurned }) => {
    if (caughtWind) {
      sound.catchWind();
      setTimeout(() => board.float(`+${POINTS.wind} 🪁`, b), 450); // after the pair's own points
      if (game.windCaught === 1) toast(`You caught the wind! A pair with a tile on the edge it blows on: ${POINTS.wind} points.`);
    }
    if (windTurned >= 0) {
      const from = WINDS[windTurned];
      setTimeout(() => sound.gust(), caughtWind ? 350 : 0);
      toast(game.matches === game.windEvery ? `The wind turns: it blows from the ${from} now, and the tiles on the board's ${from} edge are loose.` : `The wind turns: from the ${from} now.`);
    }
  });
  // On the beach season's sandcastle: every three matches the tide comes in
  // a row, or goes out one, and with nothing to take but what the water
  // covers, it goes out at once.
  game.on('tide', ({ tideMoved, ebbed }) => {
    if (tideMoved === 'in') {
      sound.tideIn();
      if (game.tideLevel === 1 && game.matches === game.tideEvery) toast("The tide's coming in: the bottom row is under the water, and its tiles can't be taken until it goes out again.");
    } else {
      sound.tideOut();
      if (ebbed) toast('Nothing left to take but what the water covers: the tide goes out.');
    }
  });
  // On its footprints in the sand: a pair right beside the sand crab sends
  // it back into its burrow, for points, and three matches later another
  // comes out; with nowhere to go, it goes back on its own.
  game.on('crab', ({ b, crabStartled, crabCameOut, crabWentHome, crabWentBack }) => {
    if (crabStartled >= 0) {
      sound.crabStartled();
      setTimeout(() => board.float(`+${POINTS.crab} 🦀`, b), 450); // after the pair's own points
      if (game.crabsStartled === 1) toast(`You sent the crab scuttling back into its burrow! ${POINTS.crab} points. Another comes out in ${matchWords(game.crabEvery)}.`);
    } else if (crabWentHome || crabWentBack) sound.crabHome();
    if (crabCameOut >= 0) setTimeout(() => sound.crabOut(), crabStartled >= 0 ? 600 : 0);
  });
  // On April Showers' watering can: a pair from its body fills it, if
  // there's room, and a pair of its drops pours it, if there's water in it.
  game.on('can', ({ b, canDoes }) => {
    if ((canDoes === 'fill' || canDoes === 'full') && game.dropsLeft < 2) return; // nothing left to pour
    if (canDoes === 'fill') {
      sound.fill(game.canLevel);
      board.float('💧', b);
      toast(`The can fills: ${game.canLevel} ${game.canLevel === 1 ? 'measure' : 'measures'} in it, of ${game.canMost}.`);
    } else if (canDoes === 'pour') {
      sound.sprinkle();
      board.float('🌼', b);
      setTimeout(() => board.float(`+${POINTS.pour}`, b), 500); // after the pair's own points
      toast(`The garden's watered! ${POINTS.pour} points. ${game.canLevel ? `${game.canLevel} left in the can.` : 'The can is empty: fill it from its body.'}`);
    } else if (canDoes === 'dry') {
      sound.clank();
      toast('The can was empty: those drops watered nothing. Fill it from its body first.');
    } else toast('The can is full: pour some out before filling it again.');
  });
  // On April Showers' rainbow: a pair from the band lit catches its colour.
  game.on('colour', ({ b, colour }) => {
    sound.colour(colour);
    board.caughtColour(colour, b);
    board.float(DOTS[colour], b);
    setTimeout(() => board.float(`+${POINTS.colour}`, b), 500); // after the pair's own points
    toast(`${BANDS[colour][0].toUpperCase()}${BANDS[colour].slice(1)} caught! ${POINTS.colour} points. Next, ${BANDS[game.bandLit]}.`);
  });
  // On Valentine's box of chocolates: a top taken bites into its chocolate,
  // the chocolate eaten whole is savoured, and one bitten into before it is
  // finished is just eaten.
  game.on('chocolate', ({ b, bitten, savoured, eaten }) => {
    const words = [];
    if (savoured >= 0) {
      sound.savoured();
      board.float('😋', b);
      setTimeout(() => board.float(`+${POINTS.savoured}`, b), 500); // after the pair's own points
      words.push(`Savoured, cup and all! ${POINTS.savoured} points.`);
    }
    if (eaten.length) {
      sound.justEaten();
      words.push(bitten.length > 1 ? 'Two chocolates bitten into at once: neither can be savoured now.' : 'You bit into another before finishing the last: that one is just eaten.');
    }
    if (bitten.length === 1) {
      setTimeout(() => sound.bite(), savoured >= 0 || eaten.length ? 600 : 0);
      words.push('A bite of chocolate: eat the rest of it, cup and all, before biting into another.');
    }
    toast(words.join(' '));
  });
  // On Valentine's first date: a pair with a tile in each candle's glow is
  // candlelit, and every so many matches the candles burn down and their
  // glow sinks a row, until they gutter out.
  game.on('candlelight', ({ b, byCandlelight, sank, guttered }) => {
    const words = [];
    if (byCandlelight) {
      sound.candlelit();
      board.float('🕯️', b);
      setTimeout(() => board.float(`+${POINTS.candlelit}`, b), 500); // after the pair's own points
      words.push(`A candlelit pair! ${POINTS.candlelit} points.`);
    }
    if (sank) {
      setTimeout(() => sound.flicker(), byCandlelight ? 700 : 0);
      words.push('The candles burn down: their glow sinks a row toward the table.');
    }
    if (guttered) {
      setTimeout(() => sound.gutter(), byCandlelight ? 700 : 0);
      words.push('The candles gutter out.');
    }
    toast(words.join(' '));
  });
  // On Valentine's vase of roses: a rose taken in bloom joins the bouquet,
  // one taken in bud is wasted, one left in bloom too long wilts, and every
  // so many matches another opens.
  game.on('rose', ({ b, gathered, wasted, opened, wilted }) => {
    const words = [];
    if (gathered.length) {
      const pts = gathered.length * POINTS.rose;
      sound.gathered();
      board.float('🌹', b);
      setTimeout(() => board.float(`+${pts}`, b), 500); // after the pair's own points
      words.push(`${gathered.length > 1 ? 'Two roses' : 'A rose'} for the bouquet! ${pts} points.`);
    }
    if (wasted.length) {
      sound.snip();
      words.push(wasted.length > 1 ? 'Those roses were still in bud: wasted.' : 'That rose was still in bud: wasted.');
    }
    if (wilted.length) {
      setTimeout(() => sound.wilt(), gathered.length || wasted.length ? 500 : 0);
      words.push(wilted.length > 1 ? 'Two roses wilted before they were taken.' : 'A rose wilted before it was taken.');
    }
    if (opened.length) {
      setTimeout(() => sound.bloom(), gathered.length || wasted.length || wilted.length ? 800 : 0);
      board.opened(opened);
      words.push(`A rose opens: take it with a tile of its kind within ${game.bloom.lasts} matches.`);
    }
    toast(words.join(' '));
  });
  // On Valentine's envelope: the pair with half of a sweet nothing begins
  // it, the pair with its other half, taken straight after, says it, and
  // anything else taken first leaves it unsaid.
  game.on('message', ({ b, said, unsaid, begun }) => {
    const words = [];
    if (said) {
      sound.sweetNothing();
      board.float('💌', b);
      setTimeout(() => board.float(`+${POINTS.message}`, b), 500); // after the pair's own points
      words.push(`${said.join(' ')}! A sweet nothing from your secret admirer: ${POINTS.message} points.`);
    }
    if (unsaid) {
      sound.unsaid();
      words.push(`${unsaid.join(' ')} went unsaid: another pair came between its halves.`);
    }
    if (begun) {
      setTimeout(() => sound.halfSaid(), unsaid ? 600 : 0);
      const [now, next] = [begun.words[begun.first], begun.words[1 - begun.first]];
      words.push(`${now}… Take the pair with ${next} straight after, to say ${begun.words.join(' ')}.`);
    }
    toast(words.join(' '));
  });
  // On New Year's Day: a sweet taken in January breaks the resolution, and
  // a match that sees January out without one keeps it.
  game.on('resolution', ({ b, gaveIn }) => {
    const held = game.daysHeld;
    if (gaveIn) {
      sound.gaveIn();
      board.float('💔', b);
      toast(held ? `You gave in to a sweet: your resolution lasted ${held} ${held === 1 ? 'day' : 'days'}, for ${held * POINTS.held} points.` : "You gave in to a sweet on New Year's Day itself: the resolution is broken.");
      return;
    }
    sound.fanfare();
    board.float('💪', b);
    setTimeout(() => board.float(`+${POINTS.resolution}`, b), 500); // after the pair's own points
    toast(`You made it through January! Your resolution held: ${held * POINTS.held + POINTS.resolution} points. The sweets are fair game now.`);
  });
  // On New Year's 2: the two glasses meet, and clink, a toast.
  game.on('toast', () => {
    const worth = toastWorth(game);
    sound.clink();
    board.clink();
    setTimeout(() => board.meetingAt && board.floatAt(`+${worth}`, board.meetingAt), 600); // after the glasses' own
    toast(`Cheers! The glasses meet and clink: a toast, ${worth} points.`);
  });
  // On New Year's 4: a couple of a colour of confetti, taken together, is
  // a perfect match.
  game.on('confetti', ({ b }) => {
    sound.confetti();
    board.float('✨', b);
    setTimeout(() => board.float(`+${POINTS.perfect}`, b), 500); // after the pair's own points
    toast(`Perfect match! ${POINTS.perfect} points.`);
  });
  // On New Year's 5: burning sparklers taken score what's left of them,
  // sparklers lit as their tiles come free, and others burn out.
  game.on('sparkler', ({ b, sparked, kindled, fizzled }) => {
    const words = [];
    if (sparked.length) {
      const pts = sparked.reduce((sum, s) => sum + s.left, 0) * POINTS.spark;
      sound.sparkler();
      setTimeout(() => board.float(`+${pts}`, b), 500); // after the pair's own points
      words.push(`${sparked.length > 1 ? 'Two sparklers' : 'A sparkler'}, still burning! ${pts} points.`);
    }
    if (fizzled.length) {
      sound.fizzle();
      for (const t of fizzled) board.float('💨', t);
      words.push(fizzled.length > 1 ? `${fizzled.length} sparklers burnt out.` : 'A sparkler burnt out.');
    }
    if (kindled.length) {
      setTimeout(() => sound.light(), sparked.length ? 300 : 0);
      for (const t of kindled) board.float('🎇', t);
      words.push(`${kindled.length > 1 ? `${kindled.length} sparklers are` : 'A sparkler is'} lit: take ${kindled.length > 1 ? 'them' : 'it'} within ${game.burns} matches.`);
    }
    toast(words.join(' '));
  });
  // On New Year's 6: balloons pop, and every so many matches the net opens
  // again, the balloons left floating away and more dropping.
  game.on('balloon', ({ b, popped, net }) => {
    const words = [];
    if (popped.length) {
      sound.pop();
      setTimeout(() => board.float(`+${popped.length * POINTS.balloon}`, b), 500); // after the pair's own points
      words.push(`${popped.length > 1 ? 'Pop, pop' : 'Pop'}! ${popped.length * POINTS.balloon} points.`);
    }
    if (net) {
      setTimeout(() => sound.balloons(), popped.length ? 250 : 0);
      board.netOpened(net);
      const away = net.floated.length;
      if (away) words.push(`${away > 1 ? `${away} balloons float` : 'A balloon floats'} away.`);
      words.push(net.landed.length ? `The net opens: ${net.landed.length === 1 ? 'a balloon drops' : `${net.landed.length} balloons drop`}.` : 'The net opens, but there is nowhere for a balloon to land.');
    }
    toast(words.join(' '));
  });
  // On New Year's 8: a pair taken in the disco ball's beam dances.
  game.on('spotlight', ({ b }) => {
    sound.disco();
    setTimeout(() => board.float(`+${POINTS.spotlight}`, b), 500); // after the pair's own points
    toast(`In the spotlight! ${POINTS.spotlight} points.`);
  });
  game.on('dance', ({ dance }) => {
    sound.waltz();
    toast(dance ? 'The music changes, and the free tiles change partners with tiles held down.' : 'The music changes, but the dancers keep their partners this time.');
  });
  // On the beach season's ice cream: the cherry on top, saved for the last
  // pair, or eaten too soon.
  game.on('cherry', ({ b, cherrySaved }) => {
    if (cherrySaved) {
      sound.cherrySaved();
      setTimeout(() => board.float(`+${POINTS.cherry} 🍒`, b), 450); // after the pair's own points
    } else {
      sound.cherryLost();
      toast("You ate the cherry too soon: it's just a tile now. Save it for the very last pair.");
    }
  });
  // On the beach season's sailing: every six matches a wave rolls in along
  // the foot of the board and turns its tiles round, or falls short.
  game.on('wave', ({ wave }) => {
    sound.waveRolls();
    if (!wave) toast('A wave rolls in, but falls short: the tiles along the foot stay as they are.');
    else if (game.wavesRolled === 1) toast('A wave rolls in along the foot of the board, and the tiles it reaches turn round among themselves, a place along.');
  });
  // On its beach ball: a cool pair, neither of its tiles burnt, and tiles
  // left in the sun too long burning.
  game.on('sun', ({ b, coolPair, sunburnt }) => {
    if (coolPair) {
      sound.coolPair();
      setTimeout(() => board.float(`+${POINTS.cool} 😎`, b), 450); // after the pair's own points
      if (game.coolPairs === 1 && !sunburnt.length) toast(`A cool pair, taken before either tile burnt: ${POINTS.cool} points.`);
    }
    if (sunburnt.length) {
      setTimeout(() => sound.sunburn(), coolPair ? 250 : 0);
      if (game.sunburns === 1) toast(`Ouch! ${sunburnt.length === 1 ? 'A tile' : `${sunburnt.length} tiles`} left out in the sun for ${game.burnAfter} matches got sunburnt. A pair with a sunburnt tile is just a pair: take tiles soon after they come free to keep them cool.`);
    }
  });
  // On Independence Day's flag: a pair of the next number counts off, and
  // after the nine the count starts again at one.
  game.on('count', ({ b, countedOff }) => {
    sound.countOff(countedOff);
    setTimeout(() => board.float(`+${POINTS.count} 🥁`, b), 450); // after the pair's own points
    const next = COUNT_WORDS[game.countNext] || '';
    if (game.countOffs === 1) toast(`${COUNT_WORDS[countedOff][0].toUpperCase()}${COUNT_WORDS[countedOff].slice(1)}! The marchers count off: take a pair of the next number, ${next}, of any suit, for ${POINTS.count} points each.`);
    else if (countedOff === 9) toast(`Nine! A full count, and the marchers start again${game.countNext ? ` at ${next}` : ''}.`);
  });
  // On its marching band: a pair from the side the band steps on next is a
  // step in step, the drum booming on the left and the sousaphone
  // answering on the right.
  game.on('step', ({ b, stepped }) => {
    sound.step(stepped);
    setTimeout(() => board.float(`+${POINTS.step} 🥾`, b), 450); // after the pair's own points
    if (game.marchSteps === 1) toast(`${stepped === 'left' ? 'Left' : 'Right'}! A step in step, ${POINTS.step} points: now a pair from the ${game.marchFoot} half of the board, and the band keeps marching, left, right.`);
  });
  // On its Liberty Bell: the crack drilled to a stop by a pair with the
  // tile at its tip, or creeping up a tile, or cracking the bell through,
  // or a new one starting at the lip.
  game.on('crack', ({ b, crackDrilled, crackThrough, crackStarted, crackCrept }) => {
    const next = matchWords(game.bellShape.every);
    if (crackDrilled) {
      sound.crackDrilled();
      setTimeout(() => board.float(`+${POINTS.drill} 🔔`, b), 450); // after the pair's own points
      if (game.cracksDrilled === 1) toast(`Drilled! You stopped the crack, as the bell's founders stopped theirs: ${POINTS.drill} points. A new crack starts at the lip in ${next}.`);
    } else if (crackThrough) {
      sound.crackThrough();
      if (game.cracksThrough === 1) toast(`The crack climbed past the crown, and the bell's cracked through. A new crack starts at the lip in ${next}: drill it at its tip before it gets so far.`);
    } else if (crackCrept) sound.crackCreeps();
    if (crackStarted) sound.crackStarts();
  });
  // On its fire engine: another column rolls in, the engine's air horn
  // blaring, and once it's all here its bell ringing; or with no pair left
  // to take, the next rolls in at once.
  game.on('roll', ({ rolledIn, rolledEarly }) => {
    const left = game.rollLeft;
    sound.rollIn(!left);
    const more = left ? `${left} more to come, the next in ${matchWords(game.untilRoll)}` : '';
    if (rolledEarly) toast(`No pair left to take, so ${rolledIn === 1 ? 'the next column rolls' : `${rolledIn} columns roll`} in at once${left ? `: ${more}` : ''}.`);
    else if (!left) toast("The whole fire engine's here, its bell ringing!");
    else if (game.roll.in - rolledIn === game.rollStart) toast(`Another column of the fire engine rolls in behind, hemming in the tiles beside it: ${more}.`);
  });
  // On its Lady Liberty: a pair breaks the chain of the tile of its kind in
  // one, for points, the link snapping and the chain falling away, and once
  // every chain is broken, a bugle call.
  game.on('chains', ({ unchained }) => {
    const left = game.chainsLeft;
    sound.chainBreaks(!left);
    setTimeout(() => board.float(`+${POINTS.chain} 🔓`, unchained[0]), 300); // over the tile set free
    if (!left) toast('Every chain broken: all set free! 🗽');
    else if (game.chainsBroken === 1) toast(`Snap! A pair of its kind taken breaks a tile's chain, for ${POINTS.chain} points: it's set free, to be taken with the last tile of its kind. ${left} still in chains.`);
  });
  // On its big balloon: a rope let go as its handler's tile is taken; the
  // balloon brought down, the top of the hat taken while a rope still held
  // it, for points; or, its last rope let go first, floating away.
  game.on('ropes', ({ ropesLet, hatDown, hatFlew }) => {
    if (hatDown) {
      sound.hatDown();
      setTimeout(() => board.float(`+${POINTS.hat} 🎈`, game.hatTop), 450); // after the pair's own points
      toast(`You've brought the big balloon down, a rope still holding it: ${POINTS.hat} points! 🎩`);
    } else if (hatFlew) {
      sound.hatFlies();
      board.float('🎈', game.hatTop);
      toast("The last rope's let go, and the big balloon's floated away! The top of the hat is just a tile now.");
    } else if (game.hatUp) {
      sound.ropeLet();
      const held = game.ropesHeld;
      if (held === 1) toast("Only one rope's holding the balloon now 🪢: take the top of the hat 🎈 before you let it go.");
      else if (ropesLet.length && held + ropesLet.length === game.ropeHandlers.length) toast(`A rope's let go, its handler's tile taken: ${held} still holding the balloon. Take the top of the hat 🎈 while one does.`);
    } else sound.ropeLet(true);
  });
  // On Labor Day's hard hat: a safe job for each hazard a pair takes, two
  // raps on the hard hat and the all-clear, its points floating up over it,
  // and once every hazard's dealt with, the brass.
  game.on('safe', ({ madeSafe }) => {
    const left = game.hazardsLeft;
    sound.safeJob(!left);
    madeSafe.forEach((t, k) => setTimeout(() => board.float(`+${POINTS.safe} ⚠️`, t), 450 + k * 250)); // after the pair's own points
    if (!left) toast(`Every hazard dealt with, safely: ${game.safeJobs} safe jobs! 👷`);
    else if (game.safeJobs === madeSafe.length) toast(madeSafe.length === 1 ? `A safe job, ${POINTS.safe} points: a hazard ⚠️ taken once both its sides were open. ${left} more on the hat.` : `Two safe jobs, ${2 * POINTS.safe} points: two hazards ⚠️ taken once both sides of each were open. ${left} more on the hat.`);
  });
  // On its hammer: a nail hit on the head rings out under the hammer, its
  // points floating up over it, and with every nail hit, the brass; a
  // glancing blow bends one, with a dull clank.
  game.on('nails', ({ nailsHit, nailsBent }) => {
    const all = !game.nailsUp && !game.nailsBent;
    if (nailsHit.length) sound.nailHit(all);
    if (nailsBent.length) setTimeout(() => sound.nailBent(), nailsHit.length ? 300 : 0);
    nailsHit.forEach((t, k) => setTimeout(() => board.float(`+${POINTS.nail} 🔨`, t), 450 + k * 250)); // after the pair's own points
    const up = game.nailsUp;
    const more = up ? ` ${up} more standing.` : '';
    if (nailsBent.length && game.nailsBent === nailsBent.length) toast(`A glancing blow: the tile beside a nail went first, and bent it. Take a nail's tile before the tile beside it, to hit it on the head.${more}`);
    else if (nailsHit.length && all) toast(`Every nail hit on the head: ${game.nailsHit} of ${game.nails.length}! 🔨`);
    else if (nailsHit.length && game.nailsHit === nailsHit.length) toast(`${nailsHit.length === 1 ? `Hit on the head, ${POINTS.nail} points: a nail's tile taken before the tile beside it.` : `Two nails hit on the head, ${2 * POINTS.nail} points.`}${more}`);
    else if (nailsHit.length && !up) toast(`The last nail's hit: ${game.nailsHit} of ${game.nails.length} on the head.`);
  });
  // On its lunch pail: a sandwich made round a tile, the bread pressed down
  // on the lettuce's crunch and a ding for lunch, its points floating up
  // over its filling; and once the pail's own sandwiches are made, the
  // brass.
  game.on('sandwich', ({ filling }) => {
    const packed = game.sandwiches === game.packed;
    sound.sandwich(packed);
    setTimeout(() => board.float(`+${POINTS.sandwich} 🥪`, filling), 450); // after the pair's own points
    if (game.sandwiches === 1) toast(`A sandwich, ${POINTS.sandwich} points: a pair taken from either side of one tile, the tile between them its filling.`);
    else if (packed) toast(`${game.sandwiches} sandwiches made: lunch for the whole crew! 🥪`);
  });
  // On its tractor: a pair starting a furrow, the plow biting into the
  // soil; a pair plowing it on, the engine pulling and the soil turning
  // over, a note higher for every pair the furrow runs to, its points
  // floating up over its second tile; and a furrow four pairs long, a
  // whistle. The first of each is told, and so is the first furrow ended by
  // a pair across two rows, lifting the plow.
  let toldFurrow = game.furrowsDealt > 0 && game.longestFurrow > 0;
  let toldLifted = false;
  game.on('furrow', ({ b, furrow, plowStep }) => {
    const [row, pairs] = furrow;
    sound.furrow(pairs);
    if (plowStep) setTimeout(() => board.float(`+${plowStep * POINTS.furrow} 🚜`, b), 450); // after the pair's own points
    if (pairs === 1 && !toldFurrow) {
      toldFurrow = true;
      toast(`A furrow, plowed in row ${row / 2 + 1}: take another pair from that row, lit up, to plow it on, for ${POINTS.furrow} points.`);
    } else if (plowStep && game.plowedOn === 1) toast(`Straight on, ${plowStep * POINTS.furrow} points! Each next pair from the lit row plows the furrow on, for ${POINTS.furrow} more than the last.`);
    else if (pairs === 4 && game.fullFurrows === 1) toast('A furrow four pairs long, straight as a die! 🚜');
  });
  game.on('match', ({ furrow }) => {
    const was = furrow && game.lastMatch().furrow;
    if (!furrow || furrow[0] >= 0 || was[1] < 2 || toldLifted) return;
    toldLifted = true;
    toast('The plow lifted: a pair with a tile in each of two rows ends the furrow. A pair in one row starts a new one.');
  });
  // On its gears: a pair meshing them, their teeth engaging with a clunk,
  // its points floating up over its second tile; as the gears turn a
  // notch, a ratchet of clicks; and with no turn of them that would leave
  // a board that can be won, the gears sticking, a grind. The first turn
  // is told, and the first time they stick.
  let toldTurn = game.gearTurns > 0;
  let toldStuck = game.gearsStuck > 0;
  game.on('mesh', ({ b, gears, gearsStuck }) => {
    sound.mesh(gears ? 'turned' : gearsStuck ? 'stuck' : 'meshed');
    setTimeout(() => board.float(`+${POINTS.mesh} ⚙️`, b), 450); // after the pair's own points
    if (gears && !toldTurn) {
      toldTurn = true;
      toast(`Meshed, ${POINTS.mesh} points! The gears turned a notch, the small one one way and the big one the other, carrying the tiles round their rims a place.`);
    } else if (gearsStuck && !toldStuck) {
      toldStuck = true;
      toast(`Meshed, ${POINTS.mesh} points, but the gears stuck: turned either way, they'd have left a board that can't be won, so nothing moved.`);
    }
  });
  // On its locomotive: a pair taken under steam, the engine's chuff, its
  // points floating up over its second tile; a pair with coal stoking the
  // fire, the shovel and the fire roaring up, with the whistle when it
  // brings the steam just to full, and a puff up the stack when some of
  // its coal goes over; and the steam run out, a sigh. The first stoking is
  // told, the first to send coal up the stack, and the first time the
  // steam runs out.
  let toldStoke = game.stokings > 0;
  let toldLost = game.coalLost > 0;
  let toldOut = false;
  game.on('steam', ({ b, steam }) => {
    const { up, stoked, lost, before, after } = steam;
    const out = before > 0 && after === 0;
    sound.steam(stoked ? (lost ? 'lost' : after === FULL ? 'full' : 'stoke') : out ? 'out' : up ? 'chuff' : null);
    if (up) setTimeout(() => board.float(`+${POINTS.steam} ♨️`, b), 450); // after the pair's own points
    if (stoked && !toldStoke) {
      toldStoke = true;
      toast(lost ? `Stoked, but the steam was at ${before} of ${FULL}: it rose to full, and ${lost === 1 ? 'a notch' : `${COUNT_WORDS[lost]} notches`} of the coal went up the stack. Stoke at half or below, and none of it does.` : `Stoked! Coal from the tender raised the steam ${COUNT_WORDS[STOKE]} notches${after === FULL ? ', to full' : ''}. While there's steam up, each pair is worth ${POINTS.steam} points more.`);
      if (lost) toldLost = true;
    } else if (lost && !toldLost) {
      toldLost = true;
      toast(`Stoked at ${before} of ${FULL}: ${lost === 1 ? 'a notch' : `${COUNT_WORDS[lost]} notches`} of that coal went up the stack, over full. Stoke at half or below, and none of it does.`);
    } else if (out && !toldOut) {
      toldOut = true;
      toast(`Out of steam: pairs are worth no more until the fire's stoked. A pair with coal from the tender stokes it ${COUNT_WORDS[STOKE]} notches.`);
    }
  });
  // On the Start of Fall's apple picking: a pair of a numbered suit weighed
  // in, two apples into the basket; a peck, exactly ten pounds, the scale's
  // bell, its points floating up over its second tile; and the basket
  // taken over ten, the apples spilling. The first pair weighed is told,
  // the first peck and the first spill.
  let toldWeigh = game.basket > 0 || game.pecks > 0 || game.spills > 0;
  let toldPeck = game.pecks > 0;
  let toldSpill = game.spills > 0;
  game.on('weigh', ({ b, weigh }) => {
    const { n, peck, spilled, before, after } = weigh;
    sound.weigh(peck ? 'peck' : spilled ? 'spill' : 'weigh');
    if (peck) setTimeout(() => board.float(`+${POINTS.peck} 🧺`, b), 450); // after the pair's own points
    const lb = (w) => `${w} ${w === 1 ? 'pound' : 'pounds'}`;
    if (peck && !toldPeck) {
      toldPeck = toldWeigh = true;
      toast(`A peck, ${POINTS.peck} points! Exactly ten pounds in the basket, and it's emptied for the next.`);
    } else if (spilled && !toldSpill) {
      toldSpill = toldWeigh = true;
      toast(`Spilled! ${lb(before)} and a pair weighing ${n} is over ten: the apples tumbled out, and that pair starts the next basket. Fill it to exactly ten for a peck.`);
    } else if (!toldWeigh) {
      toldWeigh = true;
      toast(`Into the basket: ${lb(after)}. A pair of numbered tiles weighs its number in pounds; fill the basket to exactly ten for a peck, ${POINTS.peck} points. Over ten, the apples spill.`);
    }
  });
  // On its county fair: a car taken after dark, a ride in lights, the
  // calliope's flourish, its points floating up over its second tile; and
  // at dusk, the Ferris wheel's lights coming on. The first car taken by
  // day is told, and dusk.
  let toldByDay = game.carsByDay > 0 || game.dark;
  game.on('ride', ({ b, ride }) => {
    if (ride.lit) {
      sound.ride(ride.cars);
      setTimeout(() => board.float(`+${ride.cars * POINTS.ride} 🎡`, b), 450); // after the pair's own points
    } else if (!toldByDay && !ride.dusk) {
      toldByDay = true;
      toast(`Just a pair by day: the Ferris wheel's lights come on at dusk, in ${game.untilDusk} ${game.untilDusk === 1 ? 'match' : 'matches'}. Keep the cars till then, and each is a ride in lights, ${POINTS.ride} points.`);
    }
  });
  game.on('dusk', () => {
    sound.dusk();
    toast(`Dusk 🌆, and the Ferris wheel's lights are on! Every car taken from now on is a ride in lights, ${POINTS.ride} points.`);
  });
  // On its corn maze: a step along the way through, footsteps on the straw,
  // its points floating up over its second tile; the middle reached, the
  // hand bell rung there, and more; and a wrong turn, footsteps stopping
  // short. The first step and the first wrong turn are told, and the way
  // through found.
  let toldWay = game.steps > 0 || game.wrongTurns > 0;
  let toldWrong = game.wrongTurns > 0;
  game.on('walk', ({ b, walk }) => {
    const { steps, wrong, found } = walk;
    sound.walk(found ? 'found' : steps ? 'step' : 'wrong');
    if (steps) setTimeout(() => board.float(`+${steps * POINTS.footstep + (found ? POINTS.middle : 0)} ${found ? '🚩' : '👣'}`, b), 450); // after the pair's own points
    if (found) {
      toldWay = true;
      toast(`The way through, found 🚩! The middle of the maze, ${POINTS.middle} points more.`);
    } else if (wrong && !toldWrong) {
      toldWrong = toldWay = true;
      toast(`A wrong turn: a tile of the way taken out of turn is just a pair. The way goes on from the next of its tiles, ringed.`);
    } else if (steps && !toldWay) {
      toldWay = true;
      toast(`A step along the way through 🌽, ${POINTS.footstep} points! Take the way's tiles in turn from the gate, the next one ringed, to reach the middle.`);
    }
  });
  // On its scarecrow: a crow landing in the corn, or hopping off a tile
  // taken, a caw; a pair from him scattering them, his sleeves flapping,
  // wings and caws, and bells for a whole flock, its points floating up
  // over its second tile; and a seventh landing, the flock eating its fill
  // and flying off, cawing. The first crow is told, the flock first whole,
  // the first scatter, the first whole flock scattered and the first feast.
  let toldCrow = game.perched > 0;
  let toldFlock = game.wholeFlocks > 0 || game.crowsFed > 0;
  let toldScatter = game.crowsScattered > 0;
  let toldWhole = game.wholeFlocks > 0;
  let toldFed = game.crowsFed > 0;
  game.on('crows', ({ b, crows }) => {
    const { scattered, whole, fed, flock } = crows;
    sound.crows(whole ? 'whole' : scattered ? 'scatter' : fed ? 'fed' : 'land');
    board.crowsMoved(crows);
    if (scattered) setTimeout(() => board.float(`+${scattered * POINTS.crow + (whole ? POINTS.wholeFlock : 0)} 👒`, b), 450); // after the pair's own points
    const many = (n) => `${n} ${n === 1 ? 'crow' : 'crows'}`;
    if (whole && !toldWhole) {
      toldWhole = toldScatter = toldFlock = toldCrow = true;
      toast(`A whole flock scattered 👒! ${many(scattered)}, ${scattered * POINTS.crow} points, and ${POINTS.wholeFlock} more for the whole flock.`);
    } else if (scattered && !toldScatter) {
      toldScatter = toldCrow = true;
      toast(`Shoo! The scarecrow flaps his arms 👒, and ${many(scattered)} ${scattered === 1 ? 'flies' : 'fly'} off, ${scattered * POINTS.crow} points. Wait for a whole flock of ${COUNT_WORDS[FLOCK]} in the corn, and it's ${POINTS.wholeFlock} more.`);
    } else if (fed && !toldFed) {
      toldFed = toldFlock = toldCrow = true;
      toast(`A seventh crow, and they've eaten their fill: the flock flew off, for nothing. Scatter a whole flock of ${COUNT_WORDS[FLOCK]} with a pair from the scarecrow before a seventh lands.`);
    } else if (flock === FLOCK && !toldFlock) {
      toldFlock = toldCrow = true;
      const ringed = game.flapTiles().length ? ', his free pairs ringed' : '';
      toast(`A whole flock of ${COUNT_WORDS[FLOCK]} in the corn! Scatter it now with a pair from the scarecrow${ringed}, for ${FLOCK * POINTS.crow + POINTS.wholeFlock} points, before a seventh lands and they eat their fill.`);
    } else if (flock && !toldCrow) {
      toldCrow = true;
      toast(`A crow lands in the corn, and another will every ${COUNT_WORDS[EVERY]} matches. A pair from the scarecrow himself, both its tiles in him, scatters them all, ${POINTS.crow} points a crow.`);
    }
  });
  // On its flying south: the goose next in line readied by a pair with its
  // tile, a bright honk from it; the lead handed over smoothly, two geese
  // honking back and forth and their wings beating together, its points
  // floating up over the pair's second tile; and the lead changing
  // raggedly, a lone honk and wings beating out of step. The first goose
  // readied is told, the first smooth handover and the first ragged one.
  let toldReady = game.leadSmooth > 0 || game.leading?.ready;
  let toldSmooth = game.leadSmooth > 0;
  let toldRagged = game.leadRagged > 0;
  game.on('lead', ({ b, lead }) => {
    const { readied, change } = lead;
    sound.lead(change || 'ready');
    if (change === 'smooth') setTimeout(() => board.float(`+${POINTS.handover} 🪿`, b), 450); // after the pair's own points
    const next = game.leadChanges ? ` The goose after it in line is ringed now.` : '';
    if (change === 'smooth' && !toldSmooth) {
      toldSmooth = toldReady = true;
      toast(`The lead handed over smoothly 🪿, ${POINTS.handover} points! The lead goose drops back, and the goose you readied takes the point.${next}`);
    } else if (change === 'ragged' && !toldRagged) {
      toldRagged = true;
      toast(`The lead goose tired, and the lead changed raggedly: the goose next in line wasn't ready. To hand the lead over smoothly, take a pair with the ringed goose's tile, any tile of its kind with it, before the lead tires.${next}`);
    } else if (readied && !change && !toldReady) {
      toldReady = true;
      toast(`The goose next in line is ready 🪿! When the lead goose tires, in ${game.untilLeadTires} ${game.untilLeadTires === 1 ? 'match' : 'matches'}, it takes the point smoothly, for ${POINTS.handover} points.`);
    }
  });
  // On its harvest moon: a pair brought in by moonlight, a soft peal of
  // bells, its points floating up over its second tile; and the moon
  // moving a row, an owl hooting in the night. The first pair brought in
  // is told, and the moon's first rising and its first setting.
  const moved = game.moonEvery ? Math.floor(game.matches / game.moonEvery) : 0; // the moon's moves so far: up the board's rows, then down
  let toldHarvest = game.harvest > 0;
  let toldRise = moved > 0;
  let toldSet = moved >= game.layout.height / 2;
  game.on('moonlight', ({ b, moonlight, moonMoved }) => {
    const words = [];
    if (moonlight) {
      sound.moonlight();
      setTimeout(() => board.float(`+${POINTS.moonlight} 🌕`, b), 450); // after the pair's own points
      if (!toldHarvest) {
        toldHarvest = true;
        words.push(`Brought in by moonlight 🌕! A pair with both its tiles in the moonlit row: ${POINTS.moonlight} points.`);
      }
    }
    if (moonMoved) {
      setTimeout(() => sound.owl(), moonlight ? 600 : 150);
      if (moonMoved === 'rises' && !toldRise) {
        toldRise = true;
        words.push(`The moon rises a row 🌕, as it will every ${COUNT_WORDS[game.moonEvery]} matches, up to the top of the board, and then it sets again.`);
      } else if (moonMoved === 'sets' && !toldSet) {
        toldSet = toldRise = true;
        words.push(`The moon is over the top, and sets 🌕, back down a row every ${COUNT_WORDS[game.moonEvery]} matches.`);
      }
    }
    if (words.length) toast(words.join(' '));
  });
  // On its lighthouse: footsteps on the stairs, for a pair with a tile from
  // them.
  game.on('match', ({ a, b }) => {
    const stairs = game.layout.stairs;
    if (stairs && (stairs[a] || stairs[b])) setTimeout(() => sound.stairs(), 120);
  });
  game.on('treat', ({ treat }) => {
    sound.treat();
    toast(gifts.came(gifts.names[treat]));
  });
  game.on('turn', turned);
  game.on('win', () => {
    // its day's music, and the last day's its own, where a holiday has them;
    // on Groundhog Day, as the groundhog forecasts, an early spring under par
    sound.win({ day: runDay, last: runDay >= 0 && runDay === RUNS[runId].days.length - 1, spring: played() < par(game) });
    won();
  });
  game.on('stuck', () => {
    sound.stuck();
    stuck();
  });
  elapsed = playedFor;
  started = 0;
  finished = false;
  cover(true); // until its clock starts
  const turn = game.history.find((e) => e.souls);
  woke = turn ? turn.souls.length : 0;
  prompted = false;
  setTwist(twist);
  update();
}

// Makes a move again; false for a pair that can't be taken.
function redo([what, a, b]) {
  if (what === 'm') return game.match(a, b) !== null;
  else if (what === 'u') game.undo();
  else if (what === 's') game.shuffle();
  else if (what === 'c') game.shuffle({ cat: true });
  else if (what === 'k') game.useKey(a);
  else if (what === 'f') game.save(a);
  else if (what === 'h') game.hint();
  else if (what === 'l') game.useCandle();
}

function record(move) {
  moves.push(move);
  store();
  update();
}

// Starts an hour of the Long Night, or goes on with one from where it was left.
function beginHour(at, keep = null) {
  const spec = HOURS[at];
  const seed = keep ? keep.seed : newSeed();
  play({ layout: spec.layout, options: gameOptions(at), seed, replay: keep ? keep.moves : [], playedFor: keep ? keep.elapsed : 0, at, twist: spec.twist || '' });
  saved.playing = { hour: at, seed, moves, elapsed };
  saved.theme = 'halloween';
  saved.table = 'halloween';
  store();
  history.replaceState(null, '', location.pathname + location.search);
  if (keep) {
    run();
    toast(`Back at ${spec.name}.`);
  } else {
    showCard(`${spec.name}: ${spec.title}`, spec.text, [['Play', () => (hideCard(), run())]]);
  }
}

// A board outside the night, as often as you like: the turtle, or any other
// board by its name, with or without a midnight.
// The turtle, played any time, wears its own faces, a turtle's pond, and
// speaks its own words, its treats and its turning over; any other wears
// the faces of the holiday chosen, as the page wears its look, and speaks
// its words; a day's board wears and speaks its holiday's. Like the night's, the board in play is kept,
// to go on with after a reload or a visit to the night: `keep` is that
// board.
let freeKey = 'turtle'; // the board free play deals,
let freeTurn = 0; // and after how many matches its tiles turn over, if they do
function freePlay(key = 'turtle', seed = newSeed(), turnAt = 0, keep = null) {
  if (!FREE[key]) key = 'turtle';
  // A holiday's board before the holiday opens, unless every board is
  // open: a turtle instead. A holiday's boards still being made play
  // freely, to try them.
  const owner = holidayOf(FREE[key]);
  const shut = owner && owner.ready && !playable(owner) ? owner : null;
  if (shut) [key, turnAt, keep] = ['turtle', 0, null];
  freeKey = key;
  freeTurn = turnAt;
  // A holiday's day's board plays by its day's rules, and gives its own
  // treats or none; any other is told in the words of the tiles it wears.
  const today = dayFor(FREE[key]);
  const { options, ...rest } = today ? dayPlay(today) : { options: {}, faces: freeFaces(key), ...wordsOf(freeFaces(key)), twist: freeTwist(freeFaces(key), turnAt) };
  if (turnAt) options.turnAt = turnAt;
  play({ layout: FREE[key], options, seed, replay: keep ? keep.moves : [], playedFor: keep ? keep.elapsed : 0, ...rest });
  saved.free = { key, seed, turnAt, moves, elapsed };
  saved.table = 'free';
  store();
  history.replaceState(null, '', `#play/${key}/${seed}${turnAt ? `/${turnAt}` : ''}`);
  const fresh = !moves.length;
  if (today && fresh) dayCard(today);
  else run();
  if (shut) toast(`${shut.name}'s boards open on ${short(opensOn(shut))}. Until then, a turtle.`);
  else if (!fresh) toast(`Back to your ${game.layout.name.toLowerCase()}.`);
}

// The holiday a board belongs to, which must be open for it to be played:
// the night's are Halloween's, the week's Thanksgiving's, the twelve days'
// Christmas's, the countdown's and New Year's Day's New Year's, the love
// story's Valentine's Day's, the Start of Spring's, April Showers', the
// beach season's, Independence Day's, Labor Day's and the Start of Fall's
// their own, and the turtle is no one's.
function holidayOf(layout) {
  if (HOURS.some((h) => h.layout === layout)) return theme('halloween');
  if (dayOf(layout)) return theme('thanksgiving');
  if (dayOfChristmas(layout)) return theme('christmas');
  if (groundhogOf(layout)) return theme('groundhog');
  if (chapterOf(layout)) return theme('valentines');
  if (showerOf(layout)) return theme('showers');
  if (springOf(layout)) return theme('spring');
  if (summerOf(layout)) return theme('summer');
  if (independenceOf(layout)) return theme('independence');
  if (laborOf(layout)) return theme('labor');
  if (fallOf(layout)) return theme('fall');
  return newYearOf(layout) ? theme('new-year') : null;
}

// The day a board is for, if it is one of Thanksgiving week's, one of
// Christmas's twelve, one of New Year's, its countdown's or New Year's
// Day's, a chapter of Valentine's love story, of the Start of Spring's, of
// April Showers', of the beach season's, of Independence Day's or of the
// Start of Fall's, or an hour of Labor Day's: played freely, it plays by
// that day's rules.
const dayFor = (layout) => dayOf(layout) || dayOfChristmas(layout) || newYearOf(layout) || groundhogOf(layout) || chapterOf(layout) || springOf(layout) || showerOf(layout) || summerOf(layout) || independenceOf(layout) || laborOf(layout) || fallOf(layout);

// ------------- Thanksgiving week, Christmas's twelve days, and New Year's boards

// The holidays played as runs of days, reached in turn, as the Long Night's
// hours are: Thanksgiving week, Christmas's twelve days, New Year's boards,
// the countdown from the 10 to the 1 and then New Year's Day, Valentine's
// love story, a chapter a board, from Cupid's bow to the ring, the Start of
// Spring, from in like a lion to out like a lamb, April Showers, from the
// first shower to May Day, the Summer Beach Season, a day at the beach
// from a pail and spade to the sunset, Independence Day, the parade, from
// the fife and drum at its head to the fireworks after dark, Labor Day, a
// day's work, an hour a board, from punching in at nine to the whistle at
// quitting time, and the Start of Fall, from green to gold, a sign of fall
// a board, from the school bus to the leaves turning. For each: its days;
// where its progress is kept in saved, as the night's is; and the words
// its card and its end are told in. New Year's also has the ball on its
// card, dropping a notch with each board of the countdown cleared, and
// words for each one cleared.
const RUNS = {
  thanksgiving: {
    days: DAYS,
    progress: () => saved.week,
    title: 'Thanksgiving week',
    intro: 'Eight boards, one a day from the Sunday before Thanksgiving to the Sunday after. Each day you reach can be played again.',
    begin: 'Begin on the first Sunday',
    back: 'Back to the week',
    meanwhile: 'Thanksgiving week',
    score: "Your week's score",
    over: ['The week is over', 'You have seen Thanksgiving week through, from the traffic there to the Sunday Scaries.'],
  },
  christmas: {
    days: TWELVE_DAYS,
    progress: () => saved.twelve,
    title: 'The Twelve Days of Christmas',
    intro: 'Twelve boards, one for each gift of the song, from a partridge in a pear tree to twelve drummers drumming on Twelfth Night. Each day you reach can be played again.',
    begin: 'Begin on the first day',
    back: 'Back to the twelve days',
    meanwhile: "Christmas's twelve days",
    score: 'Your Christmas score',
    over: ['Twelfth Night is over', 'You have seen the twelve days of Christmas through, from a partridge in a pear tree to the drummers on Twelfth Night.'],
  },
  'new-year': {
    days: NEW_YEAR,
    progress: () => saved.newyear,
    title: "The countdown to New Year's",
    intro: "Ten boards counted down from the 10 to the 1, the ball dropping a notch with each one you clear and landing at midnight, halfway through the 1; then New Year's Day, with a resolution to keep. Each board you reach can be played again.",
    begin: 'Begin the countdown',
    back: 'Back to the countdown',
    meanwhile: "New Year's countdown",
    score: "Your New Year's score",
    over: ['Happy New Year!', 'You have counted the old year out, from the 10 down to midnight, and seen the new one in.'],
    figure: ballFigure,
    cleared: (at) => {
      const left = NEW_YEAR.length - 2 - at; // boards still to clear before the 1's midnight
      if (at < NEW_YEAR.length - 2) return `The ball drops a notch: ${left} ${left === 1 ? 'board' : 'boards'} to midnight.`;
      return at === NEW_YEAR.length - 2 ? 'The ball has landed: happy New Year!' : '';
    },
  },
  valentines: {
    days: LOVE_STORY,
    progress: () => saved.valentines,
    title: "Valentine's Day: a love story",
    intro: 'Eight boards, a love story told a chapter at a time, from Cupid taking aim to the ring, when the question is popped. Each chapter you reach can be played again.',
    begin: 'Begin the first chapter',
    back: 'Back to the love story',
    meanwhile: "Valentine's love story",
    score: "Your Valentine's score",
    over: ['Yes!', 'The question is answered: you have seen the love story through, from Cupid taking aim to the ring.'],
  },
  spring: {
    days: SPRING,
    progress: () => saved.spring,
    title: 'The Start of Spring: in like a lion, out like a lamb',
    intro: "Eight boards, from a lion's head to a lamb, as March comes in like a lion and goes out like a lamb, the sky clearing as winter gives way to spring. Each chapter you reach can be played again.",
    begin: 'Begin with the lion',
    back: 'Back to the Start of Spring',
    meanwhile: "The Start of Spring's chapters",
    score: 'Your Start of Spring score',
    over: ['Spring is here!', 'March came in like a lion and went out like a lamb: you have seen the season through, from the lion to the lamb in the new grass.'],
  },
  showers: {
    days: SHOWERS,
    progress: () => saved.showers,
    title: 'April Showers: from showers to flowers',
    intro: "Eight boards, from the first shower to May Day, the sky clearing as they go: April's rain, then May's flowers. Each chapter you reach can be played again.",
    begin: 'Begin with the first shower',
    back: 'Back to April Showers',
    meanwhile: "April Showers' chapters",
    score: 'Your April Showers score',
    over: ['May Day!', 'April showers bring May flowers: you have seen the season through, from the first shower to the May basket.'],
  },
  summer: {
    days: SUMMER,
    progress: () => saved.summer,
    title: 'The Summer Beach Season: a day at the beach',
    intro: 'Eight boards, a day at the beach from a pail and spade in the morning to the sun setting into the sea, the sky warming as the day goes on. Each chapter you reach can be played again.',
    begin: 'Begin with the pail and spade',
    back: 'Back to the beach',
    meanwhile: "The beach season's chapters",
    score: 'Your beach season score',
    over: ['What a day at the beach!', 'From a pail and spade in the morning to the sun setting into the sea: you have seen the beach season through.'],
  },
  independence: {
    days: INDEPENDENCE,
    progress: () => saved.independence,
    title: 'Independence Day: the parade',
    intro: 'Eight boards, the Fourth of July parade going by, from the fife and drum at its head to the fireworks after dark, the sky deepening from a bright July morning to dusk. Each chapter you reach can be played again.',
    begin: 'Begin with the fife and drum',
    back: 'Back to the parade',
    meanwhile: "Independence Day's chapters",
    score: 'Your Independence Day score',
    over: ['Happy Fourth of July!', 'From the fife and drum at the head of the parade to the fireworks over the town: you have seen the Fourth through.'],
  },
  labor: {
    days: LABOR_DAY,
    progress: () => saved.labor,
    title: "Labor Day: a day's work",
    intro: 'Eight boards, an hour each of the eight-hour day, from punching in at nine to the whistle at quitting time, a trade at work in each, the sky going from a clear morning to the gold of late afternoon. Each hour you reach can be played again.',
    begin: 'Punch in at 9 am',
    back: "Back to the day's work",
    meanwhile: "Labor Day's hours",
    score: 'Your Labor Day score',
    over: ['Happy Labor Day!', "From punching in at nine to the whistle at quitting time: you have put in a full day's work."],
  },
  fall: {
    days: FALL,
    progress: () => saved.fall,
    title: 'The Start of Fall: from green to gold',
    intro: "Eight boards, a sign of fall each, from the school bus on the first day of school to the maple turning at the equinox, the sky going from a clear September morning to fall's gold. Each chapter you reach can be played again.",
    begin: 'Begin with the school bus',
    back: 'Back to the Start of Fall',
    meanwhile: "The Start of Fall's chapters",
    score: 'Your Start of Fall score',
    over: ['Fall is here!', 'From the school bus on the first day of school to the maple turning gold: you have seen summer turn to fall.'],
  },
  // Groundhog Day: one board, dealt afresh each day from the date, the
  // same for everyone, and played again as often as one likes (daily).
  groundhog: {
    days: [GROUNDHOG_DAY],
    progress: () => saved.groundhog,
    daily: true,
    title: 'Groundhog Day',
    intro: "It's Groundhog Day, again: one board a day, the same deal for everyone. Play it as often as you like until you get it just right, and come back tomorrow for a new one.",
    begin: "Play today's board",
    back: "Back to today's board",
    meanwhile: "Groundhog Day's board of the day",
    score: '',
    over: ['', ''],
  },
};

// The holidays this player has seen in the Holidays menu, open to all, each
// with the day it last did, as '2026-11-20' (`seen`): they stay open to them
// to the end of the year. A save from before they were kept counts each
// holiday it has played, a board cleared or one with moves made, as seen on
// the 11th of December 2026, the day they came in, if it can have seen it
// open to all, so that one played then stays open to the end of that year:
// Thanksgiving, for one who played its week, or Halloween; the rest, played
// when each was open to the end of the year, or by the word, had come and
// gone before the game was (mendSeen, in themes.js). For a day, a save had
// every holiday it had played so, and keeps only those. It is kept with
// the rest the next time the game is.
{
  const began = (p) => Boolean(p && (p.reached > 0 || Object.keys(p.best || {}).length || (p.playing && p.playing.moves && p.playing.moves.length)));
  const played = () => [...(began(saved) ? ['halloween'] : []), ...Object.entries(RUNS).filter(([, r]) => !r.daily && began(r.progress())).map(([id]) => id)];
  saved.seen = mendSeen(saved.seen, saved.seen ? [] : played());
}

// New Year's ball on its pole, for the countdown's card: a notch down for
// each board of the countdown cleared, and landed once the 1 is cleared, or
// with the 1 on the table, once its clock has struck midnight; with the year
// it lands on, the one to come, or, on the 1st and 2nd of January, the one
// just begun.
function ballFigure() {
  const reached = saved.newyear.reached;
  const one = NEW_YEAR.length - 2;
  const landed = reached > one || (runId === 'new-year' && runDay === one && Boolean(game) && game.sides.length > 1 && !game.turnAhead);
  return ballDrop(Math.min(reached, one + 1), landed, boardsFor(theme('new-year')).getFullYear());
}

// A day's name in the middle of a sentence: the first day, Monday, or the 9.
const named = (d) => d.called || d.name.replace(/^The /, 'the ');

// What play() wants for a day's board: its options, the treats it gives or
// none, in its own words or its holiday's, its nap, the words its turning
// over is told in, its holiday's faces: Thanksgiving's, Christmas's, New
// Year's, Groundhog Day's, Valentine's, the Start of Spring's, April
// Showers', the beach season's, Independence Day's, Labor Day's or the
// Start of Fall's; its look, the parts of a board whose tiles are tinted
// by them, as May Day's basket and the lion are; and its twist, in a few
// plain words, for the top of the board.
function dayPlay(d) {
  const options = { ...dayOptions(d) };
  const napFrom = d.nap ? Math.round((d.layout.count / 2) * d.nap.by) : 0;
  const faces = DAYS.includes(d) ? 'thanksgiving' : TWELVE_DAYS.includes(d) ? 'christmas' : NEW_YEAR.includes(d) ? 'new-year' : d === GROUNDHOG_DAY ? 'groundhog' : LOVE_STORY.includes(d) ? 'valentines' : SHOWERS.includes(d) ? 'showers' : SPRING.includes(d) ? 'spring' : SUMMER.includes(d) ? 'summer' : INDEPENDENCE.includes(d) ? 'independence' : LABOR_DAY.includes(d) ? 'labor' : FALL.includes(d) ? 'fall' : 'halloween';
  return {
    options,
    treatSet: d.gifts || wordsOf(faces).treatSet,
    treatBar: Boolean(options.treats),
    napAt: napFrom ? { from: napFrom, to: napFrom + d.nap.matches } : null,
    turnSet: d.words || 'midnight',
    faces,
    look: d.look || null,
    twist: d.twist || '',
  };
}

// A day's card, before its board: what is new, and today's list or
// doorbusters, on a board with them.
function dayCard(d) {
  let text = d.text;
  if (game.list) text += ` Today's list: ${listNames(game.list.kinds)}.`;
  if (game.busters) text += ` Today's doorbusters: ${listNames(game.busters.map((b) => MATCH[game.faces[b.tiles[0]]]))}.`;
  if (game.robin && game.robin.song) text += ` Her first song: ${songWords(game.robin.song)}.`;
  showCard(`${d.name}: ${d.title}`, text, [['Play', () => (hideCard(), run())]]);
}

// Starts a day of a run, or goes on with one from where it was left, as
// beginHour does an hour of the night.
function beginDay(id, at, keep = null) {
  const r = RUNS[id];
  const d = r.days[at];
  // Groundhog Day's board is the day's: today's, dealt from the date, or
  // the one in play, kept from the day it was begun.
  if (r.daily) boardDate = keep && keep.date ? keep.date : dayKey(today());
  const seed = keep ? keep.seed : r.daily ? daySeed(boardDate) : newSeed();
  play({ layout: d.layout, seed, replay: keep ? keep.moves : [], playedFor: keep ? keep.elapsed : 0, onDay: at, ofRun: id, ...dayPlay(d) });
  r.progress().playing = r.daily ? { day: at, seed, moves, elapsed, date: boardDate } : { day: at, seed, moves, elapsed };
  saved.theme = id;
  saved.table = id;
  store();
  history.replaceState(null, '', location.pathname + location.search);
  if (keep) {
    run();
    toast(`Back to ${r.daily ? "today's board" : named(d)}.`);
  } else if (r.daily) dailyCard();
  else dayCard(d);
}

// A run's board in progress: kept, with moves made on it, and not yet
// cleared. Choosing the holiday goes back to it; with none, its boards are
// listed, to choose one.
function runInPlay(id) {
  const p = RUNS[id].progress().playing;
  return p && RUNS[id].days[p.day] && stillToday(id, p) && p.moves.length > 0 ? p : null;
}

// Whether a run's board in play is still to be played: always, but on
// Groundhog Day only while it is the day it was the board of.
const stillToday = (id, p) => !RUNS[id].daily || p.date === dayKey(today());

// A day from a run's card: the run's board in play, if it is that day's, or
// else the day dealt afresh, once the player has agreed to give up a board
// begun on another day.
function toDay(id, i) {
  const days = RUNS[id].days;
  const w = runInPlay(id);
  if (w && w.day === i) {
    if (runId === id && runDay === i) {
      hideCard();
      run();
    } else beginDay(id, i, w);
    return;
  }
  if (w && w.moves.length) {
    askToLose({ which: `your board on ${named(days[w.day])}`, then: `${named(days[i])} begins`, go: () => beginDay(id, i), back: () => runMenu(id), keep: 'Keep it' });
    return;
  }
  beginDay(id, i);
}

// A run's score: the best score on each day, added up.
function runScore(id) {
  const scores = Object.values(RUNS[id].progress().scores);
  if (!scores.length) return '';
  return `${RUNS[id].score}, your best each day added up, is ${signed(scores.reduce((a, b) => a + b, 0), '')}.`;
}

// A run's boards, to choose one, as the Long Night's hours are Halloween's:
// shown when the holiday is chosen with none of them in progress. Each day
// reached so far can be played, with its best score, and the latest one
// reached is the one to go on to; the days still to come are greyed out,
// unless every board is open.
function runMenu(id) {
  const r = RUNS[id];
  if (r.daily) return dailyMenu(id);
  hold();
  wear(theme(id));
  sky();
  const reached = r.progress().reached;
  const scores = r.progress().scores;
  const actions = [[reached > 0 ? `On to ${named(r.days[reached])}` : r.begin, () => toDay(id, reached)]];
  if (leaderboard.on) actions.push(['Leaderboard', () => showLeaderboard(id)]);
  actions.push(['Back', showHolidays]);
  const days = r.days.map((d, i) => ({
    label: d.name,
    sub: scores[i] !== undefined ? `★ ${signed(scores[i], '')}` : d.title,
    act: () => toDay(id, i),
    disabled: i > reached && !everyBoard,
  }));
  showCard(`${theme(id).icon} ${r.title}`, `${r.intro} ${runScore(id)}`.trim(), actions, days);
  $('card-grid').classList.add('themes'); // room for the days' names
  if (r.figure) showFigure(r.figure());
}

// A day of a run cleared: its best kept, the next day reached, and on its
// last day, the run seen through.
function wonDay(total, time, lines, timing) {
  const id = runId;
  const r = RUNS[id];
  if (r.daily) return dailyWon(total, time, lines, timing);
  const w = r.progress();
  const at = runDay;
  const best = w.scores[at];
  const better = best === undefined || total > best;
  if (better) {
    w.scores[at] = total;
    w.times[at] = Math.floor(time);
  }
  if (!w.best[at] || time < w.best[at]) w.best[at] = time;
  w.reached = Math.max(w.reached, Math.min(at + 1, r.days.length - 1));
  w.playing = null;
  store();
  const where = SEASONS[id].boards[at].id;
  const topped = keepTop(where, total, time);
  const note = best === undefined ? '' : better ? ' Your best yet.' : ` Your best is ${signed(best, '')}.`;
  const last = at === r.days.length - 1;
  if (last) {
    showCard(r.over[0], `${r.over[1]} ${runScore(id)}`, [
      ['Begin again', () => beginDay(id, 0)],
      ['Holidays', showHolidays],
      ...toLeaderboard(id, SEASONS[id].overall),
    ], [], lines);
  } else {
    const words = r.cleared ? ` ${r.cleared(at)}` : '';
    showCard(`${r.days[at].name}: cleared`, `${timing}${note}${words}`, [
      [`On to ${named(r.days[at + 1])}`, () => beginDay(id, at + 1)],
      ['Play it again', () => beginDay(id, at)],
      ...toLeaderboard(id, where),
    ], [], lines);
  }
  if (topped && last) postAndRank(SEASONS[id].overall, overallOf(id).score, (place) => ` ${r.score} is ${place} on the leaderboard.`);
  else if (topped) postAndRank(where, total);
}

// ------------------------------------------------------------ Groundhog Day

// Groundhog Day's card, shown when it is chosen with today's board not in
// progress: today's board, the same for everyone, to play as often as you
// like; the best today, the days in a row cleared, and the week's days,
// Sunday to Saturday, each with its best, today's to play. And the
// leaderboard.
function dailyMenu(id) {
  const r = RUNS[id];
  hold();
  wear(theme(id));
  sky();
  const key = dayKey(today());
  const days = r.progress().days;
  const actions = [[days[key] && days[key].clears ? 'Play it again' : r.begin, () => beginDay(id, 0)]];
  if (leaderboard.on) actions.push(['Leaderboard', () => showLeaderboard(id)]);
  actions.push(['Back', showHolidays]);
  const week = weekOf(key).map((k) => ({
    label: new Date(`${k}T12:00`).toLocaleDateString('en-US', { weekday: 'short' }),
    sub: days[k] && days[k].score !== undefined ? `★ ${signed(days[k].score, '')}` : k === key ? 'today' : '–',
    act: () => beginDay(id, 0),
    disabled: k !== key,
    on: k === key,
  }));
  showCard(`${theme(id).icon} ${r.title}`, `${r.intro}${dailyWords(key)}`, actions, week);
}

// How a day's board has gone: the best so far, how often cleared, and the
// days in a row cleared, up to it.
function dailyWords(key) {
  const day = saved.groundhog.days[key];
  const streak = streakOf(saved.groundhog.days, key);
  const best = day && day.score !== undefined ? ` Your best today is ${signed(day.score, '')}${day.clears > 1 ? `, cleared ${day.clears} times` : ''}.` : '';
  return `${best}${streak > 1 ? ` You've cleared the board of the day ${streak} days in a row.` : ''}`;
}

// The card before the day's board: what Groundhog Day is, and the best so far.
function dailyCard() {
  const d = GROUNDHOG_DAY;
  showCard(`${d.name}: ${short(new Date(`${boardDate}T12:00`))}`, `${d.text}${dailyWords(boardDate)}`, [['Play', () => (hideCard(), run())]]);
}

// The day's board cleared: the best for its day kept, how often it has been
// cleared, and the groundhog's forecast, an early spring for a board
// cleared under par and otherwise six more weeks of winter. To play again,
// the same deal, while the day lasts.
function dailyWon(total, time, lines, timing) {
  const id = runId;
  const g = RUNS[id].progress();
  const key = boardDate;
  const day = g.days[key] || { clears: 0 };
  const best = day.score;
  const better = best === undefined || total > best;
  if (better) Object.assign(day, { score: total, time: Math.floor(time) });
  day.clears = (day.clears || 0) + 1;
  g.days[key] = day;
  for (const old of Object.keys(g.days).sort().slice(0, -400)) delete g.days[old]; // a year and more is plenty
  g.playing = null;
  store();
  const where = dayBoard(key);
  const topped = keepTop(where, total, time);
  for (const old of Object.keys(saved.tops).filter(isDayBoard).sort().slice(0, -400)) delete saved.tops[old];
  const early = time < par(game);
  const note = best === undefined ? '' : better ? ' Your best today yet.' : ` Your best today is ${signed(best, '')}.`;
  const streak = streakOf(g.days, key);
  const forecast = early ? 'Under par, the groundhog sees no shadow. 🌷' : 'The groundhog sees his shadow. ❄️ Clear it under par for an early spring.';
  showCard(early ? 'An early spring!' : 'Six more weeks of winter', `${timing} ${forecast}${note}${streak > 1 ? ` That's ${streak} days in a row.` : ''}`, [
    ['Play it again', () => beginDay(id, 0)],
    ['Holidays', showHolidays],
    ...toLeaderboard(id, where),
  ], [], lines);
  if (topped) postAndRank(where, total, (place) => ` You're ${place} on today's leaderboard.`);
}

function turned({ souls }) {
  woke = souls.length;
  const night = game.sideName === 'night';
  sound[turnWords.ring(night)]();
  toast(`${turnWords.turned(night)} ${turnWords.woke(woke)}`);
  // On New Year's and the Fourth, fireworks over the board: as the clock
  // finishes striking twelve, or the first rocket bursts, or with no
  // sound, once the tiles have turned.
  const fireworks = turnWords.fireworks;
  if (fireworks) {
    const wait = sound.on ? fireworks.at : 1000;
    fireworks.sparks.forEach((s, k) => setTimeout(() => board.float(s, game.freeTiles()[k * 3] ?? -1), wait + k * 220));
  }
  const earned = woke ? woke * POINTS.soul : POINTS.clean;
  setTimeout(() => board.float(signed(earned), -1, earned < 0), 900); // once the tiles have turned
  update();
}

// A cleared board: its score, line by line, and the best for its hour kept.
function won() {
  finished = true;
  hold();
  const time = played();
  const { total, rows } = scoreOf(game, time, turnWords.score);
  const lines = [...rows, ['Score', '', total]];
  const timing = `In ${clock(time)}, against a par of ${clock(par(game))}.`;
  update();
  if (runDay >= 0) return wonDay(total, time, lines, timing);
  if (hour < 0) {
    // A turtle dealt as it is, with no turning over, goes on the leaderboard.
    const turtle = freeKey === 'turtle' && !freeTurn ? SEASONS.turtle.boards[0].id : null;
    saved.free = null;
    store();
    const topped = turtle && keepTop(turtle, total, time);
    showCard('The board is clear!', timing, [['Deal again', dealAgain], ['Holidays', showHolidays], ...(turtle ? toLeaderboard('turtle', turtle) : [])], [], lines);
    if (topped) postAndRank(turtle, total);
    return;
  }
  const spec = HOURS[hour];
  const best = saved.scores[hour];
  const better = best === undefined || total > best;
  if (better) {
    saved.scores[hour] = total;
    saved.times[hour] = Math.floor(time);
  }
  if (!saved.best[hour] || time < saved.best[hour]) saved.best[hour] = time;
  saved.reached = Math.max(saved.reached, Math.min(hour + 1, HOURS.length - 1));
  saved.playing = null;
  store();
  const topped = keepTop(boardOf(hour), total, time);
  const note = best === undefined ? '' : better ? ' Your best yet.' : ` Your best is ${signed(best, '')}.`;
  if (hour === HOURS.length - 1) {
    showCard('Dawn', `The sun is up, and you have seen the Long Night through. ${nightScore()}`, [
      ['Begin again', () => beginHour(0)],
      ['Holidays', showHolidays],
      ...toLeaderboard('halloween', NIGHT),
    ], [], lines);
  } else {
    showCard(`${spec.name}: cleared`, `${timing}${note}`, [
      [`On to ${HOURS[hour + 1].name}`, () => beginHour(hour + 1)],
      ['Play it again', () => beginHour(hour)],
      ...toLeaderboard('halloween', boardOf(hour)),
    ], [], lines);
  }
  if (topped && hour === HOURS.length - 1) postAndRank(NIGHT, overallOf('halloween').score, (place) => ` Your night is ${place} on the leaderboard.`);
  else if (topped) postAndRank(boardOf(hour), total);
}

// The night score: the best score at each hour, added up.
function nightScore() {
  const scores = Object.values(saved.scores);
  if (!scores.length) return '';
  return `Your night score, your best at each hour added up, is ${signed(scores.reduce((a, b) => a + b, 0), '')}.`;
}

function stuck() {
  const actions = [['Shuffle', () => help('shuffle')], ['Undo', () => help('undo')]];
  if (game.treats.cat) actions.unshift([gifts.buttons.cat, () => help('cat')]);
  if (game.treats.key) actions.push([gifts.buttons.key, () => help('key')]);
  actions.push(['Give up', giveUp]);
  showCard('No pairs left', 'Shuffle the tiles left, take back a move, or give up the board.', actions);
}

// Halloween's boards, the Long Night's hours, to choose one: shown when the
// holiday is chosen with none of them in progress. Each hour reached so far
// can be played, with its best score, and the latest one reached is the one
// to go on to; the hours still to come are greyed out, unless every board
// is open. And the leaderboard.
function menu() {
  hold();
  wear(theme('halloween'));
  sky();
  const actions = [[saved.reached > 0 ? `On to ${HOURS[saved.reached].name}` : 'Begin at 6 pm', () => toHour(saved.reached)]];
  if (leaderboard.on) actions.push(['Leaderboard', () => showLeaderboard('halloween')]);
  actions.push(['Back', showHolidays]);
  const hours = HOURS.map((h, i) => ({
    label: h.name,
    sub: saved.scores[i] !== undefined ? `★ ${signed(saved.scores[i], '')}` : '',
    act: () => toHour(i),
    disabled: i > saved.reached && !everyBoard,
  }));
  const intro = 'Thirteen boards, one an hour from dusk to dawn. Each hour you reach can be played again.';
  showCard('The Long Night', `${intro} ${nightScore()}`.trim(), actions, hours);
}

// The switches under the holidays in the menu: the magnifier, and dimming;
// and the box for the word, or once it has been given, every board's switch.
function showOptions() {
  $('magnify').checked = magnifying;
  $('dim').checked = dimming;
  $('every').checked = everyBoard;
  $('every-switch').hidden = !wordGiven;
  $('word').hidden = wordGiven;
  $('card-options').hidden = false;
}

// The night's board in progress: kept, with moves made on it, and not yet
// cleared. Choosing Halloween goes back to it; with none, its hours are
// listed, to choose one.
function nightInPlay() {
  const p = saved.playing;
  return p && HOURS[p.hour] && p.moves.length > 0 ? p : null;
}

// An hour from the menu: the night's board in play, if it is at that hour,
// or else the hour dealt afresh, once the player has agreed to give up a
// board begun at another hour.
function toHour(i) {
  const night = nightInPlay();
  if (night && night.hour === i) {
    if (hour === i) {
      hideCard();
      run();
    } else beginHour(i, night);
    return;
  }
  if (night && night.moves.length) {
    askToLose({ which: `your board at ${HOURS[night.hour].name}`, then: `${HOURS[i].name} begins`, go: () => beginHour(i), back: () => menu(), keep: 'Keep it' });
    return;
  }
  beginHour(i);
}

// The turtle: the one on the table, or kept, if there is one, or else a new
// deal, once the player has agreed to give up any other board begun outside
// the holidays' own.
function toTurtle() {
  const f = saved.free;
  if (f && f.key === 'turtle' && hour < 0 && runDay < 0 && game && !finished) {
    hideCard();
    run();
  } else if (f && f.key === 'turtle') freePlay(f.key, f.seed, f.turnAt, f);
  else if (f && f.moves.length) {
    askToLose({ which: `your ${FREE[f.key].name.toLowerCase()}`, then: 'a turtle is dealt', go: () => freePlay(), back: showHolidays, keep: 'Keep it' });
  } else freePlay();
}

// Another deal of the board free play dealt last.
const dealAgain = () => freePlay(freeKey, newSeed(), freeTurn);

// Gives up the board in play, once the player has said so: an hour of the
// night or a day of a run deals afresh, with no moves on it, and its
// holiday's boards come up, to choose one; today's board on Groundhog Day
// starts over; and outside them, a new board is dealt.
function giveUp() {
  const [h, id, at] = [hour, runId, runDay];
  const daily = at >= 0 && RUNS[id].daily;
  askToLose({
    which: 'this board',
    then: daily ? "today's board starts over" : h >= 0 || at >= 0 ? 'you choose a board again' : 'a new one is dealt',
    go: h >= 0 ? () => (beginHour(h), menu()) : daily ? () => beginDay(id, at) : at >= 0 ? () => (beginDay(id, at), runMenu(id)) : dealAgain,
    back: () => (hideCard(), run()),
  });
}

// A new deal outside the night: at once, unless this one has moves to lose.
function newDeal() {
  if (!finished && moves.length) giveUp();
  else dealAgain();
}

// Asks before throwing away a board with moves on it: which board, and what
// happens instead. The way back, `keep`, comes first, so that a key pressed
// without thinking keeps the board.
function askToLose({ which, then, go, back, keep = 'Keep playing' }) {
  hold();
  showCard(`Give up ${which}?`, `The moves made on it will be lost, and ${then}.`, [[keep, back], ['Give up', go]]);
}

// ----------------------------------------------------------- the holidays

// The holiday whose look the page wears: Halloween's while the Long Night
// is on the table, Thanksgiving's or Christmas's while a day of theirs is,
// and otherwise the one chosen last, whose faces the board then wears too,
// unless it is one of a holiday's days played freely, or the turtle, which
// keeps its own. Another holiday chosen with a board played freely on the
// table changes its tiles with its colours, and its music and words with
// them; with the turtle on the table, only its colours.
function applyTheme() {
  wear(theme(hour >= 0 ? 'halloween' : runDay >= 0 ? runId : saved.theme) || theme('halloween'));
  // The day is found by the key free play dealt: a board with a fridge
  // plays on a layout of its own, with the containers added.
  const faces = hour < 0 && runDay < 0 && !dayFor(FREE[freeKey]) ? freeFaces(freeKey) : faceSet;
  if (faces !== faceSet) {
    board.setFaces((faceSet = faces));
    sound.use(faceSet); // and its music
    speak(wordsOf(faceSet)); // and its words
  }
}

// The faces of the holiday chosen last, for a board outside the night and the
// week: Halloween's while that holiday's own are still to come.
const holidayFaces = () => (FACE_SETS.includes(saved.theme) ? saved.theme : 'halloween');

// The faces a board played freely wears: the turtle's own, a turtle's pond,
// on the turtle, whatever holiday is chosen; on any other, the holiday's.
const freeFaces = (key) => (key === 'turtle' ? 'turtle' : holidayFaces());

// A holiday's look: its colour as the accent, and Halloween its own
// lettering. With no holiday, Seasons' own, for choosing them.
function wear(t) {
  const body = document.body;
  body.dataset.theme = t ? t.id : 'seasons';
  if (t) body.style.setProperty('--accent', t.accent);
  else body.style.removeProperty('--accent');
}

// The board on the table: one of Halloween's, one of a run's, the turtle,
// or none of these, for a holiday's board played freely by its address.
const onTable = () => (hour >= 0 ? 'halloween' : runDay >= 0 ? runId : freeKey === 'turtle' ? 'turtle' : null);

// The menu: the holidays, to choose one, in the order they come round from
// the current one, those not open to this player greyed out in their places,
// each saying when it opens, or soon for one whose boards are still to come,
// unless every board is open; and the turtle, always there, last. Each
// holiday it shows open to all is seen, to stay open to this player to the
// end of the year. With a board on the table, back to it or give it up; and
// under it all, the switches, and the box for the word. On a first visit a
// turtle is dealt behind it, to look at.
let firstMenu = false; // whether the menu is the first visit's, shown again as it was
function showHolidays(opening = false) {
  firstMenu = opening === true;
  hold();
  for (const t of THEMES) if (!t.always && openToAll(t)) saved.seen[t.id] = dayKey(today());
  store();
  if (firstMenu) cover(false);
  wear(null);
  sky();
  const here = onTable();
  const grid = menuList(today(), saved.seen).map((e) => ({
    label: `${e.theme.icon} ${e.theme.name}`,
    sub: e.note,
    disabled: !e.open && !everyBoard,
    on: e.theme.id === here,
    act: () => openHoliday(e.theme.id),
  }));
  grid.push({ label: '🐢 The turtle', sub: 'Always playable.', on: here === 'turtle', act: toTurtle });
  const actions = [];
  if (game && !finished && !firstMenu) actions.push(['Back to the board', () => (hideCard(), run())]);
  if (game && !finished && moves.length) actions.push(['Give up this board', giveUp]);
  const text = "Choose a holiday to play its boards, or the turtle. Each holiday opens ahead of its day. Stop by before its day is over, and it stays open for you until the end of the year, New Year's until January 2. Then everything begins again. Groundhog Day is open all year.";
  showCard('Holidays', text, actions, grid);
  $('card-grid').classList.add('themes');
  showOptions();
}

// A holiday chosen: back to its board in progress, if it has one, or else
// its boards, to choose one. From now on the turtle wears its tiles.
function openHoliday(id) {
  saved.theme = id;
  store();
  const p = id === 'halloween' ? nightInPlay() : runInPlay(id);
  if (!p && id === 'halloween') menu();
  else if (!p) runMenu(id);
  else if (onTable() === id) {
    hideCard();
    run();
  } else if (id === 'halloween') beginHour(p.hour, p);
  else beginDay(id, p.day, p);
}

// -------------------------------------------------------- the leaderboard

// A board cleared, for the leaderboard: its score kept as the player's best
// there, with the seconds it took, if it is one. Only scores made since
// every board came onto the leaderboard are kept, so that each leaderboard
// holds its boards as they are now; a player's bests from before stay on
// their own cards. Answers whether it was a best.
function keepTop(where, total, time) {
  const top = saved.tops[where];
  if (top && top.score >= total) return false;
  saved.tops[where] = { score: total, seconds: Math.floor(time) };
  store();
  return true;
}

// A season's overall, the player's bests on its boards added up, as
// { score, boards }, or null with none; on Groundhog Day, a week's, from
// its Sunday.
function overallOf(season, sunday = null) {
  const boards = season === 'groundhog' ? weekOf(sunday).map(dayBoard) : SEASONS[season].boards.map((b) => b.id);
  const tops = boards.map((b) => saved.tops[b]).filter(Boolean);
  return tops.length ? { score: tops.reduce((n, t) => n + t.score, 0), boards: tops.length } : null;
}

// A win card's way to the leaderboard: straight there, or by joining it
// first, for a player who has not yet said whether they would.
function toLeaderboard(season, where) {
  if (!leaderboard.on) return [];
  const go = () => showBoard(season, where);
  if (!saved.name && !saved.declined) return [['Join the leaderboard', () => askName(go)]];
  return [['Leaderboard', go]];
}

// Puts the player's bests on the leaderboard, those not there yet: each
// board's, with the time it took, and each season's overall, the bests on
// its boards added up; on Groundhog Day, each day's, and each week's. What
// cannot go now goes the next time, and what the rules refuse, on the next
// visit. One posting at a time.
let posting = Promise.resolve();
function postScores() {
  posting = posting.then(sendScores).catch(() => {});
  return posting;
}

async function sendScores() {
  if (!leaderboard.on || !saved.name) return;
  const name = saved.name;
  const due = (where, score) => {
    const was = saved.up[where];
    return score >= 0 && !(was && was.score === score && was.name === name);
  };
  const entries = [];
  const best = (where, season) => {
    const top = saved.tops[where];
    if (top && due(where, top.score)) entries.push({ board: where, season, name, score: top.score, seconds: top.seconds });
  };
  const overall = (where, season, all) => {
    if (all && due(where, all.score)) entries.push({ board: where, season, name, score: all.score, boards: all.boards });
  };
  for (const [season, s] of Object.entries(SEASONS)) {
    for (const b of s.boards) best(b.id, season);
    if (s.overall) overall(s.overall, season, overallOf(season));
  }
  const weeks = new Set();
  for (const where of Object.keys(saved.tops).filter(isDayBoard)) {
    best(where, 'groundhog');
    weeks.add(weekOf(where.slice('groundhog-'.length))[0]);
  }
  for (const sunday of weeks) overall(weekBoard(sunday), 'groundhog', overallOf('groundhog', sunday));
  if (!entries.length) return;
  for (const e of await leaderboard.post(entries)) saved.up[e.board] = { score: e.score, name: e.name };
  store();
}

// After a new best, up it goes, and the win card, while it is still there,
// says where the best stands, in the words given, once it is really up.
async function postAndRank(where, score, says = (place) => ` That's ${place} on the leaderboard.`) {
  if (!leaderboard.on || !saved.name) return;
  const title = $('card-title').textContent;
  const still = () => !$('card').hidden && $('card-title').textContent === title;
  await postScores();
  if (!still() || !saved.up[where] || saved.up[where].score !== score) return;
  try {
    const place = ordinal(await leaderboard.rank(where, score));
    if (!still()) return;
    $('card-text').textContent += says(place);
  } catch {}
}

// A season's name, and its icon: a holiday's, or the turtle's.
const seasonName = (season) => (season === 'turtle' ? 'The turtle' : theme(season).name);
const seasonIcon = (season) => (season === 'turtle' ? '🐢' : theme(season).icon);

// Back from a season's leaderboard to its card.
const seasonCard = (season) => (season === 'halloween' ? menu : season === 'turtle' ? showHolidays : () => runMenu(season));

// The player's best on a board that the rules refused, unless one as good is
// up there already, as when it is only their new name that was refused.
function notUp(where, up = saved.up[where]) {
  const no = leaderboard.refused[where];
  return no && !(up && up.score >= no.score) ? no : null;
}

// A season's leaderboard: a row for each of its boards, with its best player
// and their score, and for its overall at the end. A tap on a row shows that
// board's ten best. The turtle, with its one board, goes straight to those.
let shown = null; // which of the leaderboard's cards is up, to let go of what comes too late for it
async function showLeaderboard(season) {
  const boards = boardsOf(season, dayKey(today()));
  if (boards.length === 1) return showBoard(season, boards[0].where);
  hold();
  const about = season === 'groundhog' ? "This week's best player each day. Tap a day to see its ten best." : 'The best player on each board. Tap a board to see its ten best.';
  leaderboardCard(season, `${about} Fetching…`, seasonCard(season), () => showLeaderboard(season));
  const rows = boards.map((b) => ({ name: '', board: b.name, score: '', act: () => showBoard(season, b.where) }));
  showRanks(rows); // its boards, before their players, so that nothing moves when they come
  const card = (shown = {});
  try {
    const best = await Promise.all(boards.map((b) => leaderboard.top(b.where, 1)));
    if (shown !== card) return;
    const none = best.every(([r]) => !r);
    const waiting = boards.some((b) => notUp(b.where));
    $('card-text').textContent = [
      about,
      ...(none ? ['No one is on it yet.'] : []),
      ...(waiting ? ["Some of your scores haven't gone up: they will be sent again the next time you open the game."] : []),
    ].join(' ');
    showRanks(rows.map((row, k) => ({ ...row, ...rankOf(best[k][0], row.board) })));
  } catch {
    if (shown === card) $('card-text').textContent = `${about} The leaderboard can't be reached just now.`;
  }
}

// One board of a season's leaderboard: its ten best, and the player, if they
// are further down, with their place; or word that their best hasn't gone
// up, if the rules refused it.
async function showBoard(season, where) {
  const boards = boardsOf(season, dayKey(today()));
  const b = boards.find((x) => x.where === where);
  if (!b) return showLeaderboard(season); // Groundhog Day's, from a week gone by
  hold();
  const back = boards.length > 1 ? () => showLeaderboard(season) : seasonCard(season);
  leaderboardCard(season, b.about, back, () => showBoard(season, where));
  const empty = { name: '', board: b.name, score: '', empty: true };
  const showTen = (rows) => showRanks([...rows, ...Array(Math.max(0, 10 - rows.length)).fill(empty)]);
  showTen(['Fetching…']); // in its ten places, so that nothing moves when they come
  const card = (shown = {});
  try {
    const best = await leaderboard.top(where);
    const rows = best.map((r) => rankOf(r, b.name));
    const mine = saved.up[where];
    const row = best.find((r) => r.id === leaderboard.me);
    let place = 0; // the player's, when they are on the board but not in its first ten
    if (mine && leaderboard.me && !row) {
      place = await leaderboard.rank(where, mine.score);
      rows.push('⋯', rankOf({ id: leaderboard.me, ...mine }, b.name));
    }
    if (shown !== card) return;
    const no = notUp(where, row);
    $('card-text').textContent = [
      b.about,
      ...(place ? [`You're ${ordinal(place)}.`] : []),
      ...(no ? [`Your ${no.score.toLocaleString()} hasn't gone up: it will be sent again the next time you open the game.`] : []),
    ].join(' ');
    showTen(rows.length ? rows : ['No one is on it yet.']);
  } catch {
    if (shown === card) showTen(["The leaderboard can't be reached just now."]);
  }
}

// The leaderboard's card, a season's rows or one board's: where Back goes,
// and how to come again to it from the others' leaderboards or the name.
function leaderboardCard(season, text, back, again) {
  showCard(`${seasonIcon(season)} Leaderboard: ${seasonName(season)}`, text, [
    ['Back', back],
    ['Other holidays', () => showSeasons(again)],
    [saved.name ? 'Your name' : 'Join the leaderboard', () => askName(again)],
  ]);
}

// Every season's leaderboard, to choose one: the holidays, in the order they
// come round from the current one, and the turtle.
function showSeasons(back) {
  hold();
  shown = null;
  const grid = [...menuList(today(), saved.seen).map((e) => e.theme.id), 'turtle'].map((season) => ({
    label: `${seasonIcon(season)} ${seasonName(season)}`,
    act: () => showLeaderboard(season),
  }));
  showCard('Leaderboards', "Every holiday's boards have a leaderboard, and so does the turtle. Choose one to see.", [['Back', back]], grid);
  $('card-grid').classList.add('themes');
}

// A row of the leaderboard's list, from an entry on a board, or from none.
const rankOf = (entry, board) => ({ name: entry ? entry.name : '–', board, score: entry ? entry.score.toLocaleString() : '–', me: Boolean(entry) && entry.id === leaderboard.me });

// The leaderboard's list: a name, a board and a score on every row, the
// player's own in the accent colour, or a few words across it. An empty row
// takes up its room, and shows nothing. A row that leads somewhere has its
// board's name for a button, and a tap anywhere on it will do.
function showRanks(rows) {
  const table = $('card-ranks');
  table.replaceChildren();
  const head = table.createTHead().insertRow();
  for (const field of ['Name', 'Board', 'Score']) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = field;
    head.append(th);
  }
  const body = table.createTBody();
  for (const row of rows) {
    const tr = body.insertRow();
    if (typeof row === 'string') {
      const words = tr.insertCell();
      words.colSpan = 3;
      words.textContent = row;
      continue;
    }
    tr.classList.toggle('me', Boolean(row.me));
    tr.classList.toggle('empty', Boolean(row.empty));
    for (const field of [row.name, row.board, row.score]) tr.insertCell().textContent = field;
    if (!row.act) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = row.board;
    tr.cells[1].replaceChildren(button);
    tr.classList.add('leads');
    tr.onclick = row.act;
  }
  table.hidden = false;
}

// The card for joining the leaderboard, or for changing the name on it or
// coming off it. `then` is where to go afterwards.
function askName(then) {
  hold();
  const joined = Boolean(saved.name);
  const input = $('card-input');
  const save = async () => {
    const name = tidy(input.value);
    const problem = nameProblem(name);
    if (problem) {
      $('card-text').textContent = problem;
      input.focus();
      return;
    }
    saved.name = name;
    saved.declined = false;
    store();
    $('card-text').textContent = 'Putting your best scores up…';
    await postScores();
    then();
  };
  const actions = [['Save', save]];
  if (joined) actions.push(['Leave the leaderboard', () => leave(then)]);
  actions.push([
    joined ? 'Back' : 'Not now',
    () => {
      if (!joined) {
        saved.declined = true;
        store();
      }
      then();
    },
  ]);
  showCard(joined ? 'Your name' : 'Join the leaderboard', 'The name everyone will see beside your best scores: 16 letters at most.', actions);
  input.hidden = false;
  input.value = saved.name;
  input.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      save();
    }
  };
  input.focus();
}

// Takes the player's scores off every board, and forgets their name.
async function leave(then) {
  $('card-text').textContent = 'Taking your scores down…';
  try {
    await posting;
    await leaderboard.leave(ownBoards());
  } catch {
    $('card-text').textContent = "The leaderboard can't be reached just now: try again later.";
    return;
  }
  saved.name = '';
  saved.declined = true;
  saved.up = {};
  store();
  toast('Your scores are off the leaderboard.');
  then();
}

// The boards the player may be on beyond every season's own: Groundhog
// Day's days and weeks, those known to be up and those with a best, in case
// one went up without word coming back.
function ownBoards() {
  const days = Object.keys(saved.tops).filter(isDayBoard);
  return [...Object.keys(saved.up), ...days, ...days.map((d) => weekBoard(weekOf(d.slice('groundhog-'.length))[0]))];
}

// 1st, 2nd, 3rd, 4th, ... 11th, 12th, 13th, ... 21st.
function ordinal(n) {
  const teen = n % 100 >= 11 && n % 100 <= 13;
  return `${n.toLocaleString()}${(!teen && { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10]) || 'th'}`;
}

// --------------------------------------------------------------- the twist

// The twist of the board in play, in a few plain words, between the top bar
// and the board: there as the board starts, until a tap tucks it away, and
// then it takes no room. On a phone, where the room it takes would bring
// every board's tiles down from 45px wide to 39 or so, it starts tucked away
// instead. A tap on the twist's counter in the top bar, or on the board's
// name, or T, brings it back. A board begun again with the same twist, as
// free play's new deals are, keeps it as it was.
let twistWords = '';
let tucked = false;
let unseen = false; // it started tucked away, and its place is yet to glow

// A phone, held upright or on its side, as css/game.css lays the page out.
const PHONE = '(max-width: 620px), (max-height: 500px) and (orientation: landscape)';

function setTwist(words) {
  if (words !== twistWords) tucked = unseen = Boolean(words) && matchMedia(PHONE).matches;
  twistWords = words;
  $('twist-text').textContent = words;
  document.body.classList.toggle('twisted', Boolean(words));
  $('where').title = words ? 'The twist: tap to show it or tuck it away (T)' : '';
  $('twist').hidden = !words || tucked;
}

// Tucks the twist away, or brings it back.
function tuckTwist(away = !tucked) {
  if (!twistWords) return;
  tucked = away;
  $('twist').hidden = away;
  if (away) beckon();
  else unseen = false;
}

// With the twist tucked away, the places in the top bar that bring it back
// glow for a moment, to show where it went; or where it is, as play begins
// on a phone.
function beckon() {
  unseen = false;
  const counters = twistCounters();
  for (const el of counters.length ? counters : [$('where')]) {
    el.classList.remove('beckon');
    void el.offsetWidth; // so that the glow starts again
    el.classList.add('beckon');
  }
}

// The twist's counters showing in the top bar: all but the tiles left, the
// score and the clock.
const twistCounters = () => [...document.querySelectorAll('.status > span')].filter((el) => !el.hidden && !['left', 'score', 'time'].includes(el.id));

// The twist of a board played freely, outside the holidays' days, in the
// words of the tiles it wears: the treats its pairs leave, the tiles that
// float, and its turning over, if it turns.
function freeTwist(faces, turnAt) {
  const { treatSet, turnSet } = wordsOf(faces);
  const g = GIFTS[treatSet];
  const words = [
    `${g.from(true).replace(/\.$/, ':')} ${g.icons.candle} shows you a match, ${g.icons.key} frees a blocked tile, and ${g.icons.cat} shuffles the tiles for free.`,
    `${faceName(GHOST, faces)} tiles float, free even when covered or hemmed in.`,
  ];
  if (turnAt) {
    const t = TURNS[turnSet];
    words.push(`After ${turnAt} matches every tile turns over: hold the moon 🌙, or Space, to peek, and take pairs that match on both sides. Tiles left without a partner are ${t.score.souls.toLowerCase()} ${t.soul}, which match each other.`);
  }
  return words.join(' ');
}

// --------------------------------------------------------- what's showing

function update() {
  const g = game;
  $('where').innerHTML =
    hour >= 0
      ? `${theme('halloween').icon} <b>${HOURS[hour].name}</b> ${HOURS[hour].layout.name}`
      : runDay >= 0
        ? `${theme(runId).icon} <b>${RUNS[runId].days[runDay].name}</b> ${RUNS[runId].daily ? short(new Date(`${boardDate}T12:00`)) : RUNS[runId].days[runDay].title}`
        : `<b>Free play</b> ${g.layout.name}`;
  applyTheme();
  $('new').hidden = hour >= 0 || runDay >= 0; // the night's and the runs' boards deal by their own cards
  $('left').innerHTML = `<b>${g.left}</b> tiles`;
  $('score').innerHTML = `★ <b>${signed(scoreOf(g, played(), turnWords.score).total, '')}</b>`;
  const turns = g.sides.length > 1;
  const night = g.sideNames[1] === 'night';
  $('clock').hidden = !turns;
  if (turns) $('clock').innerHTML = g.turnAhead ? turnWords.ahead(g.untilTurn, night) : turnWords.after(night);
  $('souls').hidden = !turns;
  $('souls').title = g.turnAhead ? turnWords.soulsAhead : turnWords.soulsWoke;
  $('souls').innerHTML = `${turnWords.soul} <b>${g.turnAhead ? g.soulsIfNow() : woke}</b>`;
  // The touchdowns scored, on a football board.
  $('touchdowns').hidden = !g.zones;
  if (g.zones) $('touchdowns').innerHTML = `🏈 <b>${g.touchdowns}</b>`;
  // The eggs still to hatch, on a board of hens.
  $('eggs').hidden = !g.eggs;
  if (g.eggs) $('eggs').innerHTML = `🥚 <b>${g.eggsLeft}</b>`;
  // The pairs that flocked together, on a board of songbirds.
  $('flocks').hidden = !g.rules.flock;
  if (g.rules.flock) $('flocks').innerHTML = `🐦 <b>${g.flocks}</b>`;
  // The rings turned to gold, on the board of gold rings.
  $('rings').hidden = !g.rings;
  if (g.rings) $('rings').innerHTML = `💍 <b>${g.goldRings}</b>`;
  // The goslings in the line so far, on the board of geese, of the number
  // that make a brood.
  $('goslings').hidden = !g.rules.goslings;
  if (g.rules.goslings) $('goslings').innerHTML = `🐣 <b>${g.trail}</b>/${g.rules.goslings}`;
  // The swans found, on the lake, out of those found and still to find.
  $('swans').hidden = !g.swans;
  if (g.swans) $('swans').innerHTML = `🦢 <b>${g.swansFound}</b>/${g.swansFound + g.swans.length}`;
  // The pails of milk taken while fresh, on the milk pail, out of them all.
  $('milk').hidden = !g.pails;
  if (g.pails) $('milk').innerHTML = `🥛 <b>${g.pailsTaken}</b>/${g.pails.length}`;
  // The matches until the music changes, on the board of the dancer, while
  // there are tiles held down to change partners with.
  $('dance').hidden = !g.rules.dance || !g.canDance;
  if (g.rules.dance) $('dance').innerHTML = `💃 <b>${g.untilDance}</b>`;
  // The lords still on the board, on the crown.
  $('lords').hidden = !g.lords;
  if (g.lords) $('lords').innerHTML = `👑 <b>${g.lordsLeft}</b>`;
  // The pipers still on the board, on the bagpipes.
  $('pipers').hidden = !g.pipers;
  if (g.pipers) $('pipers').innerHTML = `🎶 <b>${g.pipersLeft}</b>`;
  // The rockets still to set off, on New Year's 9.
  $('rockets').hidden = !g.rockets;
  if (g.rockets) $('rockets').innerHTML = `🚀 <b>${g.rocketsLeft}</b>`;
  // The pairs that have danced in the disco ball's beam, on New Year's 8.
  $('disco').hidden = !g.rules.disco;
  if (g.rules.disco) $('disco').innerHTML = `🪩 <b>${g.spotlights}</b>`;
  // The balloons to pop, and the matches until the net opens again, on New
  // Year's 6.
  $('balloons').hidden = !g.balloons;
  if (g.balloons) $('balloons').innerHTML = `🎈 <b>${g.balloonsLeft}</b> · ⏳ <b>${g.untilDrop}</b>`;
  // On New Year's 7, how close the last pair came to the lucky coin, or
  // that it is found.
  $('coin').hidden = g.coin < 0;
  if (g.coin >= 0) $('coin').innerHTML = g.foundAt ? '🪙 <b>found</b>' : `🪙 ${g.reading ? `${HEAT[g.reading]} <b>${g.reading}</b>` : '<b>?</b>'}`;
  // On New Year's 5, the sparklers still to take, unlit or burning.
  $('sparklers').hidden = !g.sparklers;
  if (g.sparklers) $('sparklers').innerHTML = `🎇 <b>${g.sparklersLeft}</b>`;
  // On New Year's 4, the perfect matches taken.
  $('confetti').hidden = !g.confetti;
  if (g.confetti) $('confetti').innerHTML = `✨ <b>${g.perfects}</b>`;
  // On New Year's 3, the wishes made, and the matches until the next star.
  $('stars').hidden = !g.starEvery;
  if (g.starEvery) $('stars').innerHTML = `🌠 <b>${g.wishes}</b> · ⏳ <b>${g.untilStar}</b>`;
  // On New Year's Day, the days of January the resolution has held, or
  // whether it was kept or broken.
  $('resolution').hidden = !g.sweets;
  if (g.sweets) $('resolution').innerHTML = g.brokenAt ? `💔 <b>day ${g.brokenAt}</b>` : g.resolutionKept ? '💪 <b>kept</b>' : `📅 <b>${g.daysHeld}</b>/${g.january}`;
  // On New Year's 2, the places still between the two glasses, or the toast.
  $('glasses').hidden = !g.path;
  if (g.path) $('glasses').innerHTML = g.toastAt ? '🥂 <b>cheers!</b>' : `🥂 <b>${g.glassesApart}</b>`;
  // On Valentine's pierced heart, the couples taken together, love at first
  // sight.
  $('arrows').hidden = !g.arrowEvery;
  if (g.arrowEvery) $('arrows').innerHTML = `💘 <b>${g.loves}</b>`;
  // On Valentine's envelope, the sweet nothings said, of them all.
  $('messages').hidden = !g.messages;
  if (g.messages) $('messages').innerHTML = `💌 <b>${g.messagesSaid}</b>/${g.messages.length}`;
  // On Valentine's vase of roses, the roses in the bouquet, of the dozen.
  $('roses').hidden = !g.roses;
  if (g.roses) $('roses').innerHTML = `🌹 <b>${g.bouquet}</b>/${g.roses.length}`;
  // On Valentine's hugs and kisses, the XOXOs made, and the run so far.
  $('kisses').hidden = !g.xoxo;
  if (g.xoxo) $('kisses').innerHTML = `💋 <b>${g.xoxos}</b>${g.run ? ` · <b>${g.run}</b>` : ''}`;
  // On Valentine's box of chocolates, the chocolates savoured, of the nine.
  $('chocolates').hidden = !g.chocolates;
  if (g.chocolates) $('chocolates').innerHTML = `🍫 <b>${g.chocolatesIn('savoured')}</b>/${g.chocolates.length}`;
  // On Valentine's first date, the candlelit pairs, and while the candles
  // burn, the matches until their glow sinks.
  $('candles').hidden = !g.candles;
  if (g.candles) $('candles').innerHTML = `🕯️ <b>${g.candlelitPairs}</b>${g.glowTop >= 0 ? ` · ⏳ <b>${g.untilSink}</b>` : ''}`;
  // On April Showers' umbrella, the raindrops caught, and the matches until
  // the next lands, while one still can.
  $('raindrops').hidden = !g.rain;
  if (g.rain) $('raindrops').innerHTML = `💧 <b>${g.dropsCaught}</b>${g.untilRain !== Infinity ? ` · ⏳ <b>${g.untilRain}</b>` : ''}`;
  // On its rain boots, the splashes in a row now, and while the puddle has a
  // splash left in it, what the next would score.
  // On its flower bed, the honey made, of the tulips.
  $('honey').hidden = !g.tulips;
  if (g.tulips) $('honey').innerHTML = `🍯 <b>${g.honey}</b>/${g.tulips.length}`;
  // On the Start of Spring's thaw, the snow knocked off, and the matches
  // until the next snowball.
  $('snow').hidden = !g.snowEvery;
  if (g.snowEvery) $('snow').innerHTML = `☃️ <b>${g.snowKnocked}</b> · ⏳ ${g.untilSnow}`;
  // The equinox pairs taken, on the scales: a tile from the day side and one
  // from the night side, together.
  $('equinox').hidden = !g.rules.equinox;
  if (g.rules.equinox) $('equinox').innerHTML = `🌓 <b>${g.equinoxPairs}</b>`;
  // The rows swept clean from the top down, on the window, of all the rows,
  // and the tiles left in the row to sweep next.
  $('sweep').hidden = !g.sweepRows;
  if (g.sweepRows) {
    const next = g.rowToSweep;
    const left = next >= 0 ? g.rowLeft(next) : 0;
    $('sweep').innerHTML = `🧹 <b>${g.rowsSweptClean}</b>/${g.sweepRows.rows.length}${next >= 0 ? ` · ${left} to go` : ''}`;
    $('sweep').setAttribute('aria-label', `${g.rowsSweptClean} of ${g.sweepRows.rows.length} rows swept clean from the top down${next >= 0 ? `; the row to sweep next has ${left} ${left === 1 ? 'tile' : 'tiles'} left` : ''}`);
  }
  // The four-leaf clovers found, on the shamrock, and while one shows, the
  // matches it keeps for.
  $('clover').hidden = !g.cloverWithin;
  if (g.cloverWithin) {
    const showing = g.clover && g.clover.shownAt !== null;
    $('clover').innerHTML = `🍀 <b>${g.cloversFound}</b>${showing ? ` · ⏳ ${g.cloverLeft}` : ''}`;
    $('clover').setAttribute('aria-label', `${g.cloversFound} four-leaf ${g.cloversFound === 1 ? 'clover' : 'clovers'} found${showing ? `, and one showing, for ${matchWords(g.cloverLeft)}` : g.clover ? ', and one hiding' : ''}`);
  }
  // The pairs that caught the wind, on the kite; where the wind blows from,
  // and the matches until it turns.
  $('wind').hidden = !g.windEvery;
  if (g.windEvery) {
    const from = WINDS[g.windFrom];
    $('wind').innerHTML = `🪁 <b>${g.windCaught}</b> · 🌬️ ${from[0].toUpperCase()} ⏳ ${g.untilWindTurns}`;
    $('wind').setAttribute('aria-label', `The wind blows from the ${from}, and turns in ${matchWords(g.untilWindTurns)}; ${g.windCaught} ${g.windCaught === 1 ? 'pair has' : 'pairs have'} caught it`);
  }
  // On the beach season's sandcastle, the rows the tide covers, coming in
  // or going out, and the matches until it moves.
  $('tide').hidden = !g.tideEvery;
  if (g.tideEvery) {
    const level = g.tideLevel;
    const way = g.tideComingIn ? 'coming in' : 'going out';
    $('tide').innerHTML = level ? `🌊 <b>${level}</b> ${g.tideComingIn ? '↑' : '↓'} ⏳ ${g.untilTide}` : `🌊 out ⏳ ${g.untilTide}`;
    $('tide').setAttribute('aria-label', level ? `The tide covers the bottom ${level === 1 ? 'row' : `${level} rows`} and is ${way}; it moves in ${matchWords(g.untilTide)}` : `The tide is out; it comes in in ${matchWords(g.untilTide)}`);
  }
  // On its footprints in the sand, the crabs startled back into their
  // burrows, and with the crab in its burrow, the matches until the next
  // comes out.
  $('crab').hidden = !g.crabEvery;
  if (g.crabEvery) {
    const home = g.crab && g.crab.tile < 0 && g.left > 0;
    $('crab').innerHTML = `🦀 <b>${g.crabsStartled}</b>${home ? ` · ⏳ ${g.crab.outIn}` : ''}`;
    $('crab').setAttribute('aria-label', `${g.crabsStartled} ${g.crabsStartled === 1 ? 'crab' : 'crabs'} sent back into ${g.crabsStartled === 1 ? 'its burrow' : 'their burrows'}${home ? `; the next comes out in ${matchWords(g.crab.outIn)}` : g.crab && g.crab.tile >= 0 ? '; a crab is out' : ''}`);
  }
  // On its sailing, the waves rolled in, and the matches until the next.
  $('waves').hidden = !g.waveEvery;
  if (g.waveEvery) {
    $('waves').innerHTML = `🌊 <b>${g.wavesRolled}</b> · ⏳ ${g.untilWave}`;
    $('waves').setAttribute('aria-label', `${g.wavesRolled} ${g.wavesRolled === 1 ? 'wave has' : 'waves have'} rolled in; the next comes in ${matchWords(g.untilWave)}`);
  }
  // On its ice cream, the cherry on top: still to save for the last pair,
  // saved, or eaten too soon.
  $('cherry').hidden = g.cherry < 0;
  if (g.cherry >= 0) {
    $('cherry').innerHTML = g.cherryAt < 0 ? '🍒 last' : g.cherrySaved ? '🍒 ✓' : '🍒 ✗';
    $('cherry').setAttribute('aria-label', g.cherryAt < 0 ? 'The cherry on top: save it for the last pair' : g.cherrySaved ? 'The cherry on top, saved for last' : 'The cherry, eaten too soon');
  }
  // On its beach ball, the cool pairs taken, neither of their tiles burnt.
  $('sun').hidden = !g.sunAt;
  if (g.sunAt) {
    $('sun').innerHTML = `😎 <b>${g.coolPairs}</b>`;
    $('sun').setAttribute('aria-label', `${g.coolPairs} cool ${g.coolPairs === 1 ? 'pair' : 'pairs'}, taken before either tile burnt in the sun`);
  }
  // On Independence Day's flag, the number to count off next, and the pairs
  // counted off.
  $('count').hidden = !g.countOff;
  if (g.countOff) {
    $('count').innerHTML = g.countNext ? `🥁 <b>${g.countNext}</b> next · ${g.countOffs}` : `🥁 ${g.countOffs}`;
    $('count').setAttribute('aria-label', `${g.countNext ? `Count off: ${COUNT_WORDS[g.countNext]} next; ` : ''}${g.countOffs} counted off`);
  }
  // On its marching band, the side the band steps on next, and the steps
  // in step.
  $('march').hidden = !g.march;
  if (g.march) {
    $('march').innerHTML = `🥾 <b>${g.marchFoot}</b> next · ${g.marchSteps}`;
    $('march').setAttribute('aria-label', `Left, right: a pair from the ${g.marchFoot} side next; ${g.marchSteps} ${g.marchSteps === 1 ? 'step' : 'steps'} in step`);
  }
  // On its Liberty Bell, the cracks drilled; and while a crack climbs, the
  // matches until it creeps up to its next tile, or while there's none, the
  // matches until the next starts at the lip.
  $('crack').hidden = !g.bell;
  if (g.bell) {
    const climbing = g.bell.crack && g.left > 0;
    const soon = climbing ? g.bellShape.every - g.bell.crack.since : 0;
    const waiting = !g.bell.crack && g.left > 0 ? g.bell.waitIn : 0;
    $('crack').innerHTML = `🔔 <b>${g.cracksDrilled}</b>${climbing ? ` · ⚡ ${soon}` : waiting ? ` · ⏳ ${waiting}` : ''}`;
    $('crack').setAttribute('aria-label', `${g.cracksDrilled} ${g.cracksDrilled === 1 ? 'crack' : 'cracks'} drilled${climbing ? `; the crack creeps up in ${matchWords(soon)}, unless the tile at its tip is taken` : waiting ? `; a new crack starts at the lip in ${matchWords(waiting)}` : ''}`);
  }
  // On its fire engine, the columns still to come, and the matches until
  // the next rolls in.
  $('roll').hidden = !g.roll;
  if (g.roll) {
    const left = g.rollLeft;
    $('roll').innerHTML = left ? `🚒 <b>${left}</b> to come · ⏳ ${g.untilRoll}` : '🚒 all here';
    $('roll').setAttribute('aria-label', left ? `The fire engine: ${left} ${left === 1 ? 'column' : 'columns'} still to come, the next rolling in after ${matchWords(g.untilRoll)}` : "The fire engine's all here");
  }
  // On its Lady Liberty, the tiles still in chains.
  // On its big balloon, the ropes still holding it, and once it's brought
  // down or has floated away, which.
  $('ropes').hidden = !g.ropeHandlers;
  if (g.ropeHandlers) {
    const held = g.ropesHeld;
    $('ropes').innerHTML = g.hatDown ? '🎩 ✓' : g.hatFlewAt >= 0 ? '🎩 ✗' : `🪢 <b>${held}</b>`;
    $('ropes').setAttribute('aria-label', g.hatDown ? 'The big balloon, brought down' : g.hatFlewAt >= 0 ? 'The big balloon, floated away' : `The big balloon, held down by ${held} ${held === 1 ? 'rope' : 'ropes'}: take the top of the hat while one still holds it`);
  }
  $('chains').hidden = !g.chains;
  if (g.chains) {
    const left = g.chainsLeft;
    $('chains').innerHTML = left ? `⛓️ <b>${left}</b>` : '🗽 all free';
    $('chains').setAttribute('aria-label', left ? `${left} ${left === 1 ? 'tile' : 'tiles'} in chains, each set free, for points, once another pair of its kind is taken` : 'Every chain broken: all set free');
  }
  // On Labor Day's hard hat, the hazards still on it, and once every one's
  // dealt with, all safe.
  $('hazards').hidden = !g.hazards;
  if (g.hazards) {
    const left = g.hazardsLeft;
    $('hazards').innerHTML = left ? `⚠️ <b>${left}</b>` : '👷 all safe';
    $('hazards').setAttribute('aria-label', left ? `${left} ${left === 1 ? 'hazard' : 'hazards'} still on the hard hat, each free only once both its sides are open, and each taken a safe job, for points` : 'Every hazard dealt with: all safe');
  }
  // On its hammer, the nails hit on the head, of all of them.
  $('nails').hidden = !g.nails;
  if (g.nails) {
    $('nails').innerHTML = `🔨 <b>${g.nailsHit}</b>/${g.nails.length}`;
    $('nails').setAttribute('aria-label', `${g.nailsHit} of ${g.nails.length} nails hit on the head; ${[`${g.nailsUp} still standing`, g.nailsBent && `${g.nailsBent} bent`].filter(Boolean).join(', ')}`);
  }
  // On its lunch pail, the sandwiches made.
  $('sandwiches').hidden = !g.packed;
  if (g.packed) {
    $('sandwiches').innerHTML = `🥪 <b>${g.sandwiches}</b>`;
    $('sandwiches').setAttribute('aria-label', `${g.sandwiches} ${g.sandwiches === 1 ? 'sandwich' : 'sandwiches'} made, each a pair taken from either side of one tile`);
  }
  // On its tractor, the furrow being plowed, so many pairs long, or the
  // plow lifted.
  $('furrow').hidden = !g.furrowsDealt;
  if (g.furrowsDealt) {
    const [row, pairs] = g.furrow;
    $('furrow').innerHTML = row < 0 ? '🚜 <b>–</b>' : `🚜 <b>${pairs}</b>`;
    $('furrow').setAttribute('aria-label', row < 0 ? 'The plow lifted: a pair with both its tiles in one row starts a furrow' : `A furrow ${pairs} ${pairs === 1 ? 'pair' : 'pairs'} long in row ${row / 2 + 1}: the next pair from that row plows it on, for ${pairs * POINTS.furrow} points`);
  }
  // On its gears, the meshes made.
  $('gears').hidden = !g.gears;
  if (g.gears) {
    $('gears').innerHTML = `⚙️ <b>${g.meshes}</b>`;
    $('gears').setAttribute('aria-label', `${g.meshes} ${g.meshes === 1 ? 'mesh' : 'meshes'}, each a pair with a tile from each gear's rim, turning the gears a notch`);
  }
  // On its locomotive, the steam on the boiler's gauge, in notches.
  $('steam').hidden = !g.coal;
  if (g.coal) {
    $('steam').innerHTML = `♨️ <b>${g.steam}</b>/${FULL}`;
    $('steam').classList.toggle('out', g.steam === 0);
    $('steam').setAttribute('aria-label', g.steam ? `Steam up, ${g.steam} of ${FULL} notches: each pair is worth ${POINTS.steam} points more while there's any, and burns a notch; a pair with coal from the tender stokes it ${COUNT_WORDS[STOKE]} notches` : `Out of steam: a pair with coal from the tender stokes the fire ${COUNT_WORDS[STOKE]} notches`);
  }
  // On the Start of Fall's apple picking, the basket's weight, and the
  // pecks weighed in.
  $('basket').hidden = !g.weighIn;
  if (g.weighIn) {
    $('basket').innerHTML = `🧺 <b>${g.basket}</b> lb · ${g.pecks} ${g.pecks === 1 ? 'peck' : 'pecks'}`;
    $('basket').setAttribute('aria-label', `${g.basket ? `The basket at ${g.basket} of ${PECK} pounds` : 'The basket empty'}; ${g.pecks} ${g.pecks === 1 ? 'peck' : 'pecks'} weighed in`);
  }
  // On its county fair, the matches until dusk, and after dark the rides
  // in lights.
  $('dusk').hidden = !g.cars;
  if (g.cars) {
    const rides = `${g.rides} ${g.rides === 1 ? 'ride' : 'rides'}`;
    $('dusk').innerHTML = g.dark ? `🎡 <b>${g.rides}</b> ${g.rides === 1 ? 'ride' : 'rides'}` : `🌆 in <b>${g.untilDusk}</b>`;
    $('dusk').setAttribute('aria-label', g.dark ? `After dark, the Ferris wheel lit: ${rides} in lights; every car taken now is a ride in lights, for points` : `Dusk in ${g.untilDusk} ${g.untilDusk === 1 ? 'match' : 'matches'}: then the Ferris wheel's lights come on, and every car taken after is a ride in lights, for points`);
  }
  // On its corn maze, the steps taken along the way through, of all its
  // tiles, and the flag at the middle once it's reached.
  $('maze').hidden = !g.way;
  if (g.way) {
    const wrong = g.wrongTurns ? `, ${g.wrongTurns} wrong ${g.wrongTurns === 1 ? 'turn' : 'turns'}` : '';
    $('maze').innerHTML = `<span class="way-prints">${g.wayFound ? '🚩' : '👣'}</span> <b>${g.steps}</b>/${g.way.length}`;
    $('maze').setAttribute('aria-label', `${g.steps} of ${g.way.length} steps taken along the way through${wrong}${g.wayFound ? '; the middle reached' : ''}`);
  }
  // On its scarecrow, the crows in the corn, of a whole flock, lit up once
  // it's whole.
  $('crows').hidden = !g.him;
  if (g.him) {
    const n = g.perches.length;
    $('crows').innerHTML = `<span class="crow-count">🐦‍⬛</span> <b>${n}</b>/${FLOCK}`;
    $('crows').classList.toggle('whole', g.flockWhole);
    $('crows').setAttribute('aria-label', `${n ? `${n} ${n === 1 ? 'crow' : 'crows'} in the corn` : 'No crows in the corn'}${g.flockWhole ? ': a whole flock, to scatter with a pair from the scarecrow before a seventh lands' : `, of a whole flock of ${COUNT_WORDS[FLOCK]}`}; ${g.crowsScattered} scattered`);
  }
  // On its flying south, the leads handed over smoothly, and while the
  // lead still changes, the matches until the lead goose tires, lit up
  // once the goose next in line is ready.
  $('lead').hidden = !g.geese;
  if (g.geese) {
    const k = g.untilLeadTires;
    const smooth = `${g.leadSmooth} ${g.leadSmooth === 1 ? 'lead' : 'leads'} handed over smoothly`;
    const changes = g.leadChanges;
    $('lead').innerHTML = changes ? `🪿 <b>${g.leadSmooth}</b> · <span class="lead-tires">${g.leading.ready ? '✓' : '⏳'} <b>${k}</b></span>` : `🪿 <b>${g.leadSmooth}</b>`;
    $('lead').classList.toggle('ready', changes && g.leading.ready);
    $('lead').setAttribute('aria-label', changes ? `${smooth}; the lead goose tires in ${k} ${k === 1 ? 'match' : 'matches'}, ${g.leading.ready ? 'the goose next in line ready to take the point smoothly' : 'the goose next in line, ringed, not yet ready: a pair with its tile readies it'}` : smooth);
  }
  // On its harvest moon, the pairs brought in by moonlight, and the
  // matches until the moon moves a row.
  $('harvest').hidden = !g.moonEvery;
  if (g.moonEvery) {
    const k = g.untilMoonMoves;
    $('harvest').innerHTML = `🌕 <b>${g.harvest}</b> · ⏳ <b>${k}</b>`;
    $('harvest').setAttribute('aria-label', `${g.harvest} ${g.harvest === 1 ? 'pair' : 'pairs'} brought in by moonlight; the moon ${g.moonRising ? 'rises' : 'sets'} a row in ${k} ${k === 1 ? 'match' : 'matches'}`);
  }
  // On its watering can, how full it is, and the pours made.
  $('can').hidden = !g.can;
  if (g.can) $('can').innerHTML = `💧 <b>${g.canLevel}</b>/${g.canMost} · 🌼 <b>${g.pours}</b>`;
  // On its seed tray, the blooms picked, of the seedlings.
  $('blooms').hidden = !g.garden;
  if (g.garden) $('blooms').innerHTML = `🌷 <b>${g.seedlingsIn('picked')}</b>/${g.garden.seedlings.length}`;
  // On its rainbow, the colours caught, and the bands lit now and next.
  $('colours').hidden = g.colourClouds === null;
  if (g.colourClouds !== null) $('colours').innerHTML = `🌈 <b>${g.coloursCaught}</b> · ${DOTS[g.bandLit]} → ${DOTS[g.bandNext]}`;
  $('splashes').hidden = g.puddleEdge === null;
  if (g.puddleEdge !== null) $('splashes').innerHTML = `💦 <b>${g.splashRun}</b>${g.puddleLeft >= 2 ? ` · <b>+${g.nextSplash * POINTS.splash}</b>` : ''}`;
  // The lovebirds taken, on a board of turtle doves.
  $('lovebirds').hidden = !g.rules.lovebirds;
  if (g.rules.lovebirds) $('lovebirds').innerHTML = `🕊️ <b>${g.lovebirds}</b>`;
  // The nap, on a board with one: the matches until it, and while everyone
  // sleeps, the matches left of it.
  $('nap').hidden = !nap || g.matches >= nap.to;
  if (nap) {
    $('nap').innerHTML = napping() ? `💤 <b>${nap.to - g.matches}</b>` : `😴 in <b>${nap.from - g.matches}</b>`;
    $('nap').title = napping() ? 'Everyone is napping, and the clock has stopped' : `The nap: after ${nap.from} matches, the clock stops for ${nap.to - nap.from}`;
  }
  for (const t of ['candle', 'key', 'cat']) {
    $(t).querySelector('.count').textContent = g.treats[t];
    $(t).classList.toggle('none', !g.treats[t]);
  }
  $('key').classList.toggle('on', board.keying);
  showList();
  showDeals();
  showSong();
  $('pause').disabled = finished;
  $('undo').disabled = !g.history.length;
  $('moon').disabled = !g.turnAhead;
  document.body.classList.toggle('night', g.sideName === 'night');
  sky();
  if ((hour === MIDNIGHT || turnWords !== TURNS.midnight) && g.turnAhead && g.untilTurn === 3 && !prompted) {
    prompted = true;
    toast(turnWords.prompt);
  }
  tick();
}

// The sky behind the board: the hour's own, or the dawn once the sun is up;
// on a day of a run, the day's, or its night sky once dusk has fallen, as
// at the county fair; and outside them, the sky of the holiday chosen
// last; but once the tiles turn over, the night sky of the page's styles,
// or the board's own sky for its turned side, as the maple's is fall's
// gold. The words over it are made to stand out from it, whichever it is
// (ui/daylight.js), and a phone colours the top of the screen, over the
// page, as the page's own top is, so that the page runs up into it.
const tint = document.querySelector('meta[name="theme-color"]');
function sky() {
  const s = document.body.style;
  let colours = null;
  if (hour >= 0) {
    const spec = HOURS[hour];
    colours = spec.dawn && game.sideName === 'day' ? spec.dawn : spec.sky;
  } else if (game.sideName !== 'night') {
    const day = runDay >= 0 ? RUNS[runId].days[runDay] : null;
    colours = day ? (game.dark && day.nightSky) || day.sky : (theme(saved.theme) || theme('halloween')).sky;
  } else colours = dayFor(game.layout)?.turnedSky || null;
  if (colours) {
    s.setProperty('--sky-top', colours[0]);
    s.setProperty('--sky-low', colours[1]);
  } else {
    s.removeProperty('--sky-top');
    s.removeProperty('--sky-low');
  }
  const drawn = getComputedStyle(document.body);
  const [top, low] = ['--sky-top', '--sky-low'].map((c) => drawn.getPropertyValue(c).trim());
  if (!top || !low) return; // the styles haven't come
  const words = legible(top, low);
  document.body.classList.toggle('daylight', words.day);
  s.setProperty('--deep-top', words.top);
  s.setProperty('--deep-low', words.low);
  s.setProperty('--muted', words.quiet);
  if (tint) tint.content = words.top;
}

// The words the board in play is told in (words.js): its turning over, and
// its treats, whose buttons show while it gives them.
function speak({ turnSet, treatSet }, bar = true) {
  turnWords = TURNS[turnSet] || TURNS.midnight;
  $('moon').title = turnWords.moon;
  showGifts(treatSet, bar);
  if (board) board.keyName = gifts.keyName;
}

// The treat buttons in the board's own words, with their icons, the key's
// on a tile it freed too; hidden on a day's board with no treats, as none
// will come.
function showGifts(set, bar) {
  gifts = GIFTS[set] || GIFTS.halloween;
  for (const t of ['candle', 'key', 'cat']) {
    $(t).querySelector('.icon').firstChild.textContent = gifts.icons[t];
    $(t).title = gifts.help[t].replace(/\.$/, '');
  }
  document.querySelector('.treats').hidden = !bar;
  $('board').style.setProperty('--key-icon', JSON.stringify(gifts.icons.key));
}

// The shopping list, on a board with one: a small tile for each thing on
// it, ticked once it is crossed off, and the matches left before checkout.
function showList() {
  const g = game;
  const el = $('list');
  el.hidden = !g.list;
  if (!g.list) return;
  el.querySelector('.things').replaceChildren(
    ...g.list.kinds.map((k) => {
      const tile = document.createElement('span');
      tile.className = g.crossed.includes(k) ? 'tile done' : 'tile';
      tile.innerHTML = `<svg viewBox="0 0 60 80" aria-hidden="true"><use href="#${symbolId(KINDS[k].faces[0], faceSet)}"/></svg>`;
      return tile;
    }),
  );
  const found = g.crossed.length;
  const all = found === g.list.kinds.length;
  el.querySelector('.checkout').textContent = all ? 'all found' : g.listOpen ? `${g.untilCheckout} to checkout` : 'checked out';
  el.setAttribute('aria-label', `Shopping list, ${found} of ${g.list.kinds.length} found: ${listNames(g.list.kinds)}`);
}

// Black Friday's doorbusters, on a board with them: a small tile for each,
// ticked once bought, crossed once another shopper grabs it, and the
// matches before the next grab.
function showDeals() {
  const g = game;
  const el = $('deals');
  el.hidden = !g.busters;
  if (!g.busters) return;
  el.querySelector('.things').replaceChildren(
    ...g.busters.map((d) => {
      const tile = document.createElement('span');
      tile.className = { open: 'tile', mine: 'tile done', gone: 'tile grabbed' }[d.state];
      tile.innerHTML = `<svg viewBox="0 0 60 80" aria-hidden="true"><use href="#${symbolId(g.faces[d.tiles[0]], faceSet)}"/></svg>`;
      return tile;
    }),
  );
  const open = g.busters.filter((d) => d.state === 'open').length;
  const mine = g.busters.filter((d) => d.state === 'mine').length;
  el.querySelector('.checkout').textContent = open ? `grab in ${g.untilGrab}` : `${mine} yours`;
  el.setAttribute('aria-label', `Doorbusters: ${mine} yours, ${open} still to be had${open ? `, and another shopper grabs one in ${matchWords(g.untilGrab)}` : ''}`);
}

// A doorbuster's name, by a tile of it: its kind's.
const dealName = (tile) => kindName(MATCH[game.faces[tile]], faceSet);

const matchWords = (n) => `${n} ${n === 1 ? 'match' : 'matches'}`;

// What the doorbusters' row says when it is tapped.
function aboutDeals() {
  const g = game;
  if (!g || !g.busters) return;
  const open = g.busters.filter((d) => d.state === 'open');
  const mine = g.busters.filter((d) => d.state === 'mine').length;
  if (!open.length) toast(`The doorbusters are all gone, ${mine} of them yours.`);
  else toast(`Still to be had: ${listNames(open.map((d) => MATCH[g.faces[d.tiles[0]]]))}. Take a tagged pair before another shopper does: the next grab is in ${matchWords(g.untilGrab)}.`);
}

// The robin's song, on the first robin: a small tile for each kind she
// sings, in her order, ticked as each is sung back and her next ringed, and
// the songs sung back to her so far.
function showSong() {
  const g = game;
  const el = $('song');
  el.hidden = !g.robin;
  if (!g.robin) return;
  const { song, at, sung } = g.robin;
  el.querySelector('.things').replaceChildren(
    ...(song || []).map((k, n) => {
      const tile = document.createElement('span');
      tile.className = n < at ? 'tile done' : n === at ? 'tile next' : 'tile';
      tile.innerHTML = `<svg viewBox="0 0 60 80" aria-hidden="true"><use href="#${symbolId(KINDS[k].faces[0], faceSet)}"/></svg>`;
      return tile;
    }),
  );
  el.querySelector('.checkout').textContent = song ? `${sung} sung` : `${sung} sung, sung out`;
  const songsWord = `${sung} ${sung === 1 ? 'song' : 'songs'} sung back`;
  el.setAttribute('aria-label', song ? `The robin's song: ${songWords(song)}, ${at} of its notes sung back; ${songsWord}` : `The robin has sung herself out: ${songsWord}`);
}

// What the song's row says when it is tapped.
function aboutSong() {
  const g = game;
  if (!g || !g.robin) return;
  const { song, at, sung } = g.robin;
  const so = `${sung} ${sung === 1 ? 'song' : 'songs'} sung back so far.`;
  if (!song) toast(`The robin has sung herself out, with fewer than three kinds left to sing: ${so}`);
  else toast(`Her song: ${songWords(song)}. Take a pair of each in her order to sing it back, for ${POINTS.song} points${at ? `: ${kindName(song[at], faceSet)} next` : ''}. A pair of one of her kinds out of turn breaks it. ${so}`);
}

// A song in words, its kinds in her order: A, then B, then C.
const songWords = (kinds) => kinds.map((k) => kindName(k, faceSet)).join(', then ');

// The things on a list, in words: A, B, C and D.
function listNames(kinds) {
  const names = kinds.map((k) => kindName(k, faceSet));
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names.join('');
}

// What the list says when it is tapped.
function aboutList() {
  const g = game;
  if (!g || !g.list) return;
  const left = g.listLeft;
  if (!left.length) toast(`The whole list is found: ${listNames(g.list.kinds)}.`);
  else if (g.listOpen) toast(`Still to find: ${listNames(left)}. Take a pair of each in the next ${g.untilCheckout} ${g.untilCheckout === 1 ? 'match' : 'matches'}, before checkout.`);
  else toast(`Checked out, with ${listNames(left)} left on the list.`);
}

// The clock runs while a board is in play, and holds while a card is up.
// While it holds on a board not yet cleared, the board is hidden, so that
// no one can study it with the clock stopped.
function run() {
  if (!started && !finished && !napping()) started = performance.now();
  paused = false;
  cover(false);
  // The twist's place glows as play begins, but not under a card come
  // straight up over the board, as the menu does on a first visit.
  if (unseen) queueMicrotask(() => $('card').hidden && beckon());
}

function hold() {
  elapsed = played();
  started = 0;
  cover(!finished);
}

function cover(on) {
  document.body.classList.toggle('covered', on);
}

// The nap, on a board with one: whether everyone is asleep, the matches
// since it came not yet as many as it lasts. The clock stops when it comes,
// and runs again when they wake, or when an undo takes the board back to
// before it.
const napping = () => Boolean(nap && game) && game.matches >= nap.from && game.matches < nap.to;

function napClock() {
  if (!nap || finished) return;
  if (napping()) {
    if (started) {
      elapsed = played();
      started = 0;
    }
  } else if (!started && $('card').hidden) started = performance.now();
}

// A pause, from its button, the P key, or the player leaving the page: the
// clock stops and the board is hidden until they come back.
let paused = false;
function pause() {
  if (!game || finished || (!started && !napping())) return;
  hold();
  showCard('Paused', 'The clock has stopped, and the board is hidden until you come back.', [['Resume', () => (hideCard(), run())]]);
  paused = true;
}

const played = () => elapsed + (started ? (performance.now() - started) / 1000 : 0);
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// Points with their sign, the minus a true one: +10, −100. With no plus, for totals.
const signed = (n, plus = '+') => (n < 0 ? `−${(-n).toLocaleString()}` : `${n ? plus : ''}${n.toLocaleString()}`);

// The clock, against par.
function tick() {
  if (!game) return;
  $('time').textContent = `⏱ ${clock(played())} / ${clock(par(game))}`;
  $('time').title = 'Time, against par: two points for every second under it';
}

let toastTimer = 0;
function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3600);
}

// A card over the board: a title, a few words, buttons, and perhaps a grid
// of smaller buttons with a line under each, or a score line by line, the
// last line its total. Only the night's card shows the options under them,
// and only the leaderboard's its list, and the name card its box.
function showCard(title, text, actions, grid = [], lines = []) {
  shown = null;
  paused = false;
  showFigure(null);
  $('card-options').hidden = true;
  $('card-input').hidden = true;
  $('card-ranks').hidden = true;
  $('card-title').textContent = title;
  $('card-text').textContent = text;
  const table = $('card-score');
  table.replaceChildren();
  table.hidden = !lines.length;
  lines.forEach(([what, how, n], k) => {
    const tr = table.insertRow();
    if (k === lines.length - 1) tr.className = 'total';
    // A row with nothing to say for what it was for gives its name that
    // room too, so that a long one, out like a lamb with no melted
    // snowmen, keeps inside a phone's card, wrapping only if it must.
    const name = tr.insertCell();
    name.textContent = what;
    if (how) tr.insertCell().textContent = how;
    else name.colSpan = 2;
    tr.insertCell().textContent = k === lines.length - 1 ? signed(n, '') : signed(n);
  });
  const box = $('card-grid');
  box.replaceChildren();
  box.className = 'hours';
  box.hidden = !grid.length;
  for (const { label, sub, act, disabled, on } of grid) {
    const b = document.createElement('button');
    b.type = 'button';
    b.disabled = disabled;
    b.classList.toggle('on', Boolean(on));
    b.innerHTML = `${label}<small>${sub || '&nbsp;'}</small>`;
    b.onclick = act;
    box.append(b);
  }
  const row = $('card-actions');
  row.replaceChildren();
  for (const [label, act] of actions) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.onclick = act;
    row.append(b);
  }
  $('card').hidden = false;
  (row.firstChild || box.querySelector('button:enabled'))?.focus(); // a card with only a grid, as the menu on a first visit
}

// A picture on the card, beside its words, as New Year's ball on its pole
// is on the countdown's; or none.
function showFigure(svg) {
  const box = $('card-figure');
  box.innerHTML = svg || '';
  box.hidden = !svg;
}

function hideCard() {
  $('card').hidden = true;
  if (game) update(); // the board's own colours again, after a holiday's card
}

// ---------------------------------------------------------- buttons and keys

// Everything the buttons and keys do. A treat with none in hand says what it
// would do, and where treats come from.
function help(what) {
  if (!game || board.busy || (finished && what !== 'undo')) return;
  if (gifts.help[what] && !game.treats[what]) {
    toast(`${gifts.help[what]} ${gifts.from(game.rules.treats)}`);
    return;
  }
  hideCard();
  run();
  if (what === 'undo') game.undo();
  else if (what === 'hint' || what === 'candle') {
    const pair = what === 'hint' ? game.hint() : game.useCandle();
    record([what === 'hint' ? 'h' : 'l']);
    if (pair) {
      sound.hint();
      board.show(pair);
      if (what === 'hint') board.float(signed(POINTS.hint), pair[0], true);
      else toast(gifts.used.candle);
    }
    if (game.outlook === 'lost') toast("This board can't be won from here: undo, or shuffle.");
  } else if (what === 'shuffle' || what === 'cat') {
    if (!game.shuffle({ cat: what === 'cat' })) toast('No shuffle can help now: undo instead.');
    else if (what === 'cat') toast(gifts.used.cat);
  } else if (what === 'key') {
    if (!game.treats.key) return;
    board.setKeying(!board.keying);
    if (board.keying) toast(gifts.used.key);
  }
  update();
}

$('menu').onclick = () => showHolidays();
$('sound').onclick = () => toggleSound();

function toggleSound() {
  sound.setMuted(!sound.muted);
  showSound();
}

function showSound() {
  $('sound').querySelector('.icon').textContent = sound.muted ? '🔇' : '🔊';
  $('sound').querySelector('.label').textContent = sound.muted ? 'Sound off' : 'Sound on';
  $('sound').title = sound.muted ? 'Sound is off (M)' : 'Sound is on (M)';
}
showSound();
$('new').onclick = newDeal;
$('pause').onclick = pause;
$('list').onclick = aboutList;
$('deals').onclick = aboutDeals;
$('song').onclick = aboutSong;
// The twist: a tap anywhere on it tucks it away, and one on its counter in
// the top bar, or on the board's name, brings it back.
$('twist').onclick = () => tuckTwist(true);
$('where').onclick = () => tuckTwist();
document.querySelector('.status').onclick = (e) => {
  const el = e.target.closest('.status > span');
  if (el && twistCounters().includes(el)) tuckTwist();
};
for (const el of [$('where'), ...document.querySelectorAll('.status > span')]) el.addEventListener('animationend', () => el.classList.remove('beckon'));

$('magnify').onchange = (e) => {
  magnifying = e.target.checked;
  try {
    localStorage.setItem('seasons.magnifier', magnifying ? 'on' : 'off');
  } catch {}
  if (board) board.setMagnifier(magnifying ? magnifier : null);
};

$('dim').onchange = (e) => {
  dimming = e.target.checked;
  try {
    localStorage.setItem('seasons.dim', dimming ? 'on' : 'off');
  } catch {}
  $('board').classList.toggle('dimming', dimming);
};

// The word, given in its box under the switches: every board opens, and a
// switch takes the box's place, to close them again, or open them once
// more. Any other word is turned away.
$('word').onsubmit = (e) => {
  e.preventDefault();
  const box = $('word-input');
  if (rot13(box.value.trim().toLowerCase()) !== WORD) {
    toast("That isn't the word.");
    box.select();
    return;
  }
  box.value = '';
  box.blur();
  openEvery(true);
  toast('Every board is open, any day.');
};
$('every').onchange = (e) => openEvery(e.target.checked);

// Every board opened, or each holiday and day left to open in its time
// again, kept for next time; and the menu shown again where it was, its
// holidays open or greyed out.
function openEvery(on) {
  everyBoard = on;
  wordGiven = true;
  try {
    localStorage.setItem('seasons.every', on ? 'on' : 'off');
  } catch {}
  const scrolled = $('card').scrollTop;
  showHolidays(firstMenu);
  $('card').scrollTop = scrolled;
  $('every').focus({ preventScroll: true });
}
for (const what of ['undo', 'hint', 'shuffle', 'candle', 'key', 'cat']) $(what).onclick = () => help(what);
$('hint').title = `A hint, for ${-POINTS.hint} points (H)`;
$('shuffle').title = `A shuffle, for ${-POINTS.shuffle} points (S)`;

const moon = $('moon');
moon.onpointerdown = (e) => {
  try {
    moon.setPointerCapture(e.pointerId); // keep peeking if the finger slides off
  } catch {}
  board.peek(true);
};
moon.onpointerup = moon.onpointercancel = () => board.peek(false);
moon.oncontextmenu = (e) => e.preventDefault();

document.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement) return; // a name being typed
  if (e.key === ' ') {
    e.preventDefault();
    if (!e.repeat) board.peek(true);
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey) {
    if (e.key === 'z') {
      e.preventDefault();
      help('undo');
    }
    return;
  }
  const act = { h: 'hint', u: 'undo', z: 'undo', s: 'shuffle' }[e.key.toLowerCase()];
  if (act) help(act);
  else if (e.key.toLowerCase() === 'n' && hour < 0 && runDay < 0) $('new').click();
  else if (e.key.toLowerCase() === 'm') toggleSound();
  else if (e.key.toLowerCase() === 't') tuckTwist();
  else if (e.key.toLowerCase() === 'p') {
    if (paused) {
      hideCard();
      run();
    } else pause();
  }
  else if (e.key === 'Escape') {
    board.setKeying(false);
    board.select(-1);
    if (!$('card').hidden && game && !finished) {
      hideCard();
      run();
    }
    update();
  }
});
document.addEventListener('keyup', (e) => {
  if (e.target instanceof HTMLInputElement) return;
  if (e.key === ' ') {
    e.preventDefault();
    board.peek(false);
  }
});

// Offline play: sw.js keeps every file the game needs. Not when the game is
// framed in another site's page, as it is on itch.io, where keeping it
// offline is not the game's to do.
if ('serviceWorker' in navigator && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});

new ResizeObserver(() => board && board.fit()).observe($('table'));
setInterval(tick, 1000);
addEventListener('pagehide', store);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  pause(); // called away: the clock stops while the player is gone
  store();
});

// An address of #play/name/seed plays that board freely, going on with it if
// it is the one kept (as it is when the page is reloaded). Otherwise the
// game goes back to the board left on the table, while it is kept and its
// holiday is still open, or every board is: one of the night's, of a run's,
// or the board played freely; a save from before the table was kept goes
// back to the holiday chosen last. With none, as on a first visit, a turtle
// is dealt, under the menu, to choose a holiday.
function goOn() {
  const at = saved.table || saved.theme;
  const p = at === 'halloween' ? saved.playing : RUNS[at] ? RUNS[at].progress().playing : null;
  const f = saved.free;
  if (at === 'halloween' && p && HOURS[p.hour] && playable(theme(at))) beginHour(p.hour, p);
  else if (RUNS[at] && p && RUNS[at].days[p.day] && stillToday(at, p) && playable(theme(at))) beginDay(at, p.day, p);
  else if (f && (at === 'free' || f.moves.length)) freePlay(f.key, f.seed, f.turnAt, f);
  else return false;
  return true;
}
const [mode, key, seed, turnAt] = location.hash.slice(1).split('/');
if (mode === 'play') {
  const f = saved.free;
  const kept = f && f.key === key && (!seed || f.seed === Number(seed)) && f.turnAt === (Number(turnAt) || 0) ? f : null;
  freePlay(key, kept ? kept.seed : Number(seed) || newSeed(), Number(turnAt) || 0, kept);
} else if (!goOn()) {
  freePlay();
  showHolidays(true);
}
postScores(); // any bests that could not go up last time
