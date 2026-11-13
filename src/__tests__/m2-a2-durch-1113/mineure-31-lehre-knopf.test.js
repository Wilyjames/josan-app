// M2.a2-durch (13.11) — FAUTE-A2-partiels-31 (mineure) : « Lehre festhalten »
// restait actif quand le formulaire disait lui-même qu'il manquait le
// Geltungsbereich ou la Quelle ; la porte refusait ensuite (S38).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const J = readFileSync(new URL("../../modules/erfahrung/components/ErfahrungAbschnitt.jsx", import.meta.url), "utf8");

describe("FAUTE-A2-partiels-31 · le bouton suit ce que le formulaire dit", () => {
  it("désactivé sans Geltungsbereich ni Quelle", () => {
    const i = J.indexOf('data-anker="erfahrung.festhalten-speichern"');
    const tag = J.slice(J.lastIndexOf("<button", i), i);
    expect(tag).toContain("disabled={laeuft || !dims.length || !kandidaten.length");
  });
});
