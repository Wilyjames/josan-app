// Sonde jetable : derniers termes allemands du contenu.
// TÜV est le controle technique allemand — l'application l'affiche desormais
// « Contrôle & entretien » ; la notice dit donc « contrôle technique ».
// Restent volontairement en l'etat : les noms de gares (Wörth), les codes de
// fonction (BÜP) et les noms de personnes (Türk).
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const DIR = resolve(dirname(fileURLToPath(import.meta.url)), "inhalt");
const M = {
  "WhatsApp-Rückmeldungen": "Retours WhatsApp",
  "échéance TÜV": "échéance du contrôle technique",
  "TÜV & Wartung": "Contrôle & entretien",
  "TÜV": "contrôle technique",
};
const paires = Object.entries(M).sort((a, b) => b[0].length - a[0].length);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
let n = 0;
for (const f of readdirSync(DIR)) {
  if (!f.endsWith(".mjs")) continue;
  const p = resolve(DIR, f);
  let s = readFileSync(p, "utf8");
  for (const [de, fr] of paires) {
    const re = new RegExp(esc(de), "g");
    s = s.replace(re, () => { n++; return fr; });
  }
  writeFileSync(p, s, "utf8");
}
console.log(n, "remplacements");
