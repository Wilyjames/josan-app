// mod-statistik 28 (11.11.2026) — UN SATZ RÉCURRENT VAUT LA MÊME CHOSE DANS TOUTES LES VUES.
// Décision R3.3 (banc r33-satz-monatlich…) : « Jahr = Summe der Monate ». Elle tenait pour un Satz mensuel qui
// commence en janvier ; commencé en JUIN (10 €/Einsatztag, deux Einsatztage par mois) :
//     vue Jahr ......... 240 €  (l'année entière, janvier–mai compris)
//     Σ des mois ....... 140 €  (juin–décembre)
//     Σ des trimestres . 180 €
//     Σ des semaines ...  40 €  (les seules semaines d'échéance)
// ST-06 avait fermé le cas « sans rythme » ; le Satz avec rythme suit désormais la même règle : il vaut à partir du
// mois de sa date, jusqu'à guelltigBis, dans chaque période qui le croise. Données inventées.
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle, expandRecurring, kostenHorizont, kostenInventar } from "../../modules/statistik/logic.js";

const E = []; let n = 0;
for (let m = 1; m <= 12; m++) for (const d of [5, 12])
  E.push({ id: "e" + (n++), name: "P-MS28", baustelle: "BAU-28", date: new Date(2026, m - 1, d, 8), wi: m, tag: d, net: 480, wirk: { zaehlt: true } });
const rechne = (kp, periode, anker) => rentabilitaetJeBaustelle({ einsaetze: E, kostenPositionen: expandRecurring(kp, { bis: kostenHorizont(periode, anker) }), periode, ankerIso: anker });
const kosten = (kp, periode, anker) => rechne(kp, periode, anker).summe.kosten;
const satz = (o = {}) => [{ id: "S28", kategorie: "verpflegung", satzModus: "satz", satz: 10, einheit: "einsatztag", datum: "2026-06-01", ...o }];
const summeMonate = (kp) => { let s = 0; for (let m = 0; m < 12; m++) s += kosten(kp, "monat", new Date(2026, m, 15)); return Math.round(s * 100) / 100; };
const summeQuartale = (kp) => { let s = 0; for (let q = 0; q < 4; q++) s += kosten(kp, "quartal", new Date(2026, q * 3 + 1, 15)); return Math.round(s * 100) / 100; };
const summeWochen = (kp) => { let s = 0; for (const d = new Date(2025, 11, 29, 12); d < new Date(2027, 0, 4); d.setDate(d.getDate() + 7)) s += kosten(kp, "woche", new Date(d)); return Math.round(s * 100) / 100; };

describe("mod-statistik 28 · Satz avec rythme : Jahr = Σ Monate = Σ Quartale = Σ Wochen", () => {
  for (const rhythmus of ["monatlich", "quartalsweise", "jaehrlich"]) {
    it(`« ${rhythmus} » depuis juin : 140 € partout (7 mois × 2 Einsatztage × 10 €)`, () => {
      const kp = satz({ rhythmus });
      expect(kosten(kp, "jahr", new Date(2026, 5, 15))).toBe(140);     // ROUGE avant (monatlich) : 240
      expect(summeMonate(kp)).toBe(140);
      expect(summeQuartale(kp)).toBe(140);                              // ROUGE avant (monatlich) : 180
      expect(summeWochen(kp)).toBe(140);                                // ROUGE avant (monatlich) : 40
    });
  }
  it("mai (avant le début) ne paie rien, juin paie ses deux jours", () => {
    const kp = satz({ rhythmus: "monatlich" });
    expect(kosten(kp, "monat", new Date(2026, 4, 15))).toBe(0);
    expect(kosten(kp, "monat", new Date(2026, 5, 15))).toBe(20);
  });
  it("« gültig bis » septembre : juin–septembre, 80 € dans toutes les vues", () => {
    const kp = satz({ rhythmus: "monatlich", guelltigBis: "2026-09-30" });
    expect(kosten(kp, "jahr", new Date(2026, 5, 15))).toBe(80);
    expect(summeMonate(kp)).toBe(80);
    expect(kosten(kp, "monat", new Date(2026, 9, 15))).toBe(0);
  });
  it("le Kosten-Inventar compte les mêmes euros que le moteur", () => {
    const kp = satz({ rhythmus: "monatlich" });
    const res = rechne(kp, "jahr", new Date(2026, 5, 15));
    const inv = kostenInventar({ kostenPositionen: kp, periode: "jahr", ankerIso: new Date(2026, 5, 15), satzBasis: res.basis });
    expect(inv.find((z) => z.kategorie === "verpflegung").summe).toBe(140);
  });
  it("témoin : un MONTANT mensuel n'est pas touché (12 × 100 €, Jahr = Σ Monate)", () => {
    const kp = [{ id: "B28", kategorie: "leasing", betrag: 100, datum: "2026-01-31", rhythmus: "monatlich" }];
    expect(kosten(kp, "jahr", new Date(2026, 5, 15))).toBe(1200);
    expect(summeMonate(kp)).toBe(1200);
  });
});
