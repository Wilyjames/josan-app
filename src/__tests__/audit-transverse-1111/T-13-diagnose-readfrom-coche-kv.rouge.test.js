// ROUGE VOULU (audit transverse 11.11 ; ancien constat AUDIT-BUSINESS-2026-10-30 G29) :
// src/modules/diagnose/components/DiagnoseView.jsx ~l.1296 coche « ✓ KV » dès que la valeur
// read_from est ABSENTE (`(rfMap[d] || "kv") !== "tables"`), alors que planung lit « tables »
// par défaut en équipe (data/repositories/planung.js TEAM_STANDARD). L'écran ment sur l'état.
// (Second volet : « Zurück auf KV = sofortiger Rollback » faux quand <d>:kv = aus.)
// À verdir : afficher l'état réel (backendFuer / planungBackend), pas un défaut supposé « kv ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const lire = (f) => readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..", f), "utf8");

describe("T-13 · Diagnose : le sélecteur read_from montre l'état réel", () => {
  it("témoin : planung a « tables » pour défaut d'équipe", () => {
    expect(lire("data/repositories/planung.js")).toMatch(/TEAM_STANDARD\s*=\s*"tables"/);
  });
  it("une valeur absente n'est pas cochée « KV »", () => {
    expect(lire("modules/diagnose/components/DiagnoseView.jsx")).not.toMatch(/\(rfMap\[d\] \|\| "kv"\) !== "tables" \? "✓ "/);
  });
});
