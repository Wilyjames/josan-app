// ============================================================
//  M3 c3ox (29.11.2026) · AKTIONEN — L'ÂGE SE COMPTE EN JOURS DE BERLIN
//
//  aktionen.js l.187-188 (`meldungPrioritaet`) : « N Tage alt » et les points
//  d'ancienneté comparent le jour de création à un `heute` déjà de Berlin
//  (l.179-181). Hier, `tag(m.createdAt)` prenait le jour UTC : un élément créé
//  à 00:30 à Berlin prenait un jour d'âge de trop et atteignait le seuil de
//  7 jours un jour trop tôt. `tag` reste pour `faelligAm`, qui est un jour.
//  Cas : hiver 00:30, été 01:30, bascule du 25.10, sans fuseau, jour seul, illisible.
//  Rouge sur 3cfd9a20df, vert sur la pointe, sous tout fuseau de machine.
// ============================================================
import { describe, it, expect } from "vitest";
import { meldungPrioritaet } from "../aktionen.js";
import { berlinTagPlus } from "../dates.js";

// [cas, createdAt, jour de Berlin de la création]
const FAELLE = [
  ["hiver, 00:30 à Berlin", "2026-11-22T23:30:00Z", "2026-11-23"],
  ["été, 01:30 à Berlin", "2026-07-14T23:30:00.000Z", "2026-07-15"],
  ["bascule du 25.10, 00:30 CEST", "2026-10-24T22:30:00Z", "2026-10-25"],
  ["bascule du 25.10, 00:30 CET le 26.10", "2026-10-25T23:30:00Z", "2026-10-26"],
  ["sans fuseau (lu en UTC)", "2026-11-22T23:30:00", "2026-11-23"],
];
const alter = (createdAt, heute) => meldungPrioritaet({ titel: "Banc", createdAt }, { heute }).gruende.filter((g) => /Tage alt/.test(g));

describe("meldungPrioritaet : l'âge d'un élément créé la nuit", () => {
  for (const [fall, createdAt, tag] of FAELLE) {
    it(`${fall} : 6 jours après le ${tag}, pas encore « 7 Tage alt » ; 7 jours après, si`, () => {
      expect(alter(createdAt, berlinTagPlus(tag, 6))).toEqual([]);
      expect(alter(createdAt, berlinTagPlus(tag, 7))).toEqual(["7 Tage alt"]);
      // `heute` en Date (le défaut) : le jour de Berlin des deux côtés
      expect(alter(createdAt, new Date(Date.parse(createdAt.endsWith("Z") ? createdAt : createdAt + "Z") + 6 * 86400000))).toEqual([]);
    });
  }
  it("les points d'ancienneté n'arrivent pas un jour trop tôt", () => {
    const [, createdAt, tag] = FAELLE[0];
    const p = (heute) => meldungPrioritaet({ titel: "Banc", createdAt }, { heute }).punkte;
    expect(p(berlinTagPlus(tag, 6))).toBe(p(berlinTagPlus(tag, 1)));
    expect(p(berlinTagPlus(tag, 7))).toBeGreaterThan(p(berlinTagPlus(tag, 6)));
  });
  it("jour seul : inchangé", () => {
    expect(alter("2026-11-20", "2026-11-26")).toEqual([]);
    expect(alter("2026-11-20", "2026-11-27")).toEqual(["7 Tage alt"]);
  });
  it("faelligAm, un jour, garde sa lecture : « überfällig » le lendemain", () => {
    const g = meldungPrioritaet({ titel: "Banc", faelligAm: "2026-11-28" }, { heute: "2026-11-29" }).gruende;
    expect(g).toContain("1 Tag überfällig");
  });
  it("illisible : aucun âge, aucun NaN, rien ne tombe", () => {
    const r = meldungPrioritaet({ titel: "Banc", createdAt: "kaputt" }, { heute: "2026-11-29" });
    expect(r.gruende.filter((g) => /Tage alt/.test(g))).toEqual([]);
    expect(Number.isFinite(r.punkte)).toBe(true);
  });
});
