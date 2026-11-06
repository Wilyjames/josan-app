// AUDIT-STATISTIK ST-06 (ROUGE sur a1f95e4a4) — invariant Σ des 12 mois = Jahr.
// Coupable isolé : S1, Satz 12,50 €/Einsatztag « einmalig » (datum 01.01) : Jahr = 24 jours, mois = seuls les 3 jours de janvier.
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle, expandRecurring, kostenHorizont } from "../logic.js";

const W = { zaehlt: true, lohn: true, zuschl: true, fuel: true };
const einsaetze = [];
let n = 0;
for (const [m, b] of [[1, "Nord"], [2, "Nord"], [3, "Süd"], [5, "Nord"], [6, "Süd"], [8, "Süd"], [10, "Nord"], [11, "Süd"]])
  for (const d of [3, 4, 17]) einsaetze.push({ id: String(++n), baustelle: b, date: new Date(2026, m - 1, d, 8), wirk: W, net: 480, wi: m, tag: d, name: "MA" + (n % 3) });
const lohnBy = Object.fromEntries(einsaetze.map((e) => [e.id, 123.456]));
const erloes = Object.fromEntries(einsaetze.map((e) => [e.id, 400.333]));
const pos = [
  { id: "E1", kategorie: "frei", betrag: 1000, datum: "2026-03-10", baustelle: "Nord" },
  { id: "M1", kategorie: "leasing", betrag: 450, datum: "2026-01-31", rhythmus: "monatlich" },
  { id: "Q1", kategorie: "steuern", betrag: 900, datum: "2026-02-15", rhythmus: "quartalsweise" },
  { id: "S1", kategorie: "verpflegung", satzModus: "satz", satz: 12.5, einheit: "einsatztag", datum: "2026-01-01" },
  { id: "Z1", kategorie: "frei", betrag: 3650, datum: "2026-04-01", von: "2026-04-01", bis: "2026-09-30" },
  { id: "U1", kategorie: "ausbildung", betrag: 777, datum: "2026-07-07", wirkung: "pauschal_umsatz" },
  { id: "G1", kategorie: "frei", betrag: 333.33, datum: "2026-12-12", wirkung: "nicht_umlegen" },
];
const total = (periode, anker) => {
  const r = rentabilitaetJeBaustelle({ einsaetze, lohnBy, erloes, fuelBy: {},
    kostenPositionen: expandRecurring(pos, { bis: kostenHorizont(periode, anker) }), periode, ankerIso: anker });
  const p = r.pauschal;
  return Math.round((r.summe.kosten + p.nichtUmgelegt + p.nichtZugeordnet + (p.gesamt - p.verteilt)) * 100) / 100;
};
describe("ST-06 — Σ mois = Jahr", () => {
  it("coûts totaux", () => {
    const mois = [];
    for (let m = 1; m <= 12; m++) mois.push(total("monat", `2026-${String(m).padStart(2, "0")}-15`));
    const s = Math.round(mois.reduce((a, x) => a + x, 0) * 100) / 100;
    expect({ s, mois }).toEqual({ s: total("jahr", "2026-06-15"), mois });
  });
});
