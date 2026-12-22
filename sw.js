// Keeps the game playable offline. Every file it needs is cached when the
// service worker installs. While there is a network each request still goes
// to it first, asking the server whether the file has changed rather than
// trusting the browser's own copy (GitHub Pages lets browsers keep files
// for ten minutes), so a new version shows at once, with the cache as the
// fallback when the network is gone or too slow; the fonts, which never
// change, come from the cache first. A new list of files wants a new name
// for the cache, so that old copies are cleared away: only Seasons' own,
// since other games on the same site share the browser's cache store.

const PREFIX = 'seasons-';
const CACHE = `${PREFIX}137`;
const SLOW = 3500; // ms to wait on the network before answering from the cache

const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/game.css',
  'icons/icon.svg',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'js/firebase-config.js',
  'js/firebase.js',
  'js/leaderboard.js',
  'js/main.js',
  'js/night.js',
  'js/score.js',
  'js/thanksgiving.js',
  'js/christmas.js',
  'js/newyear.js',
  'js/groundhog.js',
  'js/valentines.js',
  'js/showers.js',
  'js/spring.js',
  'js/summer.js',
  'js/independence.js',
  'js/labor.js',
  'js/fall.js',
  'js/themes.js',
  'js/words.js',
  'js/ui/board.js',
  'js/ui/ball.js',
  'js/ui/daylight.js',
  'js/ui/christmas-faces.js',
  'js/ui/newyear-faces.js',
  'js/ui/draw.js',
  'js/ui/faces.js',
  'js/ui/groundhog-faces.js',
  'js/ui/magnifier.js',
  'js/ui/sound.js',
  'js/ui/thanksgiving-faces.js',
  'js/ui/valentine-faces.js',
  'js/ui/showers-faces.js',
  'js/ui/turtle-faces.js',
  'js/ui/spring-faces.js',
  'js/ui/summer-faces.js',
  'js/ui/independence-faces.js',
  'js/ui/labor-faces.js',
  'js/ui/fall-faces.js',
  'js/engine/deal.js',
  'js/engine/doorbusters.js',
  'js/engine/football.js',
  'js/engine/flock.js',
  'js/engine/rings.js',
  'js/engine/goslings.js',
  'js/engine/swans.js',
  'js/engine/milk.js',
  'js/engine/dance.js',
  'js/engine/lords.js',
  'js/engine/pipers.js',
  'js/engine/fireworks.js',
  'js/engine/disco.js',
  'js/engine/balloons.js',
  'js/engine/coin.js',
  'js/engine/sparklers.js',
  'js/engine/confetti.js',
  'js/engine/stars.js',
  'js/engine/glasses.js',
  'js/engine/sweets.js',
  'js/engine/cupid.js',
  'js/engine/sweethearts.js',
  'js/engine/roses.js',
  'js/engine/candles.js',
  'js/engine/chocolates.js',
  'js/engine/xoxo.js',
  'js/engine/raindrops.js',
  'js/engine/splash.js',
  'js/engine/colours.js',
  'js/engine/watering.js',
  'js/engine/pour.js',
  'js/engine/bees.js',
  'js/engine/snowballs.js',
  'js/engine/song.js',
  'js/engine/wind.js',
  'js/engine/clover.js',
  'js/engine/sweep.js',
  'js/engine/tide.js',
  'js/engine/crab.js',
  'js/engine/waves.js',
  'js/engine/cherry.js',
  'js/engine/sunburn.js',
  'js/engine/stairs.js',
  'js/engine/hazards.js',
  'js/engine/nails.js',
  'js/engine/sandwich.js',
  'js/engine/furrows.js',
  'js/engine/gears.js',
  'js/engine/steam.js',
  'js/engine/weigh.js',
  'js/engine/dusk.js',
  'js/engine/maze.js',
  'js/engine/crows.js',
  'js/engine/lead.js',
  'js/engine/moonlight.js',
  'js/engine/countoff.js',
  'js/engine/march.js',
  'js/engine/crack.js',
  'js/engine/rolling.js',
  'js/engine/chains.js',
  'js/engine/ropes.js',
  'js/engine/equinox.js',
  'js/engine/fridge.js',
  'js/engine/game.js',
  'js/engine/ice.js',
  'js/engine/layout.js',
  'js/engine/layouts.js',
  'js/engine/list.js',
  'js/engine/midnight.js',
  'js/engine/rng.js',
  'js/engine/solver.js',
  'js/engine/tiles.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const request = e.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin === location.origin) e.respondWith(networkFirst(request));
  else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') e.respondWith(cacheFirst(request));
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  const network = fetch(request, { cache: 'no-cache' }).then((response) => {
    if (response.ok) cache.put(request, response.clone());
    return response;
  });
  network.catch(() => {}); // failing after the cache has answered is no matter
  const cached = () => cache.match(request, { ignoreSearch: true });
  const slow = new Promise((resolve) => setTimeout(resolve, SLOW)).then(cached);
  try {
    return (await Promise.race([network, slow])) || (await network);
  } catch {
    return (await cached()) || Response.error();
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok || response.type === 'opaque') cache.put(request, response.clone());
  return response;
}
