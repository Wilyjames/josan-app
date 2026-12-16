// DISSECTION-4 · ajoute un fragment JSON à un lot, sans jamais rien perdre (outil des lecteurs).
// Usage : node docs/ablaeufe-1216/dissection/d4-teil-add.mjs <lot> <fragment.json>
// Fragment : { fichiers?: { chemin: { lignes, tranches: [[d,f,"constat"],...] } },
//              gestes?: [...], ablaeufe?: [...], techniques?: [...], nonEcritures?: [...],
//              doutes?: [...], bugs?: [...], manques?: [...] }
// Fusion : fichiers → tranches ajoutées (même [d,f] remplacée) ; gestes/ablaeufe/techniques
// → remplacés s'ils ont le même id, sinon ajoutés ; le reste est ajouté.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const HIER = path.dirname(fileURLToPath(import.meta.url));
const [lot, frag] = process.argv.slice(2);
if (!lot || !frag) { console.error("usage: lot fragment.json"); process.exit(2); }
const p = path.join(HIER, "d4-teile", `${lot}.json`);
const j = existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : { lot };
const f = JSON.parse(readFileSync(frag, "utf8"));
j.fichiers = j.fichiers || {};
for (const [k, e] of Object.entries(f.fichiers || {})) {
  const z = j.fichiers[k] || (j.fichiers[k] = { lignes: e.lignes, tranches: [] });
  z.lignes = e.lignes;
  for (const t of e.tranches || []) { z.tranches = z.tranches.filter((x) => !(x[0] === t[0] && x[1] === t[1])); z.tranches.push(t); }
  z.tranches.sort((a, b) => a[0] - b[0]);
}
for (const key of ["gestes", "ablaeufe", "techniques"]) {
  j[key] = j[key] || [];
  for (const x of f[key] || []) { const i = x.id ? j[key].findIndex((y) => y.id === x.id) : -1; if (i >= 0) j[key][i] = x; else j[key].push(x); }
}
for (const key of ["nonEcritures", "doutes", "bugs", "manques", "regler_ohne_wirkung", "schutz"]) j[key] = [...(j[key] || []), ...(f[key] || [])];
writeFileSync(p, JSON.stringify(j, null, 1) + "\n");
console.log(`${lot} : ${Object.keys(j.fichiers).length} fichiers lus, ${j.gestes.length} gestes, ${j.ablaeufe.length} Abläufe, ${j.techniques.length} techniques, ${j.nonEcritures.length} nonEcritures`);
