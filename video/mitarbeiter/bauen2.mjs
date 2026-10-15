// Prépare les vidéos par thème : écrit <build>/drehbuch.json au format que lisent
// stimmen.py, mischen2.py et rendern2.mjs.
//   node video/mitarbeiter/bauen2.mjs <build> <dossier des captures> <racine de l'app pour i18n.auto.js>
//
// 1. Les libellés de l'app s'écrivent « » dans themen.mjs : en allemand on ôte
//    les guillemets ; en turc on met ce que l'app affiche (src/i18n.auto.js).
// 2. La zone mise en valeur vient du manifeste de la capture, langue par langue.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const [buildArg, szenenArg, appArg] = process.argv.slice(2);
const build = resolve(buildArg);
const SZENEN = resolve(szenenArg);
const { THEMEN, STIMMEN } = await import(pathToFileURL(resolve(ICI, 'themen.mjs')).href);
const dict = (await import(pathToFileURL(resolve(appArg, 'src/i18n.auto.js')).href)).default;

const manifest = {};
for (const l of ['de', 'tr']) {
  const f = resolve(SZENEN, `manifest-${l}.json`);
  manifest[l] = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
}

const ohne = [];
// l'app écrit souvent le libellé avec un émoji, une majuscule ou un complément
// (« ⏰ Wecker laden (.ics) », « MEINE DATEN », « gelesen & verstanden ✓ ») :
// on prend l'entrée la plus courte qui le contient, et on nettoie sa traduction
const norm = (x) => x.toLocaleLowerCase('de').replace(/\s+/g, ' ').trim();
const kurz = (x) => x.replace(/^[^\p{L}\p{N}]+/u, '').replace(/\s*\([^)]*\)/g, '').replace(/\s+[—–-]\s+.*$/, '').replace(/[\s✓✔]+$/u, '').trim();
function naechster(w) {
  // d'abord une clé qui COMMENCE par le libellé (« ⏰ Wecker laden (.ics) »), puis
  // seulement une qui le contient : « Kann nicht » ne doit pas devenir « Dieses
  // Gerät kann nicht vorlesen »
  const n = norm(w);
  const ohne = (x) => norm(x).replace(/^[^\p{L}\p{N}]+/u, '');
  const keys = Object.keys(dict.tr || {}).filter((x) => x.length < w.length + 40);
  const k = keys.filter((x) => ohne(x).startsWith(n)).sort((a, b) => a.length - b.length)[0]
    || keys.filter((x) => norm(x).includes(n) && x.length < w.length + 12).sort((a, b) => a.length - b.length)[0];
  if (!k) return null;
  const t = kurz(dict.tr[k]);
  // une clé tout en capitales donne une traduction en capitales : on la remet en casse de phrase
  return t === t.toLocaleUpperCase('tr') && w !== w.toUpperCase() ? t.charAt(0) + t.slice(1).toLocaleLowerCase('tr') : t;
}
// ce que le dictionnaire rend mal pour une voix (relu le 08.10) : on le dit nous-mêmes
const FEST = { tr: { 'Öffnen': 'Aç', 'Meine Daten': 'Bilgilerim', 'Mitarbeiter': 'Mitarbeiter', 'Anmelden': 'Anmelden' } };
function sprache(text, l) {
  if (!text) return text;
  return text.replace(/«([^»]+)»/g, (_, w) => {
    if (l === 'de') return w;
    let t = FEST[l]?.[w] || dict.tr?.[w] || dict.tr?.[w.toUpperCase()] || naechster(w);
    if (!t) { ohne.push(w); return w; }
    // une clé en capitales (titre de section) donne des capitales : casse de phrase pour la voix
    if (t === t.toLocaleUpperCase('tr') && w !== w.toUpperCase()) t = t.charAt(0) + t.slice(1).toLocaleLowerCase('tr');
    return t;
  });
}

const EPISODEN = THEMEN.map((th, n) => {
  const plaene = [];
  for (const sz of th.szenen) {
    const p = { id: sz.id, who: 'n', nach: sz.nach, de: sprache(sz.de, 'de'), tr: sprache(sz.tr, 'tr') };
    if (sz.say) p.say = { de: sprache(sz.say.de, 'de'), tr: sprache(sz.say.tr || sz.tr, 'tr') };
    if (sz.v === 'kapitel') p.v = { k: 'kapitel', nr: sz.nr, de: sz.titel.de, tr: sz.titel.tr };
    else if (sz.v === 'checks') p.v = { k: 'checks', de: sz.punkte.de, tr: sz.punkte.tr };
    else if (sz.aufnahme?.k === 'mail') p.v = { k: 'mail' };
    else if (sz.aufnahme?.k === 'finale') p.v = { k: 'title', de: ['Willkommen bei', 'Josan.'], tr: ['Josan’a', 'hoş geldin.'] };
    else {
      // clause 503 : une scène porte des parties (teile), une par geste nommé ;
      // chaque partie dit son image (par langue), son rectangle et le mot de la
      // voix où elle commence
      const name = `${th.id}__${sz.id}`;
      const teile = [{ id: sz.id }, ...(sz.teile || [])].map((t, i) => {
        const n = i === 0 ? name : `${name}~${t.id}`;
        const datei = {}, focus = {};
        for (const l of ['de', 'tr']) {
          const m = manifest[l][n];
          datei[l] = m?.datei || `${l}__${n}.png`;
          focus[l] = m?.fokus || null;
        }
        const e = { id: t.id, datei, focus };
        if (i > 0) e.wort = { de: t.ab || null, tr: t.abTr || null };
        return e;
      });
      p.v = { k: 'phone', shot: name, focus: teile[0].focus, teile };
    }
    plaene.push(p);
  }
  return { id: th.id, nr: n + 1, titel: th.titel, plaene };
});

mkdirSync(build, { recursive: true });
writeFileSync(resolve(build, 'drehbuch.json'), JSON.stringify({ STIMMEN, EPISODEN, ANZAHL: THEMEN.length }));
console.log(`${EPISODEN.length} thèmes, ${EPISODEN.reduce((a, e) => a + e.plaene.length, 0)} scènes`);
if (ohne.length) console.log('libellés sans traduction turque (gardés en allemand) : ' + [...new Set(ohne)].join(' | '));
