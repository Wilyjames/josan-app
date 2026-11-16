// ============================================================
//  AUDIT 05.11.2026 · LOT E2 · AUD-D15-009 (les sources) — la Audit-Mappe
//  écrivait « nicht gemessen » pour la Befähigung, l'Unterweisung, la PSA et
//  le Sicherungsmaterial, alors que l'app tient trois de ces sources :
//  state:qualis (registre des obligations), le Zusatz du jour (Einweisung),
//  le matériel du plan. Mesure : maillons mesurés sur un chantier 4 → 7
//  (qualifikation, unterweisung, material) ; la PSA reste « nicht gemessen »
//  (aucune remise quittancée dans l'app). DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { wochenBefunde } from "../../modules/audit/mappeQuellen.js";
import { MAILLON_STAND } from "../../lib/audit/auditMappe.js";

const MONTAG = new Date("2026-11-02T00:00:00.000Z").toISOString();
const tagFelder = { ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const leerTag = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ...tagFelder };
const leerPers = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const woche = ({ einweisung = null, mat = [] } = {}) => ({ tag: "KW45", monday: MONTAG, blocks: [
  { addr: "", rechnr: "", titles: ["AUDIT-E2 Bau", "AUDIT-E2 Bau", "", "", "", "", ""],
    days: [{ ...leerTag, uhrzeit: "07:00-15:00", kunde: "AUDIT", anr: "A-E2", ...(einweisung ? { z: { einweisung: { status: einweisung[0] } } } : {}) },
      { ...leerTag, uhrzeit: "07:00-15:00", kunde: "AUDIT", anr: "A-E2", ...(einweisung ? { z: { einweisung: { status: einweisung[1] } } } : {}) },
      ...Array(5).fill(leerTag)],
    pers: [{ perDay: [{ ...leerPers, funktion: "100 SI", gemeldet: "AUDIT-E2 Andrei" }, { ...leerPers, funktion: "100 SI", gemeldet: "AUDIT-E2 Andrei" }, ...Array(5).fill(leerPers)] }],
    mat },
] });
const basis = { aNummer: "A-E2", stichtag: "2026-11-05", jetzt: new Date("2026-11-05T10:00:00Z") };
const gueltig = [{ maId: "audit-e2-andrei", name: "Sicherungsposten", ablauf: "2027-12-31" }];

describe("AUD-D15-009 · Befähigung, Unterweisung, Material se mesurent", () => {
  it("tout est là : Befähigung valide, Einweisung prouvée chaque jour, matériel au plan → vorhanden", () => {
    const b = wochenBefunde({ ...basis, weeks: [woche({ einweisung: ["nachweis_erhalten", "unterschrift_ausstehend"], mat: [{ name: "Absperrschranke", tag: 0, menge: 4 }] })], qualis: gueltig });
    expect([b.qualifikation, b.unterweisung, b.material]).toEqual([MAILLON_STAND.DA, MAILLON_STAND.DA, MAILLON_STAND.DA]);
    expect(b.qualifikation_hinweis).toBe("1 von 1 Personen mit gültiger Befähigung");
    expect(b.material_hinweis).toBe("1 von 2 Tagen mit zugeordnetem Material");
    expect(b.psa, "aucune source PSA dans l'app : pas de jugement").toBeUndefined();
  });
  it("ce qui manque se dit « fehlt » avec son compte", () => {
    const b = wochenBefunde({ ...basis, weeks: [woche({ einweisung: ["nachweis_erhalten", "erfolgt"] })], qualis: [] });
    expect([b.qualifikation, b.unterweisung, b.material]).toEqual([MAILLON_STAND.FEHLT, MAILLON_STAND.FEHLT, MAILLON_STAND.FEHLT]);
    expect(b.qualifikation_hinweis).toMatch(/^1 von 1 Personen ohne gültige Befähigung/);
    expect(b.unterweisung_hinweis).toBe("1 von 2 Tagen ohne Nachweis der Einweisung");
  });
  it("une source non lue ou muette reste « nicht gemessen » (aucun inconnu ne devient un fait)", () => {
    const b = wochenBefunde({ ...basis, weeks: [woche()], qualis: null });
    expect(b.qualifikation).toBeUndefined();   // state:qualis non lu
    expect(b.unterweisung).toBeUndefined();    // aucun Zusatz : inconnu, pas un manque
    const c = wochenBefunde({ ...basis, weeks: [woche({ einweisung: ["nachweis_erhalten", null] })], qualis: gueltig });
    expect(c.unterweisung, "un jour prouvé, un jour inconnu : pas de jugement").toBeUndefined();
  });
});
