#!/usr/bin/env node
// =============================================================================
// scripts/betrieb/c17-paie-referenz-halten.mjs — C17 (17.12.2026) : après un relevé de la prod
// (`node scripts/db-manifest.mjs produktion --schreiben`), les objets de PAIE que manifest-abweichungen.json accepte
// « paie, hors périmètre … » gardent dans la référence la valeur qu'ils avaient (la paie est intouchable : ni reportée ni
// modifiée, banc m02-manifest-releve ⑥). Tout le reste garde la valeur relevée.
// Usage : node scripts/betrieb/c17-paie-referenz-halten.mjs <ancienne-reference.json>
//   (par exemple : git show HEAD:supabase/baseline/manifest-produktion.json > /tmp/alt.json)
// Ne lit aucune base, n'imprime aucun corps : il recopie des empreintes d'un fichier du dépôt à l'autre.
// =============================================================================
import fs from "node:fs";
import path from "node:path";

const RACINE = process.cwd();
const REF = path.join(RACINE, "supabase/baseline/manifest-produktion.json");
const ABW = path.join(RACINE, "supabase/baseline/manifest-abweichungen.json");
const altDatei = process.argv[2];
if (!altDatei) { console.error("Usage : node scripts/betrieb/c17-paie-referenz-halten.mjs <ancienne-reference.json>"); process.exit(2); }

const alt = JSON.parse(fs.readFileSync(altDatei, "utf8"));
const neu = JSON.parse(fs.readFileSync(REF, "utf8"));
const abw = JSON.parse(fs.readFileSync(ABW, "utf8"));
const paie = Object.entries(abw.akzeptiert || {}).filter(([, grund]) => /^paie, hors périmètre/.test(String(grund))).map(([id]) => id);
let gehalten = 0;
for (const id of paie) {
  const i = id.indexOf(":"); const s = id.slice(0, i); const k = id.slice(i + 1);
  const a = (alt.schema[s] || {})[k];
  neu.schema[s] ??= {};
  if (a === undefined) delete neu.schema[s][k]; else neu.schema[s][k] = a;
  const sortiert = Object.fromEntries(Object.entries(neu.schema[s]).sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0)));
  neu.schema[s] = sortiert;
  gehalten += 1;
}
fs.writeFileSync(REF, JSON.stringify(neu, null, 1) + "\n");
console.log(`paie hors périmètre : ${gehalten} objet(s) gardé(s) à leur référence d'avant`);
