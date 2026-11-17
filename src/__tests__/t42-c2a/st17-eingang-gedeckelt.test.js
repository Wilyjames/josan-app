// ST-17 (train 42) · réserve ST-07 — facture payée + avoir qui mindert :
// le facturé baisse (netto − avoir), l'encaissé de la série restait brut, et
// la série disait « eingegangen » > « fakturiert ». Derrière
// `statistik:eingang_gedeckelt` (AUS : comme hier).
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { buildGeld } from "../../lib/geld.js";
import { erloesBewegungen, EINGANG_GEDECKELT_SCHALTER, eingangGedeckeltAn } from "../../modules/statistik/wirtschaft.js";

const summe = (bew, art) => bew.filter((b) => b.art === art).reduce((s, b) => s + b.betrag, 0);
// Une facture 1000 € payée en entier, puis un avoir de 200 € qui mindert.
const geld = { rechnungen: [
  { nr: "R1", datum: "2026-06-10", netto: 800, eingNetto: 1000, offen: 0, baustelle: "Baustelle A", anteile: { "Baustelle A": 1 } },
  { nr: "R2", datum: "2026-06-12", netto: 500, eingNetto: 300, offen: 200, baustelle: "Baustelle A", anteile: { "Baustelle A": 1 } },
] };

describe("ST-17 · eingegangen ≤ fakturiert", () => {
  afterEach(() => _readFromFuerBank(null));

  it("clé : AUS par défaut", () => {
    expect(EINGANG_GEDECKELT_SCHALTER).toBe("statistik:eingang_gedeckelt");
    expect(eingangGedeckeltAn()).toBe(false);
  });

  it("AUS : la série d'hier (R1 : eingegangen 1000 > fakturiert 800)", () => {
    const bew = erloesBewegungen(geld, [], "Baustelle A");
    expect(summe(bew, "erloes_fakturiert")).toBe(1300);
    expect(summe(bew, "erloes_eingegangen")).toBe(1300);
    expect(bew.find((b) => b.id === "R1" && b.art === "erloes_eingegangen").betrag).toBe(1000);
  });

  it("EIN : R1 plafonnée au facturé (800) ; R2 partiellement payée inchangée (300)", () => {
    _readFromFuerBank({ [EINGANG_GEDECKELT_SCHALTER]: "an" });
    const bew = erloesBewegungen(geld, [], "Baustelle A");
    expect(bew.find((b) => b.id === "R1" && b.art === "erloes_eingegangen").betrag).toBe(800);
    expect(bew.find((b) => b.id === "R2" && b.art === "erloes_eingegangen").betrag).toBe(300);
    expect(summe(bew, "erloes_eingegangen")).toBeLessThanOrEqual(summe(bew, "erloes_fakturiert"));
  });

  it("EIN, de bout en bout : registre → buildGeld → série, l'encaissé égale l'Erlös", () => {
    _readFromFuerBank({ [EINGANG_GEDECKELT_SCHALTER]: "an" });
    const rechnreg = { rows: [
      { nr: "RE-1", anr: "A-1", baustelle: "Nord", netto: 1000, eingNetto: 1000, offen: 0, status: "bezahlt", datum: "2026-10-05" },
      { nr: "GS-1", anr: "A-1", baustelle: "Nord", netto: -200, eingNetto: 0, offen: 0, status: "Gutschrift zu RE-1", datum: "2026-10-20" },
    ] };
    const roh = buildGeld({ weeks: [], stammdaten: {} }, {}, { rechnreg, nurErloes: true });
    // sans Einsatz, aucune affectation : la part se lit au nom du chantier (lecteur sans `anteile`)
    const g = { ...roh, rechnungen: roh.rechnungen.map((e) => { const r = { ...e }; delete r.anteile; return r; }) };
    const r = (g.rechnungen || []).find((x) => x.nr === "RE-1");
    expect(r && r.netto).toBe(800);
    const bew = erloesBewegungen(g, [], "Nord");
    const ein = bew.filter((b) => b.art === "erloes_eingegangen").reduce((s, b) => s + b.betrag, 0);
    const fak = bew.filter((b) => b.art === "erloes_fakturiert").reduce((s, b) => s + b.betrag, 0);
    expect(fak).toBe(800); expect(ein).toBe(800);
    _readFromFuerBank(null);
    const aus = erloesBewegungen(g, [], "Nord").filter((b) => b.art === "erloes_eingegangen").reduce((s2, b) => s2 + b.betrag, 0);
    expect(aus, "AUS : l'écart d'hier, nommé par la réserve").toBe(1000);
  });
});
