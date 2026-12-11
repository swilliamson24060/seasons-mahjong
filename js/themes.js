// The holidays and seasons of the year, each a theme of the game: its name,
// its icon, when it falls, and the colour it brings (the night sky behind
// its boards, and an accent), and when its boards open. The menu lists them
// all, to choose one to play, those not open greyed out. All twelve are
// ready to play: Halloween's Long Night, Thanksgiving week, Christmas's
// twelve days, New Year's countdown, with New Year's Day after it,
// Groundhog Day's board of the day, Valentine's Day's love story, the Start
// of Spring, in like a lion, out like a lamb, April Showers, from showers
// to flowers, the Summer Beach Season, a day at the beach, Independence
// Day, the parade, Labor Day, a day's work, and the Start of Fall, from
// green to gold.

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
// its boards open, weeks before, to build up to it: they stay open to the
// end of the year, and with the new year every holiday closes again, until
// its opening day comes round. New Year's opens in December, for the year
// to come. Groundhog Day, the day that comes round again and again, has no
// opening day: it is open `always`, all year, every year.
export const THEMES = [
  { id: 'new-year', name: "New Year's", icon: '🎉', on: fixed(1, 1), opens: fixed(12, 1), accent: '#f2c14e', sky: ['#243266', '#080b1f'], ready: true },
  { id: 'groundhog', name: 'Groundhog Day', icon: '🦫', on: fixed(2, 2), always: true, accent: '#8ccff5', sky: ['#34546b', '#0d1820'], ready: true },
  { id: 'valentines', name: "Valentine's Day", icon: '💘', on: fixed(2, 14), opens: fixed(2, 1), accent: '#ff6b9a', sky: ['#5c2042', '#1c0913'], ready: true },
  { id: 'spring', name: 'Start of Spring', icon: '🌷', on: fixed(3, 20), opens: fixed(3, 1), accent: '#8ad66d', sky: ['#2f6650', '#0e221b'], ready: true },
  { id: 'showers', name: 'April Showers', icon: '☔', on: fixed(4, 1), until: fixed(5, 31), opens: fixed(3, 1), accent: '#b79cff', sky: ['#4b5866', '#12171c'], ready: true },
  { id: 'summer', name: 'Summer Beach Season', icon: '🏖️', on: nth(-1, MONDAY, 5), until: nth(1, MONDAY, 9), opens: fixed(5, 1), accent: '#ffc857', sky: ['#1c6a9e', '#082338'], ready: true },
  { id: 'independence', name: 'Independence Day', icon: '🎆', on: fixed(7, 4), opens: fixed(6, 1), accent: '#ff5a5f', sky: ['#1d2f6e', '#060a21'], ready: true },
  { id: 'labor', name: 'Labor Day', icon: '🛠️', on: nth(1, MONDAY, 9), opens: fixed(8, 1), accent: '#f2a03d', sky: ['#3f4a6e', '#11141f'], ready: true },
  { id: 'fall', name: 'Start of Fall', icon: '🍂', on: fixed(9, 22), opens: fixed(8, 1), accent: '#e8833a', sky: ['#69381f', '#1d0f08'], ready: true },
  { id: 'halloween', name: 'Halloween', icon: '🎃', on: fixed(10, 31), opens: fixed(10, 1), accent: '#ff9f1c', sky: ['#2a1d40', '#0e0a17'], ready: true },
  { id: 'thanksgiving', name: 'Thanksgiving', icon: '🦃', on: nth(4, THURSDAY, 11), opens: fixed(11, 1), accent: '#de9445', sky: ['#5a381c', '#1b1008'], ready: true },
  { id: 'christmas', name: 'Christmas', icon: '🎄', on: fixed(12, 25), opens: fixed(12, 1), accent: '#ef4f5f', sky: ['#163f2e', '#06140e'], ready: true },
];

export const theme = (id) => THEMES.find((t) => t.id === id);

// Today: or, to try the game on another day, the day the address names,
// as ?date=2027-03-01 does.
export function today(search = location.search) {
  const named = new URLSearchParams(search).get('date') || '';
  const day = /^\d{4}-\d{2}-\d{2}$/.test(named) ? new Date(`${named}T12:00`) : null;
  return day && !Number.isNaN(day.getTime()) ? day : new Date();
}

// Whether a holiday's boards can be played on `date`: they are made, and
// they have opened this year, or are always open.
export const isOpen = (t, date = today()) => Boolean(t.ready) && (Boolean(t.always) || date >= t.opens(date.getFullYear()));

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

// The day a holiday last came and went before `date`: its day, or a
// season's last day, this year's, or last year's while this year's is
// still to come.
export function lastGone(t, date = today()) {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  for (const year of [day.getFullYear(), day.getFullYear() - 1]) {
    const end = t.until ? t.until(year) : t.on(year);
    if (end < day) return end;
  }
}

// The holidays as the menu lists them on `date`, to choose one: those open
// first, any on now or in the run-up to its day leading, then the holiday
// just past, the open one whose day came and went last, then the rest of
// those open; then the rest; each in the order they come round. With
// each, whether it is open and what it says under its name, in sentences:
// its day, and in the run-up to it, on a line of its own, "Starts in 14
// days.", to build up to it; "Today.", or "Now, to Sep 6." while a season
// is on; once its day has come and gone, as it stays open to the end of
// the year, "Playable now."; or for one not open, the day it opens, or
// soon for one whose boards are still to come. Groundhog Day, open all
// year, the day that comes round again and again, is "Always the same."
export function menuList(date = today()) {
  const all = calendar(date).map((e) => ({ ...e, open: isOpen(e.theme, date) }));
  const days = (e) => daysToGo(e.theme, e.start, date);
  // An open holiday, not on now, with no days to count down to its day,
  // is one whose day has come and gone this year, or Groundhog Day.
  const ahead = all.filter((e) => e.open && (e.now || days(e)));
  const past = all.filter((e) => e.open && !ahead.includes(e));
  const just = past.reduce((a, e) => (a && lastGone(a.theme, date) >= lastGone(e.theme, date) ? a : e), null);
  const sentence = (s) => `${s[0].toUpperCase()}${s.slice(1)}.`;
  const counted = (e) => {
    if (e.theme.always) return 'Always the same.';
    if (e.now) return sentence(dated(e));
    const n = days(e);
    return n ? `${dated(e)}\nStarts in ${n} ${n === 1 ? 'day' : 'days'}.` : 'Playable now.';
  };
  const listed = [...ahead, ...past.filter((e) => e === just), ...past.filter((e) => e !== just), ...all.filter((e) => !e.open)];
  return listed.map((e) => ({
    ...e,
    note: e.open ? counted(e) : e.theme.ready ? `Opens ${short(opensOn(e.theme, date))}.` : `${dated(e)} · soon`,
  }));
}
