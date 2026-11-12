// ============================================================
//  HOTFIX BUREAU (le propriétaire 11.11 13:45Z) — la règle de rangement Tag / KW /
//  Monat des trois listes du Leitstand Kraftstoff. Données fictives.
// ============================================================
import { describe, it, expect } from "vitest";
import { nachZeit, zeitSchluessel, zeitLabel, periodeVerschieben, inPeriode, UNTER_EINHEIT, OHNE_DATUM } from "../zeitOrdnung.js";

const E = [
  { id: "a", datum: "2026-11-12" }, { id: "b", datum: "2026-11-11" }, { id: "c", datum: "2026-11-03" },
  { id: "d", datum: "2026-10-30T09:00:00Z" }, { id: "e", datum: null },
];

describe("zeitOrdnung · Tag / KW / Monat", () => {
  it("par jour, le plus ancien d'abord ; en-tête jour + date ; compte ; sans date en dernier", () => {
    const g = nachZeit(E, { einheit: "tag" });
    expect(g.map((x) => x.label)).toEqual(["Fr 30.10.2026", "Di 03.11.2026", "Mi 11.11.2026", "Do 12.11.2026", "Ohne Datum"]);
    expect(g.map((x) => x.anzahl)).toEqual([1, 1, 1, 1, 1]);
  });
  it("par KW, avec ses dates", () => {
    const g = nachZeit(E, { einheit: "kw", absteigend: true });
    expect(g.map((x) => [x.label, x.anzahl])).toEqual([
      ["KW 46 · 09.11.–15.11.2026", 2], ["KW 45 · 02.11.–08.11.2026", 1], ["KW 44 · 26.10.–01.11.2026", 1], ["Ohne Datum", 1]]);
  });
  it("par mois", () => {
    const g = nachZeit(E, { einheit: "monat" });
    expect(g.map((x) => [x.label, x.anzahl])).toEqual([["Oktober 2026", 1], ["November 2026", 3], ["Ohne Datum", 1]]);
  });
  it("une date mal formée ne casse rien", () => {
    expect(zeitSchluessel("pas une date", "kw")).toBe(OHNE_DATUM);
    expect(zeitLabel(OHNE_DATUM, "monat")).toBe("Ohne Datum");
  });
});

describe("zeitOrdnung · la période de la vue Ausgabe / Rückgabe", () => {
  it("avancer et reculer d'un jour, d'une KW (à travers l'an), d'un mois", () => {
    expect(periodeVerschieben("2026-11-11", "tag", 1)).toBe("2026-11-12");
    expect(periodeVerschieben("2026-W46", "kw", -1)).toBe("2026-W45");
    expect(periodeVerschieben("2026-W53", "kw", 1)).toBe("2027-W01");
    expect(periodeVerschieben("2026-12", "monat", 1)).toBe("2027-01");
  });
  it("une entrée tombe dans sa période ; le niveau en dessous", () => {
    expect(inPeriode("2026-11-03", "2026-W45", "kw")).toBe(true);
    expect(inPeriode("2026-11-03", "2026-W44", "kw")).toBe(false);
    expect(UNTER_EINHEIT).toEqual({ tag: "baustelle", kw: "tag", monat: "kw" });
  });
});
