// ============================================================
//  27.10.2026 · ORDRE DE LE PROPRIÉTAIRE — « corrige tout … Material, Kraftstoff ».
//  Trois défauts du collecteur de coûts de la Statistik (audit du 27.10,
//  sondes exécutées sur release/2) :
//  ① MATERIAL — une Rückgabe REFUSÉE comptait la pièce une seconde fois :
//     la sortie non rendue est déjà un coût (« consommée tant qu'elle n'est
//     pas rentrée »). Mesuré : 1 ATWS à 3 200 € → 6 400 € après le refus.
//  ② DATES — `tag()` coupait l'instant UTC : une sortie le 01.10 à 00:30 à
//     Berlin (`…09-30T22:30Z`) tombait en septembre, un mois peut-être clos.
//  ③ KRAFTSTOFF — une avance REMBOURSÉE (Schicht entfallen, Rückzahlung
//     soldée) restait un coût du chantier, contre la décision 34 (le chantier
//     porte le net).
// ============================================================
import { describe, it, expect } from "vitest";
import { kostenAusMaterial, kostenAusKraftstoff } from "../sammler.js";

const MAT = (extra = {}) => ({
  inventar: [{ id: "atws", name: "ATWS", preis: 3200, bestand: 5 }],
  bewegungen: [{ id: "b1", typ: "ausgabe", artikelId: "atws", menge: 1, baustelle: "KARLSRUHE", ts: "2026-10-05T08:00:00.000Z" }],
  rueckgaben: [], ...extra,
});
const summe = (pos) => Math.round(pos.reduce((s, p) => s + p.betrag, 0) * 100) / 100;

describe("① une pièce non rendue coûte UNE fois", () => {
  it("Rückgabe refusée : 3 200 €, pas 6 400 €", () => {
    const pos = kostenAusMaterial(MAT({ rueckgaben: [{ id: "r1", artikelId: "atws", menge: 1, baustelle: "KARLSRUHE", status: "abgelehnt", entschiedenAm: "2026-10-06T09:00:00.000Z" }] }));
    expect(summe(pos)).toBe(3200);
  });
  it("puis rendue intacte au comptoir : 0 €", () => {
    const m = MAT({ rueckgaben: [{ id: "r1", artikelId: "atws", menge: 1, baustelle: "KARLSRUHE", status: "abgelehnt" }] });
    m.bewegungen.push({ id: "b2", typ: "rueckgabe", artikelId: "atws", menge: 1, baustelle: "KARLSRUHE", ts: "2026-10-07T08:00:00.000Z" });
    expect(summe(kostenAusMaterial(m))).toBe(0);
  });
});

describe("② le jour d'un coût est le jour de Berlin", () => {
  it("00:30 le 01.10 à Berlin reste en octobre", () => {
    const m = MAT(); m.bewegungen[0].ts = "2026-09-30T22:30:00.000Z";
    expect(kostenAusMaterial(m)[0].datum).toBe("2026-10-01");
  });
  it("une date sans heure reste ce qu'elle est", () => {
    const m = MAT(); m.bewegungen[0].ts = "2026-10-01";
    expect(kostenAusMaterial(m)[0].datum).toBe("2026-10-01");
  });
});

describe("③ l'avance remboursée quitte le chantier", () => {
  const FR = (rueck) => ({
    anfragen: [{ id: "a1", name: "P-KS", status: "angenommen", betrag: 42.5, betragFreigegeben: 42.5,
      createdAt: "2026-10-05T07:00:00.000Z", schichtInfo: { baustelle: "MAINZ" } }],
    belege: [], transaktionen: [], rueckzahlungen: rueck,
  });
  it("Rückzahlung soldée : une position négative, datée du jour où elle l'est, au même chantier", () => {
    const pos = kostenAusKraftstoff(FR([{ id: "rz1", anfrageId: "a1", betrag: 42.5, status: "erledigt",
      erledigtArt: "zurückgezahlt", erledigtAm: "2026-10-12T22:15:00.000Z" }]));
    expect(summe(pos)).toBe(0);
    const r = pos.find((p) => p.quelle === "kraftstoff_rueckzahlung");
    expect(r).toMatchObject({ betrag: -42.5, datum: "2026-10-13", baustelle: "MAINZ", kategorie: "kraftstoff" });
  });
  it("demandée mais pas soldée, ou rouverte : le coût reste", () => {
    expect(summe(kostenAusKraftstoff(FR([{ id: "rz1", anfrageId: "a1", betrag: 42.5, status: "offen" }])))).toBe(42.5);
    expect(summe(kostenAusKraftstoff(FR([])))).toBe(42.5);
  });
  it("jamais plus que ce que l'Anfrage coûte", () => {
    const pos = kostenAusKraftstoff(FR([{ id: "rz1", anfrageId: "a1", betrag: 99, status: "erledigt", erledigtAm: "2026-10-12T10:00:00.000Z" }]));
    expect(summe(pos)).toBe(0);
  });
});
