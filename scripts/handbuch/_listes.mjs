// Sonde jetable : ecrit les deux listes de travail dans le bloc-notes.
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { setActiveLang, ttFor } from "../../src/i18n.js";
setActiveLang("fr");

const DIR = process.argv[2], SORTIE = process.argv[3];
const MOTS_DE = /\b(der|die|das|den|dem|und|oder|nicht|kein|keine|wird|werden|wurde|kann|muss|soll|ist|sind|war|hat|haben|ein|eine|einen|einem|einer|für|mit|auf|von|zum|zur|bei|nach|aus|über|unter|noch|nur|auch|wenn|dann|damit|dieser|diese|dieses|alle|allen|bitte|bereits|schon|mehr|sich|ihre|seiner|seinem)\b/i;
const SUFFIXES_DE = /\w+(ung|ungen|keit|heit|schaft|nachweis|schicht|schichten|beleg|belege|zeiten|stunden)\b/i;
const ALLEMAND = (s) => /[äöüßÄÖÜ]/.test(s) || MOTS_DE.test(s) || SUFFIXES_DE.test(s);
const IGNORER = /^(Deutsch|Français|English|Türkçe|Polski|Română|Josan|Josan-Bahnbetrieb)$/;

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
    trouve.set(l, (trouve.get(l) || 0) + 1);
  }
}
const branche = [], aTraduire = [];
for (const [s, n] of trouve) {
  if (ttFor("fr", s) !== s) { branche.push([s, n]); continue; }
  const e = s.slice(0, Math.min(40, s.length)).replace(/\s+/g, " ");
  if (e.length >= 8 && CODE.includes(e)) aTraduire.push([s, n]);
}
const fmt = (l) => l.sort((a, b) => b[1] - a[1]).map(([s]) => s).join("\n");
writeFileSync(join(SORTIE, "a-brancher.txt"), fmt(branche), "utf8");
writeFileSync(join(SORTIE, "a-traduire.txt"), fmt(aTraduire), "utf8");
console.log(`a-brancher.txt : ${branche.length}\na-traduire.txt : ${aTraduire.length}`);
