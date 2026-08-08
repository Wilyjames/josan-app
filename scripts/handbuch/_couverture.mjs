// Sonde jetable : quelle part des textes visibles de l'app a une traduction
// francaise ? On releve les litteraux passes a tt(...) dans le code livre.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join } from "node:path";
import { setActiveLang, ttFor } from "../../src/i18n.js";
setActiveLang("fr");

const RACINE = resolve(process.cwd(), "src");
const fichiers = [];
(function marche(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (n === "__tests__" || n === "assets") continue;
    if (statSync(p).isDirectory()) marche(p);
    else if (/\.(jsx?|mjs)$/.test(n) && !/i18n/.test(n)) fichiers.push(p);
  }
})(RACINE);

const vus = new Set();
for (const f of fichiers) {
  const s = readFileSync(f, "utf8");
  for (const m of s.matchAll(/\btt\(\s*"((?:[^"\\]|\\.)*)"/g)) vus.add(m[1].replace(/\\"/g, '"'));
  for (const m of s.matchAll(/\btt\(\s*'((?:[^'\\]|\\.)*)'/g)) vus.add(m[1].replace(/\\'/g, "'"));
}
const allemand = (s) => /[äöüßÄÖÜ]/.test(s) || /\b(der|die|das|und|nicht|wird|werden|kann|muss|ist|sind|dem|den|ein|eine|für|mit|auf|von|zum|zur)\b/.test(s);

let total = 0, sans = 0;
const exemples = [];
for (const s of vus) {
  if (!s.trim() || s.length < 2) continue;
  total++;
  if (ttFor("fr", s) === s) {
    sans++;
    if (allemand(s) && exemples.length < 25) exemples.push(s);
  }
}
console.log(`${total} textes visibles releves dans le code`);
console.log(`${sans} sans traduction francaise (${Math.round((sans / total) * 100)} %)\n`);
console.log("Exemples encore en allemand :");
for (const e of exemples) console.log("  · " + (e.length > 90 ? e.slice(0, 90) + "…" : e));
