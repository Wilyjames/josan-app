// ============================================================
//  01.10.2026 · MISSION E2b, APPELANTS 5 ET 6 : le coût d'une proposition de
//  planification — `einsatzsteuerung/logic.js#scoreBeitraege` (terme
//  « Stundensatz ») et `lib/planungsAssistent.js#kandidatScore`.
//
//  CE QUI LISAIT LE TAUX DU JOUR DU CALCUL : `rateFor(sd, m.id, funktion)`,
//  le barème nu, quel que soit le jour planifié. CE QUI LIT MAINTENANT LA
//  DATE : `rateFor(sd, m.id, funktion, datum)`, `datum` étant le jour de la
//  Schicht proposée (déjà dans les options des deux fonctions).
//
//  DEUX ÉTAGES : UNIT, le terme de coût de part et d'autre du 1er octobre ;
//  KETTE, le coût planifié d'un jour d'octobre est le taux que la paie
//  appliquera ce jour-là à la même Schicht.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { scoreBeitraege } from "../../einsatzsteuerung/logic.js";
import { kandidatScore } from "../../../lib/planungsAssistent.js";
import { lohnVoll, statusWirkung } from "../../../lib/lohn.js";
import { konditionenAnwenden } from "../konditionen.js";
import { SD, MA_A } from "./e2b-welt.js";

const VERSION = [{ id: "g1", mitarbeiterId: MA_A.id, art: "grundlohn", wert: 16.5, gueltigAb: "2026-10-01" }];
const SEPT = new Date(2026, 8, 30);
const OKT = new Date(2026, 9, 1);
const satzTerm = (datum) => scoreBeitraege(MA_A.name, { sd: SD }, { datum, funktion: "100 SI" })
  .beitraege.find((b) => b.code === "satz");

afterEach(() => { konditionenAnwenden(null); });

describe("E2b ⑤ UNIT : scoreBeitraege, le Stundensatz du jour proposé", () => {
  it("30.09 : 17 € ; 01.10 : 18,50 €", () => {
    konditionenAnwenden(VERSION);
    expect(satzTerm(SEPT).wert).toBe(17);
    expect(satzTerm(OKT).wert).toBe(18.5);
  });
  it("sans jour : le barème reçu, comme hier", () => {
    konditionenAnwenden(VERSION);
    expect(satzTerm(null).wert).toBe(17);
  });
});

describe("E2b ⑥ UNIT : kandidatScore, le tarif pèse au taux du jour planifié", () => {
  it("le score d'octobre recule exactement de 1,50 € × le poids du tarif", () => {
    konditionenAnwenden(VERSION);
    const s = kandidatScore(MA_A.name, { sd: SD }, { datum: SEPT, funktion: "100 SI" });
    const o = kandidatScore(MA_A.name, { sd: SD }, { datum: OKT, funktion: "100 SI" });
    expect(Math.round((s - o) * 1000) / 1000).toBe(Math.round(1.5 * -satzTerm(SEPT).gewicht * 1000) / 1000);
  });
});

describe("E2b ⑤⑥ KETTE : le coût planifié est le taux que la paie appliquera", () => {
  it("pour la même Schicht du 01.10, planification et paie disent 18,50 €", () => {
    konditionenAnwenden(VERSION);
    const e = { id: "p1", name: MA_A.name, funktion: "100 SI", date: OKT, von: "07:00", bis: "15:30",
      net: 480, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") };
    expect(satzTerm(OKT).wert).toBe(lohnVoll(SD, e, e.date).rate);
  });
});
