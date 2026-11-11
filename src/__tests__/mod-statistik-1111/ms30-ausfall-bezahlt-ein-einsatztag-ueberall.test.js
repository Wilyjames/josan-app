// mod-statistik 30 (11.11.2026) — UN JOUR D'AUSFALL PAYÉ EST UN EINSATZTAG DANS TOUTES LES VUES.
// `baustellenBasis` (R3.4 S4) : une ligne SANS heures n'est pas un jour de travail — sauf si elle est PAYÉE
// (Ausfall bezahlt : `net` 0, Lohn > 0). `satzBasisImFenster` (base d'un Satz qui commence en cours de période) et la
// répartition d'un Leistungszeitraum jugeaient « sans heures » tout court. Un Satz de 10 €/Einsatztag depuis juin,
// avec un Ausfall payé en juillet : vue Jahr 20 € (base bornée, Ausfall exclu), Σ des mois 30 € (mois entiers,
// Ausfall compté). Données inventées.
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle, satzBasisImFenster } from "../../modules/statistik/logic.js";

const e = (id, m, d, net) => ({ id, name: "P-MS30", baustelle: "BAU-30", date: new Date(2026, m - 1, d, 8), wi: m, tag: d, net, wirk: { zaehlt: true } });
const E = [e("mai", 5, 4, 480), e("jun", 6, 8, 480), e("ausfall", 7, 6, 0), e("aug", 8, 3, 480), e("leer", 9, 7, 0)];
const LOHN = { mai: 100, jun: 100, ausfall: 100, aug: 100, leer: 0 };   // « leer » : planifiée sans heures ni paie
const SATZ = [{ id: "S30", kategorie: "verpflegung", satzModus: "satz", satz: 10, einheit: "einsatztag", datum: "2026-06-01" }];
const pauschal = (periode, anker, kp = SATZ) => rentabilitaetJeBaustelle({ einsaetze: E, lohnBy: LOHN, kostenPositionen: kp, periode, ankerIso: anker }).summe.pauschalUmlage;

describe("mod-statistik 30 · la base d'un Satz : même règle dans la vue entière et la vue bornée", () => {
  it("juin, juillet (Ausfall payé), août : 30 € en vue Jahr comme en somme des mois", () => {
    let monate = 0; for (let m = 0; m < 12; m++) monate += pauschal("monat", new Date(2026, m, 15));
    expect(monate).toBe(30);
    expect(pauschal("jahr", new Date(2026, 5, 15))).toBe(30);       // ROUGE avant : 20
  });
  it("la ligne sans heures NI paie ne compte toujours nulle part (R3.4 S4)", () => {
    expect(pauschal("monat", new Date(2026, 8, 15))).toBe(0);
    expect(satzBasisImFenster(E, "2026-09-01", "2026-09-30", LOHN)).toEqual({ einsatztag: 0, einsatz: 0 });
  });
  it("satzBasisImFenster : avec `lohnBy` l'Ausfall payé compte ; sans lui, l'appel d'avant ne change pas", () => {
    expect(satzBasisImFenster(E, "2026-06-01", "2026-12-31", LOHN)).toEqual({ einsatztag: 3, einsatz: 3 });
    expect(satzBasisImFenster(E, "2026-06-01", "2026-12-31")).toEqual({ einsatztag: 2, einsatz: 2 });
  });
  it("Leistungszeitraum d'un coût général : la Baustelle d'un Ausfall payé y prend sa part, comme dans le pool", () => {
    const E2 = [...E, { ...e("x", 7, 7, 480), baustelle: "BAU-31" }];
    const res = rentabilitaetJeBaustelle({ einsaetze: E2, lohnBy: { ...LOHN, x: 100 },
      kostenPositionen: [{ id: "V30", kategorie: "steuern", betrag: 100, datum: "2026-07-01", von: "2026-07-01", bis: "2026-07-31" }],
      periode: "monat", ankerIso: new Date(2026, 6, 15), sortBy: "name" });
    expect(res.zeilen.map((z) => [z.baustelle, z.sonstige])).toEqual([["BAU-30", 50], ["BAU-31", 50]]);   // ROUGE avant : 0 / 100
  });
});
