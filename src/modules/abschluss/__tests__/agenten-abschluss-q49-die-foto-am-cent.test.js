// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  Q49 — LA PHOTO DE CLÔTURE PREND LE BRUT EXACT (renvoi n°10).
//
//  03.09.2026 — LE PROPRIÉTAIRE TRANCHE : « toutes les questions ont comme réponse ta
//  recommandation ». La recommandation, sur Q49, était UNE SEULE AUTORITÉ pour
//  l'argent du mois : `summe.brutto`, au centime.
//
//  CE QUI ÉTAIT MESURÉ. `mitAbzuegen` fait descendre l'Auszahlung du brut
//  EXACT depuis le 02.09 (lohn/logic.js l.596 : « Le Brutto de l'argent est le
//  Brutto EXACT »), `csvMonat` et `datevZeilen` publient ce même brut au
//  centime. La photo de clôture, elle, lisait encore `summe.bruttoGerundet`
//  (abschluss/logic.js l.183) et « aujourd'hui » aussi (l.229). Sur un mois en
//  `rundung: "euro"` — 202,51 € produits, 203,00 € affichés aux Konditionen —
//  la photo figeait 203,00 €, la colonne `MonatAbschlussBrutto` du fichier
//  remis au Steuerberater portait 203,00 € pendant que la colonne `Brutto` de
//  la même ligne portait 202,51 €, et l'écran annonçait -0,49 € d'écart sur un
//  mois où PERSONNE n'avait touché à rien.
//
//  Un faux mouvement est pire qu'un silence : il use l'alerte. Ce banc
//  épingle les trois lectures ensemble — la photo, l'écart, et les deux portes
//  de sortie — parce que le défaut n'était pas dans l'une d'elles mais dans
//  leur DÉSACCORD.
// ============================================================
import { describe, it, expect } from "vitest";
import { schnappschuss, abweichungZumSchnappschuss,
  abschlussVermerk, vermerkFelder } from "../logic.js";
import { csvMonat, csvDatev } from "../../lohn/logic.js";

const MONAT = "2026-08";

// Le mois exact du défaut : un brut qui ne tombe pas sur l'euro, et un
// `bruttoGerundet` qui n'est là que pour l'affichage des Konditionen.
const RES = () => ({
  monat: MONAT,
  rundung: "euro",
  rows: [{
    name: "Anna Meier", count: 10, netMin: 6000, grund: 182.51, zuschlagSum: 20,
    katBetrag: 0, katJe: {},
    zuschlaege: { nacht: { name: "Nachtzuschlag", h: 2, eur: 20, lohnart: 8100 } },
    brutto: 202.51, bruttoGerundet: 203,
    abzuege: 0, auszahlung: 203, rundung: 0.49,
  }],
  summe: {
    mitarbeiter: 1, count: 10, netMin: 6000, grund: 182.51, zuschlagSum: 20,
    katBetrag: 0, brutto: 202.51, bruttoGerundet: 203,
    abzuege: 0, auszahlung: 203, rundung: 0.49,
  },
});

const SD = { mitarbeiter: [{ name: "Anna Meier", personalnr: "P-1", steuerklasse: "1" }] };
const spalte = (csv, kopf, zeile) => {
  const zeilen = csv.trim().split(/\r?\n/);
  const i = zeilen[0].split(";").indexOf(kopf);
  return zeilen[zeile].split(";")[i];
};

describe("Q49 · la photo de clôture ne prend plus l'arrondi", () => {
  it("① la photo fige le brut au CENTIME, pas l'euro d'affichage", () => {
    const s = schnappschuss({ monat: MONAT, lohnRes: RES() });
    expect(s.lohn.brutto, "la photo portait 203,00 € pour 202,51 € produits").toBe(202.51);
  });

  it("② un mois clos où personne n'a rien touché n'a AUCUN écart", () => {
    // C'est le cœur du défaut : les deux côtés de la comparaison lisaient des
    // champs différents, donc l'écart existait sans qu'aucune donnée bouge.
    const res = RES();
    const s = schnappschuss({ monat: MONAT, lohnRes: res });
    const abw = abweichungZumSchnappschuss(s, res);
    expect(abw.damals, "① le brut d'alors").toBe(202.51);
    expect(abw.jetzt, "② le brut d'aujourd'hui, lu au même endroit").toBe(202.51);
    expect(abw.differenz, "③ rien n'a bougé, rien n'est annoncé").toBe(0);
    expect(abw.auffaellig, "④ et l'écran ne crie pas").toBe(false);
  });

  it("③ un VRAI mouvement reste vu — la règle ne rend pas la clôture aveugle", () => {
    const s = schnappschuss({ monat: MONAT, lohnRes: RES() });
    const apres = RES();
    apres.summe.brutto = 302.51;
    apres.summe.bruttoGerundet = 303;
    const abw = abweichungZumSchnappschuss(s, apres);
    expect(abw.differenz, "cent euros de plus, dits au centime").toBe(100);
    expect(abw.auffaellig).toBe(true);
  });

  it("④ le CSV du mois : la colonne Brutto et la colonne MonatAbschlussBrutto s'accordent", () => {
    const res = RES();
    const abschluss = { monat: MONAT, status: "geschlossen",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: res }) };
    const csv = csvMonat(res, SD, abschluss);
    const zeilen = csv.trim().split(/\r?\n/);
    const somme = zeilen.length - 1; // la dernière ligne est la Summe du mois
    expect(spalte(csv, "Brutto", somme), "① ce que le mois a produit").toBe("202,51");
    expect(spalte(csv, "MonatAbschlussBrutto", somme), "② ce que la photo a figé")
      .toBe("202,51");
    expect(spalte(csv, "MonatAbweichung", somme), "③ et aucun mouvement inventé")
      .toBe("0,00");
  });

  it("⑤ le DATEV porte la même valeur que la photo, et sa somme tient", () => {
    const res = RES();
    const abschluss = { monat: MONAT, status: "geschlossen",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: res }) };
    const csv = csvDatev(res, SD, abschluss);
    const zeilen = csv.trim().split(/\r?\n/).slice(1);
    expect(zeilen.length, "au moins la ligne Grundlohn").toBeGreaterThan(0);
    for (const z of zeilen) {
      const i = csv.trim().split(/\r?\n/)[0].split(";").indexOf("MonatAbschlussBrutto");
      expect(z.split(";")[i], "chaque ligne dit le même mois clos").toBe("202,51");
    }
    // Q49 tel que le propriétaire l'a tranché le 02.09 : Brutto au centime, l'arrondi
    // dans sa propre Lohnart 2001. La photo n'a pas le droit de contredire ce
    // fichier — c'est le même euro, écrit deux fois.
    const kopf = csv.trim().split(/\r?\n/)[0].split(";");
    const iBetrag = kopf.indexOf("Betrag");
    const iLohnart = kopf.indexOf("Lohnart");
    const summe = zeilen
      .filter((z) => z.split(";")[iLohnart] !== "2001")
      .reduce((a, z) => a + (+z.split(";")[iBetrag].replace(",", ".")), 0);
    expect(Math.round(summe * 100) / 100, "les Lohnarten hors arrondi valent le brut")
      .toBe(202.51);
  });

  it("⑥ le repli reste : un appelant qui n'a QUE l'arrondi garde une photo chiffrée", () => {
    // Lecture prudente d'un choix secondaire : entre `null` (le mois s'efface)
    // et l'arrondi (un chiffre réel, seulement moins fin), on garde le chiffre
    // — et on ne le lit qu'à défaut de l'exact.
    const s = schnappschuss({ monat: MONAT,
      lohnRes: { rows: [{}], summe: { count: 1, netMin: 60, bruttoGerundet: 203 } } });
    expect(s.lohn.brutto).toBe(203);
    // …et rien n'est inventé quand aucun des deux n'est là (règle des 245).
    const leer = schnappschuss({ monat: MONAT, lohnRes: { rows: [], summe: {} } });
    expect(leer.lohn.brutto, "un brut absent est INCONNU, pas zéro").toBe(null);
    expect(vermerkFelder(abschlussVermerk(
      { monat: MONAT, status: "geschlossen", schnappschuss: leer },
      { summe: { brutto: 202.51 } },
    )).split(";")[1], "et la colonne reste VIDE plutôt que de mentir").toBe("");
  });
});
