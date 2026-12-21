// ============================================================
//  HOTFIX 14.11 · BANDE DE ZENTRALE À 390 — BANC DE RENDU (navigateur). Joué par M2.nav37 / M2.nav37b SEULEMENT :
//  vitest, arbre gardé (@6dfaaf9adb), env -u des VITE_SUPABASE_*, sous le lanceur-piège v2. Monde local ?dev=dispo,
//  Teamleiter, écran Notation (zone Planung, plusieurs modules) ; requêtes hors 127.0.0.1 refusées et comptées.
//  À 390 (tactile), clair et sombre :
//   ① la bande déborde bien (sinon le banc ne mesure rien : il le dit) ;
//   ② elle porte data-ueberlauf et un VOILE collant (fondu vers son bleu) du côté qui continue, sans masque ;
//   ③ la page ne déborde pas ;
//   ④ (nav37b …1cke) la bande garde sa hauteur de rangée (≤ 64 px) et chaque voile tient dans sa hauteur, sans arrondi :
//      les voiles sont aussi les pseudo-éléments des bagues de la scène (260–336 px, rayon 50 %) et en avaient hérité.
//  Témoin 1440 : la bande ne défile pas, aucun masque posé sur la section.
//  Captures : si RENDU_DIR est posé, zentrale-<breite>-<thème>.png (haut de page).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const DIR = process.env.RENDU_DIR || "";
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"),
    logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 180000);

afterAll(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
  expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
});

async function messen(breite, theme) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, reducedMotion: "reduce", hasTouch: breite <= 640 });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* refusé */ } });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  try {
    await page.goto(basis + "/?dev=dispo");
    await page.getByText("Teamleiter", { exact: true }).first().click({ timeout: 180000 });
    await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 180000 });
    await page.evaluate(() => { const b = document.querySelector('[data-view="notation"]'); if (b) { b.click(); return; } window.history.pushState(null, "", "/notation"); window.dispatchEvent(new PopStateEvent("popstate")); });
    await page.waitForSelector('.shell .content .zentrale[data-anker^="zentrale."]', { timeout: 60000 });
    await page.waitForTimeout(1200);
    if (DIR) await page.screenshot({ path: path.join(DIR, `zentrale-${breite}-${theme}.png`), clip: { x: 0, y: 0, width: breite, height: 360 } });
    return await page.evaluate(() => {
      const z = document.querySelector('.shell .content .zentrale[data-anker^="zentrale."]');
      const s = getComputedStyle(z);
      return { anker: z.getAttribute("data-anker"), sw: z.scrollWidth, cw: z.clientWidth, ueberlauf: z.getAttribute("data-ueberlauf") || "", hoehe: z.getBoundingClientRect().height,
        maske: s.maskImage || s.webkitMaskImage || "none", page: document.documentElement.scrollWidth,
        voile: ["::before", "::after"].map((p) => { const v = getComputedStyle(z, p); return { p, an: v.content !== "none" && v.display !== "none", pos: v.position, bild: v.backgroundImage.slice(0, 80), h: parseFloat(v.height) || 0, rund: v.borderTopLeftRadius, schatten: v.boxShadow }; }) };
    });
  } finally { await ctx.close(); }
}

describe("hotfix 14.11 — la bande de Zentrale à 390 dit qu'elle continue", () => {
  for (const theme of ["hell", "dunkel"]) {
    it(`390 ${theme}`, async () => {
      const m = await messen(390, theme);
      const info = JSON.stringify(m);
      expect(m.sw, "① la bande ne déborde pas : rien à juger ici (choisir un écran plus chargé) " + info).toBeGreaterThan(m.cw);
      expect(["start", "mitte", "ende"], "② data-ueberlauf " + info).toContain(m.ueberlauf);
      // ② le fondu est un VOILE collant vers le bleu de la bande (un masque laissait voir le fond clair de la page : halo, …75aw)
      const an = m.voile.filter((v) => v.an);
      expect(an.length, "② un voile au moins " + info).toBeGreaterThan(0);
      for (const v of an) { expect(v.pos, "② voile collant " + info).toBe("sticky"); expect(v.bild, "② voile en dégradé " + info).toMatch(/linear-gradient/); }
      expect(m.maske, "② plus de masque (halo clair) " + info).toBe("none");
      expect(m.page, "③ la page déborde " + info).toBeLessThanOrEqual(390);
      expect(m.hoehe, "④ bande démesurée " + info).toBeLessThanOrEqual(64);
      for (const v of an) {
        expect(v.h, "④ voile plus haut que la bande " + info).toBeLessThanOrEqual(m.hoehe);
        expect(v.rund, "④ voile arrondi (bague) " + info).toBe("0px");
        expect(v.schatten, "④ voile avec ombre (bague) " + info).toBe("none");
      }
    }, 240000);
  }
  it("témoin 1440 : la bande ne défile pas, aucun fondu sur la section", async () => {
    const m = await messen(1440, "hell");
    expect(m.ueberlauf, JSON.stringify(m)).toBe("");
    expect(m.voile.filter((v) => v.an && v.pos === "sticky"), "aucun voile sans débordement " + JSON.stringify(m)).toEqual([]);
    expect(m.page).toBeLessThanOrEqual(1440);
  }, 240000);
});
