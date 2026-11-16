// ============================================================
//  Rejeu de l'audit du 11.11.2026 (mod-lib, a/rev-lib-1111) — PART A de src/lib.
//  Les commits d'origine touchaient plusieurs parts ; ce banc ne porte que
//  les quatre fichiers de la part A (les autres parts rejouent les leurs) :
//   F2   arbzg.js              la fenêtre « AAAA-MM-JJ » se lit à midi local
//   N1   checkliste.js         « 0.125 » reste un huitième
//   T9   baustellen-adresse.js « Straße, PLZ, Ort » : la ville reste la ville
//   T11  einsatzbereich.js     le 31 février n'est pas un jour
//  Origine : eafb57eed (F2), b4c3f5dc0 (N1), 6d12f7208 (T9, T11).
// ============================================================
import { describe, it, expect } from "vitest";
import { arbzgDurchschnitt, ausgleichFenster } from "../../lib/arbzg.js";
import { sollText } from "../../lib/checkliste.js";
import { adresseZerlegen } from "../../lib/baustellen-adresse.js";
import { istTag } from "../../lib/einsatzbereich.js";

describe("F2 · arbzgDurchschnitt — chaque jour de la fenêtre compte, changement d'heure compris", () => {
  // les jours ouvrables (lundi–samedi) comptés sur le CALENDRIER, sans horloge
  const werktage = (von, bis) => { let n = 0;
    for (let t = Date.parse(von + "T00:00:00Z"); t <= Date.parse(bis + "T00:00:00Z"); t += 86400000) if (new Date(t).getUTCDay() !== 0) n++;
    return n; };
  for (const [bis, wahl] of [["2026-11-11", "6_monate"], ["2026-11-11", "24_wochen"], ["2026-10-26", "24_wochen"], ["2026-04-15", "6_monate"], ["2026-07-15", "24_wochen"], ["2026-03-28", "24_wochen"]]) {
    it(`fenêtre ${wahl} jusqu'au ${bis}`, () => {
      const fenster = ausgleichFenster(bis, wahl);
      const r = arbzgDurchschnitt({ historie: [], fenster });
      expect(r.werktageImFenster).toBe(werktage(fenster.von, fenster.bis));
    });
  }
  it("24 semaines = 144 jours ouvrables, toujours", () => {
    expect(arbzgDurchschnitt({ historie: [], fenster: ausgleichFenster("2026-11-11", "24_wochen") }).werktageImFenster).toBe(144);
  });
});

describe("N1 · checkliste.sollText — « 0.125 » reste un huitième", () => {
  it("le point décimal et la virgule disent la même quantité", () => {
    expect(sollText([{ menge: "0.125", einheit: "m" }])).toBe(sollText([{ menge: "0,125", einheit: "m" }]));
    expect(sollText([{ menge: "0.125", einheit: "m" }])).toBe("0,125 m");
  });
  it("un vrai groupe de milliers ne bouge pas", () => {
    expect(sollText([{ menge: "1.500", einheit: "m" }])).toBe(sollText([{ menge: 1500, einheit: "m" }]));
  });
});

describe("T9 · « Straße, PLZ, Ort » : la ville reste la ville", () => {
  it("PLZ seule entre deux virgules", () => {
    expect(adresseZerlegen("Hauptstr. 1, 69117, Heidelberg")).toEqual({ strasse: "Hauptstr. 1", plz: "69117", ort: "Heidelberg", land: "" });
  });
  it("un vrai pays reste un pays", () => {
    expect(adresseZerlegen("Rue du Port 3, 67000 Strasbourg, Frankreich")).toMatchObject({ plz: "67000", ort: "Strasbourg", land: "Frankreich" });
    expect(adresseZerlegen("Hauptstr. 1, 69117 Heidelberg")).toMatchObject({ plz: "69117", ort: "Heidelberg", land: "" });
  });
});

describe("T11 · un jour impossible n'est pas un jour", () => {
  it("31 février, 31 avril, mois 13", () => {
    for (const s of ["2026-02-31", "2026-04-31", "2026-13-01", "2026-02-29"]) expect(istTag(s), s).toBe(false);
  });
  it("les vrais jours passent (29.02.2028, changements d'heure, fin d'année)", () => {
    for (const s of ["2028-02-29", "2026-03-29", "2026-10-25", "2026-12-31", "2026-01-01"]) expect(istTag(s), s).toBe(true);
    expect(istTag("")).toBe(false); expect(istTag(null)).toBe(false); expect(istTag("01.01.2026")).toBe(false);
  });
});
