// ============================================================
//  BANC · K3/fn-assistent, tour 3.
//  B1 : le ctxFuer d'App.jsx (l.5973 et 6167) ne porte plus de paramètre `dd`
//       inutilisé ; le contexte est le même pour tous les jours.
//  M2 : la garde « plan » (a) précède TOUTE lecture du monde et (b) vit aussi
//       DANS chaque famille (fachFrageStellen appelé seul) : les deux se
//       testent, pour qu'aucun des deux ne puisse disparaître en silence.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { frageStellen } from "../faktenraum.js";
import { fachFrageStellen } from "../fachfragen.js";
import { welt as basisWelt } from "./s8-welt.js";

const SRC = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8").split("\n");
const OHNE_PROFIL = { drole: null, person: { name: "Ma Ter" } };
const FRAGEN4 = [
  ["Was wäre wenn Adel Muster ausfällt?", "simulation"],
  ["Auffälligkeiten?", "anomalie"],
  ["Vergleiche Oktober mit September", "vergleich"],
  ["Monatsabschluss Schritt für Schritt", "prozedur"],
];

describe("B1 · ctxFuer sans paramètre inutile (App.jsx 5973 et 6167)", () => {
  for (const n of [5973, 6167]) {
    it("ligne " + n + " : ctxFuer sans paramètre inutile, par le module partagé", () => {
      expect(SRC[n - 1]).toContain("ctxFuer:assistentCtxFuer({data,");
      expect(SRC[n - 1]).not.toContain("ctxFuer:(dd)=>");
    });
  }
  it("le nombre de lignes d'App.jsx est inchangé", () => {
    expect(fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8").split("\n").length - 1).toBe(22520);
  });
});

describe("M2 · la garde « plan » avant toute lecture", () => {
  const lesen = () => new Proxy({}, { get(_, k) { if (typeof k === "symbol") return undefined; throw new Error("monde lu : " + String(k)); } });
  for (const [q, art] of FRAGEN4) {
    it(`« ${art} » sans profil : refus nommé, et le monde n'est PAS lu`, () => {
      const e = frageStellen(q, OHNE_PROFIL, lesen());
      expect(e.erkannt).toBe(true);
      expect(e.frage).toBe(art);
      expect(e.refus).toMatchObject({ code: "kein_recht" });
      expect(e.antwort).toBeNull();
    });
    it(`« ${art} » : la famille refuse aussi seule (fachFrageStellen), profil absent`, () => {
      const e = fachFrageStellen(q, OHNE_PROFIL, basisWelt(), { personen: [] });
      expect(e.refus, art).toMatchObject({ code: "kein_recht" });
      expect(e.antwort, art).toBeNull();
    });
    it(`« ${art} » : kontext null refuse aussi`, () => {
      const e = fachFrageStellen(q, null, basisWelt(), { personen: [] });
      expect(e.refus, art).toMatchObject({ code: "kein_recht" });
    });
  }
  it("le témoin : un profil qui a le plan est servi", () => {
    const e = frageStellen("Auffälligkeiten?", { drole: "einsatzleiter", person: { name: "E M" } }, basisWelt());
    expect(e.refus).toBeNull();
    expect(e.antwort).not.toBeNull();
  });
});
