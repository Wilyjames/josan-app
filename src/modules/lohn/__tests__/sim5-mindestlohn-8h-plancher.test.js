// ============================================================
//  22.10.2026 · ORDRE DE WILFRID (15 h 05, chantier Istzeiten) :
//  « pour le lohn tu dois comprendre que on bezahlt tjr 8 stunden (pour
//    toutes les stunden inferieur ou egale a 8 stunden).. donc pour le
//    payement les stunden qui sont inferieur a 8 doivent etre majorer
//    automatiquement a 8.. mais on doit avoir un reglage manuel pour
//    manuellement parametrer les sonderfall ».
//
//  LA RÈGLE : toute JOURNÉE travaillée de 8 h ou moins se paie 8 h —
//  l'Aufstockung est une LIGNE PROPRE (Lohnart 1006), jamais une
//  falsification des minutes : les heures réelles restent réelles partout.
//  Au-delà de 8 h, le réel. Un jour marqué SONDERFALL (motivé, visible)
//  échappe au plancher. Même gabarit que la ligne VMA (BEFUND LNS-005) :
//  une arithmétique dans lib/lohn.js, l'agrégat du mois la porte, DATEV /
//  CSV / Verlauf / Freigabe la lisent — aucun lecteur d'argent ne diverge.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, geldLinie, mindestAufstockung,
  MINDEST_TAG_MINUTEN } from "../../../lib/lohn.js";
import { MINDEST_LOHNART, MINDEST_BEZEICHNUNG } from "../../../lib/lohnarten.js";
import { namensSchluessel } from "../../../lib/format.js";
import { berechneLohnMonat, datevZeilen, maVerlauf, freigabeSumme } from "../logic.js";
import { nachweisMonat } from "../nachweis.js";

const NAME = "P-SIM5-PLANCHER";
const KONFIG = { nurBestaetigt: false };
const SD = normSd({
  mitarbeiter: [{ id: "m1", name: NAME, personalnr: "P-810", vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 20 } }, azkAuszahlung: { abbauBezahlt: false },   // B-13 (K1E-17) : diese Bank misst nicht das AZK-Geld — der Abbau-Schalter (Standard EIN ab 01.11.2026) ist hier aus, damit ihre Zahl bleibt ; die Wechselwirkung hält b13-azk-auszahlung-einstellungen
  zuschlaege: { regeln: [], feiertage: [] }, // le banc mesure le plancher, pas les majorations
});

// La semaine financière de la campagne (KW45, 02-06.11.2026) — APRÈS le
// Stichtag du plancher (MINDEST_PFLICHT_AB = 22.10.2026, le jour de l'ordre).
const MONTAG = new Date("2026-11-02T00:00:00.000Z").toISOString(); // lundi 02.11.2026
const tagDatum = (i) => new Date(Date.UTC(2026, 10, 2 + i));
const iso = (i) => `2026-11-${String(2 + i).padStart(2, "0")}`;
const E = (tag, von, bis, net, pi = 0) => ({
  id: `e-${tag}-${pi}`, name: NAME, monday: MONTAG, tag, funktion: "225 ARB W",
  von, bis, net, baustelle: "Speyer Bf", wirk: statusWirkung(""),
  uhrzeit: `${von}-${bis}`, date: tagDatum(tag),
});

/** Les cas chiffrés de l'ordre, un jour chacun :
 *  tag 0 — 7 h      → payé 8 h  (Aufstockung 60 min · 20,00 €)
 *  tag 1 — 8 h      → payé 8 h  (rien à ajouter)
 *  tag 2 — 9 h 30   → payé 9 h 30 (le réel)
 *  tag 3 — 6 h      → SONDERFALL marqué → payé 6 h
 *  tag 4 — 5 h + 4 h (deux Einsätze le MÊME jour) → 9 h, pas 16 */
const EINSAETZE = [
  E(0, "07:00", "14:30", 420),
  E(1, "06:00", "14:30", 480),
  E(2, "06:00", "16:15", 570),
  E(3, "06:00", "12:30", 360),
  E(4, "06:00", "11:30", 300, 0),
  E(4, "12:00", "16:00", 240, 1),
];
const MONAT = "2026-11";
const SONDERFAELLE = { [`${namensSchluessel(NAME)}|${iso(3)}`]:
  { grund: "Kurzeinsatz vereinbart (Sonderfall)", akteur: "Lohnbüro", ts: "2026-10-22T15:30:00Z" } };

const GRUND = geldLinie((420 + 480 + 570 + 360 + 300 + 240) / 60 * 20); // 790,00 €
const AUFSTOCKUNG = 20;                                                 // 60 min × 20 €/h
const BRUTTO = geldLinie(GRUND + AUFSTOCKUNG);                          // 810,00 €

const monat = () => berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, konfig: KONFIG,
  monat: MONAT, sonderfaelle: SONDERFAELLE });

describe("le plancher de 8 h — l'arithmétique vit dans lib/lohn.js", () => {
  it("7 h → 60 min à ajouter, au taux du jour ; 8 h et 9 h 30 → rien", () => {
    expect(MINDEST_TAG_MINUTEN).toBe(480);
    expect(mindestAufstockung([{ netMin: 420, rate: 20 }]))
      .toEqual({ minuten: 60, satz: 20, eur: 20 });
    expect(mindestAufstockung([{ netMin: 480, rate: 20 }])).toBe(null);
    expect(mindestAufstockung([{ netMin: 570, rate: 20 }])).toBe(null);
  });
  it("un jour SONDERFALL échappe au plancher ; un jour vide aussi", () => {
    expect(mindestAufstockung([{ netMin: 360, rate: 20 }], { sonderfall: true })).toBe(null);
    expect(mindestAufstockung([])).toBe(null);
    expect(mindestAufstockung([{ netMin: 0, rate: 20 }])).toBe(null);
  });
  it("deux Einsätze du même jour se somment AVANT le plancher (5 h + 4 h = 9 h)", () => {
    expect(mindestAufstockung([{ netMin: 300, rate: 20 }, { netMin: 240, rate: 20 }])).toBe(null);
    // et 3 h + 2 h = 5 h → 3 h à ajouter, au taux LE PLUS HAUT du jour
    expect(mindestAufstockung([{ netMin: 180, rate: 18 }, { netMin: 120, rate: 22 }]))
      .toEqual({ minuten: 180, satz: 22, eur: 66 });
  });
  it("sans taux, pas de centime inventé — la ligne « ohne Satz » le dit déjà", () => {
    expect(mindestAufstockung([{ netMin: 300, rate: 0 }])).toBe(null);
  });
  it("le plancher est DATÉ : une journée d'AVANT le 22.10.2026 garde la paie d'avant", () => {
    // Même motif que BESTAETIGUNG_PFLICHT_AB / ISTZEIT_PFLICHT_AB : la règle
    // vaut au jour de la Schicht, un mois déjà payé ne se réécrit pas.
    const MONTAG_ALT = new Date("2026-09-07T00:00:00.000Z").toISOString();
    const alt = [{ id: "a-0", name: NAME, monday: MONTAG_ALT, tag: 0, funktion: "225 ARB W",
      von: "07:00", bis: "14:30", net: 420, baustelle: "Speyer Bf", wirk: statusWirkung(""),
      uhrzeit: "07:00-14:30", date: new Date(Date.UTC(2026, 8, 7)) }];
    const res = berechneLohnMonat({ einsaetze: alt, sd: SD, konfig: KONFIG, monat: "2026-09" });
    const A = res.rows.find((r) => r.name === NAME);
    // avant le Stichtag la règle ne laisse AUCUNE trace, pas même un champ à
    // zéro (les sorties d'hier restent à l'octet près — banc e2b-octets)
    expect(A.mindestTage).toBe(undefined);
    expect(A.mindest).toBe(undefined);
    expect(A.brutto).toBe(geldLinie(420 / 60 * 20)); // 140,00 € — l'euro d'avant, à l'octet près
  });
});

describe("le plancher dans l'agrégat du mois (berechneLohnMonat)", () => {
  it("la ligne du mois porte l'Aufstockung : 1 jour, 60 min, 20,00 €, et le Brutto la contient", () => {
    const A = monat().rows.find((r) => r.name === NAME);
    expect(A.mindestTage).toBe(1);
    expect(A.mindestMin).toBe(60);
    expect(A.mindest).toBe(AUFSTOCKUNG);
    expect(A.grund).toBe(GRUND);
    expect(A.brutto).toBe(BRUTTO);
    // les minutes RÉELLES ne sont pas falsifiées : 39,5 h restent 39,5 h
    expect(A.netMin).toBe(2370);
  });
  it("le Sonderfall du jour 3 est respecté : sans lui, le mois paierait 2 h de plus", () => {
    const ohne = berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, konfig: KONFIG, monat: MONAT });
    const A = ohne.rows.find((r) => r.name === NAME);
    expect(A.mindestTage).toBe(2);                       // jour 0 ET jour 3
    expect(A.mindest).toBe(geldLinie(20 + 40));          // 60 min + 120 min à 20 €/h
    expect(A.brutto).toBe(geldLinie(GRUND + 60));
  });
  it("la somme du mois et la Freigabe portent la même ligne", () => {
    const res = monat();
    expect(res.summe.mindest).toBe(AUFSTOCKUNG);
    expect(res.summe.mindestTage).toBe(1);
    expect(res.summe.brutto).toBe(BRUTTO);
    const fs = freigabeSumme(res.rows, res);
    expect(fs.mindest).toBe(AUFSTOCKUNG);
    expect(fs.brutto).toBe(BRUTTO);
  });
});

describe("aucun lecteur d'argent ne diverge", () => {
  it("DATEV : une ligne Lohnart 1006, et la somme des lignes reste le Brutto", () => {
    const res = monat();
    const zeilen = datevZeilen(res, SD);
    const mz = zeilen.find((z) => z.lohnart === MINDEST_LOHNART);
    expect(mz).toBeTruthy();
    expect(mz.bezeichnung).toBe(MINDEST_BEZEICHNUNG);
    expect(mz.betrag).toBe(AUFSTOCKUNG);
    expect(mz.stunden).toBe(1); // 60 min — les heures de la ligne, pas du mois
    const summe = geldLinie(zeilen.reduce((s, z) => s + z.betrag, 0));
    expect(summe).toBe(BRUTTO);
  });
  it("DATEV : aucun bruit quand le mois n'a rien à aplanir", () => {
    const voll = berechneLohnMonat({ einsaetze: [E(1, "06:00", "14:30", 480)], sd: SD,
      konfig: KONFIG, monat: MONAT, sonderfaelle: SONDERFAELLE });
    expect(datevZeilen(voll, SD).some((z) => z.lohnart === MINDEST_LOHNART)).toBe(false);
  });
  it("le Verlauf du mois dit le MÊME Brutto que le Lohn-Monat (promesse n°225)", () => {
    const v = maVerlauf({ einsaetze: EINSAETZE, sd: SD, konfig: KONFIG, name: NAME,
      periode: "monat", sonderfaelle: SONDERFAELLE });
    const row = v.rows.find((r) => r.key === MONAT);
    expect(row.mindest).toBe(AUFSTOCKUNG);
    expect(row.brutto).toBe(BRUTTO);
  });
  it("le Stundenzettel dit le MÊME euro que la paie — la ligne plancher comprise", () => {
    const res = monat();
    const A = res.rows.find((r) => r.name === NAME);
    // lu DE la paie quand l'appelant l'apporte (le motif de `vmaAusLohn`)
    const nwVon = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: EINSAETZE,
      mindestAusLohn: { betrag: A.mindest, tage: A.mindestTage, minuten: A.mindestMin } });
    expect(nwVon.lohnkosten.mindest).toBe(AUFSTOCKUNG);
    expect(nwVon.lohnkosten.gesamt).toBe(BRUTTO);
    // et SANS l'apport, la même règle rend le même euro (une arithmétique, pas deux)
    // — au banc la carte des Sonderfaelle passe par le drapeau de module : ici
    // absent, donc le jour 3 est aussi aplani (plancher « sans réglage »).
    const nwSelbst = nachweisMonat({ monat: MONAT, name: NAME, sd: SD, einsaetze: EINSAETZE });
    expect(nwSelbst.lohnkosten.mindest).toBe(geldLinie(20 + 40));
  });
  it("le Verlauf par JOUR aplanit chaque journée pour elle-même", () => {
    const v = maVerlauf({ einsaetze: EINSAETZE, sd: SD, konfig: KONFIG, name: NAME,
      periode: "tag", sonderfaelle: SONDERFAELLE });
    const j0 = v.rows.find((r) => r.key === iso(0));
    expect(j0.mindest).toBe(AUFSTOCKUNG);
    expect(j0.brutto).toBe(geldLinie(420 / 60 * 20 + 20)); // 140 + 20 = 160,00 €
    const j3 = v.rows.find((r) => r.key === iso(3));
    expect(j3.mindest || 0).toBe(0);                        // Sonderfall : le réel
    const j4 = v.rows.find((r) => r.key === iso(4));
    expect(j4.mindest || 0).toBe(0);                        // 9 h réelles
  });
});
