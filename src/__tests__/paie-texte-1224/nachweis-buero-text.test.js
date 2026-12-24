// 24.12.2026 — l'écran du Nachweis Büro dit ce que l'Excel porte : le VMA des jours Außendienst y est.
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { bueroNachweisModell } from "../../modules/lohn/bueroNachweisExcel.js";
const T = fs.readFileSync("src/modules/lohn/components/NachweisTab.jsx", "utf8");
describe("Nachweis Büro · le texte et le fichier", () => {
  it("l'Excel porte le VMA d'un jour Außendienst, et l'écran ne le nie plus", () => {
    const n = { kopf: { monat: "2026-12", name: "MA-Probe" }, zeilen: [{ art: "kategorie", kategorie: "buero", datum: "2026-12-07", von: "08:00", bis: "16:30", pause: 30, netMin: 480, vma: 14 }] };
    expect(Object.values(bueroNachweisModell(n).zellen)).toContain(14);
    expect(T).not.toMatch(/ohne Zuschläge und (ohne )?VMA/);
    expect(T.match(/VMA nur an Außendienst-Tagen/g)).toHaveLength(2);
  });
});
