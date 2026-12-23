// Films the game's trailer, tools/trailer.html, into dist/trailer/: Google
// Chrome, headless, draws each frame, a few Chromes at once taking a stretch
// each, and tools/trailer.swift, with macOS's
// own encoder, puts them and the music together as an MP4, so there is
// nothing to install. The lettering comes from Google Fonts, so a network is
// needed. Chrome is looked for where macOS keeps it, or wherever the CHROME
// variable says.
//
// Its pictures of a phone and a computer are the itch.io page's, which
// tools/shots.py takes, kept in dist/trailer/screens/.
//
//   node tools/trailer.mjs                  the whole of it
//   node tools/trailer.mjs scene night      one scene, by its name in trailer-shots.js
//   node tools/trailer.mjs stills 2.5 12.9  only pictures, at those seconds

import { execFile, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, 'dist', 'trailer');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FPS = 60;
const CREW = 8; // how many Chromes film at once
const STRETCH = 5 * FPS; // how many frames each films at a time
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };

const stills = process.argv[2] === 'stills' ? process.argv.slice(3).map(Number) : null;
const scene = process.argv[2] === 'scene' ? process.argv[3] : null;
const work = mkdtempSync(join(tmpdir(), 'seasons-trailer-'));
mkdirSync(OUT, { recursive: true });

const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  try {
    const body = readFileSync(join(ROOT, path));
    res.writeHead(200, { 'Content-Type': TYPES[extname(path)] || 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));

// A Chrome of its own, with the trailer up in it, ready to be filmed.
async function open(n) {
  const chrome = spawn(CHROME, ['--headless', '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--force-color-profile=srgb', '--use-angle=metal', '--enable-gpu-rasterization', `--user-data-dir=${join(work, `profile-${n}`)}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  crew.push(chrome);
  const address = await new Promise((resolve, reject) => {
    let said = '';
    chrome.stderr.on('data', (d) => {
      said += d;
      const found = said.match(/ws:\/\/127\.0\.0\.1:(\d+)\//);
      if (found) resolve(found[1]);
    });
    chrome.on('exit', () => reject(new Error(`Chrome stopped: ${said}`)));
  });
  const [page] = (await (await fetch(`http://127.0.0.1:${address}/json`)).json()).filter((t) => t.type === 'page');
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (socket.onopen = r));
  const waiting = new Map();
  let id = 0;
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.method === 'Runtime.exceptionThrown') console.error('On the page:', m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (!waiting.has(m.id)) return;
    const { resolve, reject } = waiting.get(m.id);
    waiting.delete(m.id);
    if (m.error) reject(new Error(m.error.message));
    else resolve(m.result);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => (waiting.set(++id, { resolve, reject }), socket.send(JSON.stringify({ id, method, params }))));
  const run = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
    return result.value;
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1.5, mobile: false });
  await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/tools/trailer.html` });
  for (let k = 0; (await run('document.title')) !== 'ready'; k++) {
    if (k > 300) throw new Error('The trailer never came up.');
    await new Promise((r) => setTimeout(r, 100));
  }
  if (!(await run('window.fonted'))) throw new Error('The lettering did not load: is there a network?');
  // Written beside its place and then moved there, so that the encoder,
  // waiting for it, never sees half a picture.
  const picture = async (file) => {
    const how = stills ? { format: 'png' } : { format: 'jpeg', quality: 97 };
    writeFileSync(`${file}.part`, Buffer.from((await send('Page.captureScreenshot', { ...how, optimizeForSpeed: true })).data, 'base64'));
    renameSync(`${file}.part`, file);
  };
  return { run, picture };
}

// Films stretches of frames, each the next one waiting to be filmed, until
// none are: the clock runs through the two seconds before a stretch too,
// longer than any animation lasts, so that each tile is where it would be.
async function film({ run, picture }, stretches, name) {
  let at = 0;
  for (let frames = stretches.shift(); frames; frames = stretches.shift()) {
    for (const k of frames) {
      await run(`for (let k = ${Math.max(at, k - 2 * FPS)}; k <= ${k}; k++) seek((k * 1000) / ${FPS})`);
      at = k + 1;
      await picture(name(k));
    }
  }
}

const crew = [];
try {
  const pages = await Promise.all(Array.from({ length: stills ? Math.min(CREW, stills.length) : CREW }, (_, n) => open(n)));
  const { from, length } = await pages[0].run(scene ? `(({ from, to }) => ({ from, length: to - from }))(SCENES.find((s) => s.id === ${JSON.stringify(scene)}))` : '({ from: 0, length: LENGTH })');
  const first = Math.round(from * FPS);
  const count = Math.round(length * FPS);
  const stretches = [];
  if (stills) for (const s of [...stills].sort((a, b) => a - b)) stretches.push([Math.round(s * FPS)]);
  else for (let k = 0; k < count; k += STRETCH) stretches.push(Array.from({ length: Math.min(STRETCH, count - k) }, (_, n) => first + k + n));
  const name = stills ? (k) => join(OUT, `still-${(k / FPS).toFixed(2)}.png`) : (k) => join(work, `${String(k - first).padStart(5, '0')}.jpg`);
  if (stills) await Promise.all(pages.map((page) => film(page, stretches, name)));
  else {
    // The music first, and then the encoder starts, taking each frame as it
    // comes.
    const encoder = join(work, 'encode');
    const [music] = await Promise.all([pages[0].run('music()'), promisify(execFile)('swiftc', ['-O', join(ROOT, 'tools', 'trailer.swift'), '-o', encoder])]);
    writeFileSync(join(work, 'music.pcm'), Buffer.from(music, 'base64').subarray(from * 48000 * 4, (from + length) * 48000 * 4));
    const out = join(OUT, scene ? `scene-${scene}.mp4` : 'seasons-trailer.mp4');
    const made = join(work, 'film.mp4'); // the encoder leaves a working copy beside it, which goes with the folder
    const encoding = spawn(encoder, [work, String(count), String(FPS), made], { stdio: 'inherit' });
    crew.push(encoding);
    const encoded = new Promise((resolve, reject) => encoding.on('exit', (code) => (code === 0 ? resolve() : reject(new Error('The encoder stopped.')))));
    await Promise.all([encoded, ...pages.map((page) => film(page, stretches, name))]);
    copyFileSync(made, out);
    console.log(out);
  }
} catch (e) {
  console.error(e);
  process.exitCode = 1;
} finally {
  await Promise.all(crew.map((chrome) => {
    chrome.removeAllListeners('exit');
    if (chrome.exitCode !== null || chrome.signalCode) return null;
    const gone = new Promise((r) => chrome.on('exit', r));
    chrome.kill();
    return gone;
  }));
  server.close();
  rmSync(work, { recursive: true, force: true, maxRetries: 5 });
}
process.exit(); // whatever a Chrome's helpers still hold open
