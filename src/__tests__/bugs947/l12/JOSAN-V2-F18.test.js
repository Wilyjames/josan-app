// ============================================================
//  BUGS-947 / L12 · JOSAN-V2-F18 — « LA FLECHE DES MOIS SAUTAIT FEVRIER ».
//
//  `verschiebe(anker, "monat", +1)` faisait `d.setMonth(d.getMonth()+1)` sur
//  l'ancre TELLE QUELLE. Depuis le 31.01.2026, cela demande « le 31 fevrier »
//  : la date deborde sur le 03.03, et la barre de periode passe de Januar a
//  Maerz sans que personne ne voie Februar. Le meme debordement frappe le 31
//  de tous les mois longs (31.03 -> 01.05 en reculant d'un mois... non : en
//  avancant, 31.05 -> 01.07) et le 29.02 quand on change d'ANNEE.
//
//  La reparation ramene le jour au 1er AVANT de bouger le mois ou l'annee.
//  C'est sans effet de bord : pour « monat », `periodenKey` ne lit que
//  `monthKey(d)` ; pour « jahr », que `getFullYear()`.
// ============================================================
import { describe, it, expect } from "vitest";
import { verschiebe } from "../../../modules/lohn/components/LohnBereich.jsx";
import { periodenKey } from "../../../modules/lohn/logic.js";

const mk = (d) => periodenKey(d, "monat");

describe("JOSAN-V2-F18 · la navigation par mois ne deborde plus", () => {
  it("31.01 + 1 mois donne Februar, pas Maerz", () => {
    expect(mk(verschiebe(new Date(2026, 0, 31), "monat", 1))).toBe("2026-02");
  });

  it("31.03 - 1 mois donne Februar, pas Maerz une seconde fois", () => {
    expect(mk(verschiebe(new Date(2026, 2, 31), "monat", -1))).toBe("2026-02");
  });

  it("31.05 + 1 mois donne Juni, pas Juli", () => {
    expect(mk(verschiebe(new Date(2026, 4, 31), "monat", 1))).toBe("2026-06");
  });

  it("decembre + 1 mois passe bien a janvier de l'annee suivante", () => {
    expect(mk(verschiebe(new Date(2026, 11, 31), "monat", 1))).toBe("2027-01");
  });

  it("aucun des douze mois d'un 31 ne saute : douze pas, douze mois distincts", () => {
    // Le 31.01 est le pire ancre possible : c'est celui qui prouvait la panne.
    let d = new Date(2026, 0, 31);
    const vus = [];
    for (let i = 0; i < 12; i += 1) { d = verschiebe(d, "monat", 1); vus.push(mk(d)); }
    expect(vus).toEqual(["2026-02", "2026-03", "2026-04", "2026-05", "2026-06", "2026-07",
      "2026-08", "2026-09", "2026-10", "2026-11", "2026-12", "2027-01"]);
  });

  it("29.02.2028 + 1 an donne 2029, et non 2029 par le 01.03", () => {
    const d = verschiebe(new Date(2028, 1, 29), "jahr", 1);
    expect(periodenKey(d, "jahr")).toBe("2029");
    expect(mk(d), "l'annee change, le mois reste Februar").toBe("2029-02");
  });

  it("le jour et la semaine ne changent pas de comportement", () => {
    expect(periodenKey(verschiebe(new Date(2026, 0, 31), "tag", 1), "tag")).toBe("2026-02-01");
    expect(periodenKey(verschiebe(new Date(2026, 0, 31), "woche", 1), "tag")).toBe("2026-02-07");
  });
});
