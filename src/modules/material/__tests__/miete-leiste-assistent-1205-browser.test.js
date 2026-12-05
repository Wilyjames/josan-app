// ============================================================
//  Audit 05.12 (M11, D7, décision M3) — Material → Mietmaterial : la bulle de l'assistant (.jd-knopf, fixe en bas
//  à droite) couvrait « + Mietmaterial erfassen » en 1280 (bouton x 1053–1235, bulle x 1208–1264, même hauteur).
//  Correction par la mise en page de la barre (.mat-miete-leiste garde à droite la place de la bulle), l'assistant
//  n'est pas touché. Banc dans la VRAIE app (vite, ?demo=dispo, données de démo inventées), profil Materialwirtschaft,
//  clés d'entête de la carte de prod : le bouton ne partage jamais la colonne de la bulle — donc à toute hauteur de
//  défilement — en 1280 et 390, clair et sombre. Rouge sur afd5b1e51c en 1280, vert avec la réserve.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const KARTE = { "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an", "ui:zentrale_kopf_kompakt": "an", "material:miete_formular_zeigen": "an", "material:miete_zeilen": "an" };
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { await browser?.close(); await server?.close(); });

describe("D7 · « + Mietmaterial erfassen » hors de la colonne de la bulle de l'assistant", () => {
  for (const breite of [1280, 390]) for (const dunkel of [false, true]) it(`${breite} ${dunkel ? "sombre" : "clair"}`, async () => {
    const pg = await browser.newPage({ viewport: { width: breite, height: breite === 390 ? 844 : 900 } });
    const fehler = []; pg.on("pageerror", (e) => fehler.push(String(e)));
    await pg.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
    await pg.goto(basis + "/?demo=dispo", { waitUntil: "networkidle" }); await pg.waitForTimeout(1200);
    await pg.evaluate(`(async () => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(${JSON.stringify(KARTE)}); })()`);   // en texte : vitest réécrirait import()
    await pg.getByText("Materialwirtschaft", { exact: true }).first().click(); await pg.waitForTimeout(1500);
    await pg.evaluate((d) => document.documentElement.setAttribute("data-theme", d ? "dark" : "light"), dunkel);
    await pg.evaluate(() => { const c = [...document.querySelectorAll(".side-nav *, .mobbar *, nav *")].filter((e) => e.childElementCount === 0 && e.textContent.trim() === "Material"); c[0].closest("a,button").click(); });
    await pg.waitForTimeout(1300);
    for (const a of ["MaterialPlanung", "Mietmaterial"]) { await pg.evaluate((x) => { [...document.querySelectorAll("button")].filter((e) => e.offsetParent && e.textContent.trim().startsWith(x))[0].click(); }, a); await pg.waitForTimeout(1300); }
    const m = await pg.evaluate(() => {
      const k = [...document.querySelectorAll(".mat-miete-leiste>button")].find((e) => e.offsetParent && /Mietmaterial erfassen/.test(e.textContent));
      const j = [...document.querySelectorAll(".jd-knopf")].find((e) => e.offsetParent || getComputedStyle(e).position === "fixed");
      const kr = k.getBoundingClientRect(), jr = j && j.getBoundingClientRect();
      return { k: [kr.left, kr.right, kr.height], j: jr && jr.width ? [jr.left, jr.right] : null };
    });
    await pg.close();
    expect(fehler).toEqual([]);
    expect(m.j, "la bulle de l'assistant est là (sinon ce banc ne prouve rien)").not.toBe(null);
    expect(m.k[1], `bouton ${m.k} / bulle ${m.j}`).toBeLessThanOrEqual(m.j[0]);
    expect(m.k[2], "cible ≥ 44 px").toBeGreaterThanOrEqual(44);
  }, 180000);
});
