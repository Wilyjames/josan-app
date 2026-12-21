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

describe("g5 · machbarkeit — au-delà de la borne nommée, la coupe se DIT (A3-lib-13, M1 : « Zeitraum gekürzt » doit dire la vérité)", () => {
  it("un Auftrag de 400 nuits : 366 jugées, 34 nommées dans grenzen", async () => {
    const { MAX_AUFTRAG_NAECHTE, zeitraumGekuerzt } = await import("../../../lib/zwilling/machbarkeit.js");
    const lang = { ...auftrag, von: "2027-01-01", bis: "2028-02-04" }; // 400 nuits (2027 + 35 jours de 2028)
    const n = auftragNaechte(lang);
    expect(MAX_AUFTRAG_NAECHTE).toBe(366);
    expect(n.naechte.length).toBe(366);
    expect(n.gekuerzt).toBe(400 - 366);
    const r = machbarkeit({ auftrag: lang, weeks: [], sd: { mitarbeiter: [] }, verf: {}, antraege: [], dokumente: null, jetzt: "2026-11-13T10:00:00Z" });
    expect(r.stand.grenzen).toContain(zeitraumGekuerzt(34));
    expect(zeitraumGekuerzt(34)).toMatch(/Zeitraum gekürzt: nur die ersten 366 Nächte werden geprüft, 34 weitere nicht\./);
  });
  it("un Auftrag de 91 nuits n'est pas coupé et ne porte pas la grenze", () => {
    const r = machbarkeit({ auftrag, weeks: [], sd: { mitarbeiter: [] }, verf: {}, antraege: [], dokumente: null, jetzt: "2026-11-13T10:00:00Z" });
    expect(r.stand.grenzen.some((g) => g.startsWith("Zeitraum gekürzt"))).toBe(false);
  });
});
