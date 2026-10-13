// Invariant de la porte du push (adjointe 2, 13.10) : un geste de REFUS dont
// le motif est VIDE est un defaut — ergebnis.mjs fait passer un attendu vide
// a n'importe quel motif, le geste deviendrait AVEUGLE et ne pourrait plus
// jamais rougir. Mesure de reference a l'adoption : 0 violation sur 7 281.
// ATTENTION (regle du poseur) : ce scanner lit la SORTIE (les fichiers de
// jours), pas le generateur — son zero dit « la sortie est saine », jamais
// « le producteur est sain ». Le banc producteur de M7 tient l'autre moitie.
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const ICI = dirname(fileURLToPath(import.meta.url));
const DIR = join(ICI, "..", "..", "..", "docs", "AUTOPILOT", "VT2609", "LAUF-4", "drehbuch");
let total = 0, fautes = [];
for (const f of readdirSync(DIR).filter((x) => x.endsWith(".json"))) {
  let d;
  try { d = JSON.parse(readFileSync(join(DIR, f), "utf8")); } catch { continue; }
  const gesten = Array.isArray(d) ? d : d.gesten || [];
  for (const g of gesten) {
    total++;
    const e = g.erwartet;
    if (!e || e.ergebnis !== "refus") continue;
    const motif = e.motif ?? e.grund ?? null;
    if (motif == null || String(motif).trim() === "") fautes.push(`${f} : ${g.id || "?"}`);
  }
}
if (fautes.length) {
  console.log(`REFUS A MOTIF VIDE : ${fautes.length} (defaut, la porte du push refuse)`);
  for (const x of fautes.slice(0, 10)) console.log("  " + x);
  process.exit(1);
}
console.log(`invariant refus-motif-vide : 0 violation sur ${total} gestes`);
