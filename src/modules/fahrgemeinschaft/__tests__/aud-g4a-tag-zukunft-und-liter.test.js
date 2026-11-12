// ============================================================
//  04.11.2026 · BUSINESS-AUDIT, LOT g4a — AUD-D13-001 · 002 · 003.
//
//  001 — « Aucune garde de date : ne jamais marquer durchgeführt un trajet
//        futur » (simulation s.174 ACHTUNG). `durchgefuehrtSetzen` vérifiait
//        la Schicht et le mois clos, jamais la date.
//  002 — La Statistik affichait « TAG Mi., 04.11.2026 » et additionnait les
//        35 Fahrgemeinschaften du 24.09 au 07.10 (aucune ce jour-là).
//  003 — « 383 km · 26,1 L » sous « Verbrauch: 8,5 L/100 » : les litres
//        figés à la création ne se recomposaient pas avec la règle affichée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftenRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";
import { fgStatistik, fgImZeitraum, fgDurchfuehrungFehler } from "../logic.js";

const FG = (datum) => ({ datum, baustelle: "AUDIT-G4A Frankfurt West", plaetze: 4,
  fahrer: { maId: "ma-a", name: "AUDIT Anton" }, mitfahrer: [{ maId: "ma-b", name: "AUDIT Bruno" }] });

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

describe("AUD-D13-001 · une Fahrt future ne se marque pas « durchgeführt »", () => {
  it("demain : refusé, avec le motif ; aujourd'hui et hier : permis", async () => {
    const heute = berlinTag(new Date());
    const morgen = await fahrgemeinschaftenRepository.bestaetigen(FG(berlinTagPlus(heute, 1)), "EL");
    await expect(fahrgemeinschaftenRepository.durchgefuehrtSetzen(morgen.id, true, "EL"))
      .rejects.toThrow("Eine Fahrt in der Zukunft kann nicht als durchgeführt markiert werden.");
    const jetzt = await fahrgemeinschaftenRepository.bestaetigen(FG(heute), "EL");
    expect((await fahrgemeinschaftenRepository.durchgefuehrtSetzen(jetzt.id, true, "EL")).durchgefuehrt).toBe(true);
  });

  it("la règle pure : le jour même ou après", () => {
    expect(fgDurchfuehrungFehler({ datum: "2026-11-13" }, "2026-11-04")).toMatch(/Zukunft/);
    expect(fgDurchfuehrungFehler({ datum: "2026-11-04" }, "2026-11-04")).toBe(null);
    expect(fgDurchfuehrungFehler({ datum: "2026-11-03" }, "2026-11-04")).toBe(null);
  });
});

const liste = [
  { id: "a", datum: "2026-09-24", status: "Bestätigt", kmErsparnis: 6.6, liter: 0.4, betrag: 0.72, mitfahrer: [{}], plaetze: 4 },
  { id: "b", datum: "2026-10-07", status: "Bestätigt", kmErsparnis: 5.4, liter: 0.4, betrag: 0.72, mitfahrer: [{}], plaetze: 4 },
  { id: "c", datum: "2026-11-13", status: "Bestätigt", kmErsparnis: 10, liter: 0.6, betrag: 1.08, mitfahrer: [{}], plaetze: 4, durchgefuehrt: true },
  { id: "d", datum: "2026-11-11", status: "Bestätigt", kmErsparnis: 20, liter: 1.2, betrag: 2.16, mitfahrer: [{}], plaetze: 4 },
];

describe("AUD-D13-002 · la Statistik suit le jour affiché", () => {
  it("Tag 04.11.2026 : zéro ; Tag 13.11 : un ; Woche du 13.11 : deux ; Gesamt : quatre", () => {
    expect(fgStatistik(fgImZeitraum(liste, "2026-11-04", "tag")).bestaetigt).toBe(0);
    expect(fgStatistik(fgImZeitraum(liste, "2026-11-13", "tag")).bestaetigt).toBe(1);
    expect(fgStatistik(fgImZeitraum(liste, "2026-11-13", "woche")).bestaetigt).toBe(2);
    expect(fgStatistik(fgImZeitraum(liste, "2026-11-13", "gesamt")).bestaetigt).toBe(4);
  });
});

describe("AUD-D13-003 · les litres se recomposent depuis les km et la règle affichée", () => {
  // BA-05 · G-07b (décision M1, 12.11.2026) : « une seule fois arrondi » est REMPLACÉ par « la tuile = la
  // somme des cartes affichées » (la GF et le Büro additionnent les cartes à la main). Cartes : 0,6 L · 1,08 €
  // + 0,5 L · 0,90 € + 0,9 L · 1,62 € + 1,7 L · 3,06 € = 3,7 L · 6,66 € (avant : 3,6 L · 6,48 €, arrondi du total).
  it("42 km à 8,5 L/100 et 1,80 €/L : 3,7 L · 6,66 € (somme des cartes, G-07b)", () => {
    const st = fgStatistik(liste, [], { verbrauchL100: 8.5, kraftstoffPreis: 1.8 });
    expect(st.geschaetzt.km).toBe(42);
    expect(st.geschaetzt.liter).toBe(3.7);
    expect(st.geschaetzt.betrag).toBe(6.66);
    expect(st.bestaetigtReal.liter).toBe(0.9);   // 10 km × 8,5 / 100 = 0,85 → 0,9
    expect(st.bestaetigtReal.betrag).toBe(1.62);
  });
});
