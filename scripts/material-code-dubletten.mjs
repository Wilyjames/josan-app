// r35 M1 (27.10.2026) — LES CODES D'ARTICLE EN DOUBLE. Lecture seule.
//
// Le code imprimé sur l'étiquette (« M-XXXXXX ») dérive des 6 derniers
// caractères de l'id (src/modules/material/logic.js#matArtikelCode). Depuis
// 20261029180200 la porte refuse toute NOUVELLE collision ; celles d'avant
// restent, et c'est le propriétaire qui les corrige à la main (nouvel article,
// stock reporté, ancien supprimé). Ce script ne renomme RIEN.
//
// Usage :
//   node scripts/material-code-dubletten.mjs <fichier.json>
// où le fichier contient la valeur de state:material ({ inventar: [...] }),
// une sauvegarde de l'app ({ ...,"state:material": {...} }) ou un tableau
// d'articles. Pour la lire depuis la base, en lecture seule :
//   select value from public.app_state where key = 'state:material';
// ou directement, sans le client :
//   select public.material_artikel_code(a->>'id') code, a->>'id' id, a->>'name' name
//     from public.app_state s, jsonb_array_elements(s.value::jsonb->'inventar') a
//    where s.key = 'state:material'
//      and public.material_artikel_code(a->>'id') in (
//        select public.material_artikel_code(b->>'id') from jsonb_array_elements(s.value::jsonb->'inventar') b
//         group by 1 having count(*) > 1)
//    order by 1, 2;
import fs from "node:fs";
import { matCodeKollisionen } from "../src/modules/material/logic.js";

const datei = process.argv[2];
if (!datei) { console.error("Usage: node scripts/material-code-dubletten.mjs <state-material.json>"); process.exit(2); }
const roh = JSON.parse(fs.readFileSync(datei, "utf8"));
const wert = Array.isArray(roh) ? { inventar: roh }
  : roh && roh["state:material"] ? roh["state:material"] : roh;
const inventar = Array.isArray(wert && wert.inventar) ? wert.inventar : [];
const doppelt = matCodeKollisionen(inventar);
if (!doppelt.size) { console.log(`Keine doppelten Artikel-Codes (${inventar.length} Artikel).`); process.exit(0); }
console.log(`${doppelt.size} Artikel-Code(s) mehrfach vergeben (${inventar.length} Artikel) — von Hand korrigieren, nichts wird umbenannt :`);
for (const [code, arr] of doppelt) {
  console.log(`  ${code}`);
  for (const a of arr) console.log(`    · ${a.id}  ${a.name || "—"}${a.stammdatum ? "  (Stammdatum)" : ""}`);
}
process.exit(1);
