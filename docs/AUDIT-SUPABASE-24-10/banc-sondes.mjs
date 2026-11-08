// Banc de recevabilité des 38 sondes — AUCUNE base distante : un vrai moteur
// PostgreSQL en mémoire (PGlite), base NUE. On ne mesure rien : on prouve que
// chaque sonde PARSE et qu'elle est en LECTURE SEULE.
//   · 42601 syntax_error          → DÉFAUT RÉEL de la sonde
//   · 42P01/42703/3F000/42883/…   → attendu sur une base nue (objet absent)
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const src = readFileSync(process.argv[2], "utf8");
const lignes = src.split("\n");
const blocs = [];
for (let i = 0; i < lignes.length; i++) {
  const m = lignes[i].match(/^--\s*SONDE\s+(\d{2})\b/);
  if (!m) continue;
  let j = i + 1;
  while (j < lignes.length && !/^--\s*SONDE\s+\d{2}\b/.test(lignes[j])) j++;
  const sql = lignes.slice(i, j).filter((l) => !/^\s*--/.test(l)).join("\n").trim();
  blocs.push({ n: m[1], sql });
}
const db = new PGlite();
const SYNTAXE = new Set(["42601"]);
const ECRITURE = /^\s*(insert|update|delete|drop|alter|create|grant|revoke|truncate|set|do)\b/i;
let defauts = 0, ecritures = 0, instructions = 0;
for (const b of blocs) {
  const stmts = b.sql.split(/;\s*(?:\n|$)/).map((x) => x.trim()).filter(Boolean);
  for (const st of stmts) {
    instructions++;
    if (ECRITURE.test(st)) { ecritures++; console.log(`SONDE ${b.n} : ÉCRITURE — ${st.slice(0, 60)}`); }
    try { await db.query(st); }
    catch (e) {
      const code = e?.cause?.code || e?.code || "?";
      if (SYNTAXE.has(code)) { defauts++; console.log(`SONDE ${b.n} : SYNTAXE ${code} — ${String(e.message).slice(0, 160)}`); }
    }
  }
}
console.log(`sondes=${blocs.length} instructions=${instructions} syntaxe_fautive=${defauts} ecritures=${ecritures}`);
process.exit(defauts === 0 && ecritures === 0 && blocs.length === 39 ? 0 : 1);
