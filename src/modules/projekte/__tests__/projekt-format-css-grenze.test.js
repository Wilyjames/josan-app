// ============================================================
//  M11 · PROJEKT-FORMAT-1204 — la feuille du module ne sort pas du module (revue indépendante, M3 04.12).
//  (1) Chaque sélecteur de projektFormat.js, chaque alternative de :is()/:where() dépliée, porte le périmètre Projekte
//      (.rf-qm-projekte, .sec.nm, [data-testid=lv-lose], ou une classe/un attribut propre au module) hors de :not()/:has().
//  (2) Dans le navigateur, sous la VRAIE feuille : un `.sec label.btn-ghost.filebtn.full` contenant un input file HORS
//      Projekte garde sa pleine largeur ; le même geste DANS Projekte reste à la largeur de son texte.
//  Avant le correctif, `:is(.sec.nm,.sec) label.btn-ghost:has(>input[type=file])` valait `.sec label…` : le bouton du
//  dehors tombait à max-content.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import postcss from "postcss";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROJEKT_FORMAT_CSS } from "../../../styles/projektFormat.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SCOPE = /rf-qm-projekte|\.sec\.nm|\bpj-|\bnm-|\btrk-|\btrl-|\blv-|data-tracker|data-anker=chefin-nachtrag|data-pj|data-testid=(trl|tracker|lv|nm)|\.mbk-|tarif-matrix/;
const auf = (sel) => { const m = /:(is|where)\(([^()]*)\)/.exec(sel); return m ? m[2].split(",").flatMap((a) => auf(sel.slice(0, m.index) + a.trim() + sel.slice(m.index + m[0].length))) : [sel]; };

describe("projektFormat.js : aucun sélecteur hors du module", () => {
  it("chaque alternative porte le périmètre Projekte", () => {
    const nu = [];
    postcss.parse(PROJEKT_FORMAT_CSS).walkRules((r) => {
      if (r.parent && r.parent.type === "atrule" && /keyframes/.test(r.parent.name)) return;
      for (const sel of r.selectors) for (const alt of auf(sel)) if (!SCOPE.test(alt.replace(/:(not|has)\((?:[^()]|\([^()]*\))*\)/g, ""))) nu.push(alt);
    });
    expect(nu).toEqual([]);
  });
});

let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { await browser?.close(); await server?.close(); });

describe("navigateur : le bouton d'import des autres modules garde sa largeur", () => {
  it.each([1280, 390])("%i px", async (breite) => {
    const page = await browser.newPage({ viewport: { width: breite, height: 800 } });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
    await page.goto(`${basis}/src/modules/projekte/__tests__/browser/css-grenze.html`);
    await page.waitForSelector("body[data-bereit='1']", { timeout: 90000 });
    const m = await page.evaluate(() => {
      const w = (id) => document.getElementById(id).getBoundingClientRect().width;
      const b = document.querySelector("#draussen .sec-b"); const cs = getComputedStyle(b);
      const innenBreite = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      return { aussen: w("aussen"), innen: w("innen"), platz: innenBreite,
        aussenMax: getComputedStyle(document.getElementById("aussen")).maxWidth, innenMax: getComputedStyle(document.getElementById("innen")).maxWidth };
    });
    await page.close();
    expect(m.aussenMax, "hors Projekte : aucune borne posée par projektFormat").not.toBe("max-content");
    expect(m.aussen, `hors Projekte : pleine largeur (${m.aussen} / ${m.platz})`).toBeGreaterThan(m.platz * 0.85);
    expect(m.innenMax, "dans Projekte : la règle du module s'applique").toBe("max-content");
    expect(m.innen).toBeLessThan(m.platz * 0.85);
  }, 120000);
});
