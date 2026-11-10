// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE « fuhrpark » (lot a/mod-fuhrpark-1111) — ⑤ Fahrten je Fahrzeug : une Anfrage compte au jour de sa Schicht, une seule fois.
//  Banc de COMPORTEMENT : rouge sur la tête de départ, vert après.
// ============================================================
import { describe, it, expect } from "vitest";
import { fahrtenJeFahrzeug } from "../../modules/fuhrpark/logic.js";

describe("⑤ Fahrten je Fahrzeug : une Anfrage compte au jour de sa Schicht, une seule fois", () => {
  const SCHICHT = "02.11-08.11.26_0_0_0";   // lundi 02.11.2026
  const welt = {
    fahrzeuge: [{ id: "fz1", kennzeichen: "MOD-F 1", mitarbeiterId: "anna" }],
    mitarbeiter: [{ id: "anna", name: "Anna Beispiel" }],
    einsaetze: [{ id: SCHICHT, name: "Anna Beispiel", datumIso: "2026-11-02", baustelle: "Rodgau", auto: true }],
    // déposée le vendredi 30.10 pour la Schicht du lundi 02.11
    anfragen: [{ id: "q1", status: "angenommen", fahrzeugId: "fz1", name: "Anna Beispiel", createdAt: "2026-10-30T09:00:00.000Z",
      schichtId: SCHICHT, schichtInfo: { baustelle: "Rodgau" }, km: 84, betrag: 12.6 }],
    zuordnungen: [],
  };
  const monat = (anker) => fahrtenJeFahrzeug({ ...welt, periode: "monat", ankerIso: anker })[0];

  it("novembre porte la Fahrt (Anfrage), octobre ne la porte pas", () => {
    const nov = monat("2026-11-15T00:00:00.000Z"), okt = monat("2026-10-15T00:00:00.000Z");
    expect(okt.fahrten, "plus de Fahrt au jour du dépôt").toHaveLength(0);
    expect(nov.fahrten).toHaveLength(1);
    expect(nov.fahrten[0].quelle, "la ligne du plan est masquée par son Anfrage").toBe("anfrage");
    expect(String(nov.fahrten[0].datumIso).slice(0, 10)).toBe("2026-11-02");
  });

  it("une Besonderheit (sans Schicht) reste au jour du dépôt", () => {
    const b = fahrtenJeFahrzeug({ ...welt, einsaetze: [],
      anfragen: [{ id: "q2", status: "angenommen", fahrzeugId: "fz1", besonderheit: true, besonderheitGrund: "Werkstatt",
        createdAt: "2026-10-30T09:00:00.000Z" }], periode: "monat", ankerIso: "2026-10-15T00:00:00.000Z" })[0];
    expect(b.fahrten).toHaveLength(1);
    expect(b.fahrten[0].datumIso).toBe("2026-10-30T09:00:00.000Z");
  });
});
