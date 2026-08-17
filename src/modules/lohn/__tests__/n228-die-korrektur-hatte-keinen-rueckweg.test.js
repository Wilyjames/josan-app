// ============================================================
//  TEST 47 · DÉFAUT n°228 — LA CORRECTION DU VORMONAT ÉTAIT UNE PORTE
//  SANS RETOUR.
//
//  Mesuré en production le 17.08.2026 (T14-MA-B, 2026-08, build
//  index-Ces0J63c.js) : Vormonat auto −72 ; la main pose 10 (panneau 10,
//  NEU 17,5, journal « Korrektur (Hand) −72 → 10 », Verlauf tracé) ; puis
//  le champ est VIDÉ — l'écran écrit un **0 MANUEL**, affiche « — », la
//  ligne Korrektur DISPARAÎT du journal (0 == saldo courant → muette) et
//  la chaîne automatique est irrécupérable depuis l'écran. Wortlaut 47.5 :
//  « rien d'automatique n'est définitif » — ici c'est le MANUEL qui l'était
//  devenu. Famille (iii) : le geste « champ vidé = je retire ma correction »
//  existait à l'écran, aucun code ne l'implémentait.
//
//  SOLL — champ vidé (au blur) : le mémo PART, la chaîne reprend la main,
//  l'acte se trace (« automatisch (Kette) »). Un 0 TAPÉ reste un 0 voulu.
//  La décision vit dans `azkMerkSchreiben` ; l'écran ne fait que l'appliquer.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { azkMerkSchreiben, azkMerkKey, azkVormonatAuto, azkJournalFuer,
  kategorienAusDaten } from "../nachweis.js";

describe("n228 UNIT — azkMerkSchreiben : poser, garder un 0 voulu, reprendre", () => {
  const key = azkMerkKey("t47", "2026-08");

  it("poser une valeur : mémo complet + événement vorher(auto)/nachher", () => {
    const r = azkMerkSchreiben({ merk: {}, key, eingabe: "10", autoWert: -72,
      akteur: "Lohnbüro A", datum: "2026-08-17" });
    expect(r.zurueck).toBe(false);
    expect(r.merk[key]).toMatchObject({ azkVormonat: 10, autor: "Lohnbüro A",
      datum: "2026-08-17" });
    expect(r.ereignis).toEqual({ vorher: "-72 (automatisch)", nachher: "10" });
  });

  it("un 0 TAPÉ est un 0 voulu — mémorisé, jamais une suppression", () => {
    const r = azkMerkSchreiben({ merk: {}, key, eingabe: "0", autoWert: -72 });
    expect(r.zurueck).toBe(false);
    expect(r.merk[key].azkVormonat).toBe(0);
    expect(r.ereignis.nachher).toBe("0");
  });

  it("champ vidé : le mémo PART, l'événement nomme le retour à la chaîne", () => {
    const avant = { [key]: { azkVormonat: 10, autor: "x" }, "andere|2026-01": { azkVormonat: 3 } };
    const r = azkMerkSchreiben({ merk: avant, key, eingabe: "" });
    expect(r.zurueck).toBe(true);
    expect(r.merk[key]).toBeUndefined();
    expect(r.merk["andere|2026-01"]).toEqual({ azkVormonat: 3 });   // les voisins restent
    expect(r.ereignis).toEqual({ vorher: "10", nachher: "automatisch (Kette)" });
  });
});

describe("n228 KETTE — le geste de l'écran, puis la chaîne qui reprend la main", () => {
  const sd = normSd({
    mitarbeiter: [{ id: "t47", name: "P-T47-AZK", vertrag: "teilzeit_80" }],
    loehne: { t47: { std: 18 } },
  });
  const ma = sd.mitarbeiter[0];
  const antraege = [{ status: "genehmigt", name: "P-T47-AZK", typ: "krank",
    von: "2026-07-06", bis: "2026-07-08" }];                       // 24 h → Abbau 56
  const einsaetze = [{ name: "P-T47-AZK",
    monday: new Date("2026-08-03T00:00:00.000Z").toISOString(), tag: 0,
    funktion: "100 SI", von: "07:00", bis: "15:00", net: 450, baustelle: "P-T47",
    wirk: statusWirkung("") }];
  const kategorienVon = (m) => kategorienAusDaten({ monat: m, ma, antraege,
    schulungen: [], buero: [], feiertage: [], einsaetze });
  const key = azkMerkKey(ma.id, "2026-08");

  it("posé : la main arrête la chaîne ; vidé : la chaîne REPREND — mesurable", () => {
    const auto = azkVormonatAuto({ monat: "2026-08", name: ma.name, sd, einsaetze,
      kategorienVon, merk: {}, maId: ma.id });
    expect(auto).toBe(-56);                                        // juillet (Krank)
    // Le geste 1 de l'écran : taper 10.
    const r1 = azkMerkSchreiben({ merk: {}, key, eingabe: "10", autoWert: auto });
    const mitHand = azkVormonatAuto({ monat: "2026-08", name: ma.name, sd, einsaetze,
      kategorienVon, merk: r1.merk, maId: ma.id });
    expect(mitHand).toBe(10);
    // Le geste 2 : vider le champ (blur) — AVANT n228, ceci laissait un 0 manuel.
    const r2 = azkMerkSchreiben({ merk: r1.merk, key, eingabe: "" });
    const zurueck = azkVormonatAuto({ monat: "2026-08", name: ma.name, sd, einsaetze,
      kategorienVon, merk: r2.merk, maId: ma.id });
    expect(zurueck).toBe(-56);                                     // l'automatique revit
  });

  it("le journal montre la correction posée, puis la remontre disparue SANS trou", () => {
    const r1 = azkMerkSchreiben({ merk: {}, key, eingabe: "10", autoWert: -56 });
    const mitHand = azkJournalFuer({ name: ma.name, sd, einsaetze, kategorienVon,
      merk: r1.merk, maId: ma.id, bisMonat: "2026-08" });
    const korrektur = mitHand.find((b) => b.art === "korrektur");
    expect(korrektur).toMatchObject({ monat: "2026-08", danach: 10 });
    // Après le retrait : plus de korrektur, les mouvements système continus.
    const r2 = azkMerkSchreiben({ merk: r1.merk, key, eingabe: "" });
    const ohneHand = azkJournalFuer({ name: ma.name, sd, einsaetze, kategorienVon,
      merk: r2.merk, maId: ma.id, bisMonat: "2026-08" });
    expect(ohneHand.some((b) => b.art === "korrektur")).toBe(false);
    expect(ohneHand[ohneHand.length - 1].danach)
      .toBe(-56 - (80 - 7.5));                                     // −128,5 : chaîne pleine
  });
});
