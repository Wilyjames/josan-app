// DISSECTION-2 · découpe figée du périmètre en lots de lecture (outil de travail, docs-only).
// Usage : node docs/ablaeufe-1216/dissection/d2-lots-figer.mjs  → d2-lots.json
// Poids d'un fichier = lignes + 40 × appels candidats ; lots contigus dans l'ordre
// des chemins (un module reste groupé), cible ≈ 12 000.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fichiersLecture, appels } from "../../../tests/ablaeufe-1216/d2-appels.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(HIER, "../../..");
const n = {}; for (const a of appels(RACINE)) { const f = a.ref.replace(/:\d+$/, ""); n[f] = (n[f] || 0) + 1; }
const CIBLE = 12000;
const lots = []; let cur = null;
for (const f of fichiersLecture(RACINE)) {
  const mod = f.split("/")[2];
  const l = readFileSync(path.join(RACINE, f), "utf8").split("\n").length;
  const w = l + 40 * (n[f] || 0);
  if (!cur || cur.mod !== mod || cur.poids + w > CIBLE * 1.15) { cur = { mod, poids: 0, lignes: 0, appels: 0, fichiers: [] }; lots.push(cur); }
  cur.poids += w; cur.lignes += l; cur.appels += n[f] || 0; cur.fichiers.push(f);
}
// petits lots voisins du même module fusionnés ; modules minuscules regroupés
const fus = [];
for (const x of lots) { const p = fus[fus.length - 1]; if (p && (p.poids + x.poids <= CIBLE * 1.15) && (p.mod === x.mod || p.poids < 6000 || x.poids < 6000)) { p.poids += x.poids; p.lignes += x.lignes; p.appels += x.appels; p.fichiers.push(...x.fichiers); p.mod = p.mod === x.mod ? p.mod : `${p.mod}+${x.mod}`; } else fus.push({ ...x }); }
const cpt = {}; const sortie = {};
for (const x of fus) { const base = x.mod.split("+")[0]; cpt[base] = (cpt[base] || 0) + 1; sortie[`${base}${cpt[base]}`] = { module: x.mod, lignes: x.lignes, appels: x.appels, fichiers: x.fichiers }; }
writeFileSync(path.join(HIER, "d2-lots.json"), JSON.stringify(sortie, null, 1) + "\n");
for (const [k, v] of Object.entries(sortie)) console.log(k.padEnd(16), v.module.padEnd(28), v.fichiers.length, v.lignes, v.appels);
