// Captures locales (127.0.0.1 seulement, démo palette, MA-13 = Sakra fictif) de la carte « Zeiterfassung — mein Team ».
// Usage : node scripts/captures-ze-team-desktop-1118/capture.mjs <etiquette> [an]
//   an → la clé ui:ze_team_desktop est ÉMULÉE par son attribut (zeTeamDesktopAttribute : data-zed), comme les bancs du dépôt
//        (la démo ne lit pas app_config). Sans « an » : AUS.
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";
const HIER = path.dirname(fileURLToPath(import.meta.url)), WURZEL = path.resolve(HIER, "../..");
const [etik = "avant", modus = ""] = process.argv.slice(2);
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const browser = await chromium.launch();
const out = {};
try {
  for (const breite of [390, 1280, 1440, 1920]) {
    const ctx = await browser.newContext({ viewport: { width: breite, height: breite < 820 ? 844 : 900 }, timezoneId: "Europe/Berlin", deviceScaleFactor: 1, ...(breite < 820 ? { hasTouch: true, isMobile: true } : {}) });
    const p = await ctx.newPage();
    await p.route("**/*", (r) => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.protocol === "data:") ? r.continue() : r.abort(); });
    await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
    await p.goto("http://127.0.0.1:" + server.httpServer.address().port + "/ma/plan?dev=ma&welt=palette&mid=ma-13");
    await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 180000 }); await p.waitForTimeout(2500);
    await p.locator('[data-anker="ma-tab-plan"]').first().click(); await p.waitForTimeout(1500);
    const karten = p.locator(".mx-pl-days button, .mx-pl-days article");
    for (let i = 0; i < Math.min(await karten.count(), 5); i++) { await karten.nth(i).click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(800); if (await p.locator('[data-anker="ma-sakra-zeit"]').count()) break; }
    if (modus === "an") await p.evaluate(() => document.querySelectorAll('[data-anker="ma-sakra-zeit"]').forEach((k) => k.setAttribute("data-zed", "")));
    await p.waitForTimeout(600);
    const k = p.locator('[data-anker="ma-sakra-zeit"]').last();
    await k.scrollIntoViewIfNeeded().catch(() => {});
    const f = path.join(HIER, `${etik}-${breite}.png`);
    await p.screenshot({ path: f });
    await k.screenshot({ path: path.join(HIER, `${etik}-${breite}-karte.png`) }).catch(() => {});
    out[breite] = await p.evaluate(() => { const k = [...document.querySelectorAll('[data-anker="ma-sakra-zeit"]')].pop(); const r = k && k.getBoundingClientRect(); const s = k && k.closest(".mx-sheet"); const sr = s && s.getBoundingClientRect();
      return { n: document.querySelectorAll('[data-anker="ma-sakra-zeit"]').length, karte: r && [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], sheet: sr && [Math.round(sr.x), Math.round(sr.width)], html: k && k.outerHTML.length }; });
    await ctx.close();
  }
} finally { await browser.close(); await server.close(); }
console.log(JSON.stringify(out));
