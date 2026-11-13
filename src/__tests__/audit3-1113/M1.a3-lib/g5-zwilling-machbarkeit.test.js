// g5 · audit métier 3e tour — lib/zwilling/machbarkeit.js
// « Machbarkeit prüfen » (fiche projet, MachbarkeitPanel) : un Auftrag de plus
// de 62 nuits (le Zeitraum du projet, prérempli) est jugé sur ses 62 premières
// nuits seulement, sans un mot (tageZwischen s'arrête à 62).
// Monde inventé : une personne « Testkraft Eins », un chantier « BS-Nord ».
import { describe, it, expect } from "vitest";
import { machbarkeit, auftragNaechte } from "../../../lib/zwilling/machbarkeit.js";

const auftrag = {
  projektId: "p1", baustelle: "BS-Nord", von: "2027-01-04", bis: "2027-04-04", uhrzeit: "22:00-06:00",
  funktionen: [{ code: "SIPO", anzahl: 1 }],
};

describe("g5 · machbarkeit — Auftrag de plus de 62 nuits", () => {
  it("auftragNaechte rend toutes les nuits de von à bis (91), ou dit qu'il en écarte", () => {
    const r = auftragNaechte(auftrag);
    // ATTENDU : 91 nuits, ou les nuits non jugées nommées (unlesbar) — jamais une coupe muette.
    expect(r.naechte.length + r.unlesbar.length).toBe(91);
  });
  it("le tableau couvre le Zeitraum demandé jusqu'au bis saisi", () => {
    const r = machbarkeit({
      auftrag, weeks: [], sd: { mitarbeiter: [{ id: "m1", name: "Testkraft Eins" }] },
      verf: {}, antraege: [], dokumente: null, jetzt: "2026-11-13T10:00:00Z",
    });
    expect(r.stand.zeitraum.bis).toBe("2027-04-04");
    // la ligne de la fonction juge chaque nuit demandée
    const f = r.zeilen.find((z) => z.art === "funktion");
    expect(f.naechte.length).toBe(91);
  });
});
