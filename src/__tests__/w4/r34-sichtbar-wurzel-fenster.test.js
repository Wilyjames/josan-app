// ============================================================
//  R3.4 · LOHN-PERF (27.10.2026) — LA RACINE EST LA FENÊTRE QUAND LA PAGE
//  DÉFILE PAR LE DOCUMENT. Mesuré dans la build : <html> défile (sh 28 084,
//  ch 1 000) ; SichtbarZeilen le prenait pour racine de l'observateur, qui
//  comparait alors au document entier — tous les gabarits se posaient d'un
//  coup (89 → 0 en une seule longue tâche). ROUGE SANS LE CORRECTIF.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const knoten = (name, parent, { oy = "visible", sh = 100, ch = 100 } = {}) => ({ name, parentElement: parent, __oy: oy, scrollHeight: sh, clientHeight: ch });

describe("R3.4 · sichtbarWurzel", () => {
  it("① la page défile par <html> : racine = fenêtre (null), pas <html>", async () => {
    const html = knoten("html", null, { oy: "auto", sh: 28084, ch: 1000 });
    const body = knoten("body", html);
    const tbody = knoten("tbody", knoten("table", knoten("main", body)));
    vi.stubGlobal("document", { documentElement: html, body, scrollingElement: html });
    vi.stubGlobal("getComputedStyle", (el) => ({ overflowY: el.__oy }));
    const { sichtbarWurzel } = await import("../../components/sichtbarWurzel.js");
    expect(sichtbarWurzel(tbody)).toBe(null);
  });

  it("② un conteneur qui défile (tbl-wrap 600 px) reste la racine", async () => {
    const html = knoten("html", null, { oy: "auto", sh: 28084, ch: 1000 });
    const wrap = knoten("div.tbl-wrap", knoten("main", html), { oy: "auto", sh: 2400, ch: 600 });
    const tbody = knoten("tbody", knoten("table", wrap));
    vi.stubGlobal("document", { documentElement: html, body: null, scrollingElement: html });
    vi.stubGlobal("getComputedStyle", (el) => ({ overflowY: el.__oy }));
    const { sichtbarWurzel } = await import("../../components/sichtbarWurzel.js");
    expect(sichtbarWurzel(tbody)).toBe(wrap);
  });

  it("③ SichtbarZeilen et SichtbarBlock cherchent leur racine par sichtbarWurzel", () => {
    for (const f of ["src/components/SichtbarZeilen.jsx", "src/components/SichtbarBlock.jsx"]) {
      const src = fs.readFileSync(path.resolve(process.cwd(), f), "utf8");
      expect(src, f).toContain('import { sichtbarWurzel } from "./sichtbarWurzel.js";');
      expect(src, f).toMatch(/sichtbarWurzel\(/);
    }
  });
});
