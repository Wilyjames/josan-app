// Planspiel 1215 · maquette — l'état en production des clés QUE LA MAQUETTE NOMME DÉJÀ (lecture seule).
// Usage : node scripts/planspiel-1215/schluessel.mjs  → docs/planspiel-1215/stadt/schluessel.gen.json
// Source : la carte des clés lue en production le 15.12.2026 (carte « gwkey », posée 16:37 UTC), posée par REPRISE sur la branche coord/bus-1111
//          (travail/M4/controle/carte-prod-gwkey-plus5.json). On ne recopie JAMAIS la carte entière : seules les clés
//          déjà écrites dans les fichiers de la maquette sortent, avec « an » / « aus » / « ein ». Une clé absente de la carte reste « nicht gelesen ».
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const D = path.join(WURZEL, "docs/planspiel-1215");
const REF = "origin/coord/bus-1111", PFAD = "travail/M4/controle/carte-prod-gwkey-plus5.json";
const karte = JSON.parse(execFileSync("git", ["show", `${REF}:${PFAD}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8"));
// les fichiers de la maquette où une clé peut être nommée
const dateien = ["daten.json", "stadt.json", "element-motor.json", "inventar/inventar.json", ...fs.readdirSync(path.join(D, "stadt")).filter((f) => /^(schicht-.*\.js|motor-.*\.json|einstellungen-.*\.json)$/.test(f)).map((f) => `stadt/${f}`)].filter((f) => fs.existsSync(path.join(D, f)));
const genannt = new Set();
for (const f of dateien) { const t = fs.readFileSync(path.join(D, f), "utf8"); for (const m of t.matchAll(/[a-z][a-z0-9_]*[:.][a-z0-9_.:]+/g)) { const k = m[0].replace(/[.:]+$/, ""); if (Object.prototype.hasOwnProperty.call(karte, k)) genannt.add(k); } }
const erlaubt = (v) => (["an", "aus", "ein"].includes(v) ? v : "anders");   // jamais une valeur libre : seulement l'état
const zustand = {}; for (const k of [...genannt].sort()) zustand[k] = erlaubt(karte[k]);
const zaehl = Object.values(zustand).reduce((a, v) => { a[v] = (a[v] || 0) + 1; return a; }, {});
fs.writeFileSync(path.join(D, "stadt/schluessel.gen.json"), JSON.stringify({ _quelle: "scripts/planspiel-1215/schluessel.mjs — carte des clés lue en production (branche coord/bus-1111), restreinte aux clés nommées par la maquette ; ne pas éditer à la main", stand: "15.12.2026, 16:37 UTC", karteGesamt: Object.keys(karte).length, genannt: genannt.size, zaehler: zaehl, zustand }, null, 0) + "\n");
console.log("Karte:", Object.keys(karte).length, "· in der Maquette genannt:", genannt.size, "·", JSON.stringify(zaehl));
