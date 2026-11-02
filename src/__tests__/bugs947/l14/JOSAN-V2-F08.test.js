// JOSAN-V2-F08 — l'« Erzeugt-am » de l'en-tete technique EXTF partait en
// JJMMAAAA + "000000" au lieu de l'horodatage AAAAMMJJHHMMSSFFF attendu.
// Avant correction : extfKopf() rendait "03092026000000" (14 chiffres, annee
// lue "0309"). Apres : 17 chiffres commencant par la date du jour en AAAAMMJJ.
import { describe, it, expect } from "vitest";
import { extfKopf, datevDatum8 } from "../../../lib/export/datev.js";

const champ5 = (meta) => extfKopf(meta).split(";")[5];

describe("JOSAN-V2-F08 — Erzeugt-am EXTF en AAAAMMJJHHMMSSFFF", () => {
  it("rend 17 chiffres, pas 14", () => {
    const v = champ5({});
    expect(v).toMatch(/^\d{17}$/);
  });

  it("commence par la date du jour en AAAAMMJJ (pas JJMMAAAA)", () => {
    const v = champ5({});
    expect(v.slice(0, 8)).toBe(datevDatum8(new Date()));
    // l'annee est bien une annee plausible, pas un JJMM
    const jahr = Number(v.slice(0, 4));
    expect(jahr).toBeGreaterThan(2000);
    expect(jahr).toBeLessThan(2200);
  });

  it("porte une heure, des minutes, des secondes et des millisecondes valides", () => {
    const v = champ5({});
    expect(Number(v.slice(8, 10))).toBeLessThanOrEqual(23);
    expect(Number(v.slice(10, 12))).toBeLessThanOrEqual(59);
    expect(Number(v.slice(12, 14))).toBeLessThanOrEqual(59);
    expect(Number(v.slice(14, 17))).toBeLessThanOrEqual(999);
  });

  it("l'en-tete garde ses autres champs intacts", () => {
    const f = extfKopf({ berater: "1234", mandant: "77", wjBeginn: "2026-01-01" }).split(";");
    expect(f[0]).toBe('"EXTF"');
    expect(f[1]).toBe("700");
    // Le champ 13 porte le WJ-Beginn par `datevDatum8`, la porte de Q51 : on
    //  mesure qu il le porte TOUJOURS, pas une chaine ecrite en dur. (Un jour
    //  nu traverse `datevDatum`, qui le relit dans le fuseau de la MACHINE :
    //  juste sous UTC et sous Europe/Berlin, decale d un jour a l ouest de
    //  Greenwich. Ce constat-la n est pas F08 ; il est signale au rapport.)
    expect(f[12]).toBe(datevDatum8("2026-01-01"));
    expect(f[12]).toMatch(/^\d{8}$/);
    expect(f[13]).toBe("4");
  });
});
