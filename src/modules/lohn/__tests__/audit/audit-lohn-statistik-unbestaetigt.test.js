// AUDIT (export-cloture-retenues) — Statistik : le coût Lohn par Baustelle
// doit être la somme de la paie (règle « somme des coûts par Baustelle =
// somme des paies », lohn/logic.js#lohnkostenJeBaustelle). Or la Statistik
// (statistik/components/StatistikBereich.jsx -> lib/geld.js#buildGeld ->
// statistik/logic.js#baustellenBasis) prend `geld.all` + `lohnVoll` : elle
// ignore la Bestätigung (`nurBestaetigt`, défaut true) que la paie applique
// par `zaehltMit(e, K, statusMap)`. Une Schicht NON bestätigt (« rien ne se
// calcule à son nom », Wortlaut 18.07) est donc 0 € dans la paie et
// 100 % dans la Lohnkosten du chantier.
// ROUGE tant que le défaut existe.
import { describe, it, expect } from "vitest";
import { lohnVoll, statusWirkung } from "../../../../lib/lohn.js";
import { berechneLohnMonat, lohnkostenJeBaustelle } from "../../logic.js";
import { baustellenBasis } from "../../../statistik/logic.js";

const NAME = "P-AUDIT-STAT";
const SD = { mitarbeiter: [{ id: "a1", name: NAME, vertrag: "vollzeit_168" }], loehne: { a1: { std: 20 } },
  zuschlaege: { feiertage: [], regeln: [] } };
const schicht = (id, tag) => {
  const d = new Date(2026, 8, tag);   // septembre 2026, avant les Stichtage D2/LN
  return { id, name: NAME, date: d, monday: d, tag: 0, funktion: "100 SI", von: "07:00", bis: "15:00",
    net: 450, uhrzeit: "07:00-15:00", baustelle: "B-AUDIT", status: "", wirk: statusWirkung("") };
};
const E = [schicht("s1", 8), schicht("s2", 9)];
// s1 bestätigt (vert), s2 PAS bestätigt (rouge)
const STATUS = new Map([["s1", { st: "bestaetigt" }], ["s2", { st: "offen" }]]);

describe("AUDIT · Statistik-Lohnkosten = Paie (Schicht non bestätigt)", () => {
  it("la paie ne compte que la Schicht bestätigt", () => {
    const res = berechneLohnMonat({ einsaetze: E, sd: SD, konfig: {}, monat: "2026-09", statusMap: STATUS });
    expect(res.summe.brutto).toBe(150);   // 7,5 h × 20 €
    const proj = lohnkostenJeBaustelle({ einsaetze: E, sd: SD, konfig: {}, vonMonat: "2026-09", bisMonat: "2026-09", statusMap: STATUS });
    expect(proj.summe.gesamt).toBe(150);
  });

  it("la Statistik (chemin buildGeld -> baustellenBasis) doit lire le même chiffre", () => {
    // ce que fait buildGeld l.488 pour CHAQUE Einsatz de `all`
    const lohnBy = {}, lohnTeile = {};
    for (const e of E) { const L = lohnVoll(SD, e, e.date, null); lohnBy[e.id] = L.total;
      lohnTeile[e.id] = { grund: L.grund, zu: (L.zu.list || []).map((z) => ({ lohnart: z.lohnart, name: z.name, eur: z.eur })), vma: 0 }; }
    const bs = baustellenBasis({ einsaetze: E, lohnBy, lohnTeile, periode: "monat", ankerIso: "2026-09-15" });
    const lohnEur = bs.get("B-AUDIT").lohnCt / 100;
    expect(lohnEur).toBe(150);   // ROUGE : 300 — la Schicht non bestätigt est comptée au chantier
  });
});
