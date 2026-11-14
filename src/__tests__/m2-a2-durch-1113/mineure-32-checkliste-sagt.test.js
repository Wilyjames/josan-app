// M2.a2-durch (13.11) — FAUTE-A2-partiels-32 (mineure) : naissance de la Checkliste
// avec l'Akte — deux `return` muets (liste illisible, pas d'Entwurf), contre le
// commentaire l.306 « c'est un effet, pas un silence ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const J = readFileSync(new URL("../../modules/phasec/PhaseCSchirme.jsx", import.meta.url), "utf8");
const f = J.slice(J.indexOf("const checklisteMitAkte = async"), J.indexOf("dokumentAblage.nachfuehren({", J.indexOf("const checklisteMitAkte = async")));

describe("FAUTE-A2-partiels-32 · la Checkliste qui ne naît pas le dit", () => {
  it("liste illisible : un mot, pas un retour muet", () => {
    expect(f).not.toContain("if (!Array.isArray(alle)) return;");
    expect(f).toMatch(/if \(!Array\.isArray\(alle\)\) \{ if \(typeof sag === "function"\) sag\(/);
  });
  it("pas d'Entwurf : un mot, pas un retour muet", () => {
    expect(f).not.toContain("if (!entwurf) return;");
    expect(f).toMatch(/if \(!entwurf\) \{ if \(typeof sag === "function"\) sag\(/);
  });
});
