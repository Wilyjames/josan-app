// =============================================================================
//  M3.audit-admin · 12.11.2026 — LA LISTE DES NOMS, relue dans les sources MESURÉES.
//  Les noms de src/lib/demoData.js sont de VRAIS collègues (constat M3.audit-gf) : une liste écrite
//  à la main vieillit et en oublie — la mienne manquait « Ringo Fischer » et « Tchapda Romeo ».
//  Le masqueur ET la porte lisent CETTE fonction, donc ils ne peuvent pas être en désaccord :
//  tout ce que la porte surveille, le masqueur l'a déjà remplacé.
//  Volontairement LARGE : masquer un nom de lieu ne coûte qu'un peu de lisibilité dans un texte de
//  40 caractères, laisser passer un nom de personne coûte une règle permanente.
// =============================================================================
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const CLEF = /(?:\bname|anzeigename|vorname|nachname|mitarbeiterName|erstellerName|fahrer)\s*:\s*"([^"]{3,40})"/g;
const COMPOSE = /^[A-ZÄÖÜ][a-zäöüß]{2,}(?:[- ][A-ZÄÖÜ][a-zäöüß]{2,})+$/;   // « Prénom Nom », pas « AU_Milan.pdf »

/** Les noms à masquer, lus dans <racine>/src/lib. Lève si la racine ne donne rien. */
export function nomsDe(racine) {
  const noms = new Set();
  const fichiers = execFileSync("git", ["ls-files", "src/lib"], { encoding: "utf8", cwd: racine })
    .split("\n").filter((x) => /\.js$/.test(x) && !/__tests__/.test(x));
  for (const fi of fichiers) {
    let t = "";
    try { t = fs.readFileSync(racine + "/" + fi, "utf8"); } catch { continue; }
    for (const m of t.matchAll(CLEF)) { const v = m[1].trim(); if (COMPOSE.test(v)) noms.add(v); }
    for (const m of t.matchAll(/(?:Hr\.|Fr\.|Herr|Frau)\s([A-ZÄÖÜ][a-zäöüß]{2,})/g)) noms.add(m[1]);
  }
  // chaque moitié compte : « Hellmann » seul doit tomber comme « Dorian Hellmann »
  for (const n of [...noms]) for (const p of n.split(/[- ]/)) if (p.length > 2) noms.add(p);
  if (!noms.size) throw new Error("aucun nom relu dans " + racine + "/src/lib — la liste ne sait pas ce qu'elle garde");
  // les plus longs d'abord : « Dorian Hellmann » se remplace avant « Dorian »
  return [...noms].sort((a, b) => b.length - a.length);
}
