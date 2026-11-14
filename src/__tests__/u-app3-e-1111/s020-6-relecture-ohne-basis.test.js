// Wagon e · point 5 — S020-6 / S020-7 (CORRIGÉE-SANS-BANC) : la relecture totale déplaçait la base W2 des semaines
// en cours de frappe (bug KW42 du 09.10, saisie défaite). Garde : la relecture lit sans base, et ne reprend la base
// que pour une semaine qui n'est pas en frappe.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync("src/legacy/App.jsx", "utf8");

describe("S020-6 · la relecture totale ne touche pas la base d'une semaine en frappe", () => {
  it("wochenLesen(…,{basis:false}) puis planBasisUebernehmen seulement hors frappe", () => {
    const l = APP.split("\n").find((z) => z.includes("for(const welle of inBloecken(idx||[],6))"));
    expect(l, "la boucle de relecture").toBeTruthy();
    expect(l).toContain("await wochenLesen(welle,{basis:false,werfen:true})");
    expect(l).toContain("if(!inTipparbeit(tag))planBasisUebernehmen(tag,w);");
    expect(l).not.toMatch(/wochenLesen\(welle\)(?!,)/);
  });
});
