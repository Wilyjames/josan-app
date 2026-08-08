// Sonde jetable : que reste-t-il d'allemand a l'ecran une fois l'app en
// francais ? On lit le texte reellement affiche sur les 316 vues, puis on
// separe ce qui a deja une traduction (appel manquant dans le code) de ce qui
// n'en a aucune, et des donnees de demonstration (non traduisibles).
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { setActiveLang, ttFor } from "../../src/i18n.js";
setActiveLang("fr");

const DIR = process.argv[2];
const MOTS_DE = /\b(der|die|das|den|dem|und|oder|nicht|kein|keine|wird|werden|wurde|kann|muss|soll|ist|sind|war|hat|haben|ein|eine|einen|einem|einer|für|mit|auf|von|zum|zur|bei|nach|aus|über|unter|noch|nur|auch|wenn|dann|damit|dieser|diese|dieses|alle|allen|bitte|bereits|schon|mehr|sich|ihre|seiner|seinem)\b/i;
const SUFFIXES_DE = /\w+(ung|ungen|keit|heit|schaft|nachweis|schicht|schichten|beleg|belege|zeiten|stunden)\b/i;
const ALLEMAND = (s) => /[äöüßÄÖÜ]/.test(s) || MOTS_DE.test(s) || SUFFIXES_DE.test(s);

const IGNORER = /^(Deutsch|Français|English|Türkçe|Polski|Română|Josan|Josan-Bahnbetrieb)$/;

const trouve = new Map();
for (const f of readdirSync(DIR)) {
  const lignes = readFileSync(resolve(DIR, f), "utf8").split("\n");
  for (let l of lignes) {
    l = l.trim();
    if (!l || l.length < 3 || l.startsWith("#")) continue;
    if (IGNORER.test(l)) continue;
    if (!ALLEMAND(l)) continue;
    if (!trouve.has(l)) trouve.set(l, { n: 0, vues: new Set() });
    const e = trouve.get(l); e.n++; e.vues.add(f.replace(".txt", ""));
  }
}

const traduisible = [], sansTraduction = [];
for (const [s, e] of trouve) {
  (ttFor("fr", s) !== s ? traduisible : sansTraduction).push([s, e]);
}
const tri = (a, b) => b[1].vues.size - a[1].vues.size;
traduisible.sort(tri); sansTraduction.sort(tri);

console.log(`${trouve.size} textes allemands distincts encore affiches\n`);
console.log(`A) ${traduisible.length} ont deja une traduction francaise mais ne passent pas par tt() :`);
for (const [s, e] of traduisible.slice(0, 15))
  console.log(`   ${String(e.vues.size).padStart(3)} vues · ${s.slice(0, 78)}`);
console.log(`\nB) ${sansTraduction.length} n'ont aucune traduction :`);
for (const [s, e] of sansTraduction.slice(0, 30))
  console.log(`   ${String(e.vues.size).padStart(3)} vues · ${s.slice(0, 78)}`);
