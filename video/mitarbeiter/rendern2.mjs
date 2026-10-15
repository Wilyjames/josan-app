// Rend UNE vidéo par thème (film2.html) et la livre prête pour WhatsApp.
//   node video/mitarbeiter/rendern2.mjs <build> <lang> <thème> [--probe 1.5,12]
// Variables : FFMPEG (obligatoire), JOSAN_BILDER (les captures des scènes),
// JOSAN_LIEFERUNG (dossier de livraison, défaut output/video-mitarbeiter/LIEFERUNG/503).
// Image rendue à 1080 × 1920, sortie WhatsApp 720 × 1280, 25 i/s, H.264 + AAC,
// voix à −16 LUFS, sous 25 Mo. Chaque fichier est relu après le rendu (aucune
// zone de zéros) et une ligne est ajoutée à LIVRAISONS.txt (clause 504).
//
// Une image identique à la précédente n'est pas photographiée une seconde fois :
// la page est décrite par son HTML, qui porte tous les styles posés par
// zeichne(t) ; même HTML, même image.

import { createRequire } from 'node:module';
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const require = createRequire(resolve(ICI, '../../scripts/handbuch/package.json'));
const puppeteer = require('puppeteer-core');

const [build, lang, thema, ...rest] = process.argv.slice(2);
const probe = rest[0] === '--probe' ? rest[1].split(',').map(Number) : null;
const FPS = 25, BREITE = 1080, HOEHE = 1920, AUS_B = 720, AUS_H = 1280;
const FFMPEG = process.env.FFMPEG;
const CHROME = process.env.CHROME_PATH || ['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((c) => existsSync(c));
const ordner = resolve(build, lang, thema);
const timeline = JSON.parse(readFileSync(resolve(ordner, 'timeline.json'), 'utf8'));
const drehbuch = JSON.parse(readFileSync(resolve(build, 'drehbuch.json'), 'utf8'));
const ep = drehbuch.EPISODEN.find((e) => e.id === thema);
const root = pathToFileURL(resolve(process.env.JOSAN_BILDER || resolve(ICI, '../../output/video-mitarbeiter/szenen'))).href;
const LIEFERUNG = resolve(process.env.JOSAN_LIEFERUNG || resolve(ICI, '../../output/video-mitarbeiter/LIEFERUNG/503'));
const DATEINAME = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');

function ffmpeg(args) {
  let proc;
  const p = new Promise((ok, ko) => {
    proc = spawn(FFMPEG, args, { stdio: ['pipe', 'ignore', 'pipe'] });
    let err = '';
    proc.stderr.on('data', (d) => { err = (err + d).slice(-4000); });
    proc.on('close', (c) => (c === 0 ? ok() : ko(new Error(err))));
  });
  p.proc = proc;
  return p;
}

// relecture : décodage complet sans erreur, durée lue dans l'en-tête
function pruefen(datei) {
  const r = spawnSync(FFMPEG, ['-v', 'error', '-i', datei, '-f', 'null', '-'], { encoding: 'utf8' });
  const fehler = (r.stderr || '').trim();
  const i = spawnSync(FFMPEG, ['-i', datei], { encoding: 'utf8' });
  const m = /Duration: (\d+):(\d+):(\d+\.\d+)/.exec(i.stderr || '');
  const dauer = m ? (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) : null;
  return { fehler, dauer };
}

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new',
  args: ['--allow-file-access-from-files', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--font-render-hinting=none'],
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: BREITE, height: HOEHE, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('page:', e.message));
  await page.goto(pathToFileURL(resolve(ICI, 'film2.html')).href, { waitUntil: 'load' });
  const fehlend = await page.evaluate((d) => window.lade(d), {
    timeline, root, nr: ep.nr, titel: ep.titel[lang], anzahl: drehbuch.ANZAHL,
  });
  if (fehlend.length) throw new Error('images introuvables : ' + fehlend.join(', '));

  if (probe) {
    const dir = resolve(ordner, 'probe');
    mkdirSync(dir, { recursive: true });
    for (const t of probe) {
      await page.evaluate((x) => window.zeichne(x), t);
      await page.screenshot({ path: resolve(dir, `t${String(t).replace('.', '_')}.jpg`), type: 'jpeg', quality: 85 });
    }
    console.log('probe', dir);
  } else {
    const ziel = resolve(LIEFERUNG, lang);
    mkdirSync(ziel, { recursive: true });
    const datei = resolve(ziel, `Josan-${lang.toUpperCase()}-${String(ep.nr).padStart(2, '0')}-${DATEINAME(ep.titel[lang])}.mp4`);
    const n = Math.ceil(timeline.dauer * FPS);
    const fertig = ffmpeg(['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-i', resolve(ordner, 'mix.wav'),
      '-vf', `scale=${AUS_B}:${AUS_H}:flags=lanczos,scale=in_range=pc:out_range=tv,format=yuv420p`, '-color_range', 'tv',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-maxrate', '1400k', '-bufsize', '2800k', '-profile:v', 'main',
      '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000',
      '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', datei]);
    const proc = fertig.proc;
    const t0 = Date.now();
    let vorher = null, buf = null, gespart = 0;
    for (let i = 0; i < n; i++) {
      const html = await page.evaluate((x) => { window.zeichne(x); return document.getElementById('film').innerHTML; }, i / FPS);
      const h = createHash('md5').update(html).digest('hex');
      if (h !== vorher || !buf) { buf = await page.screenshot({ type: 'jpeg', quality: 93, optimizeForSpeed: true }); vorher = h; } else gespart++;
      if (!proc.stdin.write(buf)) await new Promise((r) => proc.stdin.once('drain', r));
      if (i % 750 === 0) console.log(`${lang} ${thema} ${i}/${n} ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
    proc.stdin.end();
    await fertig;
    const mo = statSync(datei).size / 1048576;
    const { fehler, dauer } = pruefen(datei);
    if (fehler) throw new Error('fichier abîmé : ' + fehler.slice(0, 200));
    if (mo > 25) throw new Error(`fichier trop lourd pour WhatsApp : ${mo.toFixed(1)} Mo`);
    const jetzt = new Date(), lokal = new Date(jetzt.getTime() - jetzt.getTimezoneOffset() * 60000).toISOString().slice(0, 19).replace('T', ' ');
    const zeile = `${lokal}  ${datei}  ${mo.toFixed(1)} Mo  ${dauer ? dauer.toFixed(1) : '?'} s  ${lang}  ${ep.titel[lang]}`;
    // reihe-de.sh écrit la ligne lui-même après sa propre relecture (JOSAN_OHNE_ZEILE=1)
    if (process.env.JOSAN_OHNE_ZEILE !== '1') appendFileSync(resolve(LIEFERUNG, 'LIVRAISONS.txt'), zeile + '\n');
    console.log(`fini en ${((Date.now() - t0) / 1000).toFixed(0)} s (${gespart} images reprises sur ${n}) : ${zeile}`);
  }
} finally {
  await browser.close();
}
