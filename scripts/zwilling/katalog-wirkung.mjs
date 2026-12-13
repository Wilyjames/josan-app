#!/usr/bin/env node
// HF2 · Q1 #48 (13.12.2026) — engendre src/modules/zwillingRegler/q1Konzept/katalogAuszug.js : pour CHAQUE action et
// décision du catalogue (les avis « meldung » n'agissent pas), son domaine et ses profils, recopiés tels quels (aucune ligne
// n'est modifiée). L'effet de la ligne sur les maillons s'en lit (q1Konzept/wirkung.js) ; le catalogue entier n'entre pas
// dans le paquet servi.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const wurzel = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const K = JSON.parse(readFileSync(join(wurzel, "docs/ZWILLING-1213/KATALOG-1213.json"), "utf8"));
const zeilen = K.filter((z) => z.art !== "meldung").sort((a, b) => a.id.localeCompare(b.id))
  .map((z) => `${JSON.stringify(z.id)}:[${JSON.stringify(z.art === "aktion" ? "a" : "e")},${JSON.stringify(z.d)},${JSON.stringify((z.v || []).join(","))}]`);
const ziel = join(wurzel, "src/modules/zwillingRegler/q1Konzept/katalogAuszug.js");
writeFileSync(ziel, `// FICHIER ENGENDRÉ par scripts/zwilling/katalog-wirkung.mjs depuis docs/ZWILLING-1213/KATALOG-1213.json — ne pas éditer.
// Chaque action (a) et décision (e) du catalogue : [sorte, domaine, profils]. HF2 Q1 #48 (zwilling:q1_konzept_1213).
const R = {
${zeilen.join(",\n")}
};
/** La ligne du catalogue (id, art, d, v) ; null : inconnue ou simple avis. */
export function katalogZeile(id) {
  const x = R[id];
  return x ? { id, art: x[0] === "a" ? "aktion" : "entscheidung", d: x[1], v: x[2] ? x[2].split(",") : [] } : null;
}
export const KATALOG_AKTIONEN = ${zeilen.length};
`);
console.log(`écrit : ${zeilen.length} lignes`);
