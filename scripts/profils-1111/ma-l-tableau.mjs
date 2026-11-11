#!/usr/bin/env node
// PROFILS-1111 · M2.p-ma-l — relevé de ma-l-sonde.mjs → tableau Markdown (écran × mesures), pour docs/PROFILS-1111/ma-l.md.
//   node scripts/profils-1111/ma-l-tableau.mjs <ma-l-ecrans-*.json> [<relevé « avant » pour la colonne de comparaison>]
import fs from "node:fs";
const M = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const V = process.argv[3] ? JSON.parse(fs.readFileSync(process.argv[3], "utf8")) : null;
const mp = (z, f) => (z && z[f] && z[f].med != null ? (z[f].med === z[f].pire ? `${z[f].med}` : `${z[f].med} / ${z[f].pire}`) : "—");
const m = (z, f) => (z && z[f] && z[f].med != null ? `${z[f].med}` : "—");
console.log(`Tête ${M.tete} · ${M.variante} · ${M.appareil} · ${M.reseau} · ${M.passages} passages · ${M.quand}\n`);
console.log(`| écran | cas | utilisable ms (méd / pire)${V ? " | avant (méd)" : ""} | requêtes | Ko brut | doublons | GET vides | cascade | ms base | fichiers | Ko gzip / brut | commits React | tâches > 50 ms (n · max ms) | TBT ms |`);
console.log(`|---|---|---:${V ? "|---:" : ""}|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|`);
for (const [id, e] of Object.entries(M.ecrans)) for (const art of ["froid", "chaud"]) { const z = e[art]; if (!z) continue;
  const v = V && V.ecrans[id] && V.ecrans[id][art];
  console.log(`| ${id} | ${art} | ${mp(z, "nutzbar")}${V ? ` | ${v ? m(v, "nutzbar") : "—"}` : ""} | ${mp(z, "req_n")} | ${m(z, "req_kb")} | ${m(z, "req_dup")} | ${m(z, "req_leer")} | ${m(z, "kette")} | ${m(z, "db_ms")} | ${m(z, "stat_n")} | ${m(z, "stat_gz_kb")} / ${m(z, "stat_roh_kb")} | ${mp(z, "commits")} | ${m(z, "lt_n")} · ${mp(z, "lt_max")} | ${mp(z, "tbt")} |`); }
console.log(`\nRequêtes hors 127.0.0.1 : ${M.etranger} · appels que le double ne sait pas : ${(M.double_manque || []).length} · erreurs de page : ${(M.erreurs_page || []).length}`);
