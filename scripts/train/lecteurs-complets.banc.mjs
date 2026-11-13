#!/usr/bin/env node
// BANC de scripts/train/lecteurs-complets.mjs (node seul, pas vitest : le nom ne finit pas par .test.*).
//
// Preuve 1 : sur a5949920d9..2dc8575eb8 (la prod du 35 → la tête du 36 avant le tour de reverts), la liste contient
//   les bancs des régressions de la nuit du 13.11. Le filet « liste-62 » est volontairement ÉTEINT : chacun doit
//   être retrouvé par l'outil seul (touché, nom, import ou balayage), pas par la liste du gel.
// Preuve 2 : sur un petit diff (c96bad0c29, KiSchalter.jsx + son banc), l'outil garde le banc touché et le lecteur
//   par import, et ne rend pas toute la suite.
// Preuve 3 : la sortie a un md5 de 32 caractères hexadécimaux, et c'est le md5 de la liste nue.
//
// Usage : node scripts/train/lecteurs-complets.banc.mjs [--bus <dossier du bus>]   (code 0 = vert, 1 = rouge)
// Il faut l'histoire git complète (a5949920d9, 2dc8575eb8, c96bad0c29) et outils/x31b-bancs.txt du bus.
// Aucun réseau.

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { lecteursComplets } from "./lecteurs-complets.mjs";

const i = process.argv.indexOf("--bus");
const bus = i > 0 ? process.argv[i + 1] : (process.env.BUS_DIR || path.join(os.homedir(), "bus"));
const x31b = path.join(bus, "passation/A/outils/x31b-bancs.txt");

const REGRESSIONS_36 = [
  "src/__tests__/m2-s-chantier/uk-droits-16-pglite.test.js",
  "src/modules/verlauf/__tests__/k1676-aktionen-sprechen-sechs-sprachen.test.js",
  "src/__tests__/interaktion.notif-ziele-existent.test.js",
  "src/__tests__/rechte/c15/c15-e21-kennzeichnung-ohne-serverpruefung-pglite.test.jsx",
  "src/__tests__/rechte/rollen-inventar-wache.test.js",
  "src/__tests__/t36/e2-stammdaten-gleiches-dom.test.jsx",
  "src/__tests__/sim5-x18-die-schicht-kennt-ihren-tag-im-wochenplan.test.js",
  "src/modules/schale/__tests__/sim5-x18-die-woche-der-zeitumstellung-nennt-ihre-regel.test.js",
  "src/__tests__/wortlaut-459-keine-nativen-listen.test.js",
];

let rouges = 0;
function cas(nom, f) {
  try { f(); console.log(`  vert  ${nom}`); } catch (e) { rouges++; console.log(`  ROUGE ${nom}\n        ${String(e.message).split("\n").join("\n        ")}`); }
}

console.log("lecteurs-complets.banc — preuve 1 : a5949920d9..2dc8575eb8, sans la liste-62");
const r1 = lecteursComplets({ base: "a5949920d9", tete: "2dc8575eb8", x31b });
const l1 = new Set(r1.liste);
for (const b of REGRESSIONS_36) {
  cas(b, () => {
    assert.ok(l1.has(b), "absent de la liste");
    const pourquoi = [...r1.raisons.get(b)];
    assert.ok(pourquoi.some((x) => /^(touché|nom:|import:|balayage:|tous:)/.test(x)), `seulement par ${pourquoi.join(", ")}`);
  });
}
cas("les 8 noms demandés y sont tous", () => {
  for (const n of ["uk-droits-16-pglite", "k1676-aktionen-sprechen-sechs-sprachen", "interaktion.notif-ziele-existent",
    "c15-e21-kennzeichnung-ohne-serverpruefung-pglite", "rollen-inventar-wache", "e2-stammdaten-gleiches-dom", "sim5-x18", "wortlaut-459"]) {
    assert.ok(r1.liste.some((b) => b.includes(n)), n);
  }
});
cas("l'ensemble fixe d'étape 4 y est (x31b + motifs)", () => {
  assert.ok(r1.resume.x31b.lignes > 0, "x31b vide");
  for (const b of r1.liste.filter((x) => /^src\/__tests__\/(hotfix-|wortlaut-|rechte)/.test(x))) assert.ok(r1.raisons.get(b).size > 0);
  assert.ok(r1.liste.some((b) => b.startsWith("src/lib/__tests__/")), "src/lib/__tests__ absent");
  assert.ok(r1.liste.some((b) => b.startsWith("src/modules/diagnose/")), "src/modules/diagnose absent");
});
cas("md5 = md5 de la liste nue", () => {
  assert.match(r1.md5, /^[0-9a-f]{32}$/);
  assert.equal(r1.md5, createHash("md5").update(r1.liste.join("\n") + "\n").digest("hex"));
});

console.log("preuve 2 : c96bad0c29^..c96bad0c29 (KiSchalter.jsx + son banc)");
const r2 = lecteursComplets({ base: "c96bad0c29^", tete: "c96bad0c29", x31b });
cas("le banc touché y est", () => assert.ok(r2.liste.includes("src/modules/smart/__tests__/ki-schalter-sichtbar.test.jsx")));
cas("un lecteur par import y est, avec sa raison", () => {
  const imp = r2.liste.filter((b) => [...r2.raisons.get(b)].includes("import:src/modules/smart/components/KiSchalter.jsx"));
  assert.ok(imp.length > 0, "aucun lecteur par import");
});
cas("sélectif : pas toute la suite", () => assert.ok(r2.liste.length < r2.resume.bancsTete, `${r2.liste.length} / ${r2.resume.bancsTete}`));

console.log(`\nliste 1 : ${r1.liste.length} bancs, md5 ${r1.md5} ; liste 2 : ${r2.liste.length} bancs, md5 ${r2.md5}`);
console.log(rouges ? `ROUGE : ${rouges} cas` : "VERT : tous les cas");
process.exit(rouges ? 1 : 0);
