// ============================================================
//  C2-PS-KONZEPT-T5 · 22.12.2026 — mission 3 : la table « Ablauf v1 retiré → son remplaçant dans le catalogue 1217 », tirée de
//  docs/ablaeufe-1217/KATALOG.json (`alt[].durch`, l'avis du catalogue lui-même), réduite aux remplaçants présents dans
//  src/modules/planspiel1215/lesen/ablaeufeKatalog1217.gen.json. Rien n'est choisi à la main : le PREMIER remplaçant listé.
//  Usage : node scripts/planspiel-t5-trous-1222/ersatz-bauen.mjs [--pruefen]  → src/modules/planspiel1215/host/spielErsatz1222.gen.json
// ============================================================
import fs from "node:fs";
import path from "node:path";
const DEPOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const K = JSON.parse(fs.readFileSync(path.join(DEPOT, "docs/ablaeufe-1217/KATALOG.json"), "utf8"));
const G = JSON.parse(fs.readFileSync(path.join(DEPOT, "src/modules/planspiel1215/lesen/ablaeufeKatalog1217.gen.json"), "utf8"));
const da = new Set(G.ablaeufe.map((a) => a.id));
const ersatz = {};
for (const x of K.alt || []) { const d = (x.durch || []).find((n) => da.has(n)); if (x.id && d) ersatz[x.id] = d; }
const aus = { _quelle: "GÉNÉRÉ par scripts/planspiel-t5-trous-1222/ersatz-bauen.mjs depuis docs/ablaeufe-1217/KATALOG.json (alt[].durch, premier remplaçant présent dans ablaeufeKatalog1217.gen.json) — ne pas modifier à la main.", zahl: Object.keys(ersatz).length, ersatz };
const ziel = path.join(DEPOT, "src/modules/planspiel1215/host/spielErsatz1222.gen.json"), text = `${JSON.stringify(aus, null, 1)}\n`;
if (process.argv.includes("--pruefen")) { const alt = fs.existsSync(ziel) ? fs.readFileSync(ziel, "utf8") : ""; if (alt !== text) { console.error("spielErsatz1222.gen.json veraltet"); process.exit(1); } console.log("spielErsatz1222.gen.json aktuell"); }
else { fs.writeFileSync(ziel, text); console.log(`${ziel} : ${aus.zahl} Abläufe ersetzt`); }
