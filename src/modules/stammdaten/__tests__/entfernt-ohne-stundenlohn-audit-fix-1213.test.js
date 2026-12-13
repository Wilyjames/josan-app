// ============================================================
//  Z1 AUDIT-FIX 13.12.2026 (audit B HAUT 2) — la trace « mitarbeiter_entfernt »
//  n'écrit plus le Stundenlohn dans details (donnée de paie hors du journal).
//  Le reste de la trace (id, name, austritt, unbestaetigt) ne bouge pas.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const SRC = fs.readFileSync(new URL("../StammdatenSchirm.jsx", import.meta.url), "utf8");

describe("Z1 audit-fix 13.12 — retrait d'un MA sans taux dans la trace", () => {
  it("le bloc logEreignis mitarbeiter_entfernt n'a plus de stundenlohn", () => {
    const i = SRC.indexOf('aktion:"mitarbeiter_entfernt"');
    expect(i).toBeGreaterThan(0);
    const bloc = SRC.slice(i, SRC.indexOf(".catch(()=>{});", i));
    expect(bloc).not.toMatch(/stundenlohn\s*:/);
    expect(bloc).not.toMatch(/loehne/);
    for (const k of ["id:", "name:", "austritt:heuteIso()", "unbestaetigt:offeneZusagen.length"]) expect(bloc).toContain(k);
  });
});
