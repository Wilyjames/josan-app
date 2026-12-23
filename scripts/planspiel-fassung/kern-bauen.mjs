#!/usr/bin/env node
// Le `kern.js` de la page du Planspiel, bâti depuis les modules de l'app (plus de copie à part). C2-SIM-KERN, 23.12.2026.
//   node scripts/planspiel-fassung/kern-bauen.mjs <fichier-de-sortie.js> [lang]      lang : lisible, non réduit
//   import { kernBauen } from ".../kern-bauen.mjs"; const { code, dateien } = await kernBauen();
// Le résultat ne contient que du programme : aucune donnée, aucun nom, aucune adresse.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { rolldown } from "rolldown";
const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), P = WURZEL + "/src/modules/planspiel1215/host/plan1222/simkern/", K = WURZEL + "/src/modules/planspielFassung/direkt/kern/";
// l'ordre « signal » et « ablauf » n'existe pas dans la page : ses Fälle nomment l'événement ; les catalogues (plusieurs centaines de Ko) restent dans l'app
const LEER = new Map([[P + "signale117.js", "export const signalAlsEreignis = () => null; export const signalVerzeichnis = () => [];"], [P + "ablaeufe.js", "export const ablaufAlsEreignis = () => null; export const ablaufVerzeichnis = () => [];"], [P + "signale.js", "export const SIGNALE = []; export const signalVerzeichnis = () => [];"]]);
export async function kernBauen({ lang = false } = {}) {
  const dateien = [];
  const b = await rolldown({ input: K + "eingang.js", platform: "browser", logLevel: "warn", transform: { define: { "import.meta.env": "undefined" } }, treeshake: { moduleSideEffects: false }, plugins: [{ name: "planspiel-kern",
    resolveId(q, von) { return von && q.startsWith(".") && path.resolve(path.dirname(von), q) === P + "lesen.js" ? K + "lesen-seite.js" : null; },
    load(id) { return LEER.get(id) ?? null; },
    transform(_c, id) { dateien.push(path.relative(WURZEL, id)); return null; } }] });
  const { output } = await b.generate({ format: "iife", name: "KERN", minify: !lang }); await b.close();
  if (output.length !== 1) throw new Error("kern.js: mehr als ein Stück (" + output.map((o) => o.fileName).join(", ") + ")");
  return { code: output[0].code, dateien: dateien.sort() };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ziel = process.argv[2]; if (!ziel) { console.error("Aufruf: node scripts/planspiel-fassung/kern-bauen.mjs <ziel.js> [lang]"); process.exit(1); }
  const { code, dateien } = await kernBauen({ lang: process.argv[3] === "lang" }); fs.mkdirSync(path.dirname(path.resolve(ziel)), { recursive: true }); fs.writeFileSync(ziel, code);
  console.log("kern.js:", Math.round(code.length / 1024), "KB aus", dateien.length, "Dateien"); if (process.argv.includes("--dateien")) console.log(dateien.join("\n"));
}
