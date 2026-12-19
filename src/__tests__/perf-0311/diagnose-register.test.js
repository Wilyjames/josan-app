// ============================================================
//  PERF 03.11.2026 — les registres de la Diagnose hors du JavaScript de
//  l'écran (gate-sweep.json 2,7 Mo, seiten-abdeckung.json 1,8 Mo).
//  ① aucun import statique des deux JSON dans src (hors bancs et loader) ;
//  ② avant lecture, la Tafel garde ses deux titres et dit « wird geladen » ;
//  ③ après `registerLaden()`, les mêmes registres que les fichiers.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";
import process from "node:process";
import GATE from "../../diagnose/gate-sweep.json";
import ABDECKUNG from "../../diagnose/seiten-abdeckung.json";

const SRC = join(process.cwd(), "src");
function dateien(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (n === "__tests__" || n === "node_modules") continue;
    if (statSync(p).isDirectory()) dateien(p, out);
    else if (/\.(js|jsx|mjs)$/.test(n) && !/\.test\./.test(n)) out.push(p);
  }
  return out;
}

describe("perf-0311 · Diagnose — registres à la demande", () => {
  it("① plus aucun import statique de gate-sweep.json / seiten-abdeckung.json dans l'app", () => {
    const fautifs = dateien(SRC).filter((p) => /^\s*import\s+[^;]*from\s+["'][^"']*(gate-sweep|seiten-abdeckung)\.json["']/m
      .test(readFileSync(p, "utf8")));
    expect(fautifs).toEqual([]);
    const loader = readFileSync(join(SRC, "modules", "diagnose", "registerLaden.js"), "utf8");
    expect(loader).toMatch(/import\("\.\.\/\.\.\/diagnose\/gate-sweep\.json"\)/);
    expect(loader).toMatch(/import\("\.\.\/\.\.\/diagnose\/seiten-abdeckung\.json"\)/);
  });

  it("② ③ avant : les titres et « wird geladen » ; après : les registres eux-mêmes", async () => {
    const { default: GateSweepTafel, GateSweep, SeitenAbdeckung } = await import("../../modules/diagnose/components/GateSweepTafel.jsx");
    const { registerLaden, registerJetzt } = await import("../../modules/diagnose/registerLaden.js");
    expect(registerJetzt()).toEqual({ gate: null, abdeckung: null });
    const vorher = renderToStaticMarkup(createElement(GateSweepTafel));
    expect(vorher).toContain("GATE SWEEP · REPOSITORY-TORE");
    expect(vorher).toContain("SEITEN-ABDECKUNG · ZWEI QUELLEN");
    expect(vorher.split("Register wird geladen").length - 1).toBe(2);
    const r = await registerLaden();
    expect(r.gate).toEqual(GATE);
    expect(r.abdeckung).toEqual(ABDECKUNG);
    expect(registerLaden(), "une seule lecture, la même promesse").toBe(registerLaden());
    const nachher = renderToStaticMarkup(createElement(GateSweepTafel));
    expect(nachher).not.toContain("Register wird geladen");
    expect(nachher).toContain(`<b>${GATE.summe.portes}</b>`);
    expect(renderToStaticMarkup(createElement(GateSweep))).toContain(`<b>${GATE.summe.gruen}</b>`);
    expect(renderToStaticMarkup(createElement(SeitenAbdeckung))).toContain(`<b>${ABDECKUNG.summe.funktionen}</b>`);
  });
});
