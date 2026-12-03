import { INK, PAPER, DARK, LEAF, PIPS, STICKS, style, n } from './draw.js';

// Independence Day's set of faces: the same 43 as Halloween's, which match
// just as those do, drawn as the Fourth of July's. The eyes are stars, white
// on the flag's blue, the one a great star in a ring of thirteen; the bones
// little flags on their sticks, waved by the crowd, the one Old Glory
// flying from a tall pole; and the graves drums, the snare drums of the
// Spirit of '76, each with its number on its head. The four monsters, which
// stand for the winds, are four from the parade: Uncle Sam, a drum major, a
// majorette twirling her baton and a drummer boy. The jack-o'-lantern, the
// witch's brew and the ghost, where a set's red, green and white dragons
// stand, are a fire engine, the Statue of Liberty and a bald eagle. The
// poison garden is the cookout, a hot dog, a burger, corn on the cob and a
// slice of apple pie, and the moons are fireworks, the shapes their bursts
// make, a peony, a willow, a ring and a chrysanthemum, any two of which
// match, as any two flowers and any two moons do; and the lost soul is a
// dud, a firecracker that fizzled, for the fireworks. Drawn as faces.js
// draws Halloween's, on a tile 60 by 80, whole: faces.js shrinks a drawing
// to make room for its index.

const NUMBERS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const SUITS = { eyes: 'Stars', bones: 'Flags', graves: 'Drums' };

// Each face's name, by its key in tiles.js, and the kinds' that have more
// than one face.
const names = {
  vampire: 'Uncle Sam',
  werewolf: 'Drum major',
  mummy: 'Majorette',
  zombie: 'Drummer boy',
  lantern: 'Fire engine',
  brew: 'Statue of Liberty',
  ghost: 'Bald eagle',
  nightshade: 'Hot dog',
  foxglove: 'Burger',
  hemlock: 'Corn on the cob',
  wolfsbane: 'Slice of apple pie',
  'new-moon': 'Peony',
  'waxing-moon': 'Willow',
  'full-moon': 'Ring',
  'waning-moon': 'Chrysanthemum',
  'lost-soul': 'Dud',
};
for (const [suit, title] of Object.entries(SUITS)) NUMBERS.forEach((number, k) => (names[`${suit}-${k + 1}`] = `${number} of ${title}`));
const kinds = { flower: 'Cookout', moon: 'Firework' };

function draw(f) {
  if (f.group === 'eyes') return f.index === '1' ? greatStar() : PIPS[f.index].map((p) => starPip(...p)).join('');
  if (f.group === 'bones') return f.index === '1' ? oldGlory() : STICKS[f.index].map((s, k) => littleFlag(...s, k)).join('');
  if (f.group === 'graves') return drum(f.index);
  if (f.group === 'moon') return firework(f.key);
  return ART[f.key]();
}

export const INDEPENDENCE_FACES = { draw, names, kinds };

const RED = '#d0283a';
const DEEP_RED = '#9a1c2a';
const NAVY = '#27397e';
const GOLD = '#efb93a';
const WHITE = '#fbfbfb';
const SILVER = '#d4dae2';
const SKIN = '#f4caa6';
const DEEP_SKIN = '#c98d68';
const HAIR = '#ecebe6';
const WOOD = '#b07a3e';
const COPPER = '#7dbaa8';
const DEEP_COPPER = '#3f8571';
const BROWN = '#5c3b22';
const BUN = '#e3a858';
const NIGHT = '#1c2858';

// A five-pointed star's outline round (cx, cy), its points R out, its top
// one turned by `turn` degrees from straight up, its inner corners `inner`
// of the way in.
function star(cx, cy, R, turn = 0, inner = 0.42) {
  let d = '';
  for (let k = 0; k < 10; k++) {
    const a = ((turn - 90 + k * 36) * Math.PI) / 180;
    const r = k % 2 ? R * inner : R;
    d += `${k ? ' L' : 'M'}${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
  }
  return `${d} Z`;
}

// ------------------------------------------------------------------ stars

// A star where a pip stands: white, on a disc of the flag's blue, ringed;
// the middle one of the five and the nine on red, as a dots tile's middle
// dot is red.
function starPip(cx, cy, r, middle = false) {
  return (
    `<circle cx="${cx}" cy="${cy}" r="${r}" ${style(middle ? RED : NAVY, INK, n(Math.max(1, r / 7)))}/>` +
    `<path d="${star(cx, n(cy + r * 0.07), r * 0.8)}" ${style(PAPER)}/>`
  );
}

// The one of stars: a great star in a ring of thirteen, as on the flag the
// colonies first flew, on the flag's blue, rimmed in red.
function greatStar() {
  const ring = Array.from({ length: 13 }, (_, k) => {
    const turn = (k * 360) / 13;
    const a = ((turn - 90) * Math.PI) / 180;
    return `<path d="${star(30 + 18.6 * Math.cos(a), 44 + 18.6 * Math.sin(a), 3.2, turn)}" ${style(PAPER)}/>`;
  }).join('');
  return (
    `<circle cx="30" cy="44" r="26.5" ${style(RED, INK, 1.4)}/>` +
    `<circle cx="30" cy="44" r="23.4" ${style(NAVY, INK, 1)}/>` +
    ring +
    `<path d="${star(30, 45.4, 13)}" ${style(PAPER, INK, 1)}/>`
  );
}

// ------------------------------------------------------------------ flags

// A little flag on its stick where a stick stands, [x, y, length, width],
// as the crowd waves them, leaning one way and the other by turns: the
// stick, a gold knob on its top, and the flag flying from it, red, white
// and red, its blue canton at the corner by the stick.
function littleFlag(cx, cy, len, w, k = 0) {
  const fw = w * 2;
  const fh = fw * 0.64;
  const x0 = cx - fw / 2;
  const top = cy - len / 2;
  const foot = cy + len / 2;
  const y0 = top + w * 0.1;
  const band = fh / 3;
  const lean = k % 2 ? 5 : -5;
  const line = n(Math.max(0.6, w / 9));
  const rect = (y, h, width = fw) => `M${n(x0)} ${n(y)} h${n(width)} v${n(h)} h${n(-width)} Z`;
  return (
    `<g transform="rotate(${lean} ${n(x0)} ${n(foot)})">` +
    `<path d="M${n(x0)} ${n(top)} V${n(foot)}" ${style('none', INK, n(Math.max(1.4, w * 0.34)))}/>` +
    `<path d="M${n(x0)} ${n(top)} V${n(foot)}" ${style('none', WOOD, n(Math.max(0.8, w * 0.2)))}/>` +
    `<path d="${rect(y0, fh)}" ${style(PAPER)}/>` +
    `<path d="${rect(y0, band)} ${rect(y0 + 2 * band, band)}" ${style(RED)}/>` +
    `<path d="${rect(y0, fh * 0.56, fw * 0.44)}" ${style(NAVY)}/>` +
    `<path d="${rect(y0, fh)}" ${style('none', INK, line)}/>` +
    `<circle cx="${n(x0)}" cy="${n(top - w * 0.12)}" r="${n(w * 0.26)}" ${style(GOLD, INK, n(line * 0.8))}/>` +
    `</g>`
  );
}

// The one of flags: Old Glory flying from a tall pole, the gold ball on its
// top: its stripes waving, seven of the thirteen, red and white by turns,
// and its blue canton, starred.
function oldGlory() {
  const [x0, x1, y0, h] = [11, 56, 18, 30];
  const xs = Array.from({ length: 13 }, (_, k) => x0 + ((x1 - x0) * k) / 12);
  const wave = (x) => 2.6 * Math.sin(((x - x0) / (x1 - x0)) * Math.PI * 1.7);
  // The flag between heights a and b down it, following its wave, out to
  // the sample `to` across.
  const band = (a, b, to = 12) => {
    const pts = xs.slice(0, to + 1);
    const upper = pts.map((x) => `${n(x)} ${n(y0 + a + wave(x))}`);
    const lower = pts.reverse().map((x) => `${n(x)} ${n(y0 + b + wave(x))}`);
    return `M${upper.join(' L')} L${lower.join(' L')} Z`;
  };
  const stripes = [0, 2, 4, 6].map((k) => band((h * k) / 7, (h * (k + 1)) / 7)).join(' ');
  const stars = [];
  for (const row of [4.4, 12.4]) for (const x of [14.6, 20, 25.4]) stars.push(`<path d="${star(x, y0 + row + wave(x), 2.1)}" ${style(PAPER)}/>`);
  return (
    `<path d="M9.4 11 V78" ${style('none', INK, 3.4)}/>` +
    `<path d="M9.4 11 V78" ${style('none', SILVER, 1.8)}/>` +
    `<circle cx="9.4" cy="9" r="3.2" ${style(GOLD, INK, 1.1)}/>` +
    `<path d="${band(0, h)}" ${style(PAPER)}/>` +
    `<path d="${stripes}" ${style(RED)}/>` +
    `<path d="${band(0, (h * 4) / 7, 5)}" ${style(NAVY)}/>` +
    stars.join('') +
    `<path d="${band(0, h)}" ${style('none', INK, 1.3)}/>`
  );
}

// ------------------------------------------------------------------ drums

// A drum where a grave stands: a snare drum of the Spirit of '76, its shell
// the flag's blue, its cream rope laced in a zigzag between its red hoops,
// its sticks crossed over it, and its number on its white head, dark by day
// and by night.
function drum(number) {
  const [cx, rx, ry, top, foot] = [30, 22, 9, 38, 66];
  const [l, r] = [cx - rx, cx + rx];
  const dip = (x, y) => n(y + ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)));
  const hoop = (y, h) => `M${l} ${y} A${rx} ${ry} 0 0 0 ${r} ${y} V${y + h} A${rx} ${ry} 0 0 1 ${l} ${y + h} Z`;
  const zig = Array.from({ length: 9 }, (_, k) => {
    const x = 11 + k * 4.75;
    return `${n(x)} ${k % 2 ? dip(x, foot - 6) - 0.6 : dip(x, top + 6) + 0.6}`;
  });
  const stick = (x0, y0, x1, y1) =>
    `<path d="M${x0} ${y0} L${x1} ${y1}" ${style('none', INK, 3.4)}/>` +
    `<path d="M${x0} ${y0} L${x1} ${y1}" ${style('none', WOOD, 1.8)}/>` +
    `<circle cx="${x0}" cy="${y0}" r="1.9" ${style(WOOD, INK, 0.9)}/>`;
  return (
    stick(14, 10, 38, 31) +
    stick(46, 10, 22, 31) +
    `<path d="M${l} ${top} V${foot} A${rx} ${ry} 0 0 0 ${r} ${foot} V${top} Z" ${style(NAVY, INK, 1.3)}/>` +
    `<path d="M${zig.join(' L')}" ${style('none', INK, 2.6)}/>` +
    `<path d="M${zig.join(' L')}" ${style('none', '#f1e2bd', 1.4)}/>` +
    `<path d="${hoop(top, 6)}" ${style(RED, INK, 1.1)}/>` +
    `<path d="${hoop(foot - 6, 6)}" ${style(RED, INK, 1.1)}/>` +
    `<ellipse cx="${cx}" cy="${top}" rx="${rx}" ry="${ry}" ${style(PAPER, INK, 1.3)}/>` +
    `<text x="${cx}" y="${top + 4.8}" text-anchor="middle" style="fill:${DARK};font:700 14px Georgia,'Times New Roman',serif">${number}</text>`
  );
}

// -------------------------------------------------------------- fireworks

// A firework where a moon stands, bursting in its own patch of night sky:
// a peony, a round ball of red stars; a willow, its gold trails drooping;
// a ring, of blue stars round an empty middle; and a chrysanthemum, its
// streaks of green fanning straight out, a star at each one's end.
function firework(key) {
  const [cx, cy] = [30, 44];
  const at = (a, r) => [n(cx + r * Math.cos(a)), n(cy + r * Math.sin(a))];
  const around = (count, r, turn = 0) => Array.from({ length: count }, (_, k) => at(((k * 360) / count + turn) * (Math.PI / 180), r));
  const dot = ([x, y], r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" ${style(fill)}/>`;
  let burst = '';
  if (key === 'new-moon') {
    burst =
      around(18, 20.4).map((p) => dot(p, 2, '#ff5f6d')).join('') +
      around(13, 14.6, 8).map((p) => dot(p, 1.9, '#ff7f8a')).join('') +
      around(8, 8.6, 20).map((p) => dot(p, 1.8, '#ffb3ba')).join('') +
      dot([cx, cy], 2.6, '#fff1f2');
  } else if (key === 'waxing-moon') {
    const top = cy - 8;
    burst = [-170, -140, -110, -70, -40, -10, -155, -25]
      .map((deg, k) => {
        const a = (deg * Math.PI) / 180;
        const reach = k < 6 ? 14 : 9;
        const [x1, y1] = [n(cx + reach * Math.cos(a)), n(top + reach * Math.sin(a))];
        const [x2, y2] = [n(cx + (reach + 5) * Math.cos(a) * 1.1), n(top + 26 - Math.abs(Math.cos(a)) * 6)];
        return `<path d="M${cx} ${top} Q${x1} ${y1} ${x2} ${y2}" ${style('none', '#ffcf5a', 1.5)}/>` + dot([x2, y2], 1.3, '#ffe9a8');
      })
      .join('') + dot([cx, top], 2.4, '#fff4d6');
  } else if (key === 'full-moon') {
    burst = around(16, 17).map((p) => dot(p, 2.4, '#7fb0ff')).join('') + around(16, 12.4, 11.25).map((p) => dot(p, 1.1, '#cfe0ff')).join('') + dot([cx, cy], 1.8, '#eef4ff');
  } else {
    burst =
      around(16, 20.4)
        .map(([x, y], k) => {
          const [ix, iy] = at(((k * 360) / 16) * (Math.PI / 180), 4);
          return `<path d="M${ix} ${iy} L${x} ${y}" ${style('none', '#6fdc86', 1.3)}/>` + dot([x, y], 1.6, '#d9ffd8');
        })
        .join('') + dot([cx, cy], 2.4, '#f2fff1');
  }
  return `<circle cx="${cx}" cy="${cy}" r="25.4" ${style(NIGHT, INK, 1.3)}/>` + burst;
}

// ------------------------------------------------------ everything else

// The shoulders of a coat, across the foot, from y down, and its colour.
const shoulders = (y, fill) => `<path d="M5 80 C7 ${y + 7} 17 ${y} 30 ${y} C43 ${y} 53 ${y + 7} 55 80 Z" ${style(fill, INK, 1.4)}/>`;

// A face, round (cx, cy), and its eyes, dark by day and by night.
const face = (cx, cy, rx, ry) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${style(SKIN, INK, 1.3)}/>` +
  `<circle cx="${n(cx - rx * 0.4)}" cy="${n(cy - ry * 0.08)}" r="1.3" ${style(DARK)}/>` +
  `<circle cx="${n(cx + rx * 0.4)}" cy="${n(cy - ry * 0.08)}" r="1.3" ${style(DARK)}/>`;

const ART = {
  // Uncle Sam, his tall hat striped red and white, its band blue and
  // starred, his white hair, moustache and goatee, his blue coat and his
  // red bow tie.
  vampire: () =>
    shoulders(61, NAVY) +
    `<path d="M24 61 L30 71 L36 61 Z" ${style(PAPER, INK, 1)}/>` +
    `<path d="M30 66 L24.4 62.6 V69.4 Z M30 66 L35.6 62.6 V69.4 Z" ${style(RED, INK, 0.9)}/>` +
    `<circle cx="30" cy="66" r="1.5" ${style(DEEP_RED, INK, 0.8)}/>` +
    face(30, 44, 9.6, 11.4) +
    `<path d="M20.6 36 C16.4 38 15.6 45 18.6 50 C19.4 46 20.4 42.6 22.4 40 Z M39.4 36 C43.6 38 44.4 45 41.4 50 C40.6 46 39.6 42.6 37.6 40 Z" ${style(HAIR, INK, 0.9)}/>` +
    `<path d="M23.6 39.4 Q26 37.8 28.2 39 M31.8 39 Q34 37.8 36.4 39.4" ${style('none', '#9a948c', 1.3)}/>` +
    `<path d="M30 43 Q31.8 47 29.4 47.6" ${style('none', DEEP_SKIN, 1)}/>` +
    `<path d="M24.4 52 C26 54.6 28.4 58 30 64 C31.6 58 34 54.6 35.6 52 C33 53.6 27 53.6 24.4 52 Z" ${style(HAIR, INK, 0.9)}/>` +
    `<path d="M24 50.2 C26.6 48 29 48.6 30 49.8 C31 48.6 33.4 48 36 50.2 C33.4 52 31 51.6 30 50.8 C29 51.6 26.6 52 24 50.2 Z" ${style(HAIR, INK, 0.9)}/>` +
    `<ellipse cx="30" cy="31.6" rx="17" ry="3.6" ${style(NAVY, INK, 1.2)}/>` +
    `<path d="M19.6 31.4 L18 7 C24 5.2 36 5.2 42 7 L40.4 31.4 Z" ${style(PAPER, INK, 1.3)}/>` +
    [[0.12, 0.27], [0.43, 0.57], [0.73, 0.88]]
      .map(([a, b]) => `<path d="M${n(18 + 24 * a)} 7.4 L${n(18 + 24 * b)} 7.4 L${n(19.6 + 20.8 * b)} 25 L${n(19.6 + 20.8 * a)} 25 Z" ${style(RED)}/>`)
      .join('') +
    `<path d="M19.2 25 H40.8 L40.4 31.4 H19.6 Z" ${style(NAVY, INK, 1)}/>` +
    [24.4, 30, 35.6].map((x) => `<path d="${star(x, 28.4, 2)}" ${style(PAPER)}/>`).join('') +
    `<ellipse cx="30" cy="6.6" rx="12" ry="2" ${style(PAPER, INK, 1.1)}/>`,
  // The drum major, his tall black bearskin, a red plume up its side and
  // its gold chain under his chin, his red coat braided in gold, and his
  // mace held up, its gold head shining.
  werewolf: () =>
    shoulders(62, RED) +
    `<path d="M13 70 Q30 77 47 70 M15.4 75 Q30 81 44.6 75" ${style('none', GOLD, 1.8)}/>` +
    `<path d="M8.6 67 C10 64 14 62.6 17 63 C16 66 13 68.6 8.6 67 Z M51.4 67 C50 64 46 62.6 43 63 C44 66 47 68.6 51.4 67 Z" ${style(GOLD, INK, 0.9)}/>` +
    `<path d="M47.6 78 V24" ${style('none', INK, 3.8)}/>` +
    `<path d="M47.6 78 V24" ${style('none', SILVER, 2.2)}/>` +
    `<path d="M47.6 30 L45.6 36 L49.6 42 L45.6 48 L49.6 54 L45.6 60" ${style('none', GOLD, 1.1)}/>` +
    `<circle cx="47.6" cy="20" r="4.8" ${style(GOLD, INK, 1.2)}/>` +
    `<path d="M45.4 18.2 Q46.4 16.6 48 16.4" ${style('none', '#fff6d6', 1.1)}/>` +
    face(30, 51, 9, 10.4) +
    `<path d="M27.4 56.6 Q30 58.2 32.6 56.6" ${style('none', DARK, 1)}/>` +
    `<path d="M21.6 50 Q22.4 60.6 30 61.6 Q37.6 60.6 38.4 50" ${style('none', GOLD, 1.4)}/>` +
    `<path d="M19.6 46 C17.4 32 18.4 16 22.4 10 C25.4 5.6 34.6 5.6 37.6 10 C41.6 16 42.6 32 40.4 46 C34 43.6 26 43.6 19.6 46 Z" ${style('#1f1a26', INK, 1.3)}/>` +
    `<path d="M24 14 l1.4 -2 M30 11 l0.6 -2.4 M35.6 14 l-1.2 -2 M22.6 24 l1.6 -1.6 M37.4 24 l-1.6 -1.6 M29.6 20 l0.8 -2 M23.6 35 l1.4 -1.4 M36.4 35 l-1.4 -1.4 M30 30 l0.4 -2" ${style('none', '#4a4256', 1)}/>` +
    `<path d="M20.6 30 C14.6 24 13.6 15 16.4 8 C18.6 15 20.6 21 22.6 27.6 Z" ${style(RED, INK, 1)}/>` +
    `<path d="M16.4 8 C17.6 12 18.8 15.4 20 18.4" ${style('none', '#ffffff', 1, ';opacity:0.7')}/>`,
  // A majorette twirling her baton high over her head, its tips white, her
  // white shako with its red plume and gold peak, her ponytail swinging,
  // and her blue jacket, its gold buttons.
  mummy: () =>
    shoulders(63, NAVY) +
    `<path d="M30 63 V80" ${style('none', '#f1e2bd', 1.2)}/>` +
    [67.6, 72.6, 77.4].map((y) => `<circle cx="30" cy="${y}" r="1.2" ${style(GOLD, INK, 0.6)}/>`).join('') +
    `<path d="M16 66 C13 52 13.6 34 16.6 20" ${style('none', INK, 6.6)}/>` +
    `<path d="M16 66 C13 52 13.6 34 16.6 20" ${style('none', NAVY, 4.4)}/>` +
    `<path d="M38 41 C46 42 49 50 46.6 58 C45 52 42.6 48 38.6 46 Z" ${style('#c9873a', INK, 1)}/>` +
    face(30, 49, 9, 10) +
    `<path d="M26.4 54 Q30 57 33.6 54" ${style('none', DARK, 1)}/>` +
    `<path d="M21.6 46 C21 40 24 37 30 37 C36 37 39 40 38.4 46 C36 42 33 41 30 41 C27 41 24 42 21.6 46 Z" ${style('#c9873a', INK, 1)}/>` +
    `<path d="M22.8 39 L23.8 27 H36.2 L37.2 39 Z" ${style(PAPER, INK, 1.2)}/>` +
    `<path d="M22.4 38 C26 41.4 34 41.4 37.6 38 L37.4 40.4 C34 43 26 43 22.6 40.4 Z" ${style(GOLD, INK, 0.9)}/>` +
    `<path d="M30 27 C27 23 26.6 18 30 13 C33.4 18 33 23 30 27 Z" ${style(RED, INK, 1)}/>` +
    `<path d="M3.5 9.9 A15.4 15.4 0 0 1 25.4 4.8 M9 9.8 A11 11 0 0 1 19.6 7" ${style('none', INK, 1.1, ';stroke-dasharray:2 2')}/>` +
    `<path d="M5.3 27.2 L28.3 8" ${style('none', INK, 3.2)}/>` +
    `<path d="M5.3 27.2 L28.3 8" ${style('none', SILVER, 1.6)}/>` +
    `<circle cx="5.3" cy="27.2" r="2.7" ${style(WHITE, INK, 1)}/>` +
    `<circle cx="28.3" cy="8" r="2.1" ${style(WHITE, INK, 1)}/>` +
    `<circle cx="16.8" cy="17.6" r="2.7" ${style(SKIN, INK, 1)}/>`,
  // A drummer boy of the Spirit of '76, his black tricorn trimmed in gold
  // with its cockade, his blue coat faced in red, his drum's white sling,
  // and his drum before him, its sticks on its head.
  zombie: () =>
    shoulders(62, NAVY) +
    `<path d="M24 62 L28.6 72 M36 62 L31.4 72" ${style('none', RED, 3)}/>` +
    `<path d="M15 64.6 L44 80" ${style('none', INK, 3.6)}/>` +
    `<path d="M15 64.6 L44 80" ${style('none', WHITE, 2.2)}/>` +
    face(30, 50, 9, 10.2) +
    `<path d="M27 55.6 Q30 57.4 33 55.6" ${style('none', DARK, 1)}/>` +
    `<path d="M21 46 C20 50 20.4 54 22 57 C22.6 52 22.6 49 23 46 Z M39 46 C40 50 39.6 54 38 57 C37.4 52 37.4 49 37 46 Z" ${style('#8a5a2b', INK, 0.9)}/>` +
    `<path d="M21.6 38 C22.4 28 37.6 28 38.4 38 Z" ${style('#1f1a26', INK, 1.2)}/>` +
    `<path d="M12.6 38.6 C17 33 23 36 30 36 C37 36 43 33 47.4 38.6 C42 38 36 43.6 30 44.4 C24 43.6 18 38 12.6 38.6 Z" ${style('#1f1a26', INK, 1.3)}/>` +
    `<path d="M12.6 38.6 C18 38 24 43.6 30 44.4 C36 43.6 42 38 47.4 38.6" ${style('none', GOLD, 1.2)}/>` +
    `<circle cx="37.6" cy="37.6" r="2.4" ${style(WHITE, INK, 0.9)}/><circle cx="37.6" cy="37.6" r="1" ${style(NAVY)}/>` +
    `<path d="M14 71 V80 H46 V71 Z" ${style(NAVY, INK, 1.2)}/>` +
    `<path d="M14 73.6 H46 V76 H14 Z" ${style(RED, INK, 0.8)}/>` +
    `<ellipse cx="30" cy="71" rx="16" ry="4.2" ${style(PAPER, INK, 1.2)}/>` +
    `<path d="M20 61 L29 70 M40 61 L31 70" ${style('none', INK, 3)}/>` +
    `<path d="M20 61 L29 70 M40 61 L31 70" ${style('none', WOOD, 1.6)}/>`,
  // A red fire engine, facing left: its aerial ladder raised from the
  // turntable at its back up over the cab, its light bar, its gold bell,
  // the gold stripe down its side and its black wheels.
  lantern: () =>
    `<ellipse cx="30" cy="70.6" rx="27" ry="2.6" ${style(DARK, 'none', 0, ';opacity:0.25')}/>` +
    `<path d="M50 38 L12 15 M47.6 42 L9.6 19" ${style('none', INK, 3.4)}/>` +
    `<path d="M50 38 L12 15 M47.6 42 L9.6 19" ${style('none', SILVER, 1.8)}/>` +
    [0.12, 0.27, 0.42, 0.57, 0.72, 0.87].map((t) => `<path d="M${n(50 - 38 * t)} ${n(38 - 23 * t)} L${n(47.6 - 38 * t)} ${n(42 - 23 * t)}" ${style('none', INK, 1.2)}/>`).join('') +
    `<path d="M41 36 H54 V40 H41 Z" ${style(DARK, INK, 1)}/>` +
    `<path d="M22 40 H55 V62 H22 Z" ${style(RED, INK, 1.4)}/>` +
    `<path d="M4 62 V41 C4 37 6.4 34 10 34 H22 V62 Z" ${style(RED, INK, 1.4)}/>` +
    `<path d="M7.4 44.6 V40 C7.4 38.4 8.4 37.4 10 37.4 H19 V44.6 Z" ${style('#bfe0f2', INK, 1.1)}/>` +
    `<path d="M9 31 H14 V34 H9 Z" ${style('#ff6b6b', INK, 0.9)}/><path d="M14 31 H19 V34 H14 Z" ${style(WHITE, INK, 0.9)}/>` +
    `<path d="M4 51 H55" ${style('none', GOLD, 2.2)}/>` +
    `<path d="M25.6 43 H37.4 V48.6 H25.6 Z M40.6 43 H52.4 V48.6 H40.6 Z M25.6 53.4 H52.4 V59 H25.6 Z" ${style('none', DEEP_RED, 1.1)}/>` +
    `<path d="M1.6 56 H7 V62.4 H1.6 Z" ${style(SILVER, INK, 1)}/>` +
    `<path d="M3.6 46 C3.6 42.6 7.6 42.6 7.6 46 L8.4 49 H2.8 Z" ${style(GOLD, INK, 0.9)}/>` +
    [14, 44].map((x) => `<circle cx="${x}" cy="62.6" r="7.2" ${style(DARK, INK, 1.2)}/><circle cx="${x}" cy="62.6" r="2.8" ${style(SILVER, INK, 0.9)}/>`).join(''),
  // The Statue of Liberty in her copper green, her torch held high, its
  // flame gold, the seven rays of her crown, and her robe's folds.
  brew: () => {
    const rays = Array.from({ length: 7 }, (_, k) => {
      const a = ((-160 + k * (140 / 6)) * Math.PI) / 180;
      const side = 0.12;
      const p = (r, da) => `${n(26 + r * Math.cos(a + da))} ${n(40 + r * Math.sin(a + da))}`;
      return `<path d="M${p(9.4, -side)} L${p(20.6, 0)} L${p(9.4, side)} Z" ${style(COPPER, INK, 1)}/>`;
    }).join('');
    return (
      `<path d="M6 80 C8 67 16 60.4 26 59.6 C36 60.4 43 64 46 70 L47 80 Z" ${style(COPPER, INK, 1.4)}/>` +
      `<path d="M14 80 C15 72 18 67 22 64 M27 80 C27 73 28.6 67 31 63.6 M38 80 C38 74 37 70 35 66" ${style('none', DEEP_COPPER, 1.1)}/>` +
      `<path d="M3.6 70 L15.6 64 L20.4 75.6 L8.4 81.6 Z" ${style('#9fd0c1', INK, 1.2)}/>` +
      `<path d="M8 71 L15 67.6 M9.6 74.6 L16.6 71.2" ${style('none', DEEP_COPPER, 1)}/>` +
      `<path d="M42 66 C44 54 46.6 40 48.4 27" ${style('none', INK, 8.6)}/>` +
      `<path d="M42 66 C44 54 46.6 40 48.4 27" ${style('none', COPPER, 6.4)}/>` +
      `<circle cx="48.6" cy="25" r="3.6" ${style(COPPER, INK, 1.1)}/>` +
      `<path d="M48.6 22 V16" ${style('none', INK, 2.8)}/>` +
      `<path d="M43.4 14 H53.8 L51.8 17.6 H45.4 Z" ${style(COPPER, INK, 1.1)}/>` +
      `<path d="M48.6 1.6 C53.6 5.6 55.6 9.4 53.6 13.4 H43.6 C41.6 9.4 43.6 5.6 48.6 1.6 Z" ${style(GOLD, INK, 1.1)}/>` +
      `<path d="M48.6 6 C50.6 8 51.4 10 50.4 12.4 H46.8 C45.8 10 46.6 8 48.6 6 Z" ${style('#ffe79a')}/>` +
      `<path d="M22.6 52 V60.6 H30 V52 Z" ${style(COPPER, INK, 1.1)}/>` +
      rays +
      `<ellipse cx="26" cy="45" rx="8.6" ry="10.4" ${style(COPPER, INK, 1.3)}/>` +
      `<path d="M17.4 41.6 C20 36.6 32 36.6 34.6 41.6 L34.4 37.4 C31 33.4 21 33.4 17.6 37.4 Z" ${style(COPPER, INK, 1.1)}/>` +
      `<path d="M21.4 44 Q23 43 24.4 44 M27.6 44 Q29 43 30.6 44 M26 45 Q27.4 48.6 25.4 49.4 M23.6 52 Q26 53.4 28.4 52" ${style('none', DEEP_COPPER, 1.1)}/>`
    );
  },
  // A bald eagle in profile, facing left: his white head, his hooked gold
  // beak, his fierce eye under its brow, and his dark brown feathers.
  ghost: () =>
    `<path d="M14 80 C14 67 20 57 31 52.6 C41 50.6 51 56 56 64 L58.6 80 Z" ${style(BROWN, INK, 1.4)}/>` +
    `<path d="M24 66 C27 70 28 75 27.6 80 M36 62 C40 67 41.4 73 41 80 M47 63 C50 68 51 73 51 80" ${style('none', '#3d2716', 1.1)}/>` +
    `<path d="M15 32 C15 21 24 13 34 13 C45 13 53 22 53 35 C53 45 50 52 46 57 L42.4 54.6 L39.6 58.6 L36 55 L32.6 59 L29.4 55.4 L26 59.6 L23 55.6 L19.6 59.4 C21 52 19.6 45 15.6 40 Z" ${style(WHITE, INK, 1.4)}/>` +
    `<path d="M30 21 C34 20 38 21 41 23.6 M33 30 C37 28.6 42 30 45 33 M30 42 C35 41 40 42.6 44 46" ${style('none', '#cfd5dc', 1.1)}/>` +
    `<path d="M16.6 27.6 C9.6 27 3.6 30.6 2.4 37.4 C1.8 42 3.6 46 6.6 48.6 C6.4 44.4 8 41.6 11.4 41.4 L19.4 41.6 C21.6 37 21 31 16.6 27.6 Z" ${style(GOLD, INK, 1.3)}/>` +
    `<path d="M8.6 41.6 H18.6" ${style('none', INK, 1.1)}/>` +
    `<circle cx="23.6" cy="31" r="2.8" ${style('#f6d33f', INK, 1)}/><circle cx="23.2" cy="31.2" r="1.4" ${style(DARK)}/>` +
    `<path d="M17.6 28 C21 25.6 25.6 25.4 29 27.6" ${style('none', INK, 1.8)}/>`,
  // A hot dog in its bun, mustard down it in a zigzag.
  nightshade: () =>
    `<g transform="rotate(-24 30 48)">` +
    `<path d="M10 47 C10 33 50 33 50 47 Z" ${style(BUN, INK, 1.4)}/>` +
    `<path d="M9 42.4 H51 A5.6 5.6 0 0 1 51 53.6 H9 A5.6 5.6 0 0 1 9 42.4 Z" ${style('#b8452c', INK, 1.4)}/>` +
    `<path d="M10.4 47.6 L14.4 44.8 L18.8 49 L23.2 44.8 L27.6 49 L32 44.8 L36.4 49 L40.8 44.8 L45.2 49 L49.6 45.4" ${style('none', '#f5c518', 2)}/>` +
    `<path d="M8 50 C8 66 52 66 52 50 C44 53.6 16 53.6 8 50 Z" ${style(BUN, INK, 1.4)}/>` +
    `<path d="M14 58 C22 60.6 38 60.6 46 58" ${style('none', '#c98a3e', 1.2)}/>` +
    `</g>`,
  // A burger: its sesame bun, a slice of tomato, lettuce, its cheese
  // melting over the edge, the patty and the bun's foot.
  foxglove: () =>
    `<path d="M10 61 H50 C50 67.6 44 71 30 71 C16 71 10 67.6 10 61 Z" ${style(BUN, INK, 1.3)}/>` +
    `<path d="M8 53.4 C8 50.6 52 50.6 52 53.4 V58.6 C52 61.6 8 61.6 8 58.6 Z" ${style('#6b3a1f', INK, 1.3)}/>` +
    `<path d="M8.6 50.4 H51.4 L49 55.6 L45.4 52.6 L41.6 57.4 L37.6 52.6 L33 55.4 L29 52.6 L24.6 57.6 L20.4 52.6 L16 55.6 L12.6 52.6 L10.4 54.4 Z" ${style('#f5c518', INK, 1)}/>` +
    `<path d="M7.6 48.4 C10.4 45.6 13 50.4 16 47.8 C19 45.2 21.4 50.4 24.4 47.8 C27.4 45.2 29.8 50.4 32.8 47.8 C35.8 45.2 38.2 50.4 41.2 47.8 C44.2 45.2 47 50.4 52.4 48 L52.4 51 H7.6 Z" ${style(LEAF, INK, 1)}/>` +
    `<path d="M10 44.4 H50 V47.6 H10 Z" ${style(RED, INK, 0.9)}/>` +
    `<path d="M9 45 C9 31 18 24 30 24 C42 24 51 31 51 45 Z" ${style('#e9ac5c', INK, 1.4)}/>` +
    [[20, 32, -20], [27, 29, 10], [35, 30.6, -30], [41, 35, 20], [24, 37, 30], [31, 36, -10], [17, 39, 0]]
      .map(([x, y, t]) => `<ellipse cx="${x}" cy="${y}" rx="1.5" ry="0.8" transform="rotate(${t} ${x} ${y})" ${style('#fff3d6')}/>`)
      .join('') +
    `<path d="M14 36 C16 31 20 28 24 27" ${style('none', '#fff', 1.4, ';opacity:0.6')}/>`,
  // Corn on the cob, golden, row on row of kernels, its green husk peeled
  // back at its foot.
  hemlock: () => {
    const kernels = [];
    for (let row = 0; row < 11; row++) {
      const y = 15 + row * 4.4;
      const half = 9.6 * Math.sin(((y - 9) / 58) * Math.PI);
      for (const f of [-0.75, -0.25, 0.25, 0.75]) kernels.push(`<ellipse cx="${n(30 + half * f)}" cy="${n(y)}" rx="${n(Math.max(1, half * 0.21))}" ry="1.8" ${style('#f9df73', '#c99a22', 0.7)}/>`);
    }
    return (
      `<path d="M30 9 C38.6 9 41 22 41 38 C41 54 38 64 30 64 C22 64 19 54 19 38 C19 22 21.4 9 30 9 Z" ${style('#f2c53d', INK, 1.4)}/>` +
      kernels.join('') +
      `<path d="M29 58 C20 62 12.6 70 8.4 78.6 C16.6 75 24 71 31.6 65.6 Z" ${style(LEAF, INK, 1.2)}/>` +
      `<path d="M31 58 C40 62 47.4 70 51.6 78.6 C43.4 75 36 71 28.4 65.6 Z" ${style('#56a868', INK, 1.2)}/>` +
      `<path d="M30 60 C27 66 27 73 30 79 C33 73 33 66 30 60 Z" ${style('#7cc28a', INK, 1.1)}/>`
    );
  },
  // A slice of apple pie on its plate: its golden lattice on top, the
  // apples showing at its cut side, and its crust.
  wolfsbane: () =>
    `<ellipse cx="30" cy="60" rx="27" ry="8.6" ${style(PAPER, INK, 1.3)}/>` +
    `<ellipse cx="30" cy="59" rx="20" ry="5.4" ${style('none', '#c9d3de', 1)}/>` +
    `<path d="M6.6 52 L52.6 47.6 V57 L6.6 60.4 Z" ${style('#f0cf7a', INK, 1.3)}/>` +
    `<path d="M11 55 C14 53.4 17 56 20 54.4 M24 54.6 C27 53 30 55.6 33 54 M37 53.6 C40 52 43 54.6 46 53" ${style('none', '#c98a2e', 1.1)}/>` +
    `<path d="M6.6 52 L44.6 28.6 C50.6 33 53.6 40 52.6 47.6 Z" ${style('#d89a48', INK, 1.4)}/>` +
    `<path d="M16 46 L44 38 M24.6 41 L48 34.6 M32.6 36 L46.6 32 M22 47.4 L36 32.6 M31.6 46.6 L44.4 30.6 M41.6 46.6 L50 36.6" ${style('none', '#f3c477', 2.2)}/>` +
    `<path d="M44.6 28.6 C50.6 33 53.6 40 52.6 47.6" ${style('none', '#b8752e', 2.4)}/>`,
  // A dud, a firecracker that fizzled: its red tube lying where it fell,
  // its gold bands, its fuse burnt out and drooping, and a last wisp of
  // smoke going up from it.
  'lost-soul': () =>
    `<ellipse cx="30" cy="66" rx="20" ry="3" ${style(DARK, 'none', 0, ';opacity:0.22')}/>` +
    `<g transform="rotate(-18 30 52)">` +
    `<path d="M14 45 H44 V59 H14 Z" ${style(RED, INK, 1.4)}/>` +
    `<path d="M18 45 H21.4 V59 H18 Z M36.6 45 H40 V59 H36.6 Z" ${style(GOLD, INK, 0.9)}/>` +
    `<path d="M25 49 H32.6 V55 H25 Z" ${style(PAPER, INK, 0.8)}/>` +
    `<path d="${star(28.8, 52.2, 2.4)}" ${style(NAVY)}/>` +
    `<ellipse cx="14" cy="52" rx="2.6" ry="7" ${style(DEEP_RED, INK, 1.1)}/>` +
    `<ellipse cx="44" cy="52" rx="2.6" ry="7" ${style('#e45a66', INK, 1.1)}/>` +
    `<path d="M46.4 52 C51 52 53.6 55 52.6 59.4 C52 62 49.6 63 48.4 61.4" ${style('none', DARK, 1.5)}/>` +
    `</g>` +
    `<path d="M50.6 49 C46.6 44 52.6 40 48.6 35 C45 30.6 50.6 26.6 47.6 22" ${style('none', '#b9b4c2', 2.2, ';opacity:0.85')}/>` +
    `<circle cx="47.6" cy="19" r="3.4" ${style('#c9c5d0', 'none', 0, ';opacity:0.7')}/>` +
    `<circle cx="51.4" cy="14.6" r="2.4" ${style('#c9c5d0', 'none', 0, ';opacity:0.55')}/>`,
};
