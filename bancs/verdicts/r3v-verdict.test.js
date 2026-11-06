// VERDICT R3 (auditeur) : le réel ne remplace l'estimé QUE dans son mois ; le mois du ticket ne compte pas deux fois.
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle } from "../../modules/statistik/logic.js";
import { kostenAusKraftstoff, baustellenMitEchtemKraftstoff } from "../../modules/statistik/sammler.js";
const B = "AUD-K";
const E = [{ id: "e-sep", date: new Date(2026, 8, 10), baustelle: B, net: 480, wirk: { zaehlt: true, lohn: true } },
  { id: "e-okt", date: new Date(2026, 9, 12), baustelle: B, net: 480, wirk: { zaehlt: true, lohn: true } }];
const fuelBy = { "e-sep": 40, "e-okt": 30 };
const P = kostenAusKraftstoff({ anfragen: [{ id: "a", status: "angenommen", betragFreigegeben: 60, name: "T", schichtInfo: { baustelle: B, datum: "2026-10-12" } }], transaktionen: [], belege: [] });
const kr = (periode, anker) => { const r = rentabilitaetJeBaustelle({ einsaetze: E, lohnBy: { "e-sep": 0, "e-okt": 0 }, fuelBy, erloes: {}, kostenPositionen: P, periode, ankerIso: anker, echterKraftstoff: baustellenMitEchtemKraftstoff(P) });
  const z = (r.zeilen || []).find((x) => x.baustelle === B); return z && z._ct ? z._ct.kraftstoff : z && z.kraftstoffCt; };
describe("VERDICT R3", () => {
  it("septembre : l'estimation reste (40 €)", () => expect(kr("monat", new Date(2026, 8, 15))).toBe(4000));
  it("octobre : le réel (60 €) remplace l'estimation (pas 60 + 30)", () => expect(kr("monat", new Date(2026, 9, 15))).toBe(6000));
  it("année : 40 + 60, ni perte ni double", () => expect(kr("jahr", new Date(2026, 9, 15))).toBe(10000));
});
