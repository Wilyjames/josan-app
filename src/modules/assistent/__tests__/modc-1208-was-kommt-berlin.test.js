// ============================================================
//  M3 · 08.12.2026 · audit modC — « Was kommt diese Woche? » compte au jour de
//  BERLIN. À 00:30 à Berlin (23:30 UTC la veille), une Frist d'hier est
//  « Schon fällig », pas « dans les 7 prochains jours » — et le jour J+7 de
//  Berlin n'entre pas. Avant : le jour du POSTE (rouge : le banc se met en UTC).
//  CAS INVENTÉS.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import * as D from "../dimensionen.js";

// Revue modC : le poste du banc est mis HORS de Berlin (UTC), pour que le défaut de fuseau sorte rouge
// sur la base même sur une machine réglée en CET ; rendu à la fin (pool « forks » : ce processus seul).
const TZ_AVANT = process.env.TZ;
process.env.TZ = "UTC";
afterAll(() => { if (TZ_AVANT === undefined) delete process.env.TZ; else process.env.TZ = TZ_AVANT; });

const welt = (jetzt, tage) => ({
  jetzt,
  problemSchichten: tage.map((tag, block) => ({ name: "Bst" + block, tag, status: "Problem", block })),
  lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
  kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
  kontrolleOffen: [], abwesenheitOffen: [], materialNichtBereit: [],
  unterkunftFehlt: [], berichtKritisch: [], todosBlockiert: [],
  einweisungFehlt: [], akten: [],
});
const texte = (f) => f.saetze.map((s) => s.text);

describe("audit modC · wasKommtAntwort au jour de Berlin", () => {
  it("00:30 à Berlin : la Frist d'hier est due, celle d'aujourd'hui compte", () => {
    const JETZT = "2026-11-13T23:30:00.000Z";   // Berlin : Sa 14.11.2026, 00:30
    const f = D.wasKommtAntwort({ profil: "einsatzleiter", welt: welt(JETZT, ["2026-11-13", "2026-11-14"]), jetzt: JETZT });
    const t = texte(f);
    expect(t[0]).toBe("In den nächsten 7 Tagen: 1 Frist.");
    expect(t.some((x) => x.startsWith("14.11."))).toBe(true);
    expect(t.some((x) => x.startsWith("13.11."))).toBe(false);
    expect(t).toContain("Schon fällig: 1.");
  });
  it("le 7e jour de Berlin n'entre pas", () => {
    const JETZT = "2026-11-13T23:30:00.000Z";
    const f = D.wasKommtAntwort({ profil: "einsatzleiter", welt: welt(JETZT, ["2026-11-20", "2026-11-21"]), jetzt: JETZT });
    const t = texte(f);
    expect(t[0]).toBe("In den nächsten 7 Tagen: 1 Frist.");
    expect(t.some((x) => x.startsWith("20.11."))).toBe(true);
    expect(t.some((x) => x.startsWith("21.11."))).toBe(false);
  });
});
