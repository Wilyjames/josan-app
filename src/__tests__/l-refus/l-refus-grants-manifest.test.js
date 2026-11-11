// ============================================================
//  L-REFUS (11.11.2026) — LA CAUSE, lue dans les VRAIS GRANT de la prod.
//
//  55 refus « permission denied for table » en 24 h (role_permissions 22,
//  app_config 15, rechte_katalog 11, plan_wochen 6, profiles 1). Le manifeste
//  de production (supabase/baseline/manifest-produktion.json) dit pour ces
//  cinq tables : anon « - » (aucun GRANT), authenticated SELECT. Un 42501
//  y est donc une requête partie avec la clé anon, c.-à-d. SANS session
//  (une policy RLS refusée rend des lignes vides, jamais un 42501).
//  Ce banc garde le diagnostic : si un jour anon reçoit un GRANT, ou si
//  authenticated le perd, la règle des gardes de session est à revoir.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const M = JSON.parse(fs.readFileSync("supabase/baseline/manifest-produktion.json", "utf8"));
const grants = (() => {
  const out = {};
  const walk = (o) => { if (!o || typeof o !== "object") return; for (const [k, v] of Object.entries(o)) { if (typeof v === "string" && / (anon|authenticated)$/.test(k)) out[k] = v; else walk(v); } };
  walk(M); return out;
})();

describe("L-REFUS · cause : les cinq tables refusées n'ont aucun GRANT anon", () => {
  for (const t of ["role_permissions", "app_config", "rechte_katalog", "plan_wochen", "profiles"]) {
    it(`${t} : anon « - », authenticated SELECT`, () => {
      expect(grants[`${t} anon`]).toBe("-");
      expect(grants[`${t} authenticated`].split(",")).toContain("SELECT");
    });
  }
});
