// COUVERTURE 1218 (C24) — banc de scripts/couverture-1218/cles.mjs (node:test, lecture seule).
// Lancer : node --test scripts/couverture-1218/cles.test.mjs
//  ① les clés de docs/plan-1217/allumage-pose-m.md (préfixes concept:/fix:) n'ont AUCUN trou : (a) AUS = octet, (b) AN,
//     (c) chromium quand elles portent un écran — c'est elles qui s'allument en premier ;
//  ② le manifeste ne prend pas une clé « hotfix:… » pour une clé « fix:… » ; aucun préfixe hors concept/fix/planspiel/stammdaten ;
//  ③ le script n'écrit rien et ne lance rien.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { croiser, manifest } from "./cles.mjs";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
// allumage-pose-m.md (reprise/plan-1217) — les clés de ses titres « ## n. `clé` » sous les préfixes de ce banc
const POSE_M = ["fix:v2_geld_sicht_1218", "concept:v2_quellen_1218", "concept:v2_bedingungen_libell_1218", "concept:v2_lage_kopf_details_1218",
  "concept:v2_lage_gesten_1218", "concept:v2_vergleich_tranche_1218", "concept:v2_dossier_1218", "concept:v2_ausfuehrung_1218", "concept:v2_audit_19_1218"];

test("① les clés de allumage-pose-m n'ont aucun trou (AUS octet, AN, chromium si écran)", { timeout: 600000 }, () => {
  const r = croiser(RACINE, POSE_M);
  assert.deepEqual(r.map((x) => x.cle).sort(), [...POSE_M].sort());
  assert.deepEqual(r.filter((x) => x.trous.length).map((x) => `${x.cle} : ${x.trous.join(",")}`), []);
  for (const k of ["concept:v2_ausfuehrung_1218", "concept:v2_audit_19_1218"]) {
    assert.ok(r.find((x) => x.cle === k).chromium.includes("src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-audit19-1218-chromium.test.js"), k);
  }
  assert.ok(r.find((x) => x.cle === "concept:v2_bedingungen_libell_1218").chromium.includes("src/modules/v2/ansicht/bedingungen/__tests__/bedingungen-libell-1218-chromium.test.js"));
});

test("② le manifeste : préfixes exacts, « hotfix: » n'est pas « fix: »", () => {
  const m = manifest(RACINE);
  assert.ok(m.size > 50);
  for (const k of m.keys()) assert.match(k, /^(concept|fix|planspiel|stammdaten):[a-z0-9_]+$/);
  for (const k of ["fix:lesbar_1215", "fix:texte_1214", "fix:lexoffice_vorschau_1214"]) assert.equal(m.has(k), false, k);
  assert.equal(m.has("concept:v2_audit_19_1218"), true);
});

test("③ le script n'écrit rien et ne lance rien", () => {
  const src = fs.readFileSync(path.join(RACINE, "scripts/couverture-1218/cles.mjs"), "utf8");
  assert.doesNotMatch(src, /writeFileSync|appendFileSync|rmSync|unlinkSync|child_process|spawn\(|execSync|execFile/);   // RegExp.exec permis
});
