// ============================================================
//  SIM5 · 23.10.2026 — TRAIN 4 : `listWeeks` ATTEND LA DÉCISION, ELLE AUSSI.
//
//  Relecture de Kraftstoff (eefdb78e9 ①) sur 9d0963d99 : `ablegen` et
//  `readWeek` attendaient `planungBackendBereit()`, mais `listWeeks()` lisait
//  encore `planungBackend()` SYNCHRONE — appelé au boot (App.jsx:1514), le cas
//  même du navigateur neuf que ce lot corrige. Sans perte (l'union tables + kv
//  garde tout), mais contraire au principe « la décision est attendue, pas
//  devinée ». La ligne est remplacée 1:1 ; ce banc rougit si elle revient.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const src = readFileSync(fileURLToPath(new URL("../repositories/planung.js", import.meta.url)), "utf8");

function corps(nom) {
  // la DERNIÈRE définition : la première est celle du magasin kv (l.193)
  const debut = src.lastIndexOf(`async ${nom}(`);
  expect(debut, `${nom} introuvable`).toBeGreaterThan(-1);
  const fin = src.indexOf("\n  },", debut);
  return src.slice(debut, fin);
}

describe("SIM5 T4 · listWeeks attend la décision d'équipe", () => {
  it("① listWeeks attend planungBackendBereit()", () => {
    expect(corps("listWeeks")).toMatch(/await planungBackendBereit\(\)/);
  });
  it("② listWeeks ne devine plus par planungBackend() synchrone", () => {
    const sansCommentaires = corps("listWeeks").replace(/\/\/.*$/gm, "");
    expect(sansCommentaires).not.toMatch(/(?<!await )planungBackend\(\)/);
  });
});
