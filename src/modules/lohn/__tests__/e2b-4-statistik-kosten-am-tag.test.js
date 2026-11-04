import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  01.10.2026 · MISSION E2b, APPELANT 4 : `lib/geld.js#buildGeld` (coût par
//  Einsatz, `lohnBy` / `lohnTeileBy`) et la Statistik qui le lit
//  (`statistik/logic.js#rentabilitaetJeBaustelle`).
//
//  CE QUI LISAIT LE TAUX DU JOUR DU CALCUL : `buildGeld` appelle
//  `lohnVoll(sd, e, e.date, …)`, qui lisait le barème nu. CE QUI LIT
//  MAINTENANT LA DATE : le même appel, sans réécriture ; `lohnVoll` date le
//  barème au jour de la Schicht. Ce banc prouve que la Statistik dit, Schicht
//  par Schicht, l'euro de la paie.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { buildGeld } from "../../../lib/geld.js";
import { lohnVoll } from "../../../lib/lohn.js";
import { rentabilitaetJeBaustelle } from "../../statistik/logic.js";
import { konditionenAnwenden } from "../konditionen.js";
import { welt, einsaetzeVon, SD, MA_A } from "./e2b-welt.js";

const VERSION = [{ id: "g1", mitarbeiterId: MA_A.id, art: "grundlohn", wert: 16.5, gueltigAb: "2026-10-01" }];
const ID = (tag, pi) => `28.09-04.10.26_0_${tag}_${pi}`;
const r2 = (x) => Math.round(x * 100) / 100;

afterEach(() => { konditionenAnwenden(null); });

describe("E2b ④ UNIT : le coût d'une Schicht suit sa date", () => {
  it("mardi 29.09 : 136 € ; jeudi 01.10 : 148 € (100 SI, 8 h)", () => {
    konditionenAnwenden(VERSION);
    const g = buildGeld(welt(), null, {});
    expect(g.lohnBy[ID(1, 0)]).toBe(136);
    expect(g.lohnBy[ID(3, 0)]).toBe(148);
    expect(g.lohnBy[ID(3, 1)], "Q-E2B-Beispiel, sans version").toBe(160);
  });
});

describe("E2b ④ KETTE : Statistik et paie, la même Schicht, le même euro", () => {
  it("chaque Einsatz de la semaine : `lohnBy` = `lohnVoll` au jour de la Schicht", () => {
    konditionenAnwenden(VERSION);
    const g = buildGeld(welt(), null, {});
    for (const e of einsaetzeVon(welt()))
      expect(g.lohnBy[e.id], e.id).toBe(lohnVoll(SD, e, e.date).total);
  });

  it("la Rentabilität du chantier monte exactement de l'écart d'octobre", () => {
    const rent = () => {
      const g = buildGeld(welt(), null, {});
      const res = rentabilitaetJeBaustelle({ einsaetze: g.all, lohnBy: g.lohnBy, fuelBy: g.fuelBy,
        erloes: g.erloes, lohnTeile: g.lohnTeileBy, periode: "jahr", ankerIso: new Date(2026, 9, 2) });
      return res.zeilen.find((z) => z.baustelle === "E2B Musterstadt");
    };
    konditionenAnwenden([]);
    const ohne = rent();
    konditionenAnwenden(VERSION);
    const mit = rent();
    // 01.10 (8 h), 02.10 (8 h), 04.10 (5 h + Zuschläge) : 21 h × 1,50 + Zuschläge 52,56 − 48,30
    const delta = r2(21 * 1.5 + 52.56 - 48.3);
    expect(r2(mit.kosten - ohne.kosten)).toBe(delta);
  });
});
