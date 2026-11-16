// ============================================================
//  CORR-LIB 4 · 11.11.2026 — UN JOUR VIDE DANS LA LISTE NE FAIT PAS TOMBER
//  L'EXAMEN.
//
//  Vu en chemin dans `quellen.js` : `einweisungenFuerProbe` se garde d'un jour
//  absent pour lire son statut (`t && t.einweisungStatus`), puis lit `t.sid`
//  sans garde ; `feststellungenFuerProbe` lit `t.sid` de même. Un trou dans la
//  liste des jours (`null`) jetait une TypeError, et l'écran de l'AKTE, qui
//  calcule l'examen au rendu, tombait avec elle.
//
//  Un trou n'est pas un jour : il ne produit aucune ligne, et les autres
//  jours gardent exactement la leur.
// ============================================================
import { describe, it, expect } from "vitest";
import { einweisungenFuerProbe, feststellungenFuerProbe } from "../quellen.js";

describe("CORR-LIB 4 · un trou dans les jours du périmètre", () => {
  it("Einweisungen : le trou est sauté, les jours réels gardent leur ligne", () => {
    const tage = [{ sid: "s1", einweisungStatus: "nachweis_erhalten" }, null, { sid: "s2" }, undefined, { sid: "s3", einweisungStatus: "zu_tun" }];
    expect(einweisungenFuerProbe({ tage })).toEqual([
      { sid: "s1", nachweisId: "s1:nachweis_erhalten" }, { sid: "s2" }, { sid: "s3", nachweisId: null },
    ]);
  });

  it("Feststellungen : le trou est sauté, source lue ou non", () => {
    const tage = [{ sid: "s1", tag: "2026-09-21", weekTag: "21.09-27.09.26", bi: 0, d: 0 }, null];
    expect(feststellungenFuerProbe({ tage, durchfuehrung: null, einsaetze: null })).toEqual([{ sid: "s1", tag: "2026-09-21" }]);
    expect(feststellungenFuerProbe({ tage, durchfuehrung: {}, einsaetze: [] })).toEqual([{ sid: "s1", tag: "2026-09-21" }]);
  });

  it("une liste faite seulement de trous reste une réponse vide, pas un « non lu »", () => {
    expect(einweisungenFuerProbe({ tage: [null] })).toEqual([]);
    expect(feststellungenFuerProbe({ tage: [null] })).toEqual([]);
    // Et la règle d'avant ne bouge pas : pas de liste, ou liste vide → `null`.
    expect(einweisungenFuerProbe({ tage: [] })).toBeNull();
    expect(feststellungenFuerProbe({ tage: null })).toBeNull();
  });
});
