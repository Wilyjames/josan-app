// ============================================================
//  BANC l-revue-b (11.11.2026) — LE TITRE ET L'EN-TÊTE D'UNE TABLE RESTENT
//  AVEC LEUR PREMIÈRE LIGNE.
//
//  LE DÉFAUT MESURÉ. C'est BUGS-947/S054-7 — « le titre ne reste pas seul en
//  bas de page » — réparé pour les champs (`hoeheErstesFeld`) et pour les
//  cases (`hoeheErsteKastenZeile`), mais resté entier dans la branche des
//  TABLES : la place réservée avant le titre y était la constante `30`, et non
//  la hauteur réelle de ce qui le suit.
//
//  Un en-tête de colonnes vaut `lignes × 11 + 6` : 17 pt sur une ligne, 39 sur
//  trois, 61 sur cinq — ce que quinze colonnes atteignent sans peine (la
//  matrice FWD en porte quinze). Dès que `20 + kopfH` dépasse les 50 pt
//  réservés, il existe une fenêtre où le titre tient sur la page et son
//  en-tête non.
//
//  ET L'EN-TÊTE NE TENAIT PAS DAVANTAGE AVEC SA PREMIÈRE LIGNE. Le report de
//  ligne répète l'en-tête (`wiederholt: true`), si bien que la page
//  précédente gardait une BANDE D'EN-TÊTE SANS RIEN DESSOUS ; et une table
//  vide (`tabelleLeer`, qui n'a pas ce report) laissait son « zu ergänzen »
//  seul sur la page suivante, sans en-tête du tout.
//
//  LES CAS JOUÉS ICI SONT LES CAS MESURÉS, pas des cas de principe : gabarit
//  de quinze colonnes, un rang, N champs avant la table. Paysage N=60 (titre
//  seul page 2, en-tête page 3) ; paysage N=26 et 27, N=58 et 59 (en-tête seul
//  en bas, première ligne page suivante) ; portrait N=41 et 42, kopfH=61. Dans
//  tous les cas de PAYSAGE, `ueberlaeufe` était VIDE : la porte de §3.3 ne
//  voyait rien.
//
//  « on ne monte jamais une borne de banc » : aucune borne existante n'est
//  touchée. Ce fichier est neuf.
// ============================================================
import { describe, it, expect } from "vitest";
import { messeDokumentPdf } from "../pdf.js";
import { neuesDokument } from "../objekt.js";

await import("jspdf");

/** Quinze colonnes aux libellés longs — la forme de la matrice FWD, dont les
 *  en-têtes se replient sur trois lignes (paysage) ou cinq (portrait). */
const SPALTEN = [
  "Unterschrift Mitarbeiter", "Sonstige Verrichtung", "Nachtzuschlag", "Überstundenzuschlag",
  "Sonntagszuschlag", "Feiertagszuschlag", "PKW Kilometer", "Materialverbrauch",
  "Bemerkung des Mitarbeiters", "Arbeitsbeginn", "Arbeitsende", "Pausendauer",
  "Gesamtstunden", "Leistungsart", "Baustellennummer",
].map((label, i) => ({ feld: "c" + i, label, gewicht: 1 }));

const TITEL = "DIE TABELLE";

function gabarit(nFelder, querformat) {
  return {
    id: "P-TAB-WAISE", version: "V0.1 (erfunden)", titel: "Blatt", querformat,
    abschnitte: [
      { art: "felder", titel: "Vorne", felder: Array.from({ length: nFelder }, (_, i) => ({ feld: "f" + i, label: "Feld " + i })) },
      { art: "tabelle", titel: TITEL, tabelle: "t", spalten: SPALTEN },
    ],
  };
}

async function plan(nFelder, querformat, tabelle) {
  const g = gabarit(nFelder, querformat);
  const werte = {};
  for (let i = 0; i < nFelder; i += 1) werte["f" + i] = "Wert " + i;
  const d = neuesDokument({ id: "d", gabaritId: g.id, werte, tabellen: { t: tabelle }, jetzt: "2026-10-05T06:00:00.000Z" });
  const p = await messeDokumentPdf(g, d);
  return {
    p,
    titel: p.bloecke.filter((b) => b.art === "abschnittTitel").find((b) => b.titel === TITEL) || null,
    koepfe: p.bloecke.filter((b) => b.art === "tabelleKopf"),
    ersteZeile: p.bloecke.find((b) => b.art === "tabelleZeile" || b.art === "tabelleLeer") || null,
  };
}

describe("l-revue-b · une table n'abandonne ni son titre ni son en-tête", () => {
  // ----------------------------------------------------------
  //  ① LE TITRE. Paysage, 60 champs : il tombait page 2, l'en-tête page 3.
  // ----------------------------------------------------------
  it("① le titre de la table est sur la page de son en-tête", async () => {
    const r = await plan(60, true, [{ c0: "x" }]);
    expect(r.titel, "le titre est au plan").toBeTruthy();
    expect(r.koepfe.length, "un seul en-tête pour un seul rang").toBe(1);
    expect(r.titel.seite, "le titre ne reste pas seul").toBe(r.koepfe[0].seite);
    // Le témoin du faux vert : rien n'était signalé.
    expect(r.p.ueberlaeufe).toEqual([]);
  });

  // ----------------------------------------------------------
  //  ② L'EN-TÊTE ET SA PREMIÈRE LIGNE. Les quatre cas mesurés en paysage.
  // ----------------------------------------------------------
  for (const n of [26, 27, 58, 59]) {
    it(`② ${n} champs avant la table — l'en-tête garde sa première ligne`, async () => {
      const r = await plan(n, true, [{ c0: "x" }]);
      expect(r.ersteZeile, "la ligne est au plan").toBeTruthy();
      expect(r.koepfe.length, "aucune bande d'en-tête abandonnée").toBe(1);
      expect(r.koepfe[0].seite).toBe(r.ersteZeile.seite);
      expect(r.koepfe[0].wiederholt, "cet en-tête n'est pas un report").toBeFalsy();
      // L'en-tête est JUSTE au-dessus de sa ligne, de sa propre hauteur.
      expect(r.ersteZeile.y).toBeCloseTo(r.koepfe[0].y + r.koepfe[0].hoehe, 5);
      expect(r.titel.seite).toBe(r.koepfe[0].seite);
      expect(r.p.ueberlaeufe).toEqual([]);
    });
  }

  // ----------------------------------------------------------
  //  ③ PORTRAIT, kopfH = 61 — les deux cas mesurés. Ici des débordements de
  //  largeur existent (quinze colonnes en portrait, c'est le défaut connu de
  //  `normGabarit`), et ils ne changent rien à la règle de place.
  // ----------------------------------------------------------
  for (const n of [41, 42]) {
    it(`③ portrait, ${n} champs — titre, en-tête et première ligne ensemble`, async () => {
      const r = await plan(n, false, [{ c0: "x" }]);
      expect(r.koepfe.length).toBe(1);
      expect(r.koepfe[0].hoehe, "cinq lignes d'en-tête").toBe(61);
      expect(r.titel.seite).toBe(r.koepfe[0].seite);
      expect(r.koepfe[0].seite).toBe(r.ersteZeile.seite);
    });
  }

  // ----------------------------------------------------------
  //  ④ UNE TABLE VIDE EMPORTE SON EN-TÊTE AVEC ELLE. `tabelleLeer` n'a pas le
  //  report d'en-tête : sans réservation, son « — » ou son « zu ergänzen »
  //  partait seul sur la page suivante, sans en-tête du tout.
  //
  //  `null` (jamais alimenté) et `[]` (alimenté, rien dedans) restent deux
  //  choses différentes — la maison ne les confond pas, et ce banc non plus.
  // ----------------------------------------------------------
  for (const [nom, tabelle] of [["[] (alimenté, rien dedans)", []], ["null (jamais alimenté)", null]])  {
    it(`④ table vide — ${nom} : l'en-tête suit sa ligne`, async () => {
      // On balaie les places où la rupture pouvait tomber plutôt que d'en
      // choisir une : la hauteur d'une table vide n'est pas celle d'un rang.
      let gesehen = 0;
      for (let n = 20; n <= 62; n += 1) {
        const r = await plan(n, true, tabelle);
        expect(r.ersteZeile, "la ligne vide est au plan").toBeTruthy();
        expect(r.ersteZeile.art).toBe("tabelleLeer");
        expect(r.koepfe.length, `n=${n} : aucune bande d'en-tête abandonnée`).toBe(1);
        expect(r.koepfe[0].seite, `n=${n} : l'en-tête est avec sa ligne`).toBe(r.ersteZeile.seite);
        expect(r.titel.seite, `n=${n} : le titre est avec son en-tête`).toBe(r.koepfe[0].seite);
        gesehen += 1;
      }
      expect(gesehen).toBe(43);
    });
  }
});
