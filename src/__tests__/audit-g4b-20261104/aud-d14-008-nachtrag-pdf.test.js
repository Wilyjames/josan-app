// ============================================================
//  AUDIT G4b · 04.11.2026 — AUD-D14-008 (S3). Le PDF client d'un Nachtrag
//  écrivait « Status: eingereicht » (clé technique) et affirmait « Automatisch
//  erkannt und von Hand geprüft » pour un Nachtrag saisi à la main (typ frei).
//  Attendu : NACHTRAG_STATUS_WORT ; « automatisch erkannt » seulement typ ≠ frei.
// ============================================================
import { describe, it, expect } from "vitest";
import { nachtragDokument } from "../../modules/projekte/export.js";

const projekt = { titel: "AUDIT-G4-Projekt", pnr: "AUDIT-G4-P-0001", kunde: "AUDIT Kunde", zeitraum: { von: "2026-11-02", bis: "2026-11-06" } };
const text = (d) => JSON.stringify(d);

describe("AUD-D14-008 · le PDF client dit le mot du statut et la vraie origine", () => {
  it("frei erfasst, eingereicht → « Eingereicht », « Von Hand erfasst »", () => {
    const d = text(nachtragDokument({ projekt, nachtrag: { nr: "N-001", status: "eingereicht", typ: "frei", betrag: 100 } }));
    expect(d).toContain("Eingereicht");
    expect(d).not.toMatch(/"eingereicht"/);
    expect(d).not.toContain("Automatisch erkannt");
    expect(d).toContain("Von Hand erfasst");
  });
  it("un candidat de la machine (mehrstunden) garde « Automatisch erkannt »", () => {
    const d = text(nachtragDokument({ projekt, nachtrag: { nr: "N-002", status: "genehmigt", typ: "mehrstunden", betrag: 100 } }));
    expect(d).toContain("Automatisch erkannt");
    expect(d).toContain("Genehmigt");
  });
});
