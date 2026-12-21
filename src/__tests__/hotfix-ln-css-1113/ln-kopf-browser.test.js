// ============================================================
//  HOTFIX 13.11 · LN-CSS — BANC DE RENDU (navigateur). À jouer par M2.nav37 / M2.nav37b
//  SEULEMENT : par vitest, arbre gardé (@6dfaaf9adb), env -u des VITE_SUPABASE_*, sous le
//  lanceur-piège v2. Monde local ?dev=dispo (Teamleiter), aucune requête hors 127.0.0.1 (comptée, refusée).
//  Ce qu'il mesure sur l'écran Leistungsnachweise (view=ln), à 1440 / 1100 / 390, clair et sombre :
//   ① le fil VISIBLE ne dit pas « Leistungsnachweise » deux fois et ne finit pas par « › » ;
//   ② la pastille de semaine : flèches ≥ 32 px (≥ 44 px au téléphone), centrée sur le titre (± 2 px)
//      quand ils partagent une ligne, sans cadre ;
//   ③ aucun défilement de côté.
//  Témoin : Wochenplan à 1440, fil sans « › » final.
//  Captures : si RENDU_DIR est posé, un PNG par cas (ln-<breite>-<theme>.png, plan-1440-hell.png).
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

async function oeffnen(view, breite, theme) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 900 }, reducedMotion: "reduce" });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* refusé */ } });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  // 13.11 (rejeu nav37b) : l'Einsatzleitung n'a pas l'écran ln (roles.js) ; le Teamleiter a ln ET plan.
  await page.getByText("Teamleiter", { exact: true }).first().click({ timeout: 180000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 180000 });
  // l'entrée du menu si elle est là (même repliée dans sa Zentrale), sinon l'adresse de l'écran (même chemin qu'un lien : popstate)
  await page.evaluate((v) => { const b = document.querySelector(`[data-view="${v}"]`); if (b) { b.click(); return; } window.history.pushState(null, "", "/" + v); window.dispatchEvent(new PopStateEvent("popstate")); }, view);
  await page.waitForSelector(".shell .main>.mainbar>.wp", { timeout: 60000 });
  await page.waitForTimeout(800);
  return { ctx, page };
}

function messen(page) {
  return page.evaluate(() => {
    const sichtbar = (e) => { if (!e) return false; const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return s.display !== "none" && s.visibility !== "hidden" && r.width > 0 && r.height > 0; };
    const nav = document.querySelector(".shell .main>.nav-faden");
    const stuecke = nav ? [...nav.querySelectorAll(".nav-faden-liste>li>*, .nav-faden-zurueck")].filter(sichtbar).map((e) => e.textContent.replace(/\s+/g, " ").trim()).filter(Boolean) : [];
    const box = (e) => { const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, w: r.width, h: r.height, m: (r.top + r.bottom) / 2 }; };
    const titel = document.querySelector(".shell .main>.mainbar>.mainbar-t");
    const wp = document.querySelector(".shell .main>.mainbar>.wp");
    const pfeile = [...wp.querySelectorAll(":scope>button")].map(box);
    const ws = getComputedStyle(wp);
    return { stuecke, titel: box(titel), wp: box(wp), pfeile, rand: ws.borderTopWidth, sw: document.documentElement.scrollWidth };
  });
}

describe("hotfix LN-CSS 13.11 — rendu de l'écran Leistungsnachweise", () => {
  for (const breite of [1440, 1100, 390]) for (const theme of ["hell", "dunkel"]) {
    it(`ln ${breite} ${theme}`, async () => {
      const { ctx, page } = await oeffnen("ln", breite, theme);
      try {
        const m = await messen(page);
        if (DIR) await page.screenshot({ path: path.join(DIR, `ln-${breite}-${theme}.png`), clip: { x: 0, y: 0, width: breite, height: 260 } });
        expect(m.stuecke.filter((s) => /^‹?\s*Leistungsnachweise\s*›?$/.test(s)).length, JSON.stringify(m.stuecke)).toBeLessThanOrEqual(1);
        expect(m.stuecke.at(-1) || "", JSON.stringify(m.stuecke)).not.toMatch(/›$/);
        const min = breite <= 620 ? 44 : 32;
        expect(m.pfeile).toHaveLength(2);
        for (const p of m.pfeile) { expect(p.w).toBeGreaterThanOrEqual(min); expect(p.h).toBeGreaterThanOrEqual(min); }
        expect(m.rand).toBe("0px");
        if (m.wp.t < m.titel.b && m.titel.t < m.wp.b) expect(Math.abs(m.wp.m - m.titel.m)).toBeLessThanOrEqual(2);
        expect(m.sw).toBeLessThanOrEqual(breite);
      } finally { await ctx.close(); }
    }, 240000);
  }
  it("témoin : Wochenplan 1440, le fil ne finit pas par « › »", async () => {
    const { ctx, page } = await oeffnen("plan", 1440, "hell");
    try {
      const m = await messen(page);
      if (DIR) await page.screenshot({ path: path.join(DIR, "plan-1440-hell.png"), clip: { x: 0, y: 0, width: 1440, height: 260 } });
      expect(m.stuecke.at(-1) || "", JSON.stringify(m.stuecke)).not.toMatch(/›$/);
      expect(m.sw).toBeLessThanOrEqual(1440);
    } finally { await ctx.close(); }
  }, 240000);
});
