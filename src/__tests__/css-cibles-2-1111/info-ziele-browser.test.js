// ============================================================
//  12.11.2026 · M3.css-cibles — wagon W5-cibles ③ : les « ⓘ » des titres (13 × 14 px, tabindex).
//  Vrai toucher sur un carré de 44 px centré (8 points du bord à 0,5 px dedans), en TACTILE (hasTouch → pointer:coarse :
//  le hotfix bureau ① ne les couvre pas) et à la souris. Banc NAVIGATEUR, aucun réseau hors 127.0.0.1.
//  Rouge sur la tête prod (@a6d314d568), vert avec audit/components/nkInfoZiel.css et koordination/components/entscheidungsfeldZiel.css.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const WAHL = { admin: "Administrator", gf: "Geschäftsführung", dispo: "Einsatzleitung", buero: "Verwaltung" };
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]); });

async function schirm(profil, view, breite, touch) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: touch, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText(WAHL[profil], { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  await page.evaluate((v) => document.querySelector(`.side [data-view="${v}"]`).click(), view);
  await page.waitForTimeout(1500);
  return page;
}
const tasten = (page, sel) => page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => e.getBoundingClientRect().width > 0).map((e) => {
  e.scrollIntoView({ block: "center" });
  const r = e.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2, h = 21.5;
  const miss = [[-h, -h], [0, -h], [h, -h], [h, 0], [h, h], [0, h], [-h, h], [-h, 0]].filter(([dx, dy]) => { const t = document.elementFromPoint(cx + dx, cy + dy); return !(t === e || e.contains(t)); }).length;
  return Math.round(r.width) + "x" + Math.round(r.height) + " rate " + miss + "/8";
}), sel);

for (const touch of [true, false]) {
  describe(`W5-cibles · ⓘ des titres (${touch ? "tactile" : "souris"}, 820 px)`, () => {
    for (const [profil, view, sel] of [["admin", "entscheidungen", ".ef-kopf-t .ef-h3 .ef-info"], ["dispo", "abweichungen", ".nk-kopf .nk-h3 .nk-info"]]) {
      it(`${view} : ${sel} répond sur tout le carré de 44 px`, async () => {
        const page = await schirm(profil, view, 820, touch);
        const m = await tasten(page, sel);
        expect(m.length, "ⓘ affichés").toBeGreaterThan(0);
        expect(m.filter((x) => !x.endsWith("rate 0/8")), "ⓘ dont la zone de 44 px ne répond pas").toEqual([]);
        await page.context().close();
      }, 240000);
    }
  });
}
