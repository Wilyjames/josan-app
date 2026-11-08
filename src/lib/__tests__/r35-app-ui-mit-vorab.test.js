// ============================================================
//  R3.5 · 28.10.2026 (perf login) — `app:ui` PART AVEC LA VAGUE DU DÉMARRAGE.
//  Le menu (`setLoaded(true)`) attendait une lecture de `app:ui` lancée SEULE,
//  après la vague des états et les clés de paie : un aller-retour de plus, en
//  série. Elle part maintenant avec `bootVorab` et reste attendue à sa place,
//  juste avant `setLoaded`. Banc (A/B, base avec integration/r34 2168e92e2) :
//  menu master 2,66–2,78 → 2,28–2,37 s, MA 2,63–2,67 → 2,42–2,50 s, 0 écriture.
//  (Sans les correctifs 3.4 — vœu d'anniversaire écrit à l'ouverture — ce
//  même avancement déclenchait une boucle d'écriture refusée chez le MA.)
//   ① la lecture est dans `bootVorab`, la même expression (sans normUi) ;
//   ② entre `bootVorab(` et `setLoaded(true)`, plus de lecture nue de app:ui ;
//     `vorab.ui()` est attendu avant `setLoaded(true)` ;
//   ③ `bootVorab` lance tout au même instant.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { bootVorab } from "../ladeplan.js";

const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");

describe("R3.5 · app:ui avec la vague du démarrage", () => {
  it("① dans bootVorab, sans normUi", () => {
    const i = APP.indexOf("const vorab=bootVorab({");
    expect(i).toBeGreaterThan(0);
    const zeile = APP.slice(i, APP.indexOf("\n", i));
    expect(zeile).toContain('ui:async()=>mitLokalerAnzeige(await sGet("app:ui",null))');
  });
  it("② attendu à sa place, plus de lecture en série", () => {
    const i = APP.indexOf("const vorab=bootVorab({");
    const j = APP.indexOf("setLoaded(true);", i);
    const zwischen = APP.slice(APP.indexOf("\n", i), j);
    expect(zwischen).not.toContain('sGet("app:ui"');
    expect(zwischen).toContain("const u=await vorab.ui();setUiS(u);applyUi(u);");
  });
  it("③ bootVorab lance tout au même instant", async () => {
    const los = [];
    const v = bootVorab({ ui: () => { los.push("ui"); return 2; }, a: () => { los.push("a"); return new Promise((r) => setTimeout(() => r(1), 20)); } });
    await Promise.resolve(); await Promise.resolve();
    expect(los).toEqual(["ui", "a"]);
    expect(await v.ui()).toBe(2);
    expect(await v.a()).toBe(1);
  });
});
