// Pose le film dans l'app : les trois parties par langue sous
// public/video/mitarbeiter/<lang>/teil-<n>.mp4, une image d'attente par langue,
// et src/modules/video/katalog.js que lit le lecteur (MaVideoAnleitung).
//
//   node video/mitarbeiter/veroeffentlichen.mjs <build> <racine de l'app>
//
// Wilfrid, 08.10.2026 : « divise en 3 videos ». Les parties viennent de
// zusammenfuegen.mjs (output/.../LIEFERUNG) ; pour l'app elles sont réencodées
// plus légères (débit plafonné à 450 kb/s) : le dépôt les garde pour toujours,
// et le Worker refuse tout fichier de plus de 25 Mo. Dette nommée : un stockage
// d'objets (R2) et l'app qui lit l'adresse. Variable : FFMPEG.

import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [build, app] = process.argv.slice(2);
const FFMPEG = process.env.FFMPEG;
const LANGS = ['de', 'tr'];
const GRENZE = 24 * 1048576;
const TITEL = {
  1: { de: 'Der Start', tr: 'Başlangıç' },
  2: { de: 'Der Arbeitstag', tr: 'İş günü' },
  3: { de: 'Woche und Monat', tr: 'Hafta ve ay' },
};
const DATEI = {
  1: { de: 'Der-Start', tr: 'Baslangic' },
  2: { de: 'Der-Arbeitstag', tr: 'Is-gunu' },
  3: { de: 'Woche-und-Monat', tr: 'Hafta-ve-ay' },
};

function ffmpeg(args) {
  return new Promise((ok, ko) => {
    const p = spawn(FFMPEG, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err = (err + d).slice(-4000); });
    p.on('close', (c) => (c === 0 ? ok(err) : ko(new Error(err))));
  });
}
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

const teile = [1, 2, 3].map((n) => ({ nr: n, titel: TITEL[n], dauer: {}, kapitel: {} }));
let gesamt = 0;
for (const lang of LANGS) {
  const ziel = resolve(app, 'public/video/mitarbeiter', lang);
  mkdirSync(ziel, { recursive: true });
  for (const t of teile) {
    const quelle = resolve(build, 'LIEFERUNG', lang, `Josan-${lang.toUpperCase()}-Teil-${t.nr}-${DATEI[t.nr][lang]}.mp4`);
    const datei = resolve(ziel, `teil-${t.nr}.mp4`);
    await ffmpeg(['-y', '-loglevel', 'error', '-i', quelle, '-c:v', 'libx264', '-preset', 'slow', '-crf', '28',
      '-maxrate', '450k', '-bufsize', '900k', '-pix_fmt', 'yuv420p', '-profile:v', 'main',
      '-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart', datei]);
    const groesse = statSync(datei).size;
    if (groesse > GRENZE) throw new Error('partie trop lourde pour le site : ' + datei);
    gesamt += groesse;
    const info = JSON.parse(readFileSync(resolve(build, lang, `teil-${t.nr}.json`), 'utf8'));
    t.dauer[lang] = mmss(info.dauer);
    t.kapitel[lang] = info.kapitel.map((k) => ({ titel: k.titel, start: k.start }));
  }
  // l'image d'attente : le titre « Eine Woche mit Josan », à 24 s de la première partie
  await ffmpeg(['-y', '-loglevel', 'error', '-ss', '24', '-i', resolve(ziel, 'teil-1.mp4'), '-frames:v', '1',
    '-vf', 'scale=360:640', '-q:v', '5', resolve(ziel, 'poster.jpg')]);
}

const katalog = `// Les trois parties du film « Eine Woche mit Josan », et leurs chapitres.
// Écrit par video/mitarbeiter/veroeffentlichen.mjs : ne pas retoucher à la
// main, relancer le script après un nouveau rendu.

export const VIDEO_SPRACHEN = [
  { id: "de", name: "Deutsch", flagge: "🇩🇪" },
  { id: "tr", name: "Türkçe", flagge: "🇹🇷" },
];

export const VIDEO_TEILE = ${JSON.stringify(teile, null, 2)};

export const videoUrl = (sprache, nr) => \`/video/mitarbeiter/\${sprache}/teil-\${nr}.mp4\`;
export const posterUrl = (sprache) => \`/video/mitarbeiter/\${sprache}/poster.jpg\`;
`;
writeFileSync(resolve(app, 'src/modules/video/katalog.js'), katalog);
console.log(`posé : ${(gesamt / 1048576).toFixed(1)} Mo de vidéo`);
console.log(teile.map((t) => `Teil ${t.nr} ${t.dauer.de} / ${t.dauer.tr}`).join('\n'));
