// ============================================================
//  REVUE dispoteam (11.11.2026) — la cause du rouge « sous charge » du banc de temps dispoteam-modern-browser ①.
//  Ce banc chronomètre le COMMIT React par touche (≈ 2 ms) ; mais chaque touche coûtait en plus deux mises en page
//  du fil entier (zone de saisie remise à « height: auto » puis remesurée) : 22 touches sur 1000 messages = 4,5 s
//  (≈ 200 ms par touche, CDP Performance), donc 41 s de frappe pour les 5 passes — sous charge, le plafond de 120 s
//  du test approchait. L'utilisateur, lui, sentait la frappe traîner. Correction : hooks.js feldHoehe — la hauteur
//  n'est touchée que si elle change (DispoTeamPanel.jsx:357, KommTeam.jsx:147).
//  Le banc COMPTE les mises en page (LayoutCount, un nombre, pas un temps) et vérifie que la zone grandit et
//  rétrécit toujours. Scènes : dispoteam/__tests__/browser/bank.jsx (ancienne fenêtre, 1000 messages) et
//  mod-dispoteam-1111/browser/bank.jsx (écran Team réel). Mode démo, aucun réseau. Données inventées.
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
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function seite(pfad, viewport) {
  const page = await browser.newPage({ viewport });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + pfad);
  return page;
}
async function layoutsBeimTippen(page, sel, text) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  const zahl = async () => (await cdp.send("Performance.getMetrics")).metrics.find((m) => m.name === "LayoutCount").value;
  await page.waitForTimeout(800);
  const vor = await zahl();
  await page.type(sel, text, { delay: 15 });
  await page.waitForTimeout(300);
  return (await zahl()) - vor;
}
const hoehe = (page, sel) => page.$eval(sel, (e) => e.getBoundingClientRect().height);

describe("Revue dispoteam · la zone de saisie ne remet plus le fil en page à chaque touche", () => {
  it("ancienne fenêtre, 1000 messages : ≤ 1 mise en page par touche (avant : 3), et la zone grandit puis rétrécit", async () => {
    const page = await seite("/src/modules/dispoteam/__tests__/browser/bank.html?szene=haken&n=1000&p=40", { width: 1440, height: 900 });
    await page.waitForSelector(".dt-ta", { timeout: 90000 });
    await page.click(".dt-ta");
    const n = "Hallo Ben, kurze Frage".length;
    const l = await layoutsBeimTippen(page, ".dt-ta", "Hallo Ben, kurze Frage");
    expect(l, "mises en page pour " + n + " touches").toBeLessThanOrEqual(n + 4);
    const h1 = await hoehe(page, ".dt-ta");
    await page.keyboard.press("Shift+Enter"); await page.keyboard.press("Shift+Enter"); await page.keyboard.type("dritte Zeile");
    await page.waitForTimeout(200);
    const h3 = await hoehe(page, ".dt-ta");
    expect(h3, "trois lignes : la zone a grandi").toBeGreaterThan(h1 + 10);
    await page.fill(".dt-ta", "kurz");
    await page.waitForTimeout(200);
    expect(await hoehe(page, ".dt-ta"), "texte court : la zone a rétréci").toBeLessThan(h3 - 10);
    await page.close();
  }, 180000);

  it("écran Team (Ganzes Team) : ≤ 1 mise en page par touche, et la zone grandit puis rétrécit", async () => {
    const page = await seite("/src/__tests__/mod-dispoteam-1111/browser/bank.html", { width: 1280, height: 860 });
    await page.waitForSelector('[data-anker="team.chat"]', { timeout: 90000 });
    await page.locator(".row").filter({ hasText: /^Ganzes Team/ }).first().click();
    await page.waitForSelector("textarea#text", { timeout: 10000 });
    await page.click("textarea#text");
    const t = "Hallo Team, kurze Frage";
    const l = await layoutsBeimTippen(page, "textarea#text", t);
    expect(l, "mises en page pour " + t.length + " touches").toBeLessThanOrEqual(t.length + 4);
    const h1 = await hoehe(page, "textarea#text");
    await page.fill("textarea#text", "eins\nzwei\ndrei\nvier");
    await page.waitForTimeout(200);
    const h4 = await hoehe(page, "textarea#text");
    expect(h4).toBeGreaterThan(h1 + 10);
    await page.fill("textarea#text", "x");
    await page.waitForTimeout(200);
    expect(await hoehe(page, "textarea#text")).toBeLessThan(h4 - 10);
    await page.close();
    expect(fremd).toEqual([]);
  }, 180000);
});
