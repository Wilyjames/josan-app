// C2-A-PARTIELS (lot I81, compte 2, 19.12.2026) — CORRECTIONS-AUDIT A28 (et la part c2 de A12 / A19).
// A28 : « 7 clés hors allumage : vergleich_1219, messen_1219, ecran_nutzen_1219, niveau4_1219, ecran_zeit_1219,
//        k1_zweiter_1218, g7_vorpruefung_1218 » → les 7 dans l'ordre d'allumage du compte 2, avec leurs prérequis,
//        et l'outil d'allumage (I39, pruefen.mjs --pose=n) sort 0 sur la pose n du moment.
// A12 / A19 : les clés de correction absentes des documents d'allumage de C → patch besoins/a-partiels/ contrôlé par le même outil.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect } from "vitest";
import { tableLesen } from "./pruefen.mjs";

const DOC = path.resolve("docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md");
const SKRIPT = path.resolve("scripts/c2-allumage/pruefen.mjs");
const A28 = ["concept:v2_vergleich_1219", "concept:v2_messen_1219", "concept:v2_ecran_nutzen_1219", "concept:v2_niveau4_1219",
  "concept:v2_ecran_zeit_1219", "v2audit:k1_zweiter_1218", "v2audit:g7_vorpruefung_1218"];
const lauf = (args) => { try { return { code: 0, out: execFileSync("node", [SKRIPT, ...args], { stdio: "pipe" }).toString() }; } catch (e) { return { code: e.status, out: `${e.stdout}${e.stderr}` }; } };

describe("C2-A-PARTIELS · A28 : les 7 clés dans l'ordre d'allumage, outil vert", () => {
  const rows = tableLesen(fs.readFileSync(DOC, "utf8"));
  const ordre = rows.filter((r) => !r.attente).flatMap((r) => r.keys);
  it("A28 · les 7 clés sont dans l'ordre (une fois chacune)", () => {
    expect(A28.filter((k) => ordre.filter((x) => x === k).length !== 1)).toEqual([]);
  });
  it("A28 · k1_zweiter et g7_vorpruefung viennent APRÈS leur prérequis concept:v2_dossier_1218 (ou celui-ci est déjà « an »)", () => {
    for (const k of A28.slice(5)) { const r = rows.find((x) => x.keys.includes(k)); expect(r && r.prereqText, k).toMatch(/concept:v2_dossier_1218/); }
  });
  it("pruefen.mjs --pose=n --check ALLUMAGE-POSE-N-C2.md : sortie 0 (aucun écart)", () => {
    const r = lauf(["--pose=n", "--check", DOC]);
    expect([r.code, r.out.split("\n").filter((z) => /^\s+\([a-z]\) /.test(z))]).toEqual([0, []]);
  }, 180000);
});
