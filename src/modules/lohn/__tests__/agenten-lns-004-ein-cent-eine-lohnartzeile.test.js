// ============================================================
//  BEFUND LNS-004 — LE STUNDENZETTEL ET LA PORTE DE LA PAIE SE SÉPARAIENT D'UN
//  CENTIME. Banc de non-régression, 05.09.2026.
//
//  CE QUI SE PASSAIT. La paie calcule `(Grundlohn + Zusatz) × heures` PAR
//  EINSATZ, sur les minutes exactes, somme, et arrondit UNE fois — la ligne de
//  Lohnart du mois (n°230, décision 4). Le Nachweis, lui, coupait le calcul en
//  deux et arrondissait CHAQUE morceau : le Grundlohn nu × toutes les heures
//  d'un côté, le Zusatz du code × les heures DÉJÀ ARRONDIES de ce code de
//  l'autre. Deux arrondis pour un fait — exactement ce que le n°230 avait
//  fermé pour les majorations et laissé ouvert pour les lignes de code.
//
//  Mesuré au test allégé VT-LNS (NW02, octobre) : 3.367,54 € imprimés contre
//  3.367,55 € versés. Le cahier §20 exige « Lohn → Nachweis : identique ».
//
//  Le n°65 avait pourtant déjà tranché dans le module même : « L'arrondi n'a
//  rien à faire dans la donnée : il appartient à l'AFFICHAGE … l'argent se
//  calcule une seule fois, sur la vraie durée. » La ligne de code suit enfin.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, geldLinie } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { berechneLohnMonat } from "../logic.js";

const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString(); // lundi 10.08.2026
const NAME = "P-LNS004-CENT";

//  Grundlohn 18,00 €/h, Funktionszusatz +0,80 €/h sur le code 225 : le taux de
//  l'heure vaut donc 18,80 €. La journée 06:45–15:20 fait 485 minutes nettes —
//  8,0833… h, que la colonne du gabarit imprime « 8,08 ».
const SD = normSd({
  mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 18 } },
  funktionsZusaetze: { "225": 0.8 },
});

const EINSAETZE = [{
  name: NAME, monday: MONTAG, tag: 0, funktion: "225 ARB W",
  von: "06:45", bis: "15:20", net: 485, baustelle: "Speyer Bf",
  wirk: statusWirkung(""), uhrzeit: "06:45-15:20",
  date: new Date("2026-08-10T00:00:00.000Z"),
}];
const KONFIG = { nurBestaetigt: false };

const EXAKT = 485 / 60;                    // 8,0833… h — la vraie durée
const PAIE = geldLinie(EXAKT * 18.8);      // 151,97 € — la ligne de Lohnart du mois

describe("LNS-004 · une ligne d'argent, un seul arrondi — le centime revient au document", () => {
  const nw = nachweisMonat({ monat: "2026-08", name: NAME, sd: SD, einsaetze: EINSAETZE });
  const row = berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, konfig: KONFIG,
    monat: "2026-08" }).rows[0];

  it("LA MATIÈRE — les deux documents lisent les mêmes minutes et impriment la même heure", () => {
    expect(nw.zeilen[0].netMin, "485 minutes nettes").toBe(485);
    expect(nw.zeilen[0].std, "8,08 h à la colonne").toBe(8.08);
    expect(nw.zaehler.funktionen["225"], "…et au damier").toBe(8.08);
    expect(row.netMin).toBe(485);
    expect(PAIE).toBe(151.97);
    expect(row.grund, "la ligne de Lohnart de la paie").toBe(PAIE);
  });

  it("LE DÉFAUT, NOMMÉ — deux arrondis pour un fait donnaient 151,96 €", () => {
    // La décomposition d'avant : geldLinie(exact × 18) + geldLinie(8,08 × 0,80).
    const avant = geldLinie(geldLinie(EXAKT * 18) + geldLinie(8.08 * 0.8));
    expect(avant).toBe(151.96);
    expect(avant, "un centime de moins que la paie").not.toBe(PAIE);
  });

  it("RÉPARÉ — le Nachweis dit le Brutto de la paie, au centime", () => {
    expect(nw.lohnkosten.stdUndZulagen).toBe(row.brutto);
    expect(nw.lohnkosten.stdUndZulagen).toBe(151.97);
  });

  it("RÉPARÉ — la ligne du code se calcule sur les MINUTES, plus sur l'heure imprimée", () => {
    expect(nw.lohnkosten.funktionen["225"].stunden, "l'heure IMPRIMÉE ne bouge pas").toBe(8.08);
    expect(nw.lohnkosten.funktionen["225"].zusatz).toBe(0.8);
    expect(nw.lohnkosten.funktionen["225"].summe, "8,0833… × 0,80").toBe(geldLinie(EXAKT * 0.8));
    expect(nw.lohnkosten.funktionen["225"].summe).toBe(6.47);
    expect(geldLinie(8.08 * 0.8), "l'euro de l'heure arrondie, celui d'avant").toBe(6.46);
  });

  it("RÉPARÉ — la ligne Grundlohn porte le RESTE : les lignes du panneau font le total", () => {
    expect(nw.lohnkosten.grundlohn.summe).toBe(geldLinie(PAIE - 6.47));
    expect(geldLinie(nw.lohnkosten.grundlohn.summe + nw.lohnkosten.funktionen["225"].summe))
      .toBe(nw.lohnkosten.stdUndZulagen);
    // Et l'heure imprimée du Grundlohn, elle, reste celle du gabarit.
    expect(nw.lohnkosten.grundlohn.stunden).toBe(8.08);
    expect(nw.lohnkosten.grundlohn.satz).toBe(18);
  });

  it("LA GARDE — vingt journées comme celle-là ne creusent aucun écart", () => {
    // Les quatre semaines pleines d'août 2026 : lundis 03, 10, 17 et 24 —
    // vingt jours ouvrés qui tiennent TOUS dans le mois. Partir du 10 en
    // faisait déborder quatre dans septembre, et le banc mesurait alors seize
    // journées en croyant en compter vingt.
    const zwanzig = Array.from({ length: 20 }, (_, i) => ({
      ...EINSAETZE[0], tag: i % 5,
      monday: new Date(Date.UTC(2026, 7, 3 + 7 * Math.floor(i / 5))).toISOString(),
      date: new Date(Date.UTC(2026, 7, 3 + 7 * Math.floor(i / 5) + (i % 5))),
    }));
    const n = nachweisMonat({ monat: "2026-08", name: NAME, sd: SD, einsaetze: zwanzig });
    const r = berechneLohnMonat({ einsaetze: zwanzig, sd: SD, konfig: KONFIG,
      monat: "2026-08" }).rows[0];
    expect(n.zeilen).toHaveLength(20);
    expect(n.lohnkosten.stdUndZulagen).toBe(r.brutto);
  });
});
