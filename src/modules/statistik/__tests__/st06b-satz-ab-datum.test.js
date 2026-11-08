// LAUF 4 · ST-06 (banc de correction) : un Satz €/Einsatztag « einmalig » daté du
// 10.07, gültig bis 10.09, vaut de juillet à septembre (au MOIS près : la date ancre
// son mois), dans chaque période — Jahr = Σ mois ; mars ne paie rien. Données inventées.
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle } from "../logic.js";

const W = { zaehlt: true, lohn: true, zuschl: true, fuel: true };
const einsaetze = [];
let n = 0;
for (const m of [3, 7, 9, 10]) for (const d of [3, 17]) einsaetze.push({ id: String(++n), baustelle: "Nord", date: new Date(2026, m - 1, d, 8), wirk: W, net: 480, wi: m, tag: d, name: "MA" });
const pos = [{ id: "S1", kategorie: "verpflegung", satzModus: "satz", satz: 10, einheit: "einsatztag", datum: "2026-07-10", guelltigBis: "2026-09-10" }];
const kosten = (periode, anker) => rentabilitaetJeBaustelle({ einsaetze, lohnBy: {}, erloes: {}, fuelBy: {},
  kostenPositionen: pos, periode, ankerIso: anker }).summe.kosten;

describe("ST-06b — Satz ab Datum", () => {
  it("Jahr = 4 jours (juillet, septembre) × 10 € — mars exclu", () => expect(kosten("jahr", "2026-06-15")).toBeCloseTo(40, 2));
  it("März 0, Juli 20, September 20 ; Σ mois = Jahr", () => {
    expect(kosten("monat", "2026-03-15")).toBeCloseTo(0, 2);
    expect(kosten("monat", "2026-07-15")).toBeCloseTo(20, 2);
    expect(kosten("monat", "2026-09-15")).toBeCloseTo(20, 2);
    let s = 0; for (let m = 1; m <= 12; m++) s += kosten("monat", `2026-${String(m).padStart(2, "0")}-15`);
    expect(s).toBeCloseTo(kosten("jahr", "2026-06-15"), 2);
  });
  it("Quartal III = 40 €, Quartal I = 0, Oktober (après guelltigBis) = 0", () => {
    expect(kosten("monat", "2026-10-15")).toBeCloseTo(0, 2);
    expect(kosten("quartal", "2026-08-15")).toBeCloseTo(40, 2);
    expect(kosten("quartal", "2026-02-15")).toBeCloseTo(0, 2);
  });
});

import { kostenInventar } from "../logic.js";
describe("ST-06b — l'Inventar compte le même euro que le moteur (taux entamé)", () => {
  it("Jahr : moteur 40 €, Inventar 40 €", () => {
    const res = rentabilitaetJeBaustelle({ einsaetze, lohnBy: {}, erloes: {}, fuelBy: {}, kostenPositionen: pos, periode: "jahr", ankerIso: "2026-06-15" });
    const inv = kostenInventar({ kostenPositionen: pos, periode: "jahr", ankerIso: "2026-06-15", satzBasis: res.basis });
    expect(inv.reduce((s, z) => s + z.summe, 0)).toBeCloseTo(40, 2);
  });
});
