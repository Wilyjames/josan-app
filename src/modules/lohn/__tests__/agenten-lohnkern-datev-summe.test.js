// ============================================================
//  AGENT LOHNKERN · 02.09.2026 — UNE HEURE PAYÉE SANS LOHNART.
//
//  CE QUI L'A FAIT NAÎTRE. Le dossier R01 (A2) pose l'étalon : « la somme
//  des Lohnarten DATEV egale le brutto au centime » — c'est la doctrine
//  fermée par le n°230. Le n°224 a donné une Lohnart STABLE à chaque
//  catégorie payée : `logic.js:597` — `KATEGORIE_LOHNART = { up: 1001,
//  krank: 1002, urlaub: 1003, feiertag: 1004 }`.
//
//  Le catalogue des catégories de temps en porte CINQ payées, pas quatre :
//  `lib/funktionen.js:66` — `{ id: "buero", kuerzel: "Büro", bezahlt: true }`
//  (posée par le n°71 : « les heures BÜRO validées remontent dans le
//  Nachweis — payées au Grundlohn NU »). `kategorienLohn` la paie donc, et
//  `berechneLohnMonat` l'ajoute au Brutto (`logic.js:281` : `A.brutto +=
//  kl.betrag`). Mais `datevZeilen` refuse d'écrire toute catégorie absente
//  de la table (`logic.js:617` : `if (!KATEGORIE_LOHNART[id] || …) continue;`).
//
//  L'euro entre dans le Brutto par une porte et sort du DATEV par aucune.
//
//  CE QUI EST MESURÉ. La somme des `betrag` rendus par `datevZeilen`,
//  comparée au `brutto` de la même ligne du même mois. Deux nombres du même
//  objet, rien d'interprété.
// ============================================================
import { describe, it, expect } from "vitest";
import { berechneLohnMonat, datevZeilen, csvDatev } from "../logic.js";
import { namensSchluessel } from "../../../lib/format.js";

const MONAT = "2026-08";

const SD = {
  mitarbeiter: [{ id: "ma-1", name: "Max Mustermann", personalnr: "P-4711",
    steuerklasse: 1, vertrag: "vollzeit_168" }],
  loehne: { "ma-1": { std: 20 } },
};

const mitKategorie = (kuerzel, stunden) => berechneLohnMonat({
  einsaetze: [], sd: SD, konfig: {}, monat: MONAT,
  kategorienJeMa: new Map([[namensSchluessel("Max Mustermann"),
    [{ kuerzel, stunden, datum: "2026-08-03" }]]]),
});

const summeDerLohnarten = (res) =>
  Math.round(datevZeilen(res, SD).reduce((s, z) => s + z.betrag, 0) * 100) / 100;

describe("LOHNKERN · la somme des Lohnarten et le Brutto", () => {
  // SAIN — les quatre catégories de la table tiennent l'étalon du n°230.
  it.each(["UP", "Krank", "Urlaub", "Feiertag"])(
    "SAIN · %s : la somme des Lohnarten DATEV égale le Brutto au centime",
    (kuerzel) => {
      const res = mitKategorie(kuerzel, 8);
      expect(res.rows[0].brutto).toBeCloseTo(160, 2);
      expect(summeDerLohnarten(res)).toBeCloseTo(res.rows[0].brutto, 2);
    }
  );

  // DÉFAUT — la cinquième catégorie payée n'a pas de Lohnart.
  it.fails("Büro : la somme des Lohnarten DATEV égale le Brutto au centime", () => {
    const res = mitKategorie("Büro", 8);
    // Le Brutto, lui, a bien encaissé les 160,00 € (le mesurer d'abord).
    expect(res.rows[0].katBetrag).toBeCloseTo(160, 2);
    expect(res.rows[0].brutto).toBeCloseTo(160, 2);
    // Mesure : la somme des Lohnarten vaut 0,00 € — 160,00 € d'écart.
    expect(summeDerLohnarten(res)).toBeCloseTo(res.rows[0].brutto, 2);
  });

  // DÉFAUT — le fichier remis au Steuerberater ne nomme pas ces heures.
  it.fails("le CSV DATEV porte une ligne pour les heures Büro payées", () => {
    const csv = csvDatev(mitKategorie("Büro", 8), SD, null);
    // Mesure : le fichier ne contient QUE la ligne « Grundlohn » à 0,00 €.
    expect(csv).toContain("Büro");
  });

  // DÉFAUT (RÈGLE) — le contrat écrit en clair éteint la paie du Krank sans un mot.
  it.fails("un Vertragsart stocké sous son LIBELLÉ paie le Krank comme sous son id", () => {
    const sdLabel = {
      mitarbeiter: [{ id: "ma-1", name: "Max Mustermann", personalnr: "P-4711",
        steuerklasse: 1, vertrag: "Vollzeit 168 h" }], // le LIBELLÉ du catalogue
      loehne: { "ma-1": { std: 20 } },
    };
    const res = berechneLohnMonat({
      einsaetze: [], sd: sdLabel, konfig: {}, monat: MONAT,
      kategorienJeMa: new Map([[namensSchluessel("Max Mustermann"),
        [{ kuerzel: "Krank", stunden: 8, datum: "2026-08-03" }]]]),
    });
    // `vertrag.js:38` — `istVollzeit = String(ma.vertrag).startsWith("vollzeit")`,
    // sensible à la casse et attendant l'ID. Un libellé, une majuscule, une
    // valeur d'import : le Krank n'est plus payé, la ligne sort à 0,00 €, et
    // AUCUN message ne le dit. Mesure : katBetrag = 0 au lieu de 160,00 €.
    expect(res.rows[0].katBetrag).toBeCloseTo(160, 2);
  });

  // DÉFAUT — et il écrit tout de même une ligne de bruit à 0,00 €.
  it.fails("un mois sans Einsatz n'écrit pas de ligne Grundlohn à 0,00 €", () => {
    const zeilen = datevZeilen(mitKategorie("Urlaub", 8), SD);
    // La règle que le n°224 s'applique à lui-même (`logic.js:615`) : « Pas de
    // ligne à 0 € — un fichier relu ne porte pas de bruit ». La ligne 1000 en
    // écrit une quand même. Mesure : lohnart 1000, stunden 0.00, betrag 0.00.
    expect(zeilen.filter((z) => z.betrag === 0)).toHaveLength(0);
  });
});
