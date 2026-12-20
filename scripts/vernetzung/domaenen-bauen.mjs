// VERNETZUNG V1 (17.12.2026) · écrit src/lib/vernetzung/domaenen.gen.js : le domaine de chaque Ablauf du catalogue unique
// (docs/ablaeufe-1217/KATALOG.json), par la règle de la spécification (docs/ablaeufe-1217/vernetzung-bauen.mjs).
//   node scripts/vernetzung/domaenen-bauen.mjs          → écrit le fichier
//   node scripts/vernetzung/domaenen-bauen.mjs --check  → code 1 s'il n'est pas à jour
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ablaufDomaene, KATALOG_IDS } from "../../docs/ablaeufe-1217/vernetzung-bauen.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ZIEL = path.join(WURZEL, "src/lib/vernetzung/domaenen.gen.js");
const karte = Object.fromEntries(KATALOG_IDS().map((id) => [id, ablaufDomaene(id)]));
const inhalt = `// GÉNÉRÉ par scripts/vernetzung/domaenen-bauen.mjs depuis docs/ablaeufe-1217/KATALOG.json — ne pas éditer à la main.
// VERNETZUNG V1 (17.12.2026) : le domaine de l'autopilote de chaque Ablauf du catalogue unique (${Object.keys(karte).length} Abläufe).
export const ABLAUF_DOMAENE = Object.freeze(${JSON.stringify(karte, null, 1)});
`;
if (process.argv.includes("--check")) { const ok = fs.existsSync(ZIEL) && fs.readFileSync(ZIEL, "utf8") === inhalt; if (!ok) console.log("NICHT AKTUELL src/lib/vernetzung/domaenen.gen.js"); process.exit(ok ? 0 : 1); }
fs.writeFileSync(ZIEL, inhalt);
console.log(`domaenen.gen.js : ${Object.keys(karte).length} Abläufe`);
