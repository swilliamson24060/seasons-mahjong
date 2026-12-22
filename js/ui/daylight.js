// The words in the bars, over the board and under it, and on the cards are
// light ones, for the night skies the game began with; on a daylight sky, as
// at the beach or on a clear fall morning, they would fade into it. So what
// they need to be read is worked out here from the sky itself, whichever it
// is, and main.js hands it to the styles.

// The words' own colour, and the quieter one the smaller words have, as in
// css/game.css.
export const WORDS = '#f0e8f8';
export const QUIET = '#a99bbd';

// How far words must stand out from what's behind them: the Web's guidelines
// on contrast ask for 4.5 to 1 of words of these sizes, and this is a little
// more, as a screen rounds its colours.
export const STANDS_OUT = 4.6;

const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const parts = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255);
const hex = (rgb) => `#${rgb.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')}`;
const lightOf = (rgb) => rgb.reduce((sum, v, k) => sum + linear(v) * [0.2126, 0.7152, 0.0722][k], 0);

// How light a colour is to the eye, black 0 and white 1; how far one stands
// out from another, 1 to 1 for the same and 21 to 1 for black and white; and
// one colour some of the way to another.
export const lightness = (colour) => lightOf(parts(colour));
export function contrast(a, b) {
  const [light, dark] = [lightness(a), lightness(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}
export const mix = (a, b, t) => hex(parts(a).map((v, k) => v + (parts(b)[k] - v) * t));

// A colour deepened, to `DEEP` at the lightest: its own hue still, but no
// more vivid than a deep sky is.
const DEEP = 0.065;
const VIVID = 0.5;
export function deepen(colour) {
  if (lightness(colour) <= DEEP) return colour;
  const [r, g, b] = parts(colour);
  const [hi, lo] = [Math.max(r, g, b), Math.min(r, g, b)];
  const d = hi - lo;
  const hue = !d ? 0 : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const vivid = d ? Math.min(VIVID, d / (1 - Math.abs(hi + lo - 1))) : 0;
  const at = (l) => [0, 8, 4].map((n) => {
    const k = (n + hue * 2) % 12;
    return l - vivid * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  });
  let [under, over] = [0, 1];
  for (let k = 0; k < 20; k++) {
    const l = (under + over) / 2;
    if (lightOf(at(l)) < DEEP) under = l;
    else over = l;
  }
  return hex(at(under));
}

// What the words need on a sky, given its two colours, at the top of the
// page and at its foot. On a daylight one, too light at either end for them,
// the sky deepens behind both bars, to `top` and `low`; any other is left as
// it is, and those are its own two colours. And the smaller words are as
// quiet as they can be and still stand out, on the lighter of the two.
const DAYLIGHT = 0.085;
export function legible(top, low) {
  const day = Math.max(lightness(top), lightness(low)) > DAYLIGHT;
  const behind = day ? [deepen(top), deepen(low)] : [top, low];
  let t = 0;
  while (t < 1 && behind.some((c) => contrast(mix(QUIET, WORDS, t), c) < STANDS_OUT)) t += 0.02;
  return { day, top: behind[0], low: behind[1], quiet: mix(QUIET, WORDS, t) };
}
