// ============================================================
//  03.09.2026 — NACHSPIEL (rejeu) · « Le hash EXCLUT le rapprochement
//  économique : la même facture scannée deux fois n'est jamais signalée »
//  (dateien/qualitaet.js `dubletten`, chaîne if / else if).
//
//  POURQUOI CE BANC EXISTE. Le 02-03.09 le cas a été écarté à la LECTURE :
//  « aucun producteur de documents ne porte `lieferant` ni `betragCt` — le
//  niveau ② n'est pas rendu inatteignable, il n'est pas alimenté ». le propriétaire
//  n'accepte plus un verdict rendu à la lecture. On ne relit donc pas les
//  producteurs : on FABRIQUE les documents comme la SEULE porte réelle les
//  fabrique — `DokumentPruefung.jsx` l.38-40, `{ id, name, hash: d.dateiId || "",
//  referenz: d.bezug, datum: d.datum }` — et on demande à `dubletten` ce
//  qu'elle en dit.
//
//  CE QUI EST MESURÉ, jamais supposé : la forme EXACTE que l'écran passe (lue
//  sur la source, pour qu'elle ne puisse pas dériver sans que ce banc le voie),
//  puis les cas qui comptent — deux octets identiques, deux scans du même jour,
//  deux scans de jours différents.
//
//  03.09 (15 h 30) : R22 a réparé la porte, le banc mesure la règle
//  d'aujourd'hui. `DokumentPrüfung.jsx` passe désormais `lieferant`,
//  `betragCt` et le NUMÉRO de pièce (`referenz: d.belegNr`), et `dok()`
//  (datencenter/logic.js) pose ces champs sur le document agrégé. Les deux
//  mesures qui pinçaient l'ancien état — « la porte n'a pas changé » et « deux
//  jours différents ne se rapprochent pas » — sont RETOURNÉES : la même facture
//  scannée deux fois EST signalée, et au niveau ÉCONOMIQUE, pas par le nom.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dubletten, DUBLETTE_SICHER, DUBLETTE_WAHRSCHEINLICH } from "../qualitaet.js";
import { sammleDokumente } from "../../datencenter/logic.js";

const JSX = readFileSync(
  new URL("../../datencenter/components/DokumentPruefung.jsx", import.meta.url), "utf8");

/** La porte réelle, mot pour mot : ce que l'écran passe à `dubletten` depuis la
 *  réparation R22 — sept champs, et `referenz` = le numéro de pièce dès que la
 *  pièce nomme une partie (la Zuordnung ne sert plus qu'au niveau ④). */
const wieDerBildschirm = (dok) => ({
  id: dok.id, name: dok.name, hash: dok.dateiId || "",
  lieferant: dok.lieferant || "",
  referenz: dok.belegNr || (dok.lieferant ? "" : dok.bezug),
  betragCt: dok.betragCt || 0, datum: dok.datum,
});

describe("NACHSPIEL dateien — la même facture scannée deux fois, par la vraie porte", () => {
  it("la porte A CHANGÉ (03.09, 15 h) : `lieferant` et `betragCt` la franchissent", () => {
    expect(JSX).toMatch(/hash:\s*d\.dateiId\s*\|\|\s*""/);
    expect(JSX, "l'identité économique entre — les niveaux ② et ③ sont alimentés")
      .toMatch(/lieferant:\s*d\.lieferant/);
    expect(JSX).toMatch(/betragCt:\s*d\.betragCt/);
    // `referenz` ne porte plus la Zuordnung que pour une pièce SANS partie :
    // sinon un doublon vrai s'annoncerait sur le motif faux « gleiche
    // Belegnummer » pour une facture qui n'a pas de numéro.
    expect(JSX).toMatch(/referenz:\s*d\.belegNr\s*\|\|\s*\(d\.lieferant\s*\?\s*""\s*:\s*d\.bezug\)/);
  });

  it("DEUX SCANS DU MÊME JOUR sont bien signalés — par le nom, le dossier et le jour", () => {
    const gruppen = dubletten([
      wieDerBildschirm({ id: "d1", name: "Rechnung Speyer", dateiId: "f-aaa",
        bezug: "Speyer Bf", datum: "2026-08-10T09:12:00.000Z" }),
      wieDerBildschirm({ id: "d2", name: "Rechnung Speyer", dateiId: "f-bbb",
        bezug: "Speyer Bf", datum: "2026-08-10T16:40:00.000Z" }),
    ]);
    expect(gruppen.length, "le rapprochement se fait — le hash ne l'empêche pas")
      .toBe(1);
    expect(gruppen[0].art).toBe(DUBLETTE_WAHRSCHEINLICH);
    expect(gruppen[0].dateien.map((d) => d.id)).toEqual(["d1", "d2"]);
  });

  it("le même octet reste un doublon CERTAIN", () => {
    const gruppen = dubletten([
      wieDerBildschirm({ id: "d1", name: "Rechnung Speyer", dateiId: "f-aaa",
        bezug: "Speyer Bf", datum: "2026-08-10" }),
      wieDerBildschirm({ id: "d2", name: "Rechnung Speyer (Kopie)", dateiId: "f-aaa",
        bezug: "Anderer Bezug", datum: "2026-09-01" }),
    ]);
    expect(gruppen.length).toBe(1);
    expect(gruppen[0].art).toBe(DUBLETTE_SICHER);
  });

  // LE TÉMOIN A ROUGI, ET C'ÉTAIT LA BONNE NOUVELLE ANNONCÉE. Ce `it` mesurait
  // « deux jours différents ne se rapprochent pas » et le disait tenu par la
  // porte, pas par la chaîne if/else. La porte transporte désormais fournisseur
  // et montant : le cas qui était le cœur du grave R21 — le même document,
  // photographié un jour, scanné un autre — se rapproche au niveau ②.
  it("RETOURNÉ (03.09, 15 h 30) — deux jours DIFFÉRENTS se rapprochent désormais, par le niveau ②", () => {
    const gruppen = dubletten([
      wieDerBildschirm({ id: "d1", name: "IMG_2231.jpg", dateiId: "f-aaa",
        lieferant: "Speyer Bf", belegNr: "R-26010", betragCt: 6240, datum: "2026-08-10" }),
      wieDerBildschirm({ id: "d2", name: "Scan_R26010.pdf", dateiId: "f-bbb",
        lieferant: "speyer bf", belegNr: "r-26010", betragCt: 6240, datum: "2026-08-14" }),
    ]);
    expect(gruppen.length,
      "l'identité économique traverse la porte : le jour n'est plus la seule prise")
      .toBe(1);
    expect(gruppen[0].art, "deux octets différents restent DEUX fichiers")
      .toBe(DUBLETTE_WAHRSCHEINLICH);
    expect(gruppen[0].grund).toBe("gleicher Lieferant und gleiche Belegnummer");
    expect(gruppen[0].dateien.map((d) => d.id)).toEqual(["d1", "d2"]);
  });

  it("le niveau ② est nourri PAR LE PRODUCTEUR RÉEL — plus par une main d'agent", () => {
    // À 14 h, ce `it` construisait ses objets à la main pour montrer que « la
    // logique sait déjà le faire ». Elle le fait maintenant depuis le magasin :
    // la même facture posée sur deux Kästen du même chantier, deux fichiers,
    // deux noms, deux jours.
    const TAG = "17.08-23.08.26";
    const woche = { tag: TAG, monday: "2026-08-17",
      blocks: [0, 1].map(() => ({ titles: Array(7).fill("Speyer Bf"), days: [], pers: [] })) };
    const dokumente = sammleDokumente({ weeks: [woche], rechnungZuordnung: {
      [`${TAG}|0`]: { nr: "R-26010", betrag: 62.4, dateiId: "f-foto", fname: "IMG_2231.jpg",
        ts: "2026-08-10T09:12:00.000Z", von: "Anna" },
      [`${TAG}|1`]: { nr: "R-26010", betrag: 62.4, dateiId: "f-scan", fname: "Scan_R26010.pdf",
        ts: "2026-08-14T16:40:00.000Z", von: "Büro" },
    } });
    expect(dokumente.map((d) => d.lieferant)).toEqual(["Speyer Bf", "Speyer Bf"]);
    expect(dokumente.map((d) => d.belegNr)).toEqual(["R-26010", "R-26010"]);
    expect(dokumente.map((d) => d.betragCt)).toEqual([6240, 6240]);
    const gruppen = dubletten(dokumente.map(wieDerBildschirm));
    expect(gruppen.length).toBe(1);
    expect(gruppen[0].art).toBe(DUBLETTE_WAHRSCHEINLICH);
    expect(gruppen[0].grund).toBe("gleicher Lieferant und gleiche Belegnummer");
  });

  // CE QUE LE REJEU LAISSE OUVERT (rendu en `offen`) : la réparation R22 est
  // COMPLÈTE côté porte, INCOMPLÈTE côté producteur pour UNE catégorie. Le
  // Tankbeleg — la pièce même que le grave R21 nommait (« Shell R-1 à 62,40 €
  // photographié puis scanné ») — franchit la porte avec son montant mais SANS
  // fournisseur : `sammleDokumente` § (2) ne pose pas `lieferant`
  // (datencenter/logic.js l.215-231, seul `betragCt` y est écrit l.229), parce
  // qu'aucune source de la maison ne capte la Tankstelle (kraftstoff/
  // repository.js `belegEinreichen` l.332 et `tankbelegDirektAnlegen` l.428
  // n'écrivent aucun champ de station). Le niveau ③ exige une PARTIE : sans
  // elle, deux scans de noms différents restent invisibles.
  it("OFFEN — le Tankbeleg passe son montant mais pas sa Tankstelle : le niveau ③ dort encore", () => {
    const dokumente = sammleDokumente({ fuelreq: { belege: [
      { id: "b-foto", dateiId: "f1", fname: "IMG_2231.jpg", belegBetrag: 62.4,
        note: "Mannheim Rbf", createdAt: "2027-08-10T09:12:00.000Z" },
      { id: "b-scan", dateiId: "f2", fname: "Scan_Shell_R1.pdf", belegBetrag: 62.4,
        note: "Mannheim Rbf", createdAt: "2027-08-10T16:40:00.000Z" },
    ] } });
    // Le montant, lui, franchit bien la porte réparée.
    expect(dokumente.map((d) => d.betragCt)).toEqual([6240, 6240]);
    // …mais la partie n'est nommée nulle part : le niveau ③ n'a pas sa clé.
    expect(dokumente.map((d) => d.lieferant),
      "aucune source n'écrit la Tankstelle — cf. `offen`").toEqual(["", ""]);
    expect(dubletten(dokumente.map(wieDerBildschirm)),
      "deux noms différents, aucune partie : rien ne les joint").toEqual([]);
  });
});
