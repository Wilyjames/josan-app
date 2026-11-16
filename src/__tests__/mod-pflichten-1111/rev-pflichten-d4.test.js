// ============================================================
//  REVUE pflichten (11.11.2026) — D4 : une pièce qui expire AU MILIEU de la
//  période demandée ne la couvre pas entière. Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { deckungVon, deckungenVon, pflichtenQuellen, PFLICHT_ART, DECKUNG } from "../../lib/pflichten/index.js";

const PERSON = { art: "person", id: "ma-muster", name: "Anna Muster" };
const pflicht = (umfang) => ({ id: "qualifikation:person-ma-muster:x", art: PFLICHT_ART.QUALIFIKATION,
  objekt: PERSON, taetigkeit: { funktion: "X", code: null }, blockierend: null,
  umfang: { einheit: "Funktion", tage: null, sids: null, ...umfang },
  nachweisVerlangt: { art: PFLICHT_ART.QUALIFIKATION, titel: ["SCHEIN"] } });
const OKT = pflicht({ von: "2026-10-01", bis: "2026-10-31", stichtag: "2026-10-01" });
const n = (id, von, bis) => ({ id, titel: "Schein Beispiel", gueltigVon: von, gueltigBis: bis });

describe("D4 · expire au milieu de la période", () => {
  it("échu le 15.10 pour une période du 01 au 31.10 : « Partiellement couvert », plus « Couvert »", () => {
    expect(deckungVon(OKT, [n("a", null, "2026-10-15")]).ergebnis).toBe(DECKUNG.TEILWEISE);
  });
  it("renouvelé sans trou (16.10 → 2027) : couvert", () => {
    expect(deckungVon(OKT, [n("a", null, "2026-10-15"), n("b", "2026-10-16", "2027-10-15")]).ergebnis)
      .toBe(DECKUNG.GEDECKT);
  });
  it("renouvelé avec un trou (20.10) : partiel", () => {
    expect(deckungVon(OKT, [n("a", null, "2026-10-15"), n("b", "2026-10-20", "2027-10-15")]).ergebnis)
      .toBe(DECKUNG.TEILWEISE);
  });
  it("un renouvellement non contrôlé ne comble pas le trou", () => {
    expect(deckungVon(OKT, [n("a", null, "2026-10-15"), { ...n("b", "2026-10-16", "2027-10-15"), pruefung: "ungeprueft" }]).ergebnis)
      .toBe(DECKUNG.TEILWEISE);
  });
  it("un partiel n'ouvre pas d'entrée d'alarme dans la file de décision", () => {
    const d = deckungenVon([OKT], () => [n("a", null, "2026-10-15")]);
    expect(pflichtenQuellen(d, { jetzt: new Date("2026-10-01T08:00:00Z") }).pflichtVorEinsatz).toEqual([]);
  });
  it("TÉMOINS : valable jusqu'au bout, sans fin, période d'un jour, ou sans période : comme avant", () => {
    expect(deckungVon(OKT, [n("a", null, "2026-10-31")]).ergebnis).toBe(DECKUNG.GEDECKT);
    expect(deckungVon(OKT, [n("a", null, null)]).ergebnis).toBe(DECKUNG.GEDECKT);
    expect(deckungVon(pflicht({ von: "2026-10-01", bis: "2026-10-01", stichtag: "2026-10-01" }), [n("a", null, "2026-10-01")]).ergebnis).toBe(DECKUNG.GEDECKT);
    expect(deckungVon(pflicht({ stichtag: "2026-10-01" }), [n("a", null, "2026-10-15")]).ergebnis).toBe(DECKUNG.GEDECKT);
    expect(deckungVon(OKT, [n("a", null, "2026-09-30")]).ergebnis).toBe(DECKUNG.ABGELAUFEN);
  });
});
