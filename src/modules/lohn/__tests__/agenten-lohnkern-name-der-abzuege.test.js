// ============================================================
//  AGENT LOHNKERN · 02.09.2026 — LE NOM QUI PORTE L'ARGENT.
//
//  CE QUI L'A FAIT NAÎTRE. Le n°321 a posé une loi : la clé d'un homme
//  passe par UNE seule autorité, `format.js#namensSchluessel` — parce que
//  la cellule du plan et la fiche des Stammdaten sont deux saisies. La loi
//  a été appliquée aux DEUX portes de la carte du Lohn-Monat
//  (`logic.js:247` et `logic.js:276`). Elle ne l'a pas été à la porte qui
//  vient APRÈS, celle qui retire l'argent : `mitAbzuegen` (`logic.js:536`)
//  demande la retenue avec `map.get(A.name)` — une égalité de chaîne NUE.
//
//  Et le nom qu'elle interroge n'est pas toujours celui d'un homme. À
//  `logic.js:277`, la seconde porte écrit `map[k] = neuA(name)` où `name`
//  est la CLÉ reçue de l'écran (`LohnBereich.jsx:190` :
//  `map.set(namensSchluessel(ma.name), kats)`), c'est-à-dire une chaîne
//  déjà passée en minuscules. Le Mitarbeiter qui n'a AUCUN Einsatz du mois
//  mais des heures payées — le cas que le commentaire du n°224 promet de
//  servir, `logic.js:222` — reçoit donc sa ligne sous « max mustermann ».
//
//  CE QUI EST MESURÉ. Deux faits, jamais supposés : le nom écrit sur la
//  ligne de paie, et l'euro retenu sur cette ligne. Rien d'autre.
// ============================================================
import { describe, it, expect } from "vitest";
import { berechneLohnMonat, abzuegeJeMitarbeiter, mitAbzuegen, csvMonat } from "../logic.js";
import { namensSchluessel } from "../../../lib/format.js";

const MONAT = "2026-08";

/** Un homme, un taux. Rien de plus : le défaut ne demande pas de décor. */
const SD = {
  mitarbeiter: [{ id: "ma-1", name: "Max Mustermann", personalnr: "P-4711",
    steuerklasse: 1, vertrag: "vollzeit_168" }],
  loehne: { "ma-1": { std: 20 } },
};

/** Août : pas une Schicht, huit heures d'Urlaub payées. La carte est
 *  construite EXACTEMENT comme l'écran la construit (LohnBereich.jsx:190). */
const KAT_JE_MA = new Map([
  [namensSchluessel("Max Mustermann"), [{ kuerzel: "Urlaub", stunden: 8, datum: "2026-08-03" }]],
]);

const monat = () => berechneLohnMonat({
  einsaetze: [], sd: SD, konfig: {}, monat: MONAT, kategorienJeMa: KAT_JE_MA,
});

describe("LOHNKERN · le nom qui porte l'argent", () => {
  it("le socle du scénario tient : 8 h d'Urlaub à 20,00 € font 160,00 € de Brutto", () => {
    const res = monat();
    expect(res.rows).toHaveLength(1);
    expect(res.rows[0].katStunden).toBe(8);
    expect(res.rows[0].brutto).toBeCloseTo(160, 2);
  });

  // DÉFAUT — la ligne de paie porte la clé, pas le nom.
  it.fails("la ligne du mois sans Einsatz porte le NOM du Mitarbeiter, pas sa clé en minuscules", () => {
    const res = monat();
    // Mesure : `res.rows[0].name` vaut « max mustermann ».
    expect(res.rows[0].name).toBe("Max Mustermann");
  });

  // DÉFAUT — le même nom voyage jusqu'au fichier du Steuerberater.
  it.fails("le CSV du mois remis au Steuerberater écrit le nom tel qu'il est aux Stammdaten", () => {
    const csv = csvMonat(mitAbzuegen(monat(), new Map()), SD, null);
    // Mesure : la ligne commence par « "max mustermann" ».
    expect(csv).toContain('"Max Mustermann"');
  });

  // DÉFAUT — l'argent retenu n'atteint pas cette ligne.
  it.fails("le Vorschuss coupé en août est retiré de la ligne de l'homme qui n'a que de l'Urlaub", () => {
    const jeMa = abzuegeJeMitarbeiter({
      antraege: [{ typ: "vorschuss", name: "Max Mustermann", status: "abgezogen",
        abzugMonat: "2026-08-15", betrag: 150 }],
      monat: MONAT,
    });
    expect(jeMa.get("Max Mustermann")).toBe(150); // la source, elle, a bien vu la coupe
    const mit = mitAbzuegen(monat(), jeMa);
    // Mesure : `abzuege` = 0 et `auszahlung` = 160,00 € — les 150 € sont versés deux fois.
    expect(mit.rows[0].abzuege).toBe(150);
    expect(mit.rows[0].auszahlung).toBeCloseTo(10, 2);
  });

  // DÉFAUT — `mitAbzuegen` compare deux chaînes nues, sans l'autorité du n°321.
  it.fails("une avance saisie en majuscules est retenue sur la ligne du même homme", () => {
    const res = {
      monat: MONAT,
      rows: [{ name: "Max Mustermann", count: 1, netMin: 480, grund: 1000,
        zuschlagSum: 0, brutto: 1000, bruttoGerundet: 1000, zuschlaege: {}, katJe: {} }],
      summe: { count: 1, netMin: 480, grund: 1000, zuschlagSum: 0, brutto: 1000,
        bruttoGerundet: 1000, mitarbeiter: 1 },
      rundung: "none",
    };
    const jeMa = abzuegeJeMitarbeiter({
      antraege: [{ typ: "vorschuss", name: "MAX MUSTERMANN", status: "abgezogen",
        abzugMonat: "2026-08-10", betrag: 150 }],
      monat: MONAT,
    });
    // Mesure : `map.get("Max Mustermann")` est `undefined` — abzuege 0, auszahlung 1000.
    expect(mitAbzuegen(res, jeMa).rows[0].abzuege).toBe(150);
  });

  // SAIN — le rejeu ne double pas la retenue.
  it("SAIN · appliquer les retenues deux fois donne le même euro (rejeu, double-clic)", () => {
    const res = {
      monat: MONAT,
      rows: [{ name: "Max Mustermann", brutto: 1000, bruttoGerundet: 1000 }],
      summe: { brutto: 1000, bruttoGerundet: 1000 },
      rundung: "none",
    };
    const jeMa = new Map([["Max Mustermann", 150]]);
    const eins = mitAbzuegen(res, jeMa);
    const zwei = mitAbzuegen(eins, jeMa);
    expect(zwei.rows[0].abzuege).toBe(150);
    expect(zwei.rows[0].auszahlung).toBe(850);
    expect(zwei.summe.auszahlung).toBe(850);
  });

  // SAIN — une avance coupée en septembre ne touche pas la paie d'août.
  it("SAIN · une coupe d'un AUTRE mois n'entre pas dans le mois demandé", () => {
    const jeMa = abzuegeJeMitarbeiter({
      antraege: [{ typ: "vorschuss", name: "Max Mustermann", status: "abgezogen",
        abzugMonat: "2026-09-01", betrag: 999 }],
      monat: MONAT,
    });
    expect(jeMa.size).toBe(0);
  });
});
