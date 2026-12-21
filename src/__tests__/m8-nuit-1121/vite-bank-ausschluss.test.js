// ============================================================
//  M8.planung · nuit 21.11.2026 · n°164 — « --exclude » NE PREND PAS : LES PROJECTS DE VITEST REMPLACENT L'EXCLUDE DE LA CLI.
//
//  Constat ASM (09:56Z, ibwv / 8c71 / ip8l) : `npx vitest run … --exclude <banc>` rejouait quand même le banc exclu
//  (hotfix-1113-register-v5-rendu-browser, 2 h, code 124) : vite.config.js déclare deux `projects` (baenke, zeitbaenke)
//  qui portent CHACUN leur `exclude`, et c'est lui qui vaut. Correctif (sans clé, outil des bancs seul) : la variable
//  d'environnement BANK_AUSSCHLUSS (motifs séparés par des virgules) entre dans AUSSCHLUSS, donc dans les deux projects.
//  Sans la variable : AUSSCHLUSS d'aujourd'hui, octet pour octet.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import process from "node:process";

const laden = async (wert) => {
  vi.resetModules();
  if (wert == null) delete process.env.BANK_AUSSCHLUSS; else process.env.BANK_AUSSCHLUSS = wert;
  const cfg = (await import("../../../vite.config.js")).default;
  const [baenke, zeit] = cfg.test.projects.map((p) => p.test);
  return { racine: cfg.test.exclude, baenke: baenke.exclude, zeit: zeit.exclude };
};
const ALT = process.env.BANK_AUSSCHLUSS;
afterEach(() => { if (ALT == null) delete process.env.BANK_AUSSCHLUSS; else process.env.BANK_AUSSCHLUSS = ALT; });

describe("n°164 · BANK_AUSSCHLUSS atteint les projects de vitest", () => {
  it("avec BANK_AUSSCHLUSS : chaque motif est dans l'exclude de la racine ET des deux projects", async () => {
    const m1 = "src/modules/ln/__tests__/hotfix-1113-register-v5-browser.test.js", m2 = "src/__tests__/**/*-rendu-browser.test.js";
    const r = await laden(` ${m1}, ${m2} ,`);
    for (const liste of [r.racine, r.baenke, r.zeit]) { expect(liste).toContain(m1); expect(liste).toContain(m2); expect(liste).not.toContain(""); }
  });
  it("sans BANK_AUSSCHLUSS (ou vide) : l'exclude d'aujourd'hui, inchangé", async () => {
    const sans = await laden(null);
    const leer = await laden("");
    expect(leer).toEqual(sans);
    expect(sans.racine).toContain("**/node_modules/**");
    expect(sans.racine[0]).toBe("**/node_modules/**");             // la liste commence comme hier
    expect(sans.baenke.length).toBeGreaterThan(sans.racine.length); // baenke = AUSSCHLUSS + ZEITBAENKE, comme hier
  });
});
