#!/usr/bin/env node
// ============================================================
//  L12 P-RUNDGANG-RECETTE (planspiel:rundgang_recette_1221) — génère src/modules/planspiel1215/host/pupitre/rundgang/referenzen20.gen.json :
//  le relevé des références du concept §20.1–20.6, par section (total, statut), LU par le moteur existant
//  src/modules/v2/referenzen/referenzen20.js (parse + pruefe, lecteurs knotenIo : git et fichiers ; chemins de paie jamais ouverts).
//  Usage : node scripts/planspiel-rundgang-1221/referenzen-gen.mjs [--pruefen]   (--pruefen : code 1 si le fichier committé
//  ne correspond plus au relevé d'aujourd'hui ; la date du relevé n'est pas comparée).
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseReferenzen, pruefeReferenzen, SEKTIONEN } from "../../src/modules/v2/referenzen/referenzen20.js";
import { knotenIo } from "../../src/modules/v2/referenzen/knotenIo.js";

const R = join(dirname(fileURLToPath(import.meta.url)), "../..");
const ZIEL = join(R, "src/modules/planspiel1215/host/pupitre/rundgang/referenzen20.gen.json");
const io = knotenIo(R);
if (io.flach) { console.error("Klon ohne Geschichte : git fetch --unshallow, sonst bleiben die Auszüge ungelesen."); process.exit(2); }
const result = pruefeReferenzen(parseReferenzen(readFileSync(join(R, "docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md"), "utf8")), io);
const sektionen = {};
for (const s of Object.keys(SEKTIONEN)) {
  const teil = result.filter((r) => r.sektion === s);
  const status = {};
  for (const r of teil) status[r.status] = (status[r.status] || 0) + 1;
  sektionen[s] = { gesamt: teil.length, status, abweichend: teil.filter((r) => r.status !== "vorhanden").map((r) => ({ id: r.id, status: r.status })) };
}
const d = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date());
const daten = { quelle: "scripts/planspiel-rundgang-1221/referenzen-gen.mjs", datum: d, sektionen };
if (process.argv.includes("--pruefen")) {
  let alt = null; try { alt = JSON.parse(readFileSync(ZIEL, "utf8")); } catch { /* absent */ }
  const ohne = (x) => JSON.stringify({ ...x, datum: null });
  if (!alt || ohne(alt) !== ohne(daten)) { console.error("referenzen20.gen.json veraltet : node scripts/planspiel-rundgang-1221/referenzen-gen.mjs"); process.exit(1); }
  console.log("referenzen20.gen.json à jour");
} else { writeFileSync(ZIEL, JSON.stringify(daten, null, 1) + "\n"); console.log(JSON.stringify(Object.fromEntries(Object.entries(sektionen).map(([k, v]) => [k, v.status])))); }
