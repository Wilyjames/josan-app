// Sonde jetable : parmi l'allemand encore affiche, qu'est-ce qui vient de
// l'interface (present dans le code livre, donc traduisible) et qu'est-ce qui
// vient des donnees de demonstration (a reecrire ailleurs) ?
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join } from "node:path";
import { setActiveLang, ttFor } from "../../src/i18n.js";
setActiveLang("fr");

const DIR = process.argv[2];
const MOTS_DE = /\b(der|die|das|den|dem|und|oder|nicht|kein|keine|wird|werden|wurde|kann|muss|soll|ist|sind|war|hat|haben|ein|eine|einen|einem|einer|für|mit|auf|von|zum|zur|bei|nach|aus|über|unter|noch|nur|auch|wenn|dann|damit|dieser|diese|dieses|alle|allen|bitte|bereits|schon|mehr|sich|ihre|seiner|seinem)\b/i;
const SUFFIXES_DE = /\w+(ung|ungen|keit|heit|schaft|nachweis|schicht|schichten|beleg|belege|zeiten|stunden)\b/i;
const ALLEMAND = (s) => /[äöüßÄÖÜ]/.test(s) || MOTS_DE.test(s) || SUFFIXES_DE.test(s);
const IGNORER = /^(Deutsch|Français|English|Türkçe|Polski|Română|Josan|Josan-Bahnbetrieb)$/;

// tout le code livre, en un seul bloc : un texte d'interface s'y retrouve
let CODE = "";
(function marche(d) {
  for (const n of readdirSync(d)) {
    if (n === "__tests__" || n === "assets" || n === "node_modules") continue;
    const p = join(d, n);
    if (statSync(p).isDirectory()) marche(p);
    else if (/\.(jsx?|mjs)$/.test(n)) CODE += readFileSync(p, "utf8") + "\n";
  }
})(resolve(process.cwd(), "src"));

const trouve = new Map();
for (const f of readdirSync(DIR)) {
  for (let l of readFileSync(resolve(DIR, f), "utf8").split("\n")) {
    l = l.trim();
    if (!l || l.length < 3 || l.startsWith("#") || IGNORER.test(l) || !ALLEMAND(l)) continue;
    if (!trouve.has(l)) trouve.set(l, new Set());
    trouve.get(l).add(f.replace(".txt", ""));
  }
}

let dejaTraduit = 0, interfaceSansTrad = 0, donnees = 0;
const aTraduire = [];
for (const [s, vues] of trouve) {
  if (ttFor("fr", s) !== s) { dejaTraduit++; continue; }
  // un texte d'interface figure dans le code ; on teste un extrait significatif
  const extrait = s.slice(0, Math.min(40, s.length)).replace(/\s+/g, " ");
  if (extrait.length >= 8 && CODE.includes(extrait)) { interfaceSansTrad++; aTraduire.push([s, vues.size]); }
  else donnees++;
}
console.log(`${trouve.size} textes allemands distincts encore affiches, dont :`);
console.log(`  ${dejaTraduit} traduits mais non passes par tt()  -> correction de code`);
console.log(`  ${interfaceSansTrad} textes d'interface sans traduction -> a traduire`);
console.log(`  ${donnees} venant des donnees de demonstration   -> a reecrire dans le jeu de demo\n`);
console.log("Interface a traduire, les plus presents :");
for (const [s, n] of aTraduire.sort((a, b) => b[1] - a[1]).slice(0, 20))
  console.log(`  ${String(n).padStart(3)} vues · ${s.slice(0, 76)}`);
