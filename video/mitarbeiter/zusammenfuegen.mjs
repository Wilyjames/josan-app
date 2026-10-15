// Met les épisodes rendus bout à bout, en TROIS vidéos par langue.
// Wilfrid, 08.10.2026 : « mets stp tout les episode en 1 video », puis, en
// apprenant que le film durait seize minutes, « c est long divise en 3 videos ».
//
//   node video/mitarbeiter/zusammenfuegen.mjs <build> <lang> <teil 1|2|3>
//
// Lit les film.mp4 des épisodes de la partie et écrit
// <build>/LIEFERUNG/<lang>/Josan-<LANG>-Teil-<n>-<titre>.mp4 (720×1280, débit
// plafonné à 600 kb/s : lisible au téléphone, environ 5 Mo par minute) et
// <build>/<lang>/teil-<n>.json (début de chaque épisode dans la partie).
// Variable : FFMPEG.

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const TEILE = {
  1: { von: 0, bis: 3, titel: { de: 'Der-Start', tr: 'Baslangic' } },
  2: { von: 4, bis: 7, titel: { de: 'Der-Arbeitstag', tr: 'Is-gunu' } },
  3: { von: 8, bis: 12, titel: { de: 'Woche-und-Monat', tr: 'Hafta-ve-ay' } },
};

const [build, lang, nr] = process.argv.slice(2);
if (!build) process.exit(0); // importé pour TEILE seulement
const FFMPEG = process.env.FFMPEG;
const teil = TEILE[nr];
if (!teil) throw new Error('partie inconnue : ' + nr);
const drehbuch = JSON.parse(readFileSync(resolve(build, 'drehbuch.json'), 'utf8'));

function ffmpeg(args) {
  return new Promise((ok, ko) => {
    const p = spawn(FFMPEG, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err = (err + d).slice(-4000); });
    p.on('close', (c) => (c === 0 ? ok(err) : ko(new Error(err))));
  });
}
async function dauer(f) {
  const err = await ffmpeg(['-hide_banner', '-i', f]).catch((e) => e.message);
  const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(err);
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : 0;
}

const teile = drehbuch.EPISODEN
  .filter((e) => { const n = parseInt(e.id, 10); return n >= teil.von && n <= teil.bis; })
  .map((e) => ({ id: e.id, titel: e.titel[lang], datei: resolve(build, lang, e.id, 'film.mp4') }));
const fehlt = teile.filter((x) => !existsSync(x.datei));
if (fehlt.length) throw new Error('épisodes non rendus : ' + fehlt.map((x) => x.id).join(', '));

let t = 0;
const kapitel = [];
for (const x of teile) {
  kapitel.push({ id: x.id, titel: x.titel, start: Math.round(t * 10) / 10 });
  t += await dauer(x.datei);
}

const ziel = resolve(build, 'LIEFERUNG', lang);
mkdirSync(ziel, { recursive: true });
const datei = resolve(ziel, `Josan-${lang.toUpperCase()}-Teil-${nr}-${teil.titel[lang]}.mp4`);
const n = teile.length;
const filter = teile.map((_, i) => `[${i}:v][${i}:a]`).join('') + `concat=n=${n}:v=1:a=1[v][a]`;
await ffmpeg(['-y', '-loglevel', 'error', ...teile.flatMap((x) => ['-i', x.datei]), '-filter_complex', filter,
  '-map', '[v]', '-map', '[a]', '-pix_fmt', 'yuv420p', '-color_range', 'tv',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-maxrate', '600k', '-bufsize', '1200k', '-profile:v', 'main',
  '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', datei]);
writeFileSync(resolve(build, lang, `teil-${nr}.json`), JSON.stringify({ lang, teil: nr, dauer: Math.round(t * 10) / 10, kapitel }, null, 1));
console.log(`TEIL ${lang} ${nr} : ${n} épisodes, ${Math.floor(t / 60)} min ${Math.round(t % 60)} s, ${(statSync(datei).size / 1048576).toFixed(1)} Mo -> ${datei}`);
