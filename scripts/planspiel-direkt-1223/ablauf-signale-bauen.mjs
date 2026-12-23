// PLANSPIEL-FASSUNG, DIRECT · Abläufe — le mot de fin de chaque Ablauf (« … » dans endSignal du catalogue), pour les 437 suites, et les Abläufe de la paie (leur marque seulement).
//  La table vernetzung_folgen n'est lisible par aucun compte (révoquée, exprès) ; elle est générée depuis le même catalogue.
//   node scripts/planspiel-direkt-1223/ablauf-signale-bauen.mjs [--pruefen]
import fs from "node:fs"; import path from "node:path";
const W = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../.."), ZIEL = path.join(W, "src/modules/planspielFassung/direkt/ablaufSignale.gen.json");
const K = JSON.parse(fs.readFileSync(path.join(W, "docs/ablaeufe-1217/KATALOG.json"), "utf8")), aus = {};
for (const a of K.ablaeufe) { const m = /«\s*([^»]+?)\s*»/.exec(String((a.endSignal || {}).was || "")); if (m && !/[<>{}]/.test(m[1])) aus[a.id] = m[1].slice(0, 70); }
const text = JSON.stringify({ signale: Object.fromEntries(Object.entries(aus).sort(([a], [b]) => (a < b ? -1 : 1))), lohn: K.ablaeufe.filter((a) => a.paie).map((a) => a.id).sort() }) + "\n";
if (process.argv.includes("--pruefen")) { const ok = fs.existsSync(ZIEL) && fs.readFileSync(ZIEL, "utf8") === text; console.log(ok ? "ablaufSignale.gen.json aktuell" : "ablaufSignale.gen.json veraltet"); process.exit(ok ? 0 : 1); }
fs.writeFileSync(ZIEL, text); console.log(Object.keys(aus).length, "Signale");
