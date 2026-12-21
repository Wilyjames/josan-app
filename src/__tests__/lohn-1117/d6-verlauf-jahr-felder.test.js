// D6, réserve M5 (17.11.2026) · les champs d'argent de la rangée « Jahr » que le premier banc ne touchait pas :
// le plancher (mindest), les absences payées (katBetrag et katJe, par catégorie) et les deux montants qui entrent
// au Brutto sans être re-sommés (azkAuszahlung, ausgleich). Clé lohn:verlauf_jahr_monatssumme_1117. MONDE INVENTÉ.
import { describe, it, expect } from "vitest";
import { jahrGeldAusMonaten } from "../../modules/lohn/verlaufJahrSumme.js";

const monat = (key, x) => ({ key, grund: 100.01, zuschlaege: { Nachtzuschlag: { name: "Nachtzuschlag", eur: 10.01 } }, ...x });
const MONATE = [
  monat("2026-10", { mindest: 5.01, katBetrag: 80.01, katJe: { urlaub: { summe: 60.01 }, krank: { summe: 20 } } }),
  monat("2026-11", { mindest: 5.01, katBetrag: 80.01, katJe: { urlaub: { summe: 60.01 }, krank: { summe: 20 } } }),
  monat("2026-12", { mindest: 5.02, katBetrag: 40.02, katJe: { urlaub: { summe: 40.02 } } }),
  monat("2027-01", { mindest: 999, katBetrag: 999, katJe: { urlaub: { summe: 999 } } }),   // une autre année : jamais comptée
];
const jahr = (x = {}) => ({ 2026: { key: "2026", grund: 1, brutto: 1, zuschlagSum: 1, zuschlaege: { Nachtzuschlag: { name: "Nachtzuschlag", eur: 1, h: 7 } },
  mindest: 1, katBetrag: 1, katJe: { urlaub: { label: "Urlaub", tage: 9, summe: 1 }, krank: { label: "Krank", tage: 2, summe: 1 } }, azkAuszahlung: 12.5, ausgleich: -2.5, ...x } });

describe("D6 · les champs d'argent de la rangée de l'année", () => {
  it("mindest = la somme des planchers des mois de CETTE année", () => {
    const g = jahr(); jahrGeldAusMonaten(g, MONATE);
    expect(g[2026].mindest).toBe(15.04);
  });
  it("katBetrag et chaque catégorie de katJe = la somme des mois ; jours et libellé gardés ; une catégorie absente d'un mois compte 0", () => {
    const g = jahr(); jahrGeldAusMonaten(g, MONATE);
    expect(g[2026].katBetrag).toBe(200.04);
    expect(g[2026].katJe).toEqual({ urlaub: { label: "Urlaub", tage: 9, summe: 160.04 }, krank: { label: "Krank", tage: 2, summe: 40 } });
  });
  it("Brutto = Grundlohn + Zuschläge + Abwesenheiten + plancher + AZK-Geld + Ausgleich ; AZK-Geld et Ausgleich ne sont pas re-sommés", () => {
    const g = jahr(); jahrGeldAusMonaten(g, MONATE);
    expect([g[2026].grund, g[2026].zuschlagSum, g[2026].azkAuszahlung, g[2026].ausgleich]).toEqual([300.03, 30.03, 12.5, -2.5]);
    expect(g[2026].brutto).toBe(555.14);   // 300,03 + 30,03 + 200,04 + 15,04 + 12,50 − 2,50
    expect(g[2026].zuschlaege.Nachtzuschlag).toEqual({ name: "Nachtzuschlag", eur: 30.03, h: 7 });
  });
  it("une rangée sans plancher ni absence payée (champs absents) ne les reçoit pas, et son Brutto ne les compte pas", () => {
    const g = jahr({ mindest: undefined, katBetrag: undefined, katJe: undefined, azkAuszahlung: undefined, ausgleich: undefined });
    jahrGeldAusMonaten(g, MONATE);
    expect([g[2026].mindest, g[2026].katBetrag, g[2026].katJe]).toEqual([undefined, undefined, undefined]);
    expect(g[2026].brutto).toBe(330.06);
  });
});
