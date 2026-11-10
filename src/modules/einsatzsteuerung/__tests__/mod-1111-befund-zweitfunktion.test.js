// ============================================================
//  11.11.2026 · AUDIT einsatzsteuerung — F3. LE BEFUND IGNORAIT LA ZWEITFUNKTION.
//  La porte (`darfEingeplantWerden`) refuse une cellule « Sipo + Bahnerder »
//  quand le Schein exigé par la SECONDE fonction est échu ; le Befund de la
//  semaine (bandeau, tiroir) appelait la même porte sans la seconde fonction
//  et rendait zéro constat : le cockpit vert, l'écriture refusée.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { planungsKontext, darfEingeplantWerden, wochenBefund, befund } from "../logic.js";

const ma = { id: "m1", name: "Anna Muster", start: "10115 Berlin" };
const k = planungsKontext({ stammdaten: { mitarbeiter: [ma] }, qualis: [],
  dokumentTypen: [{ id: "t-be", name: "Bahnerder-Schein", voraussetzungFuerFunktionen: ["Bahnerder"] }],
  maDokumente: [{ id: "d1", mitarbeiterId: "m1", typId: "t-be", ablaufAm: "2026-01-31", createdAt: "2025-01-01", pruefung: { status: "geprueft" } }] });
const zelle = { gemeldet: "Anna Muster", maId: "m1", funktion: "Sipo", zweitfunktion: "Bahnerder" };
const tag = new Date(2026, 10, 16);

describe("Befund — la seconde fonction de la cellule passe la même porte", () => {
  it("la porte refuse (témoin)", () => {
    expect(darfEingeplantWerden(ma, { datum: tag, funktion: "Sipo", zweitfunktion: "Bahnerder" }, k).erlaubt).toBe(false);
    expect(darfEingeplantWerden(ma, { datum: tag, funktion: "Sipo" }, k).erlaubt).toBe(true);
  });
  it("le Befund de la semaine rapporte le même refus", () => {
    const week = { monday: "2026-11-16", blocks: [{ titles: ["B1"], days: [{}], pers: [{ perDay: [zelle] }] }] };
    const wb = wochenBefund(k, week);
    expect(wb.zahlen.a).toBe(1);
    expect(wb.schichten[0].a[0].code).toBe("dokument");
  });
  it("le Befund d'un brouillon lit la seconde fonction de la cellule, ou celle du poste", () => {
    expect(befund(k, { datum: tag, tag: 0, posten: [{ zelle, funktion: "Sipo" }] }).zahlen.a).toBe(1);
    expect(befund(k, { datum: tag, tag: 0, posten: [{ ma, funktion: "Sipo", zweitfunktion: "Bahnerder" }] }).zahlen.a).toBe(1);
    expect(befund(k, { datum: tag, tag: 0, posten: [{ ma, funktion: "Sipo" }] }).zahlen.a).toBe(0);
  });
});
