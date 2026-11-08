// ============================================================
//  12.08 · DÉFAUT n°111 — UN JOUR PAYÉ DEUX FOIS.
//
//  S-017, mesuré sur le Stundenzettel de FINALTEST-MA-01 en production
//  (Urlaub genehmigt 17.–19.08, Krank genehmigt le 18.08, Vollzeit 168 h) :
//
//      Di  18.08.  Urlaub  …  8
//      Di  18.08.  Krank   …  8
//
//      Grundlohn  79 h × 18,00 €  =  1 422,00 €
//      Krank 24 h   ·   Urlaub 24 h
//
//  Seize heures pour une journée de huit. **144,00 € versés en trop**, sur un
//  seul jour et un seul Mitarbeiter — et le Nachweis est le document qui part
//  chez le conseiller fiscal.
//
//  L'écran énonçait la règle trois lignes plus haut : « …tag ist EIN Tag, er
//  darf nicht in beiden Dokumenten zählen. » Écrite, affichée, pas appliquée.
// ============================================================
import { describe, it, expect } from "vitest";
import { kategorienAusDaten, einTagEineKategorie, KATEGORIE_VORRANG } from "../nachweis.js";

const ma = { id: "m1", name: "FINALTEST-MA-01" };
const urlaub = { typ: "urlaub", status: "genehmigt", name: ma.name, von: "2026-08-17", bis: "2026-08-19" };
const krank = { typ: "krank", status: "genehmigt", fileId: "AU-1" /* 27.10.2026 (R3.2) : Krank AVEC AU */, name: ma.name, von: "2026-08-18", bis: "2026-08-18" };

const kat = (antraege, extra = {}) =>
  kategorienAusDaten({ monat: "2026-08", ma, antraege, ...extra });

describe("n°111 · un jour ne se paie qu'une fois", () => {
  it("① le cas du défaut : trois jours, pas quatre lignes", () => {
    const k = kat([urlaub, krank]);
    expect(k, "17 · 18 · 19 — le 18 ne compte qu'une fois").toHaveLength(3);
    expect(k.reduce((s, x) => s + x.stunden, 0), "24 h, jamais 32").toBe(24);
  });

  it("② le 18.08 porte UNE catégorie, et c'est le Krank", () => {
    const j = kat([urlaub, krank]).find((x) => x.datum === "2026-08-18");
    expect(j.kuerzel).toBe("Krank");
  });

  it("③ …et la ligne DIT ce qui a cédé — pas de tranchage muet", () => {
    const j = kat([urlaub, krank]).find((x) => x.datum === "2026-08-18");
    expect(j.verdraengt, "sinon le lecteur croit que l'Urlaub n'a jamais existé")
      .toBe("Urlaub");
  });

  it("④ l'ordre des Anträge ne décide plus de rien", () => {
    const a = kat([urlaub, krank]).find((x) => x.datum === "2026-08-18");
    const b = kat([krank, urlaub]).find((x) => x.datum === "2026-08-18");
    expect(a.kuerzel).toBe(b.kuerzel);
    expect(a.verdraengt).toBe(b.verdraengt);
  });

  it("⑤ les jours SANS conflit gardent leur catégorie, intacts", () => {
    const k = kat([urlaub, krank]);
    expect(k.find((x) => x.datum === "2026-08-17").kuerzel).toBe("Urlaub");
    expect(k.find((x) => x.datum === "2026-08-19").kuerzel).toBe("Urlaub");
    expect(k.filter((x) => x.verdraengt), "on ne signale que le vrai conflit").toHaveLength(1);
  });

  it("⑥ la priorité est LISIBLE — pas enfouie dans une comparaison (n°53/n°109)", () => {
    // n°223 (17.08) : « Feiertag » entre dans la liste, au-dessus de Krank et
    // d'Urlaub — EFZG §4(2) (malade un férié, la paie suit le férié) et
    // BUrlG §3(2) (un férié pendant les congés n'est pas un jour d'Urlaub).
    expect(KATEGORIE_VORRANG).toEqual(["Büro", "Feiertag", "Krank", "UP", "Urlaub"]);
  });

  it("⑦ Büro l'emporte : un jour réellement travaillé n'est pas une absence", () => {
    const k = einTagEineKategorie([
      { datum: "2026-08-18", kuerzel: "Urlaub", stunden: 8 },
      { datum: "2026-08-18", kuerzel: "Büro", stunden: 8 },
    ]);
    expect(k).toHaveLength(1);
    expect(k[0].kuerzel).toBe("Büro");
    expect(k[0].verdraengt).toBe("Urlaub");
  });

  it("⑧ Krank l'emporte sur la Schulung — l'un est subi, l'autre s'ajourne", () => {
    const k = einTagEineKategorie([
      { datum: "2026-08-24", kuerzel: "UP", stunden: 8 },
      { datum: "2026-08-24", kuerzel: "Krank", stunden: 8 },
    ]);
    expect(k[0].kuerzel).toBe("Krank");
    expect(k[0].verdraengt).toBe("UP");
  });

  it("⑨ deux fois la MÊME catégorie : un jour, pas deux — et rien à signaler", () => {
    const k = einTagEineKategorie([
      { datum: "2026-08-18", kuerzel: "Urlaub", stunden: 8 },
      { datum: "2026-08-18", kuerzel: "Urlaub", stunden: 8 },
    ]);
    expect(k).toHaveLength(1);
    expect(k[0].verdraengt, "il n'y a pas eu de conflit").toBeUndefined();
  });

  it("⑩ le week-end reste hors jeu — la règle des Werktage n'a pas bougé", () => {
    // 22.08 = samedi, 23.08 = dimanche
    const k = kat([{ ...urlaub, von: "2026-08-21", bis: "2026-08-24" }]);
    expect(k.map((x) => x.datum)).toEqual(["2026-08-21", "2026-08-24"]);
  });
});
