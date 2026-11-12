// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  TEST 45 · DÉFAUT n°225 — LES SURFACES VERLAUF IGNORAIENT LES
//  CATÉGORIES PAYÉES.
//
//  Mesuré en production le 17.08.2026 (T14-MA-B, 2026-08, Std 18,
//  Vollzeit, build 0Ynp7eMY) : le Lohn-Monat — corrigé au n°224 —
//  affiche 1143,00 € ; le Mitarbeiter-Verlauf du MÊME mois affiche
//  135,00 € (les seuls Einsätze), module ET legacy (maWochen). Même
//  famille (ii) que le n°224 : une valeur que CETTE porte-là ne lit pas.
//
//  SOLL — n°63 (« tout doit remonter egalement dans les lohns »),
//  Wortlaut §24 (« Exporter le verlauf du mitarbeiter pour le mois, le
//  jour, ou la semaine … aux norme pour le steueur berater »), invariants
//  MONEY et SINGLE_SOURCE : le moteur est UNIQUE
//  (lib/lohn.js#kategorienLohn), le pont est UNIQUE
//  (nachweis.js#kategorienAusDaten, n°223), et chaque journée rejoint SA
//  période par la MÊME clé que les Einsätze (periodenKey sur k.datum).
//
//  Chiffres attendus DÉRIVÉS des règles (jamais du code sous test) :
//  Std 18 €/h Vollzeit — Einsatz 03.08. 7,5 h = 135,00 € ; Krank genehmigt
//  11.–13.08. = 24 h = 432,00 € ; Urlaub genehmigt 24.–25.08. = 16 h =
//  288,00 €. Mois : 135 + 720 = **855,00 €**.
//
//  ⚠ CHIFFRES RÉVISÉS PAR LE n°272 (19.08, Wortlaut 152). Ce banc comptait
//  aussi le Feiertag 🎌 du 17.08. CHÔMÉ (8 h = 144,00 €), et arrivait à
//  999,00 €. le propriétaire a tranché que le férié ne se paie qu'au travail
//  réellement fait au chantier : ces 144,00 € n'étaient pas dus. Le SUJET du
//  n°225 — « le Verlauf et le Lohn-Monat disent le MÊME Brutto » — est
//  intact et reste prouvé aux mêmes endroits ; seule la somme change, et
//  c'est bien la preuve que les deux portes bougent ENSEMBLE.
// ============================================================
import { describe, it, expect } from "vitest";
import { kategorienVerlauf, kategorienAusDaten } from "../nachweis.js";
import { maVerlauf, csvVerlauf, berechneLohnMonat } from "../logic.js";

const SD = {
  mitarbeiter: [
    { id: "v1", name: "P-T45-VERLAUF", vertrag: "vollzeit_168" },
    { id: "t1", name: "P-T45-TEIL", vertrag: "teilzeit_80" },
  ],
  loehne: { v1: { std: 18 }, t1: { std: 18 } },
  zuschlaege: { feiertage: ["2026-08-17", "2026-08-22"] }, // 22.08 = Samstag
};
// 03.08.2026 (Montag, KW32) · 7,5 h · Erfolgreich → 135,00 €.
const EINSATZ = { id: "e1", name: "P-T45-VERLAUF", status: "Erfolgreich",
  net: 450, date: new Date(2026, 7, 3) };
const ANTRAEGE = [
  { status: "genehmigt", name: "P-T45-VERLAUF", typ: "krank",  von: "2026-08-11", bis: "2026-08-13" },
  { status: "genehmigt", name: "P-T45-VERLAUF", typ: "urlaub", von: "2026-08-24", bis: "2026-08-25" },
];
// Schulung en SEPTEMBRE : le mois doit être DÉCOUVERT, personne ne le nomme.
const SCHULUNGEN = [{ mitarbeiterId: "v1", von: "2026-09-07", bis: "2026-09-08" }];
const QUELLEN = { ma: SD.mitarbeiter[0], antraege: ANTRAEGE, schulungen: SCHULUNGEN,
  feiertage: SD.zuschlaege.feiertage, einsaetze: [EINSATZ] };

describe("n225 UNIT — maVerlauf groupe les catégories par la même clé de période", () => {
  const kats = kategorienVerlauf(QUELLEN);

  it("au MOIS : Einsatz + catégories dans le même groupe, au centime", () => {
    const v = maVerlauf({ einsaetze: [EINSATZ], sd: SD, konfig: {}, name: "P-T45-VERLAUF",
      periode: "monat", kategorien: kats.filter((k) => k.datum.startsWith("2026-08")) });
    expect(v.rows).toHaveLength(1);
    expect(v.rows[0]).toMatchObject({ key: "2026-08", n: 1, grund: 135,
      katStunden: 40, katBetrag: 720, brutto: 855 });
    expect(v.summe.katBetrag).toBe(720);
    expect(v.summe.brutto).toBe(855);
  });

  it("à la SEMAINE : chaque journée rejoint SA semaine (periodenKey sur k.datum)", () => {
    const v = maVerlauf({ einsaetze: [EINSATZ], sd: SD, konfig: {}, name: "P-T45-VERLAUF",
      periode: "woche", kategorien: kats.filter((k) => k.datum.startsWith("2026-08")) });
    const je = Object.fromEntries(v.rows.map((g) => [g.key, g]));
    // n°272 : la KW34 n'existe plus — le férié chômé du 17.08. y était SEUL.
    expect(Object.keys(je).sort()).toEqual(["2026-W32", "2026-W33", "2026-W35"]);
    expect(je["2026-W32"]).toMatchObject({ n: 1, brutto: 135 });          // Einsatz seul
    expect(je["2026-W33"]).toMatchObject({ katBetrag: 432, brutto: 432 }); // Krank 3 j
    expect(je["2026-W35"]).toMatchObject({ katBetrag: 288, brutto: 288 }); // Urlaub 2 j
  });

  it("le férié du SAMEDI 22.08. ne crée aucune journée (Werktage seulement)", () => {
    expect(kats.some((k) => k.datum === "2026-08-22")).toBe(false);
  });

  it("catégorie NON payée (Teilzeit, n°64) : la période documente, 0 €", () => {
    const kTeil = kategorienAusDaten({ monat: "2026-08", ma: SD.mitarbeiter[1],
      antraege: [{ status: "genehmigt", name: "P-T45-TEIL", typ: "krank", von: "2026-08-11", bis: "2026-08-11" }] });
    const v = maVerlauf({ einsaetze: [], sd: SD, konfig: {}, name: "P-T45-TEIL",
      periode: "monat", kategorien: kTeil });
    expect(v.rows).toHaveLength(1);
    expect(v.rows[0]).toMatchObject({ key: "2026-08", katBetrag: 0, brutto: 0 });
    expect(v.rows[0].katJe.krank.stunden).toBe(8);
  });

  it("le CSV nomme la colonne AbwesenheitBezahlt et porte les mêmes euros", () => {
    const v = maVerlauf({ einsaetze: [EINSATZ], sd: SD, konfig: {}, name: "P-T45-VERLAUF",
      periode: "monat", kategorien: kats.filter((k) => k.datum.startsWith("2026-08")) });
    const csv = csvVerlauf(v);
    const [kopf, zeile, summe] = csv.trim().split(/\r?\n/);
    expect(kopf).toBe("Mitarbeiter;Zeitraum;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;AbwesenheitBezahlt;Brutto;Abzuege;Auszahlung");
    expect(zeile).toContain(";720,00;855,00;");
    expect(summe).toContain(";720,00;855,00;");
  });
});

describe("n225 KETTE — du vrai pont (nachweis) à la porte du Lohn-Monat", () => {
  const kats = kategorienVerlauf(QUELLEN);

  it("AMONT : les mois sont DÉCOUVERTS des sources — septembre existe sans Einsatz (leçon n°143)", () => {
    const v = maVerlauf({ einsaetze: [EINSATZ], sd: SD, konfig: {}, name: "P-T45-VERLAUF",
      periode: "monat", kategorien: kats });
    expect(v.rows.map((g) => g.key)).toEqual(["2026-08", "2026-09"]);
    expect(v.rows[1]).toMatchObject({ n: 0, katStunden: 16, katBetrag: 288, brutto: 288 }); // UP Schulung
  });

  it("AMONT : le Verlauf CHANTIER ne porte plus AUCUN férié — travaillé ou non (n°272)", () => {
    // Avant le n°272, ce cas prouvait le seul cas ① : un Einsatz LE JOUR du
    // férié éteignait la journée. Le Wortlaut 152 va plus loin — le cas ②
    // l'éteint AUSSI quand personne n'a travaillé. Les deux branches doivent
    // donc rendre la même chose côté chantier, et c'est cela qu'on mesure.
    const mitArbeit = kategorienVerlauf({ ...QUELLEN,
      einsaetze: [EINSATZ, { id: "e2", name: "P-T45-VERLAUF", status: "Erfolgreich",
        net: 480, date: new Date(2026, 7, 17) }] });
    expect(mitArbeit.some((k) => k.kuerzel === "Feiertag")).toBe(false);   // ①
    expect(kats.some((k) => k.kuerzel === "Feiertag")).toBe(false);        // ②
  });

  it("AMONT : le même Verlauf, côté BÜRO, porte TOUJOURS le férié (③, règle propre)", () => {
    // Le témoin qui empêche de confondre « la règle a changé » avec « le pont
    // est cassé » : la journée existe encore, elle a seulement changé de côté.
    const mitBuero = kategorienVerlauf({ ...QUELLEN,
      buero: [{ maId: "v1", datum: "2026-08-18", stunden: 6, geprueft: true }] });
    const feiertage = mitBuero.filter((k) => k.kuerzel === "Feiertag");
    expect(feiertage).toHaveLength(1);
    expect(feiertage[0]).toMatchObject({ datum: "2026-08-17", stunden: 8, buero: true });
  });

  it("AVAL : le Verlauf et le Lohn-Monat disent LE MÊME Brutto — 135 vs 1143 ne peut pas revenir", () => {
    const v = maVerlauf({ einsaetze: [EINSATZ], sd: SD, konfig: {}, name: "P-T45-VERLAUF",
      periode: "monat", kategorien: kats });
    const augustKats = kategorienAusDaten({ monat: "2026-08", ma: SD.mitarbeiter[0],
      antraege: ANTRAEGE, schulungen: SCHULUNGEN, feiertage: SD.zuschlaege.feiertage,
      einsaetze: [EINSATZ] });
    const lm = berechneLohnMonat({ einsaetze: [EINSATZ], sd: SD, konfig: {}, monat: "2026-08",
      kategorienJeMa: new Map([["P-T45-VERLAUF", augustKats]]) });
    expect(lm.rows).toHaveLength(1);
    expect(v.rows[0].brutto).toBe(lm.rows[0].brutto);       // 855,00 = 855,00
    expect(v.rows[0].katBetrag).toBe(lm.rows[0].katBetrag); // 720,00 = 720,00
    expect(lm.rows[0].brutto).toBe(855);
  });

  it("AVAL : la retenue s'applique aussi à une période créée par les seules catégories", () => {
    const v = maVerlauf({ einsaetze: [EINSATZ], sd: SD, konfig: {}, name: "P-T45-VERLAUF",
      periode: "monat", kategorien: kats,
      abzuegeJeKey: (key) => (key === "2026-09" ? 100 : 0) });
    expect(v.rows[1]).toMatchObject({ key: "2026-09", brutto: 288, abzuege: 100, auszahlung: 188 });
  });
});
