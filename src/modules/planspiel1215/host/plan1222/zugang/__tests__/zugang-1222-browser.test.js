// AU-11.2 · la ville à 320, 390, 768, 1440 px et à 200 % (scène plan-1222, DONNÉES INVENTÉES, réseau coupé) :
// ① aucun bouton de la barre du bas coupé, la croix d'un panneau cliquable ; ② clavier : chaque élément atteint montre son focus ;
// ③ mouvement réduit : rien ne bouge ; ④ clé AUS : aucune feuille.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEPOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../../../.."), KEY = "planspiel:plan_konzept_1222", Z = "planspiel:zugang_1222", MODI = "planspiel:ville_modi_1222";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: DEPOT, configFile: path.join(DEPOT, "vite.config.js"), logLevel: "silent", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = `http://127.0.0.1:${server.httpServer.address().port}`; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function stadt(breite, an, gross = false) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite < 360 ? 640 : breite < 700 ? 844 : 900 }, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" }), p = await ctx.newPage();
  await p.route("**/*", (x) => { const u = new URL(x.request().url()); return u.hostname === "127.0.0.1" || /^(data|blob):$/.test(u.protocol) ? x.continue() : x.abort(); });
  await p.goto(`${basis}/scripts/planspiel-plan-1222/szene/plan.html?p=chefin&alle=1&an=${an.join(",")}`, { timeout: 90000 });
  if (gross) await p.addStyleTag({ content: "html{font-size:200% !important}" });
  await p.click('[data-geste="planspiel-reiter-planspiel"]', { timeout: 90000 });
  await p.waitForFunction(() => window.PL_BEREIT === true && document.getElementById("ps1215-plan1222-design") && document.querySelector(".plan1222"), null, { timeout: 90000 });
  await p.waitForTimeout(3000);
  return { p, zu: () => ctx.close() };
}
const zumachen = async (p) => { const k = p.locator(".ps1215-tor .pl-seite:not([hidden]) .pl-zu").first(); if (await k.count()) await k.click({ timeout: 8000 }); await p.waitForTimeout(800); };
const leiste = (p) => p.evaluate(() => { const n = document.querySelector(".ps1215-tor .pl-fragen"), r = n.getBoundingClientRect(); return [...n.querySelectorAll("button")].filter((b) => { const q = b.getBoundingClientRect(); return q.left < r.left - 1 || q.right > r.right + 1; }).map((b) => b.textContent.trim()); });

describe("accès à la ville", () => {
  for (const [breite, gross] of [[320, false], [390, false], [768, false], [1440, false], [1440, true]]) {
    it(`① ${breite}${gross ? " à 200 %" : ""} : barre entière, panneau refermable`, async () => {
      const { p, zu } = await stadt(breite, [KEY, Z, MODI], gross);
      await zumachen(p);
      expect(await leiste(p)).toEqual([]);
      await p.waitForSelector(".ps1215 .vm-leiste", { timeout: 60000 }); await p.waitForTimeout(1000);
      expect(await p.evaluate(() => [...document.querySelectorAll(".ps1215 .vm-leiste button")].filter((b) => { const q = b.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !b.contains(t); }).map((b) => b.textContent.trim()))).toEqual([]);
      await zu();
    }, 240000);
  }
  it("② clavier et ③ mouvement réduit (1440)", async () => {
    const { p, zu } = await stadt(1440, [KEY, Z]);
    await zumachen(p);
    const ohne = [];
    for (let i = 0; i < 40; i += 1) {
      await p.keyboard.press("Tab");
      const w = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const s = getComputedStyle(e); return (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none" || (e.ownerSVGElement && e.querySelector("*")) ? null : e.outerHTML.slice(0, 80); });
      if (w) ohne.push(w);
    }
    expect(ohne).toEqual([]);
    expect(await p.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && (a.effect?.getTiming().duration || 0) > 20).length)).toBe(0);
    await zu();
  }, 240000);
  it("④ clé AUS : aucune feuille", async () => {
    const { p, zu } = await stadt(390, [KEY]);
    expect(await p.evaluate(() => !!document.getElementById("ps1215-plan1222-zugang"))).toBe(false);
    await zu();
  }, 240000);
});
