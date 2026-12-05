import { SCHOOLBUS } from './engine/layouts.js';

// The Start of Fall: from green to gold, September's turn from summer into
// fall, from the first day of school to the equinox on the 22nd, its signs
// coming one after another as the leaves turn, eight boards, a sign of fall
// each, to be reached in turn as the Start of Spring's chapters are. The
// boards are to grow from 84 tiles to the full set of 144, nine across.
// The first, back to school, the school bus pulling up, is the gentle
// start, with no twist; and the last, the leaves turn, a maple, is to turn
// over halfway, as every holiday's last board does, from summer's green to
// fall's gold, a tile left without a partner still green. Each chapter is
// as Thanksgiving's days are (thanksgiving.js says what each part is for),
// and PLAN.md has its boards and twists. Until the Start of Fall's own
// tiles are drawn, its boards wear Halloween's.

// The school bus's look, each tile's part by where it is, in half tiles:
// across its roof its lights, red at the corners and amber inside them,
// and the sign between them; its windshield, two panes either side of its
// post, between the bus's yellow corners; the mirrors out on their arms;
// the stop arm swung out at its side, its sign red; the yellow front under
// the windshield; the black fenders either side of the hood; the hood
// raised over the front, a brighter yellow, the black grille raised on it
// and the headlights either side; the bumper raised across its foot, the
// shadow under it; and its tires.
export function busPart(L, i) {
  const [x, y, z] = [L.x[i], L.y[i], L.z[i]];
  const [col, row] = [x / 2, y / 2];
  if (z === 2) return 'bus-grille';
  if (z === 1) return row === 7 ? 'bus-bumper' : col === 2 || col === 6 ? 'bus-headlight' : 'bus-hood';
  if (row === 0) return col === 1 || col === 7 ? 'bus-light-red' : col === 2 || col === 6 ? 'bus-light-amber' : 'bus-sign';
  if (col === 0 || col === 8) return row === 4 ? 'bus-stop' : 'bus-mirror';
  if (row <= 2 && col >= 2 && col <= 6) return col === 4 ? 'bus-post' : 'bus-glass';
  if ((row === 5 || row === 6) && (col === 2 || col === 6)) return 'bus-fender';
  if (row === 7) return 'bus-shadow';
  if (row === 8) return 'bus-tire';
  return 'bus-body';
}

export const FALL = [
  {
    name: 'The first chapter',
    title: 'Back to school',
    layout: SCHOOLBUS,
    rules: { treats: false, ghostsFloat: false },
    look: busPart,
    sky: ['#a8d3ec', '#264a30'],
    text: "The Start of Fall is September turning from green to gold, a board for each sign of fall, from the first day of school to the leaves turning at the equinox. First, the school bus pulls up. A tile is free when nothing lies on it and its left or right side is open, as the stop arm swung out at the bus's side is, and the mirrors out on their arms: take two free tiles that match.",
  },
];

// The chapter of the Start of Fall a board is for, if it is one of its
// boards: played freely, by its address (#play/schoolbus), a chapter's
// board plays by that chapter's rules.
export const fallOf = (layout) => FALL.find((d) => d.layout === layout);
