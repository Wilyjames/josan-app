import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  01.10.2026 · MISSION E2b, APPELANT 3 : `modules/lohn/nachweis.js`
//  (`nachweisMonat`, le Stundenzettel signé, et son compte AZK).
//
//  CE QUI LISAIT LE TAUX DU JOUR DU CALCUL : `satzHerkunft(sd, ma.id, als)`
//  pour l'euro de chaque Einsatz, `rateFor(sd, ma.id, z.als)` pour l'euro des
//  Zuschläge, `sd.loehne[ma.id].std` pour le Grundlohn imprimé, et
//  `kategorienLohn` sans la date des absences.
//  CE QUI LIT MAINTENANT LA DATE : les trois reçoivent `z.datum`, la date de
//  la ligne ; le taux IMPRIMÉ est celui de la dernière journée du mois qui le
//  porte (même règle que la décision 39 pour les Zuschläge).
//
//  DEUX ÉTAGES : UNIT, une ligne de chaque côté du 1er octobre ; KETTE, la
//  semaine du plan, et le Stundenzettel dit le même euro que la paie.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { nachweisMonat } from "../nachweis.js";
import { berechneLohnMonat } from "../logic.js";
import { statusWirkung } from "../../../lib/lohn.js";
import { konditionenAnwenden } from "../konditionen.js";
import { welt, einsaetzeVon, SD, MA_A, KATEGORIEN_A } from "./e2b-welt.js";

const VERSION = [{ id: "g1", mitarbeiterId: MA_A.id, art: "grundlohn", wert: 16.5, gueltigAb: "2026-10-01" }];
const EINS = einsaetzeVon(welt());
const kat = (monat) => KATEGORIEN_A.filter((k) => k.datum.slice(0, 7) === monat);
const nw = (monat, einsaetze = EINS) => nachweisMonat({ monat, name: MA_A.name, sd: SD, einsaetze, kategorien: kat(monat) });

afterEach(() => { konditionenAnwenden(null); });

describe("E2b ③ UNIT : une ligne paie le barème de SA date", () => {
  const ligne = (monday, tag) => ({ id: "n-" + monday + tag, name: MA_A.name, funktion: "100 SI",
    monday, tag, date: "", von: "08:00", bis: "16:30", net: 480, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") });
  it("mercredi 30.09 : 136 € ; jeudi 01.10 : 148 € (8 h × 18,50)", () => {
    konditionenAnwenden(VERSION);
    const sept = nachweisMonat({ monat: "2026-09", name: MA_A.name, sd: SD, einsaetze: [ligne("2026-09-28", 2)], kategorien: [] });
    const okt = nachweisMonat({ monat: "2026-10", name: MA_A.name, sd: SD, einsaetze: [ligne("2026-09-28", 3)], kategorien: [] });
    expect(sept.lohnkosten.gesamt).toBe(136);
    expect(sept.lohnkosten.grundlohn.satz, "taux imprimé de septembre").toBe(15);
    expect(okt.lohnkosten.gesamt).toBe(148);
    expect(okt.lohnkosten.grundlohn.satz, "taux imprimé d'octobre").toBe(16.5);
  });
});

describe("E2b ③ KETTE : le Stundenzettel et la paie, le même euro, mois par mois", () => {
  it("septembre : identique avec et sans la version d'octobre", () => {
    konditionenAnwenden([]);
    const avant = JSON.stringify(nw("2026-09"));
    konditionenAnwenden(VERSION);
    expect(JSON.stringify(nw("2026-09"))).toBe(avant);
  });

  it("octobre : Einsätze, Zuschläge et Urlaub au taux d'octobre, et l'AZK ne bouge pas", () => {
    konditionenAnwenden([]);
    const ohne = nw("2026-10");
    konditionenAnwenden(VERSION);
    const mit = nw("2026-10");
    expect(mit.lohnkosten.grundlohn.summe, "384,50 Einsätze − Zusatz imprimé + 132,00 Urlaub")
      .toBe(Math.round((384.5 - ohne.lohnkosten.funktionen["100"].summe - ohne.lohnkosten.funktionen["250"].summe + 132) * 100) / 100);
    expect(mit.lohnkosten.zuschlaege.sz.summe, "Sonntag 5 h × 18,50 × 50 %").toBe(46.25);
    expect(mit.lohnkosten.zuschlaege.nz.summe, "Nacht au taux d'octobre").toBe(6.31);
    expect(mit.lohnkosten.kategorien.urlaub.summe, "Urlaub du 05.10 × 16,50").toBe(132);
    // 31.10.2026 · Inhaber « l azk ab/aufbau c est par rapport au grundlohn » : les HEURES de
    // l'AZK ne dépendent pas du taux ; sa BEWERTUNG (grundlohn, aufbauEuro, abbauEuro) suit le
    // Grundlohn du mois, donc le taux d'octobre (16,50).
    const stunden = ({ grundlohn, aufbauEuro, abbauEuro, ...h }) => h;   // eslint-disable-line no-unused-vars
    expect(stunden(mit.azk), "les heures ne dépendent pas du taux").toEqual(stunden(ohne.azk));
    expect(mit.azk.grundlohn, "AZK bewertet mit dem Grundlohn d'octobre").toBe(16.5);
    expect(mit.azk.grundlohn).toBe(mit.lohnkosten.grundlohn.satz);
    expect(mit.azk.abbauEuro, "Abbau × 16,50").toBe(Math.round(mit.azk.abbau * 16.5 * 100) / 100);
    expect(mit.azk.aufbauEuro).toBe(Math.round(mit.azk.aufbau * 16.5 * 100) / 100);
  });

  it("octobre : le Stundenzettel dit l'euro du Lohn-Monat, au centime", () => {
    konditionenAnwenden(VERSION);
    const res = berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig: {}, monat: "2026-10",
      kategorienJeMa: new Map([[MA_A.name, kat("2026-10")]]) });
    const brutto = Math.round(res.rows.find((r) => r.name === MA_A.name).brutto * 100) / 100;
    expect(nw("2026-10").lohnkosten.gesamt).toBe(brutto);
    expect(brutto).toBe(569.06);
  });
});
