// ============================================================
//  A.l-perf · 11.11.2026 — LA BORNE DU CACHE COMPTE CE QUI EST SERVI.
//
//  La borne `k4-asset-grenze` casse le build quand `assets/` porte plus de
//  fichiers que MAX_ASSETS (public/sw.js) : au-delà, le cache du Service Worker
//  ne tient plus la version complète et un démarrage chaud redevient froid.
//  Elle comptait AUSSI les sourcemaps. Une `*.map` n'est jamais demandée par le
//  navigateur : elle n'entre pas dans ce cache. Les builds de prod n'en émettent
//  aucune ; la course de mesure par module (`--sourcemap`) en émet une par chunk
//  — et la borne cassait sur 254 fichiers dont 121 que personne ne sert.
//
//  LA BORNE N'EST PAS MONTÉE : elle reste MAX_ASSETS, lue dans public/sw.js.
//  Ce banc le tient : un fichier servi de plus casse toujours le build.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { assetGrenze, gezaehlteAssets, maxAssetsAus } from "../../../scripts/lib/chunk-plan.mjs";

const bundle = (liste) => Object.fromEntries(liste.map((f) => [f, {}]));
const jouer = (max, liste) => { let msg = null; assetGrenze(max).generateBundle.call({ error: (m) => { msg = m; throw new Error(m); } }, {}, bundle(liste)); return msg; };

describe("la borne du cache ne compte pas les sourcemaps", () => {
  it("① une sourcemap ne compte pas ; un fichier servi compte", () => {
    expect(gezaehlteAssets(bundle(["assets/a.js", "assets/a.js.map", "assets/b.css", "assets/b.css.map"]))).toEqual(["assets/a.js", "assets/b.css"]);
    expect(gezaehlteAssets(bundle(["index.html", "assets/x.js"])), "seul assets/ compte").toEqual(["assets/x.js"]);
  });

  it("② la borne tient : un fichier servi de plus casse le build, les cartes ne le cassent pas", () => {
    const servis = Array.from({ length: 3 }, (_, i) => "assets/x" + i + ".js");
    const cartes = servis.map((f) => f + ".map");
    expect(() => jouer(3, servis.concat(cartes)), "3 servis + 3 cartes, borne 3 : passe").not.toThrow();
    expect(() => jouer(3, servis.concat(["assets/x3.js"])), "4 servis, borne 3 : casse").toThrow(/4 Dateien > MAX_ASSETS 3/);
  });

  it("③ la borne reste celle de public/sw.js, non montée", () => {
    const max = maxAssetsAus(fs.readFileSync(path.join(process.cwd(), "public/sw.js"), "utf8"));
    expect(max).toBe(140);
  });
});
