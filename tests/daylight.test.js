import { test, check, equal } from './run.js';
import { HOURS } from '../js/night.js';
import { SEASONS } from '../js/leaderboard.js';
import { THEMES } from '../js/themes.js';
import { WORDS, QUIET, STANDS_OUT, lightness, contrast, mix, deepen, legible } from '../js/ui/daylight.js';

// Every sky a board can have: each board's own, by day and by night, and as
// it turns; the turtle's in each holiday; and the night the tiles turn to.
const SKIES = [['the night the tiles turn to', ['#161438', '#04030a']]];
for (const [season, s] of Object.entries(SEASONS)) {
  s.boards.forEach((b, k) => {
    const from = b.day || (season === 'halloween' ? HOURS[k] : {});
    for (const which of ['sky', 'dawn', 'nightSky', 'turnedSky']) {
      if (from[which]) SKIES.push([`${season} ${k + 1}, its ${which}`, from[which]]);
    }
  });
}
for (const t of THEMES) SKIES.push([`the turtle in ${t.name}`, t.sky]);

// What css/game.css lays over the sky: a button, a little lighter than the
// bar it is in, as a list is; a list's quieter words, lighter to match; and
// a card, darker than the sky.
const button = (colour) => mix(colour, '#ffffff', 0.08);
const inList = (quiet) => mix(quiet, WORDS, 0.6);
const card = (colour) => mix('#0f0e12', colour, 0.38);

test("the words in the bars stand out from the sky behind them, on every board, and so do a card's", () => {
  check(SKIES.length > 110, `only ${SKIES.length} skies`);
  for (const [name, [top, low]] of SKIES) {
    const w = legible(top, low);
    const reads = (words, behind, where) => {
      const c = contrast(words, behind);
      check(c >= STANDS_OUT, `${name}: ${where} at ${c.toFixed(2)} to 1`);
    };
    for (const [bar, behind] of [['top', w.top], ['bottom', w.low]]) {
      reads(WORDS, behind, `the ${bar} bar's words`);
      reads(w.quiet, behind, `the ${bar} bar's quieter words`);
      reads(WORDS, button(behind), `the ${bar} bar's buttons`);
      reads(inList(w.quiet), button(behind), `a list's words in the ${bar} bar`);
    }
    reads(WORDS, card(w.top), "a card's words");
    reads(w.quiet, card(w.top), "a card's quieter words");
  }
});

test('the smaller words are lightened only as far as they need to be, and stay the quieter ones', () => {
  for (const [name, [top, low]] of SKIES) {
    const w = legible(top, low);
    if (Math.min(contrast(QUIET, w.top), contrast(QUIET, w.low)) >= STANDS_OUT) equal(w.quiet, QUIET, `${name}: the quieter words`);
    check(contrast(WORDS, w.quiet) >= 1.3, `${name}: the quieter words are nearly as light as the others`);
  }
});

test('a night sky is left as it is, and a daylight one deepens, in its own colour, behind the bars', () => {
  // A colour's hue, 0 to 360, and how far apart two are.
  const hue = (colour) => {
    const [r, g, b] = [1, 3, 5].map((k) => parseInt(colour.slice(k, k + 2), 16));
    return (Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b) * 180) / Math.PI;
  };
  const apart = (a, b) => Math.abs(((hue(a) - hue(b) + 540) % 360) - 180);
  let days = 0;
  for (const [name, [top, low]] of SKIES) {
    const w = legible(top, low);
    if (w.day) days++;
    for (const [end, from, to] of [['top', top, w.top], ['foot', low, w.low]]) {
      if (!w.day) equal(to, from, `${name}: the sky at the ${end}`);
      check(lightness(to) <= lightness(from), `${name}: the sky at the ${end} is lighter for it`);
      check(apart(from, to) < 6, `${name}: the sky at the ${end} goes from ${from} to ${to}, another colour`);
    }
  }
  check(days > 40 && days < SKIES.length, `${days} of ${SKIES.length} skies are daylight ones`);
  equal(deepen('#888888').slice(1, 3), deepen('#888888').slice(3, 5), 'a grey sky deepened is still grey');
});

test("the styles have the words' colours, and what goes over the sky, as they are reckoned with", async () => {
  const css = await (await fetch('css/game.css')).text();
  for (const rule of [
    `--text: ${WORDS};`,
    `--muted: ${QUIET};`,
    '--panel: color-mix(in srgb, var(--deep-top) 38%, #0f0e12);',
    'color: color-mix(in srgb, var(--muted) 40%, var(--text));',
    'background: rgba(255, 255, 255, 0.08);',
  ]) check(css.includes(rule), `css/game.css has no "${rule}"`);
});
