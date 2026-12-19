// C2 1219e (ordre COORD2 13:30Z) — renouvelle scripts/zwilling-fichen-index.gesperrt.json pour la règle LARGE (« lohn » n'importe
// où dans le nom) SANS OUVRIR UNE SEULE FICHE DE PAIE :
//   part figée = index committé (src/modules/zwillingRegler/leitstand/fichenIndex.json, non-paie)
//                MOINS la sortie des fiches NON-paie (fichenIndex(…, { ohneSperre: true }), qui saute toute fiche « …lohn… »).
//   Une clé dont la valeur committée n'est pas rendue par les fiches non-paie (absente, ou false au lieu de true) vient d'une fiche
//   de paie : elle entre dans la part figée avec la valeur committée. Les clés de l'ancien instantané sont gardées (union, OU).
//   Liste des fiches de paie : leurs NOMS seuls (readdir), jamais leur texte.
// Preuve : à la fin, fichenIndex() (avec la part figée) doit rendre l'index committé À L'OCTET ; sinon rien n'est écrit.
// Usage : node --import ./scripts/paie-garde.wache.mjs scripts/c2-paie/fichen-sperre-erneuern.mjs [--schreiben]
import fs from "node:fs";
import { fichenIndex, NIE_LESEN } from "../zwilling-fichen-index.mjs";
import { istPaie } from "../paie-garde.mjs";
import path from "node:path";

const DIR = "docs/schalter";
const ZIEL = "src/modules/zwillingRegler/leitstand/fichenIndex.json";
const GESPERRT = "scripts/zwilling-fichen-index.gesperrt.json";

const committed = JSON.parse(fs.readFileSync(ZIEL, "utf8")).keys;
const ohne = fichenIndex(DIR, { ohneSperre: true }).keys;
const alt = JSON.parse(fs.readFileSync(GESPERRT, "utf8"));
const keys = { ...alt.keys };
for (const [k, v] of Object.entries(committed)) if (ohne[k] !== v) keys[k] = keys[k] === true || v === true;
for (const [k, v] of Object.entries(ohne)) if (!(k in committed) || (v === true && committed[k] !== true)) throw new Error(`clé non-paie absente/plus vraie dans l'index committé : ${k} — index committé pas à jour, rien n'est écrit`);
const fichen = fs.readdirSync(DIR).filter((x) => x.endsWith(".md")).sort().filter((f) => NIE_LESEN.test(f) || istPaie(path.join(DIR, f)));
const neu = {
  warum: `${alt.warum} — C2 1219e : renouvelé pour la règle LARGE (« lohn » n'importe où dans le nom) par scripts/c2-paie/fichen-sperre-erneuern.mjs : index committé moins fiches non-paie, aucune fiche de paie ouverte.`,
  fichen,
  keys: Object.fromEntries(Object.entries(keys).sort(([a], [b]) => (a < b ? -1 : 1))),
};
console.log(`fiches de paie : ${alt.fichen.length} → ${fichen.length} ; clés figées : ${Object.keys(alt.keys).length} → ${Object.keys(neu.keys).length}`);
if (process.argv.includes("--schreiben")) {
  const vorher = fs.readFileSync(GESPERRT, "utf8");
  fs.writeFileSync(GESPERRT, JSON.stringify(neu, null, 1) + "\n");
  const ergebnis = JSON.stringify(fichenIndex(), null, 0) + "\n";
  if (ergebnis !== fs.readFileSync(ZIEL, "utf8")) { fs.writeFileSync(GESPERRT, vorher); throw new Error("index ≠ index committé : instantané NON écrit (restauré)"); }
  console.log("écrit ; fichenIndex() = index committé à l'octet");
}
