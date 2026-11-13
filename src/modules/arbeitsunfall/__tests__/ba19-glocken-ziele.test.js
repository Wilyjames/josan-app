// ============================================================
//  BA-19 (train 37) — chaque cloche Arbeitsunfall s'ouvre chez SON destinataire.
//  Le 36 avait émis view « verwaltung » + tab « verbandbuch » et view « dispo » :
//  aucun écran ne leur correspondait (« Öffnen » → écran blanc).
// ============================================================
import { describe, it, expect } from "vitest";
import { unfallGlocken } from "../logic.js";
import { zielErreichbar } from "../../notifications/logic.js";

const r = { id: "u1", ma_name: "MA Test", baustelle: "BS 1", unfall_am: "2026-11-12T06:40:00Z" };

describe("BA-19 · cibles des cloches Arbeitsunfall", () => {
  const glocken = unfallGlocken(r);
  it("deux cloches, sans tab (espace Mitarbeiter) ni vue fantôme", () => {
    expect(glocken.map((g) => [g.an, g.ziel])).toEqual([
      ["dispo:verwaltung", { view: "medizinisch" }],
      ["dispo:einsatzleiter", { view: "plan" }],
    ]);
  });
  it("chaque cible est ouvrable par le profil destinataire (allow de roles.js)", () => {
    for (const g of glocken) {
      const drole = g.an.split(":")[1];
      expect(zielErreichbar(g, { art: "dispo", drole }), `${g.an} → ${g.ziel.view}`).toBe(true);
    }
  });
});
