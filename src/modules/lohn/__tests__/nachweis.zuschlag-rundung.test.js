// ============================================================
//  Test final 11.08 · DÉFAUT n°65 — LE MOTEUR ÉTAIT COMMUN, LE RÉSULTAT NON.
//
//  `zuschlagStunden` porte, mot pour mot, l'intention inverse du bug :
//
//      « on réutilise le MÊME moteur de fenêtres que la paie
//        (zuschlaegeFuer), pour que le Nachweis et le Lohn ne racontent
//        jamais deux histoires. »
//
//  Le moteur ÉTAIT commun. Mais la fonction rendait `R2(out.nz)` — les heures
//  arrondies à deux décimales — et l'argent se calculait ENSUITE sur cet
//  arrondi (`zuschlagBasis += z.nz * satz`). Le Lohn-Monat, lui, part des
//  minutes exactes et n'arrondit qu'à la fin.
//
//  Mesuré à l'écran le 11.08 sur FINALTEST-MA-01, So 09.08, 18:00-02:00 :
//
//      poste   Lohn-Monat   Nachweis   écart
//      SZ        50,63 €     50,67 €   +0,04 €
//      NZ        12,66 €     12,65 €   −0,01 €
//
//  Le Nachweis est le document REMIS au Mitarbeiter, le Lohn-Monat est ce qui
//  est PAYÉ. Deux papiers pour une seule Schicht, irréconciliables — et
//  l'écart grandit avec chaque Schicht majorée du mois.
//
//  La leçon, la même que n°61 : *l'arrondi appartient à l'affichage, jamais à
//  la donnée qui sert à calculer.*
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, zuschlaegeFuer } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";

// Dimanche 09.08.2026 — la semaine commence le lundi 03.08.
const MONTAG = new Date("2026-08-03T00:00:00.000Z").toISOString();

const sd = normSd({
  mitarbeiter: [{ id: "m1", name: "FINALTEST-MA-01", vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 18 } },
  // La configuration RÉELLE lue en production : nuit 23:00, pas le 22:00
  // livré en dur dans ZUSCHLAG_DEF.
  zuschlaege: {
    regeln: [
      { id: "z-nacht", name: "Nachtzuschlag", proz: 25, typ: "nacht", von: "23:00", bis: "06:00", tage: [], aktiv: true },
      { id: "z-so", name: "Sonntagszuschlag", proz: 50, typ: "tag", von: "", bis: "", tage: [6], aktiv: true },
    ],
    feiertage: [],
  },
});

/** So 09.08 · 18:00-02:00 · 480 min brutto − 30 pause = 450 net. */
const sonntag = {
  name: "FINALTEST-MA-01", monday: MONTAG, tag: 6, funktion: "100 SI",
  von: "18:00", bis: "02:00", net: 450, baustelle: "FINALTEST-BAU-006",
  wirk: statusWirkung(""), uhrzeit: "18:00-02:00",
};

const nw = () => nachweisMonat({ monat: "2026-08", name: "FINALTEST-MA-01", sd, einsaetze: [sonntag] });

describe("n°65 · le Nachweis et le Lohn comptent le même argent", () => {
  it("① les heures majorées restent EXACTES dans la donnée — pas arrondies", () => {
    const z = nw().zeilen[0];
    // 360 min brutto de dimanche × ratio 450/480 = 337,5 min = 5,625 h.
    expect(z.sz).toBeCloseTo(5.625, 6);
    // 180 min brutto entre 23:00 et 02:00 × 0,9375 = 168,75 min = 2,8125 h.
    expect(z.nz).toBeCloseTo(2.8125, 6);
  });

  it("② …et ce ne sont PAS les valeurs arrondies — le défaut, reproduit", () => {
    const z = nw().zeilen[0];
    expect(z.sz, "5,63 était la valeur fautive").not.toBe(5.63);
    expect(z.nz, "2,81 était la valeur fautive").not.toBe(2.81);
  });

  it("③ SZ vaut 50,63 € — le montant de la paie, pas 50,67 €", () => {
    expect(nw().lohnkosten.zuschlaege.sz.summe).toBe(50.63);
  });

  it("④ NZ vaut 12,66 € — le montant de la paie, pas 12,65 €", () => {
    expect(nw().lohnkosten.zuschlaege.nz.summe).toBe(12.66);
  });

  it("⑤ le Nachweis et `zuschlaegeFuer` (la paie) donnent le MÊME montant, poste par poste", () => {
    const paie = zuschlaegeFuer(sd, { ...sonntag, net: 450 }, "2026-08-09", 18);
    const par = (nom) => (paie.list.find((r) => r.name === nom) || {}).eur;
    const n = nw().lohnkosten.zuschlaege;
    const c2 = (x) => Math.round(x * 100) / 100;
    expect(c2(par("Sonntagszuschlag"))).toBe(n.sz.summe);
    expect(c2(par("Nachtzuschlag"))).toBe(n.nz.summe);
  });

  // ⚠ ON NE COMPARE PAS LA SOMME DES POSTES ARRONDIS. `50,63 + 12,66 = 63,29`
  // alors que la vérité vaut `50,625 + 12,65625 = 63,28125` → **63,28 €**.
  // C'est l'erreur que j'ai commise DEUX FOIS le 11.08 — dans le SOLL écrit à
  // la main, puis dans ce test. Un total ne s'additionne qu'à partir des
  // valeurs exactes ; on n'arrondit qu'une seule fois, tout à la fin.
  it("⑤ bis · le total du mois s'arrondit UNE fois, sur les valeurs exactes", () => {
    const paie = zuschlaegeFuer(sd, { ...sonntag, net: 450 }, "2026-08-09", 18);
    expect(Math.round(paie.sum * 100) / 100).toBe(63.28);
    const n = nw().lohnkosten.zuschlaege;
    expect(n.sz.summe + n.nz.summe, "somme de deux arrondis — le piège").toBeCloseTo(63.29, 6);
  });

  it("⑥ l'ÉCRAN garde deux décimales — la donnée est exacte, l'affichage arrondi", () => {
    const z = nw().zeilen[0];
    // `fh()` de NachweisTab : Math.round(h*100)/100, ce que le gabarit fait aussi.
    const fh = (h) => Math.round(h * 100) / 100;
    expect(fh(z.sz)).toBe(5.63);
    expect(fh(z.nz)).toBe(2.81);
  });

  it("⑦ le gabarit PDF n'écrit jamais 5,625 dans la colonne SZ", () => {
    const v = nachweisVorlageDaten(nw());
    const ligne = v.tabelle.zeilen[0];
    // colonnes : Tag · Datum · als · von · bis · Pause · Std. · ÜZ · NZ · SZ · FZ · …
    expect(ligne[8], "NZ").toBe(2.81);
    expect(ligne[9], "SZ").toBe(5.63);
  });

  it("⑧ le total des heures majorées du mois reste lisible (2 décimales)", () => {
    const n = nw().lohnkosten.zuschlaege;
    expect(n.sz.stunden).toBe(5.63);
    expect(n.nz.stunden).toBe(2.81);
  });
});
