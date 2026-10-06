// Rend un épisode : Chrome sans fenêtre pose chaque image avec window.zeichne(t),
// la photographie, et ffmpeg en fait une vidéo avec la bande son mix.wav.
//
//   node video/mitarbeiter/rendern.mjs <build> <lang> <episode> [--probe 1.5,12,40]
//
// Sorties dans <build>/<lang>/<episode>/ :
//   film.mp4      720×1280 (zusammenfuegen.mjs met ensuite tous les épisodes bout à bout)
//   poster.jpg    l'image d'attente
// Variables : CHROME_PATH (sinon Chrome ou Edge du poste), FFMPEG (obligatoire).

import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const require = createRequire(resolve(ICI, '../../scripts/handbuch/package.json'));
const puppeteer = require('puppeteer-core');

const [build, lang, ep, ...rest] = process.argv.slice(2);
const probe = rest[0] === '--probe' ? rest[1].split(',').map(Number) : null;
// 720×1280 à 25 images/s : la résolution que WhatsApp garde de toute façon, et un
// rendu trois fois plus rapide qu'en 1080p/30 (mesuré le 08.10 : 0,2 s par image
// en 1080p, un film de 25 minutes y aurait pris près de cinq heures par langue)
const FPS = 25;
const BREITE = 720, HOEHE = 1280;
const FFMPEG = process.env.FFMPEG;
const CHROME = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find((c) => existsSync(c));

const ordner = resolve(build, lang, ep);
const timeline = JSON.parse(readFileSync(resolve(ordner, 'timeline.json'), 'utf8'));
const drehbuch = JSON.parse(readFileSync(resolve(build, 'drehbuch.json'), 'utf8'));
const root = pathToFileURL(process.env.JOSAN_BILDER ? resolve(process.env.JOSAN_BILDER) : resolve(ICI, '../../output/unterweisung-start/bilder')).href;

function ffmpeg(args) {
  return new Promise((ok, ko) => {
    const p = spawn(FFMPEG, args, { stdio: ['pipe', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err = (err + d).slice(-4000); });
    p.on('close', (c) => (c === 0 ? ok() : ko(new Error(err))));
    p.promise = null;
    ffmpeg.last = p;
  });
}

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new',
  args: ['--allow-file-access-from-files', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--font-render-hinting=none'],
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: BREITE, height: HOEHE, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('page:', e.message));
  await page.goto(pathToFileURL(resolve(ICI, 'film.html')).href, { waitUntil: 'load' });
  // la scène est composée en 1080×1920 et réduite d'un bloc : aucune mesure ne change
  await page.addStyleTag({ content: `html,body{width:${BREITE}px;height:${HOEHE}px}#film{width:1080px;height:1920px;transform:scale(${BREITE / 1080});transform-origin:0 0}` });
  const episode = drehbuch.EPISODEN.find((e) => e.id === ep) || {};
  const fehlend = await page.evaluate((d) => window.lade(d), { timeline, TABS: drehbuch.TABS, vorLit: episode.vorLit || [], root });
  if (fehlend.length) throw new Error('images introuvables : ' + fehlend.join(', '));

  if (probe) {
    const dir = resolve(ordner, 'probe');
    mkdirSync(dir, { recursive: true });
    for (const t of probe) {
      await page.evaluate((x) => window.zeichne(x), t);
      await page.screenshot({ path: resolve(dir, `t${String(t).replace('.', '_')}.jpg`), type: 'jpeg', quality: 80 });
    }
    console.log('probe', dir);
  } else {
    const n = Math.ceil(timeline.dauer * FPS);
    const master = resolve(ordner, 'film.mp4');
    const fertig = ffmpeg(['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-i', resolve(ordner, 'mix.wav'),
      // les JPEG arrivent en plage pleine : on repasse en plage vidéo, sinon l'iPhone délave l'image
      '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-color_range', 'tv',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-profile:v', 'high',
      // un téléphone se regarde souvent sans casque : voix normalisée à -16 LUFS
      '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000',
      '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', master]);
    const proc = ffmpeg.last;
    const t0 = Date.now();
    for (let i = 0; i < n; i++) {
      await page.evaluate((x) => window.zeichne(x), i / FPS);
      const buf = await page.screenshot({ type: 'jpeg', quality: 92, optimizeForSpeed: true });
      if (!proc.stdin.write(buf)) await new Promise((r) => proc.stdin.once('drain', r));
      if (i % 750 === 0) console.log(`${lang} ${ep} ${i}/${n} ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
    proc.stdin.end();
    await fertig;
    const dauer = timeline.dauer;
    // l'image d'attente du lecteur dans l'app : le titre de l'épisode
    await ffmpeg(['-y', '-loglevel', 'error', '-ss', String(Math.min(4.5, dauer / 2)), '-i', master, '-frames:v', '1',
      '-vf', 'scale=540:960', '-q:v', '4', resolve(ordner, 'poster.jpg')]);
    const mo = (f) => (statSync(f).size / 1048576).toFixed(1) + ' Mo';
    console.log(`fini en ${((Date.now() - t0) / 1000).toFixed(0)} s : ${master} (${mo(master)})`);
  }
} finally {
  await browser.close();
}
