// DISSECTION-1 · assemble le registre de LECTURE INTÉGRALE (docs/LECTURE-INTEGRALE.md).
// Entrée : d1-lecture/<lot>.json (un par agent de lecture). Sortie :
//   - registre-lecture-d1.json  ({ fichiers: { chemin: { lignes, tranches } } }, App.jsx réuni)
//   - perimetre-d1.txt        (la liste exacte des fichiers du périmètre, pour le contrôle)
// Contrôle : node scripts/lecture/registre-pruefen.mjs docs/ablaeufe-1216/dissection/registre-lecture-d1.json $(cat docs/ablaeufe-1216/dissection/perimetre-d1.txt)
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dateien } from "./d1-inventar.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const lose = readdirSync(path.join(HIER, "d1-lecture")).filter((f) => f.endsWith(".json")).sort()
  .map((f) => JSON.parse(readFileSync(path.join(HIER, "d1-lecture", f), "utf8")));
const fichiers = {};
for (const l of lose) for (const [f, e] of Object.entries(l.fichiers || {})) {
  const z = fichiers[f] || (fichiers[f] = { lignes: e.lignes, tranches: [] });
  if (z.lignes !== e.lignes) console.warn(`${f} : ${z.lignes} ≠ ${e.lignes} (lot ${l.lot})`);
  z.tranches.push(...(e.tranches || []).map((t) => [t[0], t[1], t[2]]));
}
for (const z of Object.values(fichiers)) z.tranches.sort((a, b) => a[0] - b[0]);
const perimetre = dateien();
const sortiert = Object.fromEntries(Object.keys(fichiers).sort().map((k) => [k, fichiers[k]]));
writeFileSync(path.join(HIER, "registre-lecture-d1.json"), JSON.stringify({
  perimetre: "DISSECTION-1 — voir perimetre-d1.txt (fichiers non-tests ; paie exclue : lohn*, AbwesenheitenView.jsx — exclues (paie), non ouvertes)",
  fichiers: sortiert,
}, null, 1) + "\n");
writeFileSync(path.join(HIER, "perimetre-d1.txt"), perimetre.join("\n") + "\n");
const manques = lose.flatMap((l) => (l.manques || []).map((m) => ({ ...m, lot: l.lot })));
const bugs = lose.flatMap((l) => (l.bugs || []).map((b) => `[${l.lot}] ${b}`));
console.log(`registre : ${Object.keys(sortiert).length} fichiers / périmètre ${perimetre.length} ; ${lose.length} lots ; ${manques.length} manques ; ${bugs.length} bugs`);
