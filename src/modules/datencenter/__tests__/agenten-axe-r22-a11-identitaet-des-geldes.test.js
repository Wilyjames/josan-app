// ============================================================
//  R22 · BATTERIE V10, AXE A11 « L'ARGENT » + A6 « LA RÉPÉTITION »
//        + A2 « un chiffre suivi de bout en bout ».
//
//  LA QUESTION DE LA RUBRIQUE. A11 demande que l'argent que porte une pièce
//  soit le même d'un bout à l'autre du territoire ; A6 demande que la
//  RÉPÉTITION d'un même fait soit signalée NOMMÉMENT, jamais laissée en deux
//  entrées muettes. Le §12.1 de la maison (`dubletten`, dateien/qualitaet.js)
//  est l'organe qui répond aux deux : il rapproche à quatre niveaux —
//    ① le même octet (empreinte du fichier) ;
//    ② la même partie + le même numéro de pièce ;
//    ③ la même partie + le même montant + le même jour ;
//    ④ le même nom + la même Zuordnung + le même jour.
//
//  CE QUI ÉTAIT FAUX (vague de rejeu du 03.09, nommé par un autre agent) :
//  `DokumentPruefung.jsx` l.38-40 ne recopiait que CINQ champs
//  — `{id, name, hash, referenz, datum}` — et `sammleDokumente` ne produisait
//  de toute façon ni partie, ni numéro, ni montant. Les niveaux ② et ③, le
//  RAPPROCHEMENT ÉCONOMIQUE, étaient donc inatteignables depuis le
//  Datencenter : la même facture attachée à deux Kästen, déposée en deux
//  fichiers et renommée en route, ne déclenchait AUCUNE alerte. C'est
//  exactement le double paiement que le §12.1 est écrit pour montrer.
//
//  CE QUI EST MESURÉ ICI, par les portes réelles : `sammleDokumente` avec les
//  formes que les sources écrivent vraiment (`rechnungRepository.bestaetigen`
//  l.41-46 pour une Rechnung ; `tankbelegDirektAnlegen` l.352-358 pour un
//  Beleg), puis le MÊME `map` que la porte d'écran — recopié une seule fois
//  ci-dessous, pour qu'un banc vert ne puisse pas mentir sur ce que l'écran
//  passe réellement au §12.1.
// ============================================================
import { describe, it, expect } from "vitest";
import { sammleDokumente } from "../logic.js";
import { dubletten, DUBLETTE_SICHER, DUBLETTE_WAHRSCHEINLICH } from "../../dateien/qualitaet.js";

/** LA PORTE DE L'ÉCRAN, mot pour mot : `DokumentPruefung.jsx` §12.1. Si la
 *  ligne bouge là-bas sans bouger ici, ce banc ne prouve plus rien — c'est
 *  pourquoi le premier test vérifie que chaque champ attendu est bien porté
 *  par le document AGRÉGÉ, et non fabriqué par le banc. */
const wiePruefung = (dokumente) => dubletten(dokumente.map((d) => ({
  id: d.id, name: d.name, hash: d.dateiId || "",
  lieferant: d.lieferant || "",
  referenz: d.belegNr || (d.lieferant ? "" : d.bezug),
  betragCt: d.betragCt || 0, datum: d.datum,
})));

/** Une semaine du plan : c'est elle qui nomme le chantier facturé. */
const weeks = [
  { tag: "2026-W10", monday: "2026-03-02", blocks: [{ titles: ["Baustelle Nord"] }] },
  { tag: "2026-W11", monday: "2026-03-09", blocks: [{ titles: ["Baustelle Nord"] }] },
];

/** LA MÊME FACTURE, POSÉE SUR DEUX KÄSTEN. Deux fichiers distincts (elle a
 *  été photographiée puis re-scannée), deux noms différents, deux jours
 *  différents : aucun des deux niveaux qu'alimentait l'ancien `map` ne peut
 *  la voir — ni ① (empreintes différentes) ni ④ (noms et jours différents). */
const zweimalDieselbeRechnung = {
  weeks,
  rechnungZuordnung: {
    "2026-W10|0": { nr: "RK-2026-3", betrag: 4820.5, dateiId: "f-foto",
      fname: "Foto Rechnung.jpg", ts: "2026-03-04T09:00:00.000Z", von: "Anna" },
    "2026-W11|0": { nr: "RK-2026-3", betrag: 4820.5, dateiId: "f-scan",
      fname: "RK-2026-3.pdf", ts: "2026-03-11T15:30:00.000Z", von: "Bernd" },
  },
};

describe("R22 · A11/A6 — le rapprochement ÉCONOMIQUE des doublons est atteignable", () => {
  it("A2 · le chiffre suit : le montant écrit par la source arrive au centre EN CENTIMES, sans flottant", () => {
    const [d] = sammleDokumente(zweimalDieselbeRechnung);
    // 4820,50 € → 482050 centimes. Jamais 482049.99999 : c'est la règle de la
    // maison sur l'argent, et c'est aussi ce que `dubletten` compare au ③.
    expect(d.betragCt).toBe(482050);
    expect(Number.isInteger(d.betragCt)).toBe(true);
    // Et la pièce porte son NUMÉRO à elle, distinct de sa Zuordnung.
    expect(d.belegNr).toBe("RK-2026-3");
    expect(d.bezug).toBe("Baustelle Nord");
    expect(d.lieferant).toBe("Baustelle Nord");
  });

  it("A6 · la MÊME facture posée sur deux Kästen est signalée — niveau ②, même partie + même Belegnummer", () => {
    const dokumente = sammleDokumente(zweimalDieselbeRechnung);
    expect(dokumente).toHaveLength(2);
    // Ce que l'ANCIENNE porte voyait : rien. On le rejoue pour que la mesure
    // dise ce qu'elle a réparé, et pas seulement que le vert est vert.
    const alteTuer = dubletten(dokumente.map((d) => ({
      id: d.id, name: d.name, hash: d.dateiId || "", referenz: d.bezug, datum: d.datum,
    })));
    expect(alteTuer).toHaveLength(0);

    const g = wiePruefung(dokumente);
    expect(g).toHaveLength(1);
    expect(g[0].anzahl).toBe(2);
    expect(g[0].art).toBe(DUBLETTE_WAHRSCHEINLICH);
    expect(g[0].grund).toBe("gleicher Lieferant und gleiche Belegnummer");
    // Le groupe NOMME l'argent en jeu — c'est ce qui décide qu'on regarde.
    expect(g[0].betragCt).toBe(482050);
    expect(g[0].text).toContain("4.820,50");   // AUD-D17-301 (04.11.2026) : point de milliers de-DE
  });

  it("A6 · sans numéro de pièce, le rapprochement retombe sur le niveau ③ — même partie, même montant, même jour", () => {
    const dokumente = sammleDokumente({
      weeks,
      rechnungZuordnung: {
        // Deux attributions du même jour, même chantier, même montant, sans nr :
        // le geste manuel qui recommence après un doute.
        "2026-W10|0": { betrag: 990, dateiId: "a1", fname: "Beleg A.pdf",
          ts: "2026-03-04T08:00:00.000Z", von: "Anna" },
        "2026-W11|0": { betrag: 990, dateiId: "a2", fname: "Beleg B.pdf",
          ts: "2026-03-04T18:00:00.000Z", von: "Anna" },
      },
    });
    const g = wiePruefung(dokumente);
    expect(g).toHaveLength(1);
    expect(g[0].grund).toBe("gleicher Lieferant, gleicher Betrag, gleicher Tag");
    expect(g[0].anzahl).toBe(2);
  });

  it("A11 · un Tankbeleg porte son montant au centime — la liste des doublons peut enfin dire l'argent", () => {
    const dokumente = sammleDokumente({
      fuelreq: { belege: [
        { id: "b1", dateiId: "t1", belegBetrag: 7.35, note: "Baustelle Nord",
          createdAt: "2026-03-04T07:00:00.000Z", erfasstVon: "Hans" },
        { id: "b2", dateiId: "t1", belegBetrag: 7.35, note: "Baustelle Nord",
          createdAt: "2026-03-04T07:05:00.000Z", erfasstVon: "Hans" },
      ] },
    });
    expect(dokumente.map((d) => d.betragCt)).toEqual([735, 735]);
    const g = wiePruefung(dokumente);
    // Le même octet : niveau ① — et le libellé porte le montant, ce qu'il ne
    // faisait jamais tant que `betragCt` valait 0 partout.
    expect(g).toHaveLength(1);
    expect(g[0].art).toBe(DUBLETTE_SICHER);
    expect(g[0].betragCt).toBe(735);
    expect(g[0].text).toContain("7,35");
  });

  it("A11 · un Beleg SANS montant reste à zéro — on ne fabrique pas d'argent", () => {
    const [d] = sammleDokumente({
      fuelreq: { belege: [{ id: "b1", dateiId: "t1", belegBetrag: null,
        createdAt: "2026-03-04T07:00:00.000Z" }] },
    });
    expect(d.betragCt).toBe(0);
    expect(d.lieferant).toBe("");
    expect(d.belegNr).toBe("");
  });

  it("A6 · une pièce ordinaire (LN, photo) garde le niveau ④ — la réparation n'a rien déplacé", () => {
    const dokumente = sammleDokumente({
      weeks,
      lnState: {
        "2026-W10|0|1": { fileId: "x1", fname: "LN Nord.pdf", ts: "2026-03-04T09:00:00.000Z" },
        "2026-W10|0|2": { fileId: "x2", fname: "LN Nord.pdf", ts: "2026-03-04T11:00:00.000Z" },
      },
    });
    const g = wiePruefung(dokumente);
    expect(g).toHaveLength(1);
    expect(g[0].grund).toBe("gleicher Name, gleiche Zuordnung, gleicher Tag");
  });

  it("A6 · deux factures DIFFÉRENTES du même chantier ne se rapprochent pas — pas de fausse alerte", () => {
    const dokumente = sammleDokumente({
      weeks,
      rechnungZuordnung: {
        "2026-W10|0": { nr: "RK-2026-3", betrag: 100, dateiId: "f1", fname: "A.pdf",
          ts: "2026-03-04T09:00:00.000Z" },
        "2026-W11|0": { nr: "RK-2026-4", betrag: 200, dateiId: "f2", fname: "B.pdf",
          ts: "2026-03-11T09:00:00.000Z" },
      },
    });
    expect(wiePruefung(dokumente)).toHaveLength(0);
  });
});
