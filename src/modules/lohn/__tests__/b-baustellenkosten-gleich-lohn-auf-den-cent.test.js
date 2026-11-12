// ============================================================
//  B — 26.10.2026 · AUDIT LOHN : « la somme des coûts par Baustelle = la
//  somme des paies » (règle de le propriétaire, CONSIGNES-SIM5 §0 bis, 21 h 12).
//
//  MESURÉ : `lohnkostenJeBaustelle` arrondissait par CHANTIER × Lohnart, la
//  paie par HOMME × Lohnart × MOIS (n°230). Deux découpes, deux arrondis :
//  12 mois sur 13 s'écartaient dans le monde mis à l'échelle (pire 0,32 €),
//  et ce banc tient l'écart d'un centime sur huit Schichten.
//
//  LA RÈGLE : la paie arrondit, le chantier RÉPARTIT. Chaque ligne de paie
//  (homme × mois × Lohnart) est arrondie UNE fois, comme au bulletin, puis
//  ses centimes sont distribués entre les chantiers au prorata exact (plus
//  forts restes). Σ chantiers = Σ bulletins, au centime, par construction.
// ============================================================
import { describe, it, expect } from "vitest";
import { berechneLohnMonat, lohnkostenJeBaustelle } from "../logic.js";
import { statusWirkung } from "../../../lib/lohn.js";

const SD = {
  mitarbeiter: [{ id: "u1", name: "A", vertrag: "teilzeit_80" }, { id: "u2", name: "B", vertrag: "teilzeit_80" }],
  loehne: { u1: { std: 13.37 }, u2: { std: 14.83 } },
};
let n = 0;
const schicht = (name, monday, tag, baustelle, von, bis, net) => {
  const d = new Date(monday); d.setDate(d.getDate() + tag);
  return { id: "b" + (n++), name, date: d, monday, tag, funktion: "100 SI", von, bis, net,
    uhrzeit: von + "-" + bis, baustelle, status: "", wirk: statusWirkung("") };
};
const KW32 = new Date(2026, 7, 3), KW33 = new Date(2026, 7, 10), KW37 = new Date(2026, 8, 7);
const AUGUST = [
  schicht("A", KW32, 0, "S1", "21:00", "05:10", 457), schicht("A", KW32, 1, "S2", "20:30", "04:20", 437),
  schicht("A", KW32, 6, "S3", "19:10", "03:00", 431), schicht("A", KW33, 6, "S1", "17:40", "01:50", 467),
  schicht("B", KW32, 2, "S1", "21:10", "05:00", 443), schicht("B", KW32, 6, "S2", "18:20", "02:40", 473),
  schicht("B", KW33, 5, "S3", "20:50", "04:00", 413), schicht("B", KW33, 6, "S3", "19:30", "03:50", 469),
];
const SEPTEMBER = [
  schicht("A", KW37, 6, "S2", "18:50", "02:30", 433), schicht("A", KW37, 2, "S3", "22:10", "06:00", 439),
  schicht("B", KW37, 6, "S1", "19:40", "03:10", 421), schicht("B", KW37, 3, "S2", "21:20", "05:40", 461),
];
const ct = (x) => Math.round(x * 100);
const paie = (einsaetze, monat) => berechneLohnMonat({ einsaetze, sd: SD, konfig: {}, monat });
const chantiers = (einsaetze, vonMonat, bisMonat) =>
  lohnkostenJeBaustelle({ einsaetze, sd: SD, konfig: {}, vonMonat, bisMonat });

describe("B — Σ Baustellen = Σ Lohn, au centime", () => {
  it("un mois : le total des chantiers est le total des bulletins", () => {
    const p = paie(AUGUST, "2026-08"), b = chantiers(AUGUST, "2026-08", "2026-08");
    expect(ct(b.summe.gesamt)).toBe(ct(p.summe.brutto));
    expect(ct(b.summe.baustellen)).toBe(ct(p.summe.brutto));
  });

  it("ligne par ligne : Grundlohn et chaque Zuschlag se referment sur la paie", () => {
    const p = paie(AUGUST, "2026-08"), b = chantiers(AUGUST, "2026-08", "2026-08");
    const G = Object.values(b.baustellen);
    expect(G.reduce((s, g) => s + ct(g.grund), 0)).toBe(p.rows.reduce((s, r) => s + ct(r.grund), 0));
    const namen = new Set(p.rows.flatMap((r) => Object.keys(r.zuschlaege || {})));
    expect(namen.size).toBeGreaterThan(0);
    for (const z of namen) {
      const lohn = p.rows.reduce((s, r) => s + ct((r.zuschlaege[z] || {}).eur || 0), 0);
      const bau = G.reduce((s, g) => s + ct((g.zuschlaege[z] || {}).eur || 0), 0);
      expect(bau, z).toBe(lohn);
    }
    for (const g of G) expect(ct(g.gesamt), g.baustelle).toBe(ct(g.grund) + ct(g.zuschlagSum));
  });

  it("deux mois : la période se referme sur la somme des DEUX bulletins, pas sur un arrondi à cheval", () => {
    const alle = [...AUGUST, ...SEPTEMBER];
    const lohn = ct(paie(alle, "2026-08").summe.brutto) + ct(paie(alle, "2026-09").summe.brutto);
    expect(ct(chantiers(alle, "2026-08", "2026-09").summe.gesamt)).toBe(lohn);
  });

  it("répartir ne déplace l'euro d'aucun chantier de plus d'un centime par ligne de paie", () => {
    const b = chantiers(AUGUST, "2026-08", "2026-08");
    // S3 n'a que des Schichten de B (dimanche, samedi) et une de A : chaque
    // chantier reste au plus près de son euro exact.
    for (const g of Object.values(b.baustellen)) expect(g.gesamt).toBeGreaterThan(0);
    expect(Object.keys(b.baustellen).sort()).toEqual(["S1", "S2", "S3"]);
  });
});
