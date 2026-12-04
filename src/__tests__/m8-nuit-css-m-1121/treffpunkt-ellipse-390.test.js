// ============================================================
//  M8.css-mobile · nuit du 21.11.2026 · lot css-m-treffpunkt (base 5e218490a6) — BANC ROUGE PUIS VERT.
//
//  Mesuré au navigateur (vite + Chromium, monde ?dev=ma&welt=palette&mid=ma-13, 390 × 844 tactile,
//  réseau bloqué hors 127.0.0.1), Mitarbeiter → Plan → « Vorherige Woche » :
//  le Treffpunkt d'une carte de Schicht (.mx-sc-tp) est COUPÉ NET — « Parkplatz an der L » puis une
//  lettre tranchée — au lieu de finir par « … ». La règle (styles/ma-app.js) dit bien
//  text-overflow:ellipsis, mais sur une boîte inline-flex : l'ellipse ne vaut que pour une boîte BLOC.
//
//  ROUGE : à 390 px, un .mx-sc-tp qui déborde est une boîte flex (aucune ellipse dessinée).
//  VERT  : sous @media(max-width:560px) la boîte est un bloc ; l'ellipse est dessinée.
//  TÉMOINS : aucun défilement horizontal ; à 1280 px la règle d'avant reste (inline-flex).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function plan(breite, mobil) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin",
    ...(mobil ? { hasTouch: true, isMobile: true } : {}) });
  const page = await ctx.newPage();
  // M13, 04.12 : le monde palette vit la semaine du lundi 09.11.2026 (PALETTE_MONTAG, seedPalette.plan.js).
  // « Vorherige Woche » depuis la semaine COURANTE n'y tombait que du 16 au 22.11 (le banc est du 21.11) :
  // rouge à coup sûr depuis le 23.11. L'horloge du navigateur est fixée au vendredi 20.11.2026 10:00
  // (Berlin), la semaine où le banc a été écrit : la semaine précédente est celle de la palette.
  await page.clock.setFixedTime(new Date("2026-11-20T10:00:00+01:00"));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=ma&welt=palette&mid=ma-13");
  await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 120000 });
  await page.waitForTimeout(800);
  await page.locator("[data-anker=ma-tab-plan]").first().click();
  await page.getByRole("button", { name: "Vorherige Woche" }).click({ timeout: 60000 });
  await page.waitForSelector(".mx-sc-tp", { timeout: 60000 });
  await page.waitForTimeout(600);
  return { ctx, page };
}
const messe = (page) => page.evaluate(() => ({
  hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  tp: [...document.querySelectorAll(".mx-sc-tp")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => { const s = getComputedStyle(e);
    return { text: e.textContent.trim().slice(0, 40), deborde: e.scrollWidth > e.clientWidth + 1, display: s.display, ellipse: s.textOverflow, overflow: s.overflowX }; }),
}));

describe("css-m-treffpunkt · le Treffpunkt trop long finit par « … » (Mitarbeiter, Plan, 390 px)", () => {
  it("390 px : un Treffpunkt qui déborde est une boîte BLOC avec ellipse (pas une boîte flex, qui coupe net)", async () => {
    const { ctx, page } = await plan(390, true);
    const m = await messe(page);
    const longs = m.tp.filter((t) => t.deborde);
    expect(longs.length, "le monde palette porte un Treffpunkt plus long que la carte").toBeGreaterThan(0);
    for (const t of longs) {
      expect(t.ellipse, `« ${t.text} » : text-overflow`).toBe("ellipsis");
      expect(t.overflow, `« ${t.text} » : overflow-x`).toBe("hidden");
      expect(t.display, `« ${t.text} » : l'ellipse ne se dessine que sur une boîte bloc`).toMatch(/^(block|inline-block)$/);
    }
    expect(m.hScroll, "aucun défilement horizontal").toBeLessThanOrEqual(0);
    await ctx.close();
  }, 240000);

  it("témoin 1280 px : la règle du grand écran ne bouge pas (inline-flex, calculé « flex »)", async () => {
    const { ctx, page } = await plan(1280, false);
    const m = await messe(page);
    expect(m.tp.length).toBeGreaterThan(0);
    for (const t of m.tp) expect(t.display, "inline-flex, lu « flex » dans la rangée flex").toBe("flex");
    await ctx.close();
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 240000);
});
