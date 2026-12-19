// ============================================================
//  FENÊTRE P · perf:planspiel_ouverture_1219 — la porte : schalter.js (importé par PlanspielTor, avant le démarrage de la ville) pose
//  window.PL_OUVERTURE_1219, que lit la ville (p3-karte, p1-daten). Elle rend true SEULEMENT quand la clé de perf est
//  « an » (perfSchalterAn) ; clé absente, autre valeur, sans lecteur, lecteur qui lève : false (la ville d'hier).
//  Les sources de la ville et le module généré portent les mêmes lignes (régénéré par app-bauen, jamais à la main).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";

let M, IL;
beforeAll(async () => {
  globalThis.window = globalThis.window || {};
  IL = await import("../../../../lib/imLeerlauf.js");
  M = await import("../schalter.js");
});
const src = (p) => fs.readFileSync(path.resolve(__dirname, p), "utf8");

describe("perf:planspiel_ouverture_1219 · la porte", () => {
  it("la porte est posée et suit la clé (AUS par défaut)", () => {
    expect(M.OUVERTURE_SCHALTER).toBe("perf:planspiel_ouverture_1219");
    expect(typeof window.PL_OUVERTURE_1219).toBe("function");
    IL.perfStartLeserSetzen(null); expect(window.PL_OUVERTURE_1219()).toBe(false);
    IL.perfStartLeserSetzen(() => false); expect(window.PL_OUVERTURE_1219()).toBe(false);
    IL.perfStartLeserSetzen((k) => k === "perf:planspiel_vorladen_1219"); expect(window.PL_OUVERTURE_1219()).toBe(false);
    IL.perfStartLeserSetzen(() => { throw new Error("x"); }); expect(window.PL_OUVERTURE_1219()).toBe(false);
    IL.perfStartLeserSetzen((k) => k === "perf:planspiel_ouverture_1219"); expect(window.PL_OUVERTURE_1219()).toBe(true);
    IL.perfStartLeserSetzen(null);
  });
  it("la ville lit la porte : sources et module généré identiques sur ces lignes", () => {
    const gen = src("../planspiel.gen.js"), karte = src("../../../../../docs/planspiel-1215/plan/p3-karte.js"), daten = src("../../../../../docs/planspiel-1215/plan/p1-daten.js");
    for (const q of [karte, daten]) expect(q).toMatch(/window\.PL_OUVERTURE_1219\(\) === true/);
    for (const zeile of [...karte.split("\n"), ...daten.split("\n")].filter((l) => /1219|!!cache|else if \(cache\)/.test(l))) expect(gen).toContain(zeile.trim());
    expect(karte).toMatch(/if \(SCHNELL_1219\(\)\) cacheSpaeter\(\); else cacheBauen\(\);/);
  });
});
