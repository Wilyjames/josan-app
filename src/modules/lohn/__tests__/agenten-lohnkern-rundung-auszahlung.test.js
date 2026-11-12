// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  AGENT LOHNKERN · 02.09.2026 — L'ARRONDI « EURO » ROMPT LA SOUSTRACTION.
//
//  CE QUI L'A FAIT NAÎTRE. `LOHN_KONFIG_DEF.rundung` (`logic.js:49`) offre
//  trois régimes — `'none' | 'cent' | 'euro'` — et le régime `euro` arrondit
//  le Brutto de CHAQUE Mitarbeiter à l'euro entier (`logic.js:67` :
//  `Math.round(+eur || 0)`), puis arrondit SÉPARÉMENT la somme du mois
//  (`logic.js:319` : `summe.bruttoGerundet = rundeBetrag(summe.brutto, …)`).
//
//  Deux arrondis pour un seul fait — précisément ce que le n°230 avait fermé
//  du côté des Lohnarten. Deux conséquences se mesurent :
//
//   1. `mitAbzuegen` (`logic.js:534-543`) calcule l'`auszahlung` des LIGNES
//      sur `bruttoGerundet` et celle de la SOMME sur le `bruttoGerundet` de la
//      somme. Le total à virer n'est donc plus la somme des virements.
//   2. `csvMonat` (`logic.js:582-583`) écrit la colonne `Brutto` avec
//      `rund2(A.brutto)` — le montant NON arrondi — à côté d'une colonne
//      `Auszahlung` arrondie. Sur la même ligne du fichier remis au
//      Steuerberater : Brutto − Abzuege ≠ Auszahlung.
//
//  CE QUI EST MESURÉ. Deux Mitarbeiter à 100,50 € de Brutto chacun, régime
//  `euro`, aucune retenue. Les colonnes du CSV et les champs de `summe`, tels
//  que les fonctions les rendent. Aucune valeur n'est supposée.
// ============================================================
import { describe, it, expect } from "vitest";
import { berechneLohnMonat, mitAbzuegen, csvMonat } from "../logic.js";
import { namensSchluessel } from "../../../lib/format.js";

const MONAT = "2026-08";

/** Deux hommes, 10,00 €/h, 10,05 h d'Urlaub payées : 100,50 € chacun. */
const SD = {
  mitarbeiter: [
    { id: "ma-1", name: "Anna Berger", personalnr: "P-1", steuerklasse: 1, vertrag: "vollzeit_168" },
    { id: "ma-2", name: "Bodo Clemens", personalnr: "P-2", steuerklasse: 1, vertrag: "vollzeit_168" },
  ],
  loehne: { "ma-1": { std: 10 }, "ma-2": { std: 10 } },
};

const KATS = new Map([
  [namensSchluessel("Anna Berger"), [{ kuerzel: "Urlaub", stunden: 10.05, datum: "2026-08-03" }]],
  [namensSchluessel("Bodo Clemens"), [{ kuerzel: "Urlaub", stunden: 10.05, datum: "2026-08-03" }]],
]);

const monat = (rundung) => berechneLohnMonat({
  einsaetze: [], sd: SD, konfig: { rundung }, monat: MONAT, kategorienJeMa: KATS,
});

/** Les colonnes d'une ligne du CSV du mois, par leur nom d'en-tête. */
const csvZeile = (csv, i) => {
  const zeilen = csv.trim().split(/\r?\n/);
  const kopf = zeilen[0].split(";");
  const felder = zeilen[i].split(";");
  const o = {};
  kopf.forEach((k, j) => { o[k] = felder[j]; });
  return o;
};

describe("LOHNKERN · l'arrondi à l'euro et le montant à virer", () => {
  it("le socle du scénario tient : deux Brutto de 100,50 €, arrondis à 101 €", () => {
    const res = monat("euro");
    expect(res.rows.map((r) => r.brutto)).toEqual([100.5, 100.5]);
    expect(res.rows.map((r) => r.bruttoGerundet)).toEqual([101, 101]);
    expect(res.summe.brutto).toBeCloseTo(201, 2);
  });

  // DÉFAUT — le total à virer n'est pas la somme des virements.
  it("régime euro : la somme des Auszahlungen égale l'Auszahlung de la somme", () => {
    const mit = mitAbzuegen(monat("euro"), new Map());
    const addition = mit.rows.reduce((s, A) => s + A.auszahlung, 0);
    expect(mit.rows.map((r) => r.auszahlung)).toEqual([101, 101]);
    // Mesure : addition = 202,00 € ; `summe.auszahlung` = 201,00 €. Un euro
    // qu'aucune ligne ne porte, sur la ligne « Summe » du même tableau.
    expect(mit.summe.auszahlung).toBeCloseTo(addition, 2);
  });

  // DÉFAUT — la soustraction ne se vérifie pas sur la ligne du fichier.
  // 02.09.2026 — RÈGLE RETENUE PAR LE PROPRIÉTAIRE (Q49) : arrondir l'Auszahlung
  // seulement ; Brutto et Abzüge restent au centime ; la ligne s'additionne.
  // La différence de l'arrondi n'est plus muette : elle a sa colonne.
  it("régime euro : sur chaque ligne du CSV, Brutto − Abzuege + Rundung = Auszahlung", () => {
    const csv = csvMonat(mitAbzuegen(monat("euro"), new Map()), SD, null);
    const z = csvZeile(csv, 1);
    expect(z.Abzuege).toBe("0,00");
    expect(z.Brutto).toBe("100,50");
    expect(z.Auszahlung).toBe("101,00");
    expect(z.Rundung).toBe("0,50");
    expect(+z.Auszahlung.replace(",", ".")).toBeCloseTo(+z.Brutto.replace(",", ".") - +z.Abzuege.replace(",", ".") + +z.Rundung.replace(",", "."), 2);
  });

  // SAIN — sans arrondi, la soustraction et la somme tiennent.
  it("SAIN · régime none : la somme des Auszahlungen égale l'Auszahlung de la somme", () => {
    const mit = mitAbzuegen(monat("none"), new Map());
    const addition = mit.rows.reduce((s, A) => s + A.auszahlung, 0);
    expect(mit.summe.auszahlung).toBeCloseTo(addition, 2);
    const z = csvZeile(csvMonat(mit, SD, null), 1);
    expect(+z.Auszahlung.replace(",", ".")).toBeCloseTo(+z.Brutto.replace(",", ".") - +z.Abzuege.replace(",", "."), 2);
  });

  // SAIN — une retenue plus grande que le mois donne un négatif, et se voit.
  it("SAIN · une retenue supérieure au Brutto donne une Auszahlung négative, pas un zéro", () => {
    const mit = mitAbzuegen(monat("none"), new Map([["anna berger", 500]]));
    const anna = mit.rows.find((r) => r.abzuege === 500);
    expect(anna).toBeTruthy();
    expect(anna.auszahlung).toBeCloseTo(-399.5, 2);
  });
});
