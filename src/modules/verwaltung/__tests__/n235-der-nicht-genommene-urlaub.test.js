// ============================================================
//  n°235 — LE CONGÉ QUE PERSONNE N'A PRIS RESTAIT DÉBITÉ.
//
//  TEST 50, mesuré en production sur T14-MA-B (août 2026, données réelles,
//  semis de campagne retiré avant la mesure) :
//    · Urlaub approuvé 24.–28.08  → URLAUB-VERWALTUNG : GENOMMEN = 5
//    · Krank approuvé  25.–27.08  → le Nachweis écrit « Krank STATT URLAUB »
//    · le Nachweis ne compte donc que 2 jours d'Urlaub (URLAUB = 16 h)
//  Trois jours débités d'un solde alors que la paie du même homme dit qu'ils
//  n'ont pas été pris. Famille (iii) : la règle existe et elle est LUE, mais
//  elle est calculée au rendu du Nachweis et rien ne l'apportait au compteur.
//
//  DEUX ÉTAGES, comme l'exige le contrat de campagne :
//   · UNIT   — la règle du module Verwaltung par sa surface exportée ;
//   · KETTE  — les VRAIS modules voisins : le barème du Nachweis (module Lohn)
//              décide, la Verwaltung consomme. Dans les deux sens.
//
//  Les attendus viennent du Wortlaut et de la mesure écran, JAMAIS de
//  l'implémentation : 5 réservés − 3 repris par Krank = 2 pris, et le
//  Nachweis du même mois affiche 16 h d'Urlaub = 2 jours de 8 h.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  belegteTageAusFakten, verdraengteUrlaubstage, urlaubGenommenEffektiv,
  gebuchteUrlaubstage, urlaubRest, urlaubRestAnzeige,
} from "../logic.js";
import { kategorienAusDaten, KATEGORIE_VORRANG } from "../../lohn/nachweis.js";

// Le sol réel du TEST 50, transcrit tel qu'il a été lu en production.
const MA = { id: "3r9br6e", name: "T14-MA-B" };
const ANTRAEGE = [
  { typ: "urlaub", status: "genehmigt", name: "T14-MA-B", von: "2026-08-24", bis: "2026-08-28" },
  { typ: "krank", status: "genehmigt", fileId: "AU-T14-B" /* 27.10.2026 (R3.2) : AVEC AU — sans elle le jour reste Urlaub */, name: "T14-MA-B", von: "2026-08-25", bis: "2026-08-27" },
];
// 5 jours ouvrés réservés le 24.08 : c'est ce que `urlaubVerbuchen` a écrit.
const KONTO = {
  anspruch: 30, uebertrag: 0, jahr: 2026, genommen: 5,
  gebuchteAntraege: {
    "a-urlaub": { tage: 5, von: "2026-08-24", bis: "2026-08-28",
      tageListe: ["2026-08-24", "2026-08-25", "2026-08-26", "2026-08-27", "2026-08-28"] },
  },
};

describe("n°235 · UNIT — le compteur d'Urlaub apprend ce qu'un fait plus fort a repris", () => {
  it("les cinq jours réservés sont bien ceux du registre", () => {
    expect(gebuchteUrlaubstage(KONTO)).toEqual([
      "2026-08-24", "2026-08-25", "2026-08-26", "2026-08-27", "2026-08-28"]);
  });

  it("nomme les trois jours que le Krank a repris — et dit par quoi", () => {
    const belegt = belegteTageAusFakten({ ma: MA, antraege: ANTRAEGE });
    const repris = verdraengteUrlaubstage(KONTO, belegt);
    expect(repris.map((r) => r.tag)).toEqual(["2026-08-25", "2026-08-26", "2026-08-27"]);
    expect(repris.every((r) => r.statt === "Krank")).toBe(true);
  });

  it("LE DÉFAUT : 5 réservés, 2 réellement pris — et le réservé reste lisible", () => {
    const belegt = belegteTageAusFakten({ ma: MA, antraege: ANTRAEGE });
    const g = urlaubGenommenEffektiv(KONTO, belegt);
    expect(g.gebucht).toBe(5);        // le procès-verbal ne bouge pas
    expect(g.verdraengt).toBe(3);
    expect(g.effektiv).toBe(2);       // ce que le salarié a VRAIMENT pris
  });

  it("le solde rend les trois jours : 30 − 2 = 28, pas 25", () => {
    const belegt = belegteTageAusFakten({ ma: MA, antraege: ANTRAEGE });
    expect(urlaubRest(KONTO, new Date("2026-08-17"), null, belegt)).toBe(28);
    // sans le 4e argument, le calcul d'avant est intact — aucun appelant cassé
    expect(urlaubRest(KONTO, new Date("2026-08-17"))).toBe(25);
  });

  it("un Büro VALIDÉ posé sur un jour de congé le reprend aussi", () => {
    const buero = [{ maId: "3r9br6e", datum: "2026-08-24", stunden: 3, geprueft: { von: "Admin" } }];
    const belegt = belegteTageAusFakten({ ma: MA, antraege: ANTRAEGE, buero });
    expect(belegt["2026-08-24"]).toBe("Büro");
    expect(urlaubGenommenEffektiv(KONTO, belegt).effektiv).toBe(1); // seul le 28.08 reste
  });

  it("un Büro NON validé ne reprend rien — seul le validé fait foi", () => {
    const buero = [{ maId: "3r9br6e", datum: "2026-08-24", stunden: 3 }];
    const belegt = belegteTageAusFakten({ ma: MA, antraege: ANTRAEGE, buero });
    expect(belegt["2026-08-24"]).toBe("Urlaub");
    expect(urlaubGenommenEffektiv(KONTO, belegt).effektiv).toBe(2);
  });

  it("sans rien qui déclasse, le compte ne bouge pas d'un jour", () => {
    const seul = [ANTRAEGE[0]];
    const belegt = belegteTageAusFakten({ ma: MA, antraege: seul });
    const g = urlaubGenommenEffektiv(KONTO, belegt);
    expect(g.verdraengt).toBe(0);
    expect(g.effektiv).toBe(5);
    expect(urlaubRest(KONTO, new Date("2026-08-17"), null, belegt)).toBe(25);
  });

  it("ne rend jamais plus de jours qu'il n'en reste au compteur", () => {
    const belegt = belegteTageAusFakten({ ma: MA, antraege: ANTRAEGE });
    // un compte repris à la main, plus bas que le registre
    const g = urlaubGenommenEffektiv({ ...KONTO, genommen: 1 }, belegt);
    expect(g.verdraengt).toBe(1);
    expect(g.effektiv).toBe(0);
  });

  it("un congé d'un AUTRE Mitarbeiter ne déclasse rien chez celui-ci", () => {
    const autres = [...ANTRAEGE,
      { typ: "krank", status: "genehmigt", fileId: "AU-T14-C", name: "T14-MA-C", von: "2026-08-28", bis: "2026-08-28" }];
    const belegt = belegteTageAusFakten({ ma: MA, antraege: autres });
    expect(belegt["2026-08-28"]).toBe("Urlaub");
    expect(urlaubGenommenEffektiv(KONTO, belegt).effektiv).toBe(2);
  });

  it("un Krank NON approuvé ne reprend aucun jour", () => {
    const enAttente = [ANTRAEGE[0], { ...ANTRAEGE[1], status: "offen" }];
    const belegt = belegteTageAusFakten({ ma: MA, antraege: enAttente });
    expect(urlaubGenommenEffektiv(KONTO, belegt).effektiv).toBe(5);
  });

  it("l'écran du solde suit — et un droit inconnu reste « — », pas un négatif", () => {
    const belegt = belegteTageAusFakten({ ma: MA, antraege: ANTRAEGE });
    expect(urlaubRestAnzeige(KONTO, new Date("2026-08-17"), null, belegt).wert).toBe(28);
    const sansDroit = { ...KONTO, anspruch: "" };
    const r = urlaubRestAnzeige(sansDroit, new Date("2026-08-17"), null, belegt);
    expect(r.unbekannt).toBe(true);   // n°215 : ne pas inventer un solde
  });
});

describe("n°235 · KETTE — le barème du Nachweis décide, la Verwaltung consomme", () => {
  // AMONT : le module Lohn (vrai, non simulé) tranche le mois. C'est LUI
  // l'autorité sur « qu'est devenu ce jour » — la Verwaltung ne re-tranche pas.
  it("amont — le Nachweis du même mois ne reconnaît que 2 jours d'Urlaub", () => {
    const kat = kategorienAusDaten({ monat: "2026-08", ma: MA, antraege: ANTRAEGE });
    const urlaub = kat.filter((k) => k.kuerzel === "Urlaub");
    const krank = kat.filter((k) => k.kuerzel === "Krank");
    expect(urlaub.map((k) => k.datum)).toEqual(["2026-08-24", "2026-08-28"]);
    // 2 jours × 8 h = les 16 h lues à l'écran au TEST 50
    expect(urlaub.reduce((s, k) => s + k.stunden, 0)).toBe(16);
    // et la catégorie évincée est NOMMÉE, pas escamotée
    expect(krank).toHaveLength(3);
    expect(krank.every((k) => k.verdraengt === "Urlaub")).toBe(true);
  });

  it("aval — la Verwaltung consomme EXACTEMENT ce que le Nachweis a tranché", () => {
    const kat = kategorienAusDaten({ monat: "2026-08", ma: MA, antraege: ANTRAEGE });
    const nachweisUrlaub = kat.filter((k) => k.kuerzel === "Urlaub").length;
    const belegt = belegteTageAusFakten({ ma: MA, antraege: ANTRAEGE });
    expect(urlaubGenommenEffektiv(KONTO, belegt).effektiv).toBe(nachweisUrlaub);
  });

  it("un seul barème pour les deux modules — le Vorrang du Nachweis fait foi", () => {
    // Le classement n'est pas recopié côté Verwaltung : il est IMPORTÉ.
    expect(KATEGORIE_VORRANG.indexOf("Krank")).toBeLessThan(KATEGORIE_VORRANG.indexOf("Urlaub"));
    expect(KATEGORIE_VORRANG.indexOf("Büro")).toBeLessThan(KATEGORIE_VORRANG.indexOf("Urlaub"));
    const belegt = belegteTageAusFakten({ ma: MA, antraege: ANTRAEGE });
    // ce que la Verwaltung lit jour par jour est ce que le Nachweis affiche
    const kat = kategorienAusDaten({ monat: "2026-08", ma: MA, antraege: ANTRAEGE });
    for (const k of kat) expect(belegt[k.datum]).toBe(k.kuerzel);
  });

  it("aval — le Büro déclasse dans les DEUX modules, pas dans un seul", () => {
    const buero = [{ maId: "3r9br6e", datum: "2026-08-24", stunden: 3, geprueft: { von: "Admin" } }];
    const kat = kategorienAusDaten({ monat: "2026-08", ma: MA, antraege: ANTRAEGE, buero });
    const jour24 = kat.find((k) => k.datum === "2026-08-24");
    expect(jour24.kuerzel).toBe("Büro");
    expect(jour24.verdraengt).toBe("Urlaub");     // la puce « STATT URLAUB »
    const belegt = belegteTageAusFakten({ ma: MA, antraege: ANTRAEGE, buero });
    const repris = verdraengteUrlaubstage(KONTO, belegt);
    expect(repris.find((r) => r.tag === "2026-08-24").statt).toBe("Büro");
  });

  it("les TROIS écrans du même droit disent le même nombre", () => {
    // Le piège du n°64 puis du n°215 : un site d'appel corrigé, pas l'autre.
    // Ici : le tableau Urlaub-Verwaltung, la fiche individuelle et l'écran du
    // Mitarbeiter (legacy MaStunden) lisent la MÊME paire de fonctions.
    const belegt = belegteTageAusFakten({ ma: MA, antraege: ANTRAEGE });
    const g = urlaubGenommenEffektiv(KONTO, belegt);
    const rest = urlaubRestAnzeige(KONTO, new Date("2026-08-17"), null, belegt);
    expect(g.effektiv).toBe(2);
    expect(rest.wert).toBe(28);
    // le contrat des trois écrans : Anspruch − effectif = Rest
    expect((+KONTO.anspruch) - g.effektiv).toBe(rest.wert);
  });

  it("INVARIANT TIME — un jour calendaire n'est jamais compté deux fois", () => {
    const buero = [{ maId: "3r9br6e", datum: "2026-08-24", stunden: 3, geprueft: { von: "Admin" } }];
    const kat = kategorienAusDaten({ monat: "2026-08", ma: MA, antraege: ANTRAEGE, buero });
    // le Nachweis : une seule ligne par date
    const dates = kat.map((k) => k.datum);
    expect(new Set(dates).size).toBe(dates.length);
    // et le solde ne débite aucun jour que le Nachweis a donné à un autre
    const belegt = belegteTageAusFakten({ ma: MA, antraege: ANTRAEGE, buero });
    const g = urlaubGenommenEffektiv(KONTO, belegt);
    const urlaubDuNachweis = kat.filter((k) => k.kuerzel === "Urlaub").length;
    expect(g.effektiv).toBe(urlaubDuNachweis);
    expect(g.effektiv + g.verdraengt).toBe(g.gebucht);   // rien ne se perd
  });
});
