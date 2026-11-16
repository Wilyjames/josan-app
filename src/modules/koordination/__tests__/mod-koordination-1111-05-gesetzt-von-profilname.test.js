// MOD-KOORDINATION 11.11.2026 · 05 — « Meine Ziele » ▸ Lesen: « Gesetzt von: chefin ».
// `gesetztVon` trägt seit dem 04.09. ein PROFIL; die Box zeigte den technischen
// Schlüssel statt « Geschäftsführung » (TodoEcke zeigt dasselbe Feld mit Label).
import { describe, it, expect } from "vitest";
import { zielLesenText } from "../components/MeineZiele.jsx";

describe("mod-koordination 05 — « Gesetzt von » nennt das Profil beim Namen", () => {
  it("chefin → Geschäftsführung, teamleiter → Teamleiter; nie der technische Schlüssel", () => {
    const basis = { titel: "Ziel (erfunden)", periode: "tag", datum: "2026-11-10", status: "offen" };
    const gf = zielLesenText({ ...basis, gesetztVon: "chefin" });
    expect(gf).toContain("Gesetzt von: Geschäftsführung");
    expect(gf).not.toContain("Gesetzt von: chefin");
    expect(zielLesenText({ ...basis, gesetztVon: "teamleiter" })).toContain("Gesetzt von: Teamleiter");
    // Ein Name (alte Felder `autor` / `erstelltVon`) bleibt, wie er ist.
    expect(zielLesenText({ ...basis, autor: "S. Erfunden" })).toContain("Gesetzt von: S. Erfunden");
    expect(zielLesenText(basis)).not.toContain("Gesetzt von");
  });
});
