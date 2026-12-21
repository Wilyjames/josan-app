// D6 (17.11.2026) · Verlauf « Jahr » : l'argent de la rangée de l'année = la somme des Lohn-Monate payés
// (chaque mois arrondit ses propres lignes). Clé lohn:verlauf_jahr_monatssumme_1117 — AUS = un seul arrondi sur l'année.
// MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { berechneLohnMonat, maVerlauf } from "../../modules/lohn/logic.js";
import { VERLAUF_JAHR_SUMME_SCHALTER, jahrGeldAusMonaten } from "../../modules/lohn/verlaufJahrSumme.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";
import { sdMit, schicht, NAME, MA } from "../../modules/lohn/__tests__/audit/_audit-welt.js";

const sd = sdMit({ loehne: { [MA]: { std: 14.03 } }, vma: { modus: "hinweis" } });
// trois mois identiques à 14,03 €/h : payés mois par mois = 378,22 € ; l'année arrondie d'un bloc = 378,23 €
const tag = [9, 10, 11].map((m) => schicht(new Date(2026, m, 6), "07:00", "15:05"));
const nacht = [9, 10, 11].map((m) => schicht(new Date(2026, m, 13), "21:55", "06:00"));   // avec Zuschläge
const K = { nurBestaetigt: false };
const R = (x) => Math.round(x * 100) / 100;
const MONATE = ["2026-10", "2026-11", "2026-12"];
const sumMonate = (es, f) => R(MONATE.reduce((s, monat) => s + f(berechneLohnMonat({ einsaetze: es, sd, konfig: K, monat }).rows[0]), 0));
const jahr = (es) => maVerlauf({ einsaetze: es, sd, konfig: K, name: NAME, periode: "jahr" });

afterEach(() => lohnEntscheidSetzen(VERLAUF_JAHR_SUMME_SCHALTER, null));

describe("D6 · Verlauf Jahr = Σ Lohn-Monate", () => {
  it("AUS (défaut) : l'année arrondit d'un bloc — un centime de plus que les trois mois payés", () => {
    expect(sumMonate(tag, (r) => r.brutto)).toBe(378.22);
    expect(jahr(tag).rows[0].brutto).toBe(378.23);
  });
  it("AN : Brutto, Grundlohn et Auszahlung de la rangée 2026 = la somme des trois Lohn-Monate ; la Summe suit", () => {
    lohnEntscheidSetzen(VERLAUF_JAHR_SUMME_SCHALTER, true);
    const j = jahr(tag);
    expect(j.rows).toHaveLength(1);
    expect(j.rows[0].brutto).toBe(378.22);
    expect(j.rows[0].grund).toBe(sumMonate(tag, (r) => r.grund));
    expect(j.rows[0].auszahlung).toBe(378.22);
    expect(R(j.summe.brutto)).toBe(378.22);
  });
  it("AN : avec des Zuschläge, chaque ligne de Zuschlag et leur somme = Σ des mois ; heures et nombre d'Einsätze inchangés", () => {
    const es = [...tag, ...nacht], aus = jahr(es).rows[0];
    lohnEntscheidSetzen(VERLAUF_JAHR_SUMME_SCHALTER, true);
    const an = jahr(es).rows[0];
    expect(Object.keys(an.zuschlaege).length).toBeGreaterThan(0);
    expect(an.brutto).toBe(sumMonate(es, (r) => r.brutto));
    expect(an.zuschlagSum).toBe(sumMonate(es, (r) => r.zuschlagSum));
    expect(an.zuschlagSum).toBe(R(Object.values(an.zuschlaege).reduce((s, z) => s + z.eur, 0)));
    expect({ n: an.n, netMin: an.netMin, einsatzStd: an.einsatzStd, monate: an.monate }).toEqual({ n: aus.n, netMin: aus.netMin, einsatzStd: aus.einsatzStd, monate: aus.monate });
    expect(Object.values(an.zuschlaege).map((z) => z.h)).toEqual(Object.values(aus.zuschlaege).map((z) => z.h));
  });
  it("AN : les vues Monat, Woche et Tag ne bougent pas", () => {
    const vor = ["monat", "woche", "tag"].map((periode) => maVerlauf({ einsaetze: [...tag, ...nacht], sd, konfig: K, name: NAME, periode }));
    lohnEntscheidSetzen(VERLAUF_JAHR_SUMME_SCHALTER, true);
    const nach = ["monat", "woche", "tag"].map((periode) => maVerlauf({ einsaetze: [...tag, ...nacht], sd, konfig: K, name: NAME, periode }));
    expect(nach).toEqual(vor);
  });
  it("une année sans rangée de mois reste telle quelle", () => {
    const groups = { 2026: { key: "2026", grund: 7, brutto: 7, zuschlaege: {} } };
    jahrGeldAusMonaten(groups, [{ key: "2025-12", grund: 1, brutto: 1 }]);
    expect(groups[2026]).toEqual({ key: "2026", grund: 7, brutto: 7, zuschlaege: {} });
  });
});
