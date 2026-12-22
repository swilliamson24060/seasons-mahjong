import { test, check, equal } from './run.js';
import { tileFit, tileSpots, footprint, ROOM } from '../js/ui/board.js';
import * as layouts from '../js/engine/layouts.js';
import { TURTLE, UPRIGHT_TURTLE, PUMPKIN, GROUNDHOG, TOMBSTONE } from '../js/engine/layouts.js';
import { NEW_YEAR } from '../js/newyear.js';
import { TWELVE_DAYS } from '../js/christmas.js';
import { DAYS as THANKSGIVING_WEEK } from '../js/thanksgiving.js';
import { LOVE_STORY } from '../js/valentines.js';
import { SPRING } from '../js/spring.js';
import { SHOWERS } from '../js/showers.js';
import { SUMMER } from '../js/summer.js';
import { INDEPENDENCE } from '../js/independence.js';
import { LABOR_DAY } from '../js/labor.js';
import { FALL } from '../js/fall.js';
import { HOURS } from '../js/night.js';
import { parseLayout } from '../js/engine/layout.js';

// The space the board has on a phone held upright, in its browser, between
// the bars: 384 by 720, as on a Galaxy S25+, less the bars' 135. And on a
// laptop.
const PHONE = [384, 585];
const LAPTOP = [1280, 640];

// A board nine tiles across and eight down on three layers, as the Long
// Night's pumpkin was before it was drawn for the room.
const NINE = parseLayout('Nine across', [Array(8).fill('#########').join('\n'), '#', '#']);

test('on a phone held upright, a board nine tiles across fills its width, its tiles 40px wide', () => {
  equal(tileFit(NINE, ...PHONE), 40, 'nine across');
});

// The boards drawn for the room every board is drawn for so far: New
// Year's, Christmas's, Groundhog Day's, Thanksgiving's, Valentine's, the
// Start of Spring's, April Showers', the beach season's, Independence
// Day's, Labor Day's, the Start of Fall's and the Long Night's.
const ROOMY = [...NEW_YEAR.map((d) => d.layout), ...TWELVE_DAYS.map((d) => d.layout), GROUNDHOG, ...THANKSGIVING_WEEK.map((d) => d.layout), ...LOVE_STORY.map((d) => d.layout), ...SPRING.map((d) => d.layout), ...SHOWERS.map((d) => d.layout), ...SUMMER.map((d) => d.layout), ...INDEPENDENCE.map((d) => d.layout), ...LABOR_DAY.map((d) => d.layout), ...FALL.map((d) => d.layout), ...HOURS.map((h) => h.layout)];

test("New Year's boards, Christmas's, Groundhog Day's, Thanksgiving's, Valentine's, the Start of Spring's, April Showers', the beach season's, Independence Day's, Labor Day's, the Start of Fall's and the Long Night's take no more room than a board eight across and nine down on three layers, with their tiles any size, so that their tiles are the same size on a screen: 45px wide on a phone held upright, where nine across would be 40, and 51px on a laptop", () => {
  for (const L of ROOMY) {
    for (let w = 17; w <= 88; w++) {
      const [across, down] = footprint(L, w);
      const [roomAcross, roomDown] = footprint(ROOM, w);
      check(across <= roomAcross && down <= roomDown, `${L.name}, its tiles ${w}px wide, ${across} by ${down}, where the room is ${roomAcross} by ${roomDown}`);
    }
    equal(tileFit(L, ...PHONE), 45, `${L.name}, on a phone`);
    equal(tileFit(L, ...LAPTOP), 51, `${L.name}, on a laptop`);
  }
  check(tileFit(NINE, ...PHONE) < 45, 'nine across, its tiles not smaller');
});

test("a board smaller than the room has its tiles no bigger than a board as big as the room would: the tombstone, seven across, 45px wide on a phone, not 46, and the 1, seven across and eight down on six layers, 51 on a laptop", () => {
  equal(tileFit(TOMBSTONE, ...PHONE), 45, 'the tombstone, on a phone');
  equal(tileFit(NEW_YEAR[9].layout, ...LAPTOP), 51, 'the 1, on a laptop');
  equal(tileFit(ROOM, ...PHONE), 45, 'the room, on a phone');
});

test("on a phone held upright, the upright turtle's tiles are much bigger than the classic's, and on a laptop smaller", () => {
  equal(tileFit(TURTLE, ...PHONE), 24, 'the classic, on a phone');
  equal(tileFit(UPRIGHT_TURTLE, ...PHONE), 39, 'the upright turtle, on a phone');
  check(tileFit(TURTLE, ...LAPTOP) > tileFit(UPRIGHT_TURTLE, ...LAPTOP), "on a laptop, the classic's are the bigger");
});

test('tiles are drawn no wider than 88px, nor narrower than 16px', () => {
  equal(tileFit(PUMPKIN, 3000, 3000), 88, 'on a big screen');
  equal(tileFit(TURTLE, 100, 100), 16, 'in a small space');
});

// Whether two boxes, each [left, top, right, bottom], overlap.
const overlap = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

test('on every board, a taller stack beside a tile may lie over its top left corner, but never over its top right, where its number is', () => {
  const over = new Set(); // the tiles, 40px wide, with a stack over a number in their top left corner
  for (const w of [24, 40, 88]) {
    // A tile's face as the page draws it, less the gap between tiles.
    const gap = Math.max(1, Math.round(w * 0.04));
    const [fw, fh] = [w - gap, Math.round((w * 4) / 3) - gap];
    for (const [name, L] of Object.entries(layouts)) {
      const at = tileSpots(L, w);
      // Part of a face, as faces.js draws it on 60 by 80: its number, ring
      // and all, from 35 to 60 across and 2 to 28 down; and a digit where
      // the numbers were, from 4 to 18 across and 5 to 25 down.
      const part = (i, [x0, y0, x1, y1]) => [at[i][0] + (fw * x0) / 60, at[i][1] + (fh * y0) / 80, at[i][0] + (fw * x1) / 60, at[i][1] + (fh * y1) / 80];
      for (let a = 0; a < L.x.length; a++) {
        for (let b = 0; b < L.x.length; b++) {
          const onIt = Math.abs(L.x[a] - L.x[b]) < 2 && Math.abs(L.y[a] - L.y[b]) < 2; // on top of it, not beside it
          if (L.z[b] <= L.z[a] || onIt) continue;
          const face = [at[b][0], at[b][1], at[b][0] + fw, at[b][1] + fh];
          check(!overlap(face, part(a, [35, 2, 60, 28])), `on ${name}, ${w}px wide, a stack beside tile ${a} lies over its number`);
          if (w === 40 && overlap(face, part(a, [4, 5, 18, 25]))) over.add(`${name} ${a}`);
        }
      }
    }
  }
  const tiles = Object.values(layouts).reduce((n, L) => n + L.x.length, 0);
  check(over.size > 0, 'no stack lies over a top left corner');
  return `40px wide, a stack would lie over a number in the top left of ${over.size} of the ${tiles} tiles`;
});

// Each badge a twist puts on a tile: the tile's class, what it shows, and
// for a frozen tile, the matches still to thaw it.
const BADGES = [
  ['lord'], ['piper'], ['rocket'], ['lit'], ['sweet', { sweet: '🍩' }], ['coin'], ['balloon'], ['', { confetti: 'red' }],
  ['sparkler'], ['sparkler burning', { burn: '5' }], ['pail', { fresh: '8' }], ['follows'], ['unlocked'], ['listed'],
  ['zone-top'], ['zone-bottom'], ['buster'], ['frozen', {}, '12'], ['hat-up'], ['rope-holder'],
];

test("on the scarecrow, his own tiles are stitched round their edges, inside them, and no other tile is; a crow on one of his shows instead", async () => {
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'css/game.css' });
  const loaded = new Promise((resolve) => (link.onload = resolve));
  document.head.append(link);
  await loaded;
  const place = document.createElement('div');
  document.body.append(place);
  try {
    for (const w of [34, 40, 60, 88]) {
      place.style.cssText = `position:absolute;left:-3000px;top:0;--tile-w:${w}px;--tile-h:${Math.round((w * 4) / 3)}px;--gap:${Math.max(1, Math.round(w * 0.04))}px`;
      const after = (kind, look) => {
        const tile = document.createElement('div');
        tile.className = `tile ${kind}`.trim();
        tile.dataset.look = look;
        place.append(tile);
        return getComputedStyle(tile, '::after');
      };
      for (const look of ['hat', 'brim', 'band', 'head', 'face', 'straw', 'sleeve', 'shirt', 'patch', 'trousers']) {
        const s = after('his', `scarecrow-${look}`);
        check(s.content !== 'none' && ['Top', 'Right', 'Bottom', 'Left'].every((side) => s[`border${side}Style`] === 'dashed'), `his ${look}, ${w}px wide: not stitched`);
        check([s.top, s.right, s.bottom, s.left].every((v) => parseFloat(v) > 0), `his ${look}, ${w}px wide: stitched outside its edge`);
      }
      for (const look of ['corn', 'tall', 'tassel', 'post', 'crossbar', 'ground']) check(after('', `scarecrow-${look}`).content === 'none', `the ${look}, ${w}px wide: stitched`);
      const crow = after('his crowed', 'scarecrow-hat');
      check(crow.content.includes('🐦') && crow.borderTopStyle !== 'dashed', `a crow on his hat, ${w}px wide: not shown`);
      place.replaceChildren();
    }
  } finally {
    place.remove();
    link.remove();
  }
});

test('no badge a twist puts on a tile covers its number, nor lies where a stack one layer taller on its left lies over it, nor the 4\'s confetti where a stack as tall as the 4 does', async () => {
  // How far a layer lifts a tile, at every width: under 14% of it.
  const stack = { x: [0, 0], y: [0, 0], z: [0, 1], depth: 2 }; // one tile on another
  const lift = (w) => tileSpots(stack, w)[1][0] - tileSpots(stack, w)[0][0];
  let most = 0;
  for (let w = 16; w <= 88; w++) most = Math.max(most, lift(w) / w);
  check(most < 0.14, `a layer lifts ${Math.round(most * 100)}% of a tile`);
  // The game's styles, for a moment, and a tile with each badge on it.
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'css/game.css' });
  const loaded = new Promise((resolve) => (link.onload = resolve));
  document.head.append(link);
  await loaded;
  const place = document.createElement('div');
  document.body.append(place);
  try {
    for (const w of [34, 40, 60, 88]) {
      place.style.cssText = `position:absolute;left:-3000px;top:0;--tile-w:${w}px;--tile-h:${Math.round((w * 4) / 3)}px;--gap:${Math.max(1, Math.round(w * 0.04))}px`;
      for (const [kind, data = {}, ice] of BADGES) {
        const tile = document.createElement('div');
        tile.className = `tile ${kind}`.trim();
        Object.assign(tile.dataset, data);
        if (ice) tile.innerHTML = `<span class="ice"><b>${ice}</b></span>`;
        place.append(tile);
        const t = tile.getBoundingClientRect();
        // Its number, as faces.js draws it on a tile 60 by 80: ending 57.5
        // across, no wider than 20.2, the widest digit, and 4 to 26 down.
        const number = [(t.width * 37.3) / 60, (t.height * 4) / 80, (t.width * 57.5) / 60, (t.height * 26) / 80];
        const boxes = ['::before', '::after']
          .map((p) => getComputedStyle(tile, p))
          .filter((s) => s.position === 'absolute' && s.content !== 'none')
          .map((s) => {
            const [left, top] = [parseFloat(s.left), parseFloat(s.top)];
            return [left, top, left + parseFloat(s.width) + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight), top + parseFloat(s.height) + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom)];
          });
        if (ice) {
          const b = tile.querySelector('b').getBoundingClientRect();
          boxes.push([b.left - t.left, b.top - t.top, b.right - t.left, b.bottom - t.top]);
        }
        const name = `${kind || 'confetti'}, ${w}px wide`;
        check(boxes.length === 1 && boxes[0].every(Number.isFinite), `${name}: its badge not found`);
        check(!overlap(boxes[0], number), `${name}: its badge covers the number`);
        check(boxes[0][0] >= lift(w), `${name}: its badge starts ${boxes[0][0].toFixed(1)}px in, under a layer's ${lift(w)}px`);
        // The 4's confetti, on every tile, those beside its ridges too: clear
        // of a stack as many layers taller as the 4 has above its first.
        const tallest = (layouts.FOUR.depth - 1) * lift(w);
        if (data.confetti) check(boxes[0][0] >= tallest, `${name}: its fleck starts ${boxes[0][0].toFixed(1)}px in, under the 4's tallest stack's ${tallest}px`);
        tile.remove();
      }
    }
  } finally {
    place.remove();
    link.remove();
  }
  return `a layer lifts ${(most * 100).toFixed(1)}% of a tile at the most`;
});
