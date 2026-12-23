// C4-ABNAHME-3 · 23.12.2026 — la page du Planspiel direct, montée sans vraie donnée (exemplaire anonyme du bus).
//   node scripts/planspiel-direkt-wege-1223/seite-bauen.mjs <bus>/docs/plan-1217 <dossier> [données]   → <dossier>/muster.html
// [données] : un dossier d1.json, d2.json, d3.json de daten-bauen.mjs (les vrais Bauer) ; sans lui, l'exemplaire anonyme.
// Lit `planspiel-direkt-1223/seite` et `muster`, l'habillage de `maquette-1222/echt`. N'écrit que dans <dossier>.
// `muster/d3` n'a pas `Z_profil` : chaque profil commence ici par le premier Fall de sa liste (règle du contrat, ligne 11).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const [bus, ziel, eigen] = process.argv.slice(2).map((x) => path.resolve(x));
if (!bus || !ziel) { console.error("Aufruf: seite-bauen.mjs <bus>/docs/plan-1217 <ordner>"); process.exit(2); }
const q = path.join(bus, "planspiel-direkt-1223"), haut = path.join(bus, "maquette-1222", "echt"), bau = path.join(ziel, "echt", "bau"), m = eigen || path.join(ziel, "muster-daten");
fs.cpSync(path.join(q, "seite"), ziel, { recursive: true });
for (const f of ["module.json", "stadt.webp", "stadt.json", "logo-gold.png", "inter-latin.woff2"]) fs.copyFileSync(path.join(haut, f), path.join(ziel, f));
fs.mkdirSync(bau, { recursive: true });
if (!eigen) execFileSync("node", [path.join(q, "muster", "auspacken.mjs"), m], { stdio: "ignore" });
const lies = (n) => JSON.parse(fs.readFileSync(path.join(m, n + ".json"), "utf8"));
const d2 = lies("d2"), d3 = lies("d3");
fs.copyFileSync(path.join(m, "d1.json"), path.join(bau, "haeuser.json"));
fs.copyFileSync(path.join(m, "d2.json"), path.join(bau, "rest.json"));
if (!d3.profil && !eigen) d3.profil = { liste: Object.keys(d2.pr.l).map((c) => [c, (d2.f.find((f) => f.p.includes(c)) || d2.f[0]).id]) };
for (const [k, v] of Object.entries(d3)) fs.writeFileSync(path.join(bau, `zusatz-${k}.json`), JSON.stringify(v));
const py = path.join(ziel, "bauen.py");
fs.writeFileSync(py, fs.readFileSync(py, "utf8").replace("/WERKSTATT/maq/stadt.json", path.join(ziel, "stadt.json")));
console.log(execFileSync("python3", [py, "muster.html"], { encoding: "utf8" }).trim());
console.log(path.join(ziel, "muster.html"));
