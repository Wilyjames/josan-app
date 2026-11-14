// ============================================================
//  C2 · LA BORNE D'ASSETS NE COMPTE PAS LES SOURCEMAPS — PERF, train 41 (14.11.2026).
//  Repris de A.l-perf @3fadf21efd. Une sourcemap n'est jamais demandée par le
//  navigateur : elle n'entre pas dans le cache du Service Worker, donc elle ne
//  peut pas refroidir un démarrage chaud. Les builds de prod n'en émettent
//  aucune ; une course de MESURE avec --sourcemap en émet une par chunk, et la
//  borne arrêtait alors le build — au moment précis où l'on voulait mesurer.
//  La borne N'EST PAS montée : elle reste MAX_ASSETS de public/sw.js.
// ============================================================
import { describe, it, expect } from "vitest";
import { gezaehlteAssets, assetGrenze, maxAssetsAus } from "../../../scripts/lib/chunk-plan.mjs";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const ctx = { error: (m) => { throw new Error(m); } };
const paquet = (n, suffixe = ".js") => Object.fromEntries(Array.from({ length: n }, (_, i) => [`assets/x${i}${suffixe}`, {}]));

describe("C2 · la borne d'assets", () => {
  it("① une sourcemap ne compte pas ; un .js, oui", () => {
    expect(gezaehlteAssets({ "assets/a.js": {}, "assets/a.js.map": {} })).toEqual(["assets/a.js"]);
    expect(gezaehlteAssets({ "assets/a.css": {}, "assets/a.css.map": {} })).toEqual(["assets/a.css"]);
  });

  it("② ce qui n'est pas sous assets/ ne compte pas non plus (index.html)", () => {
    expect(gezaehlteAssets({ "index.html": {}, "assets/a.js": {} })).toEqual(["assets/a.js"]);
    expect(gezaehlteAssets(null), "un bundle vide ne lève pas").toEqual([]);
  });

  it("③ la borne n'est PAS montée : à MAX_ASSETS + 1 vrais fichiers, le build casse encore", () => {
    expect(() => assetGrenze(3).generateBundle.call(ctx, {}, paquet(3))).not.toThrow();
    expect(() => assetGrenze(3).generateBundle.call(ctx, {}, paquet(4))).toThrow(/MAX_ASSETS/);
  });

  it("④ une course de mesure (--sourcemap) ne casse plus le build", () => {
    const mesure = { ...paquet(3), ...paquet(3, ".js.map") };   // 3 chunks + leurs 3 cartes
    expect(Object.keys(mesure)).toHaveLength(6);
    expect(() => assetGrenze(3).generateBundle.call(ctx, {}, mesure),
      "avant : 6 > 3 et le build s'arrêtait").not.toThrow();
  });

  it("⑤ et la borne reste celle de public/sw.js, pas un chiffre écrit ici", () => {
    const sw = fs.readFileSync(path.join(process.cwd(), "public/sw.js"), "utf8");
    const max = maxAssetsAus(sw);
    expect(max).toBeGreaterThanOrEqual(100);
    expect(() => assetGrenze(max).generateBundle.call(ctx, {}, paquet(max))).not.toThrow();
    expect(() => assetGrenze(max).generateBundle.call(ctx, {}, paquet(max + 1))).toThrow(/MAX_ASSETS/);
  });
});
