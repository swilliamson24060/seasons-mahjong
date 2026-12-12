// The holidays and seasons of the year, each a theme of the game: its name,
// its icon, when it falls, and the colour it brings (the night sky behind
// its boards, and an accent), and when its boards open. The menu lists them
// all, to choose one to play, in the order they come round in the year, from
// the current one, those not open greyed out in their places. All twelve are
// ready to play: Halloween's Long Night, Thanksgiving week, Christmas's
// twelve days, New Year's countdown, with New Year's Day after it, Groundhog
// Day's board of the day, Valentine's Day's love story, the Start of Spring,
// in like a lion, out like a lamb, April Showers, from showers to flowers,
// the Summer Beach Season, a day at the beach, Independence Day, the parade,
// Labor Day, a day's work, and the Start of Fall, from green to gold.

// When each falls, worked out for any year, as some move: a fixed day, or
// the nth weekday of a month, counting -1 for the last.
const fixed = (month, day) => (year) => new Date(year, month - 1, day);
const nth = (n, weekday, month) => (year) => {
  if (n < 0) {
    const last = new Date(year, month, 0);
    return new Date(year, month - 1, last.getDate() - ((last.getDay() - weekday + 7) % 7));
  }
  const first = new Date(year, month - 1, 1);
  return new Date(year, month - 1, 1 + ((weekday - first.getDay() + 7) % 7) + (n - 1) * 7);
};
const MONDAY = 1;
const THURSDAY = 4;

// A theme's `on` is its day, or a season's first day, with `until` its last.
// The starts of spring and fall are the days the equinoxes fall on most
// years, the 20th of March and the 22nd of September, and April Showers is
// April and May, its showers and then its flowers. Its `opens` is the day
// its boards open, ahead of its day, to build up to it: most on the first of
// a month, weeks before, but April Showers' and the Start of Fall's a week
// after the Start of Spring's and Labor Day's, on the 8th of March and of
// August, so that no two open on one day, and Christmas's twelve days
// before Christmas Day.
// From then through its day, or a season's last day, anyone can start it, a
// new player too; a player who has seen it open so in the Holidays menu
// keeps it after that, to the end of the year. With the new year every
// holiday closes again, until its opening day comes round. New Year's opens
// fourteen days before New Year's Day, in the December before, overlapping
// Christmas's last days, as it should, and stays open into the year it
// begins, for those who saw it, to the day it `closes`, the 2nd of January.
// Groundhog Day, the day that comes round again and again, has no opening
// day: it is open `always`, all year, every year, to everyone.
export const THEMES = [
  { id: 'new-year', name: "New Year's", icon: '🎉', on: fixed(1, 1), opens: fixed(12, 18), closes: fixed(1, 2), accent: '#f2c14e', sky: ['#243266', '#080b1f'], ready: true },
  { id: 'groundhog', name: 'Groundhog Day', icon: '🦫', on: fixed(2, 2), always: true, accent: '#8ccff5', sky: ['#34546b', '#0d1820'], ready: true },
  { id: 'valentines', name: "Valentine's Day", icon: '💘', on: fixed(2, 14), opens: fixed(2, 1), accent: '#ff6b9a', sky: ['#5c2042', '#1c0913'], ready: true },
  { id: 'spring', name: 'Start of Spring', icon: '🌷', on: fixed(3, 20), opens: fixed(3, 1), accent: '#8ad66d', sky: ['#2f6650', '#0e221b'], ready: true },
  { id: 'showers', name: 'April Showers', icon: '☔', on: fixed(4, 1), until: fixed(5, 31), opens: fixed(3, 8), accent: '#b79cff', sky: ['#4b5866', '#12171c'], ready: true },
  { id: 'summer', name: 'Summer Beach Season', icon: '🏖️', on: nth(-1, MONDAY, 5), until: nth(1, MONDAY, 9), opens: fixed(5, 1), accent: '#ffc857', sky: ['#1c6a9e', '#082338'], ready: true },
  { id: 'independence', name: 'Independence Day', icon: '🎆', on: fixed(7, 4), opens: fixed(6, 1), accent: '#ff5a5f', sky: ['#1d2f6e', '#060a21'], ready: true },
  { id: 'labor', name: 'Labor Day', icon: '🛠️', on: nth(1, MONDAY, 9), opens: fixed(8, 1), accent: '#f2a03d', sky: ['#3f4a6e', '#11141f'], ready: true },
  { id: 'fall', name: 'Start of Fall', icon: '🍂', on: fixed(9, 22), opens: fixed(8, 8), accent: '#e8833a', sky: ['#69381f', '#1d0f08'], ready: true },
  { id: 'halloween', name: 'Halloween', icon: '🎃', on: fixed(10, 31), opens: fixed(10, 1), accent: '#ff9f1c', sky: ['#2a1d40', '#0e0a17'], ready: true },
  { id: 'thanksgiving', name: 'Thanksgiving', icon: '🦃', on: nth(4, THURSDAY, 11), opens: fixed(11, 1), accent: '#de9445', sky: ['#5a381c', '#1b1008'], ready: true },
  { id: 'christmas', name: 'Christmas', icon: '🎄', on: fixed(12, 25), opens: fixed(12, 13), accent: '#ef4f5f', sky: ['#163f2e', '#06140e'], ready: true },
];

export const theme = (id) => THEMES.find((t) => t.id === id);

// Today: or, to try the game on another day, the day the address names,
// as ?date=2027-03-01 does.
export function today(search = location.search) {
  const named = new URLSearchParams(search).get('date') || '';
  const day = /^\d{4}-\d{2}-\d{2}$/.test(named) ? new Date(`${named}T12:00`) : null;
  return day && !Number.isNaN(day.getTime()) ? day : new Date();
}

// The start of the day `date` falls on.
const midnight = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

// A holiday's run as it stands on `date`, the one whose opening day came
// last: its opening day; its day; the last day anyone can start it, its day,
// or a season's last day; and the day it closes, the end of the year it
// opened in, or for New Year's, opening in the December before its day, the
// day it `closes` in the new year.
export function season(t, date = today()) {
  const year = date >= t.opens(date.getFullYear()) ? date.getFullYear() : date.getFullYear() - 1;
  const opens = t.opens(year);
  const day = t.on(year) >= opens ? t.on(year) : t.on(year + 1);
  const end = t.until ? t.until(day.getFullYear()) : day;
  const closes = t.closes ? t.closes(year + 1) : new Date(year, 11, 31);
  return { opens, day, end, closes };
}

// Whether anyone can start a holiday on `date`, a new player too: its boards
// are made, and it is always open, or it has opened and its day, or a
// season's last day, has not yet gone by.
export function openToAll(t, date = today()) {
  if (!t.ready) return false;
  if (t.always) return true;
  const { opens, end } = season(t, date);
  return date >= opens && midnight(date) <= end;
}

// The day the game began keeping the holidays each player has seen open to
// all in the Holidays menu, and the holidays a save from before it can have
// seen so: Halloween, whose run came while the game was out, from the 22nd
// of October 2026, and Thanksgiving. Every other holiday's run had come and
// gone before the game was, so a save that played one, open to the end of
// the year as each was then, or by the word, never saw it open to all.
export const SEEN_SINCE = '2026-12-11';
const SEEN_BEFORE = ['halloween', 'thanksgiving'];

// A save's seen holidays, `seen`, as they should be, given the holidays it
// has played, `played`: a save from before they were kept, with none, has
// those of them it can have seen, as seen on the day they came in; and one
// that, for a day after, had every one it had played so, keeps only those.
export function mendSeen(seen, played = []) {
  const mended = { ...(seen || {}) };
  if (!seen) for (const id of played) if (SEEN_BEFORE.includes(id)) mended[id] = SEEN_SINCE;
  for (const id of Object.keys(mended)) if (mended[id] === SEEN_SINCE && !SEEN_BEFORE.includes(id)) delete mended[id];
  return mended;
}

// Whether a holiday's boards can be played on `date` by a player who has
// seen, in `seen`, the day the Holidays menu last showed each holiday open to
// all, as '2026-11-20': it is open to all, or the player saw it so in this
// run of it, and it stays open for them, to the day it closes.
export function isOpen(t, date = today(), seen = {}) {
  if (openToAll(t, date)) return true;
  if (!t.ready || t.always || !seen[t.id]) return false;
  const { opens, closes } = season(t, date);
  return new Date(`${seen[t.id]}T12:00`) >= opens && midnight(date) <= closes;
}

// The day a holiday's boards next open: this year's, or next year's once
// this year's has come; for one always open, today.
export function opensOn(t, date = today()) {
  if (t.always) return date;
  const opens = t.opens(date.getFullYear());
  return date < opens ? opens : t.opens(date.getFullYear() + 1);
}

// When a theme next comes round from `date`: its start and end, this year's
// if it has not yet ended, and whether it is on now.
export function when(t, date = today()) {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  for (const year of [day.getFullYear(), day.getFullYear() + 1]) {
    const start = t.on(year);
    const end = t.until ? t.until(year) : start;
    if (end >= day) return { start, end, now: start <= day };
  }
}

// The day a holiday's boards are for on `date`: the day of its run, while
// the run is still open, as New Year's is on the 1st and 2nd of January,
// so that its ball lands on the year just begun; or else the day it next
// comes round, as when() gives it.
export function boardsFor(t, date = today()) {
  const { day, closes } = season(t, date);
  return midnight(date) <= closes ? day : when(t, date).start;
}

// The themes in the order they come round from `date`: any that is on now
// first, then the next to come.
export function calendar(date = today()) {
  return THEMES.map((t) => ({ theme: t, ...when(t, date) })).sort((a, b) => (a.now ? date : a.start) - (b.now ? date : b.start));
}

// A day as the cards give it: Nov 26.
export const short = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

// A holiday's day as the cards give it: Nov 26, or a season's first and
// last, or today, or now while a season is on.
export function dated({ theme: t, start, end, now }) {
  if (now) return t.until ? `now, to ${short(end)}` : 'today';
  return t.until ? `${short(start)} – ${short(end)}` : short(start);
}

// The days until a holiday's next day, start, as when() gives it, counted
// down in the run-up to it: from the day its boards opened for it to the
// day before it; 0 at any other time, and for a holiday always open. New
// Year's opens in the December before its day; the rest in its own year.
export function daysToGo(t, start, date = today()) {
  if (t.always) return 0;
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  if (start <= day) return 0;
  const opens = t.opens(start.getFullYear());
  const opening = opens <= start ? opens : t.opens(start.getFullYear() - 1);
  return day >= opening ? Math.round((start - day) / (24 * 3600 * 1000)) : 0;
}

// The day a holiday last came, on or before `date`: its day, or a season's
// first day, this year's, or last year's while this year's is still to
// come.
export function lastCame(t, date = today()) {
  const day = midnight(date);
  for (const year of [day.getFullYear(), day.getFullYear() - 1]) {
    const start = t.on(year);
    if (start <= day) return start;
  }
}

// The holidays as the menu lists them on `date`, to choose one, for a player
// who has seen those in `seen` open to all (isOpen): in the order they come
// round in the year, those not open to the player greyed out in their
// places, from the current one. That is the holiday on now, the one begun
// first if two are, as the beach season is on the Fourth; or else the one
// whose day came last, if it is open to the player, as Thanksgiving is until
// Christmas Day to one who saw it, Christmas until New Year's Day, and New
// Year's to the 2nd of January; or else the next to come, as Christmas is on
// the 11th of December to a new player. So Groundhog Day, open all year,
// keeps its place in February, and a holiday counting down to its day comes
// after the one just past. With each, whether it is open and what it says
// under its name, in sentences: its day, and in the run-up to it, on a line
// of its own, "Starts in 14 days.", to build up to it; "Today.", or "Now, to
// Sep 6." while a season is on; once its day has come and gone, as it stays
// open to the end of the year for those who saw it, "Playable now."; or for
// one not open, the day it opens, or soon for one whose boards are still to
// come. Groundhog Day, open all year, the day that comes round again and
// again, is "Always the same."
export function menuList(date = today(), seen = {}) {
  const all = calendar(date).map((e) => ({ ...e, open: isOpen(e.theme, date, seen) }));
  const days = (e) => daysToGo(e.theme, e.start, date);
  const on = all.filter((e) => e.open && e.now);
  const last = all.reduce((a, e) => (a && lastCame(a.theme, date) >= lastCame(e.theme, date) ? a : e), null);
  const current = on.length ? on.reduce((a, e) => (e.start < a.start ? e : a)) : last.open ? last : all.find((e) => !e.now);
  const year = [...all].sort((a, b) => a.theme.on(date.getFullYear()) - b.theme.on(date.getFullYear()));
  const from = year.indexOf(current);
  const sentence = (s) => `${s[0].toUpperCase()}${s.slice(1)}.`;
  const counted = (e) => {
    if (e.theme.always) return 'Always the same.';
    if (e.now) return sentence(dated(e));
    const n = days(e);
    return n ? `${dated(e)}\nStarts in ${n} ${n === 1 ? 'day' : 'days'}.` : 'Playable now.';
  };
  return [...year.slice(from), ...year.slice(0, from)].map((e) => ({
    ...e,
    note: e.open ? counted(e) : e.theme.ready ? `Opens ${short(opensOn(e.theme, date))}.` : `${dated(e)} · soon`,
  }));
}
