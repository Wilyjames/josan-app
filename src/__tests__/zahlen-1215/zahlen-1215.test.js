// ============================================================
//  Z · ZAHLEN 1215 — CHAQUE CHIFFRE « richtig » DU REGISTRE (docs/zahlen/REGISTER-1215.json) CONTRE SA VALEUR D'OR.
//  Une entrée `it` par ligne : le moteur de l'écran, sur le monde fixe (welt.js), sous les clés du train à poser
//  (carte de la prod + hotfix:machbarkeit_paar_1215, hotfix:lesbar_1215, hotfix:regler_messung_1215), rend la valeur
//  d'or (`wert`) et l'écrit comme l'écran (`anzeige`) — celle de la TZ du banc (UTC ou Europe/Berlin, identiques).
//  Quand la ligne dit « prod_heute », la carte de la prod d'aujourd'hui donne AUTRE CHOSE : c'est vérifié aussi.
//  Les lignes « falsch » (corrections 7–15) sont dans wartet-auf-korrektur.test.js, hors de ce banc.
//  Horloge figée : mardi 15.12.2026, 10:00 Berlin. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { JETZT } from "./welt.js";

const REG = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/zahlen/REGISTER-1215.json"), "utf8"));
const TZ = process.env.TZ === "Europe/Berlin" ? "Europe/Berlin" : "UTC";
let M;

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(JETZT));
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k),
    key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  M = await import("./_messen.js");
});
afterAll(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("Z · le registre", () => {
  it("est à jour (scripts/zahlen-register-1215.mjs), et chaque mesure a sa ligne", async () => {
    const G = await import("../../../scripts/zahlen-register-1215.mjs");
    const reg = G.register();
    expect(`${JSON.stringify(reg, null, 1)}\n`).toBe(fs.readFileSync(path.join(process.cwd(), "docs/zahlen/REGISTER-1215.json"), "utf8"));
    expect(G.markdown(reg)).toBe(fs.readFileSync(path.join(process.cwd(), "docs/zahlen/REGISTER-1215.md"), "utf8"));
    const richtig = REG.zeilen.filter((z) => z.stand === "richtig").map((z) => z.id).sort();
    const falsch = REG.zeilen.filter((z) => z.stand === "falsch" && z.banc.startsWith("src/__tests__/zahlen-1215/wartet-auf-korrektur.test.js")).map((z) => z.id).sort();
    expect(Object.keys(M.MESSEN).sort()).toEqual(richtig);
    expect(Object.keys(M.WARTET).sort()).toEqual(falsch);
    for (const z of REG.zeilen) {
      for (const k of ["schirm", "komponente", "motor", "periode", "basis", "einheit", "welt", "banc"]) expect(z[k], `${z.id}.${k}`).toBeTruthy();
      expect(z.gold.rechnung, z.id).toBeTruthy();
      expect(z.gold.UTC, z.id).toBe(z.gold["Europe/Berlin"]);
      if (z.stand === "falsch") expect(z.wartet_auf.korrektur, z.id).toBeGreaterThanOrEqual(7);
    }
  }, 120000);
  it("aucun « h » seul, aucun 0 inventé : les unités des valeurs d'or", () => {
    for (const z of REG.zeilen) {
      if (z.id === "Z-REG-04") continue;   // le texte du moteur ; la page l'écrit « Std. » (hotfix:texte_1214)
      expect(String(z.gold.anzeige), z.id).not.toMatch(/\d\s?h\b/);
    }
  }, 120000);
});

describe(`Z · chaque chiffre « richtig » contre sa valeur d'or (${TZ})`, () => {
  for (const z of REG.zeilen.filter((x) => x.stand === "richtig")) {
    it(`${z.id} · ${z.schirm} · ${z.gold.anzeige}`, async () => {
      await M.karteSetzen("train");
      const m = await M.MESSEN[z.id]();
      expect(m.wert, `${z.id} wert — ${z.gold.rechnung}`).toEqual(z.gold.wert);
      expect(String(m.anzeige).replace(/ /g, " "), `${z.id} anzeige`).toBe(z.gold[TZ]);
      if (z.prod_heute !== undefined) {
        await M.karteSetzen("prod");
        let p;
        try { p = await M.MESSEN[z.id](); } catch (e) { p = { fehler: String(e && e.message) }; }
        expect(p, `${z.id} : la prod d'aujourd'hui diffère (${z.prod_heute})`).not.toEqual(m);
        await M.karteSetzen("train");
      }
    }, 120000);
  }
});
