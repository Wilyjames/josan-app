// ============================================================
//  AUDIT 10.11.2026 · URLAUB B1 (BLOQUANT) — DÉCISION A : LE TRAVAIL L'EMPORTE.
//  Mesuré : Urlaub accordé le 09.11 sur une Schicht faite et confirmée
//  (10:57 h, 226,81 €) → Lohn-Monat + 144,00 € « Abw. bez. » et un jour
//  débité du compte. Ce banc est ROUGE sur le code d'avant (b3166c1009).
// ============================================================
import { describe, it, expect } from "vitest";
import { kategorienAusDaten, arbeitsTageVon } from "../nachweis.js";
import { berechneLohnMonat } from "../logic.js";
import { belegteTageAusFakten, urlaubGenommenEffektiv } from "../../verwaltung/logic.js";
import { urlaubArbeitKonflikte } from "../../abwesenheit/arbeitStattUrlaub.js";
import { statusWirkung } from "../../../lib/lohn.js";

const NAME = "P-A1011-HELLMANN";
const MA = { id: "ma-1", name: NAME, vertrag: "vollzeit_168", vertragStunden: 168 };
const SD = { mitarbeiter: [MA], loehne: { "ma-1": { std: 18 } } };
const D = (iso) => new Date(`${iso}T00:00:00`);
const schicht = (iso, extra = {}) => ({ id: `e-${iso}`, name: NAME, funktion: "100 SI", baustelle: "BS",
  von: "06:00", bis: "17:30", net: 657, date: D(iso), status: "", uhrzeit: "06:00-17:30",
  wirk: statusWirkung(""), ...extra });
const URLAUB = { id: "a-1", typ: "urlaub", status: "genehmigt", name: NAME, mitarbeiterId: "ma-1", von: "2026-11-09", bis: "2026-11-10" };
const HEUTE = "2026-11-10";

describe("Urlaub B1 · le jour travaillé n'est ni payé comme Urlaub ni débité", () => {
  const eins = [schicht("2026-11-09")];

  it("① la paie : le 09.11 (travaillé) n'est PAS un jour d'Urlaub, le 10.11 (libre) l'est", () => {
    const k = kategorienAusDaten({ monat: "2026-11", ma: MA, antraege: [URLAUB], einsaetze: eins, sd: SD, heute: HEUTE });
    expect(k.map((x) => `${x.datum}:${x.kuerzel}`)).toEqual(["2026-11-10:Urlaub"]);
  });

  it("② Lohn-Monat : 8 h d'Urlaub payées, pas 16 — la Schicht reste payée", () => {
    const k = kategorienAusDaten({ monat: "2026-11", ma: MA, antraege: [URLAUB], einsaetze: eins, sd: SD, heute: HEUTE });
    const res = berechneLohnMonat({ einsaetze: eins, sd: SD, konfig: {}, monat: "2026-11", kategorienJeMa: new Map([[NAME, k]]) });
    const A = res.rows[0];
    expect(A.count, "la Schicht du 09.11 est payée").toBe(1);
    expect(A.katStunden, "un seul jour d'Urlaub").toBe(8);
  });

  it("③ le compte : 2 jours réservés, 1 seul pris — le 09.11 revient, nommé « Arbeit »", () => {
    const belegt = belegteTageAusFakten({ ma: MA, antraege: [URLAUB], einsaetze: eins, heute: HEUTE });
    expect(belegt["2026-11-09"]).toBe("Arbeit");
    const gen = urlaubGenommenEffektiv({ jahr: 2026, genommen: 2, gebuchteAntraege: { "a-1": { von: "2026-11-09", bis: "2026-11-10" } } }, belegt);
    expect(gen.effektiv).toBe(1);
    expect(gen.tage).toEqual([{ tag: "2026-11-09", statt: "Arbeit" }]);
  });

  it("④ la Verwaltung est prévenue : le jour est nommé", () => {
    const k = urlaubArbeitKonflikte({ antraege: [URLAUB], einsaetze: eins, heute: HEUTE });
    expect(k).toEqual([{ antragId: "a-1", name: NAME, datum: "2026-11-09", grund: "gearbeitet" }]);
  });

  it("⑤ Freigabe abgelehnt : la Schicht à venir reste due, et le jour est annoncé", () => {
    const fut = [schicht("2026-11-12", { wirk: { zaehlt: false, lohn: false }, unbestaetigt: true })];
    const u = { ...URLAUB, von: "2026-11-12", bis: "2026-11-12" };
    const k = urlaubArbeitKonflikte({ antraege: [u], einsaetze: fut, heute: HEUTE, freigaben: { "a-1": { status: "abgelehnt" } } });
    expect(k).toEqual([{ antragId: "a-1", name: NAME, datum: "2026-11-12", grund: "freigabe_abgelehnt" }]);
    // …et une fois travaillée et confirmée, le congé cède à la paie aussi
    const fait = [schicht("2026-11-12")];
    expect(kategorienAusDaten({ monat: "2026-11", ma: MA, antraege: [u], einsaetze: fait, sd: SD, heute: "2026-11-12" })).toEqual([]);
  });

  it("⑥ ce qui NE cède PAS : Schicht storniert, non confirmée, ou à venir", () => {
    for (const e of [schicht("2026-11-09", { status: "Storniert", wirk: statusWirkung("Storniert") }),
      schicht("2026-11-09", { wirk: { zaehlt: false, lohn: false }, unbestaetigt: true }),
      schicht("2026-11-11")]) {
      const u = { ...URLAUB, von: e.date.toISOString().slice(0, 10) === "2026-11-11" ? "2026-11-11" : "2026-11-09", bis: "2026-11-11" };
      const k = kategorienAusDaten({ monat: "2026-11", ma: MA, antraege: [u], einsaetze: [e], sd: SD, heute: HEUTE });
      expect(k.some((x) => x.datum === (e.date.getDate() === 11 ? "2026-11-11" : "2026-11-09") && x.kuerzel === "Urlaub")).toBe(true);
    }
    expect([...arbeitsTageVon([schicht("2026-11-11")], NAME, null, HEUTE)]).toEqual([]);
  });
});
