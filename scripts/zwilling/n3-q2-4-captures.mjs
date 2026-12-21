// N3 « reste Q2 », point 4 (13.12.2026) — captures « Prognose gegen Ist », 4 largeurs × clair/sombre (modèle : q4-captures.mjs).
// Usage : node scripts/zwilling/n3-q2-4-captures.mjs <dossier> [query]. Scène : src/modules/zwillingRegler/__tests__/browser/n3-prognose-ist.html
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const EXTRA = process.argv[3] || "";
const PREFIX = process.argv[4] || "4-prognose";
const BREITEN = [[2560, 1080], [1920, 1080], [1440, 900], [390, 844]];
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const bericht = [];
for (const [w, h] of BREITEN) for (const dark of [0, 1]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e))); page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  await page.goto(`${basis}/src/modules/zwillingRegler/__tests__/browser/n3-prognose-ist.html?dark=${dark}${EXTRA ? `&${EXTRA}` : ""}`, { waitUntil: "networkidle" });
  await page.waitForSelector('[data-anker="zwilling.vorausblick"]', { timeout: 20000 });
  await page.waitForTimeout(800);
  const m = await page.evaluate(() => {
    const d = document.documentElement;
    const roh = /\b(undefined|null|NaN|Error|TypeError|\[object)\b/.test(document.body.innerText);
    const breit = [...document.querySelectorAll('[data-anker="zwilling.prognose_ist"] *')].filter((el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === "visible" && el.clientWidth > 0).length;
    return { hscroll: d.scrollWidth > d.clientWidth + 1, selects: document.querySelectorAll("select").length, breit,
      dates: document.querySelectorAll('input[type="date"]').length, roh, karte: !!document.querySelector('[data-anker="zwilling.prognose_ist"]'), text: document.body.innerText.slice(0, 6000) };
  });
  const f = `${OUT}/${PREFIX}-${w}-${dark ? "dunkel" : "hell"}.png`;
  await page.screenshot({ path: f, fullPage: true });
  bericht.push({ w, dark, ...m, fehler, text: w === 1440 && !dark ? m.text : undefined });
  await page.close();
}
await browser.close(); await server.close();
const schlecht = bericht.filter((b) => b.hscroll || b.selects || b.dates || b.roh || b.fehler.length);
console.log("captures", bericht.length, "problèmes", schlecht.length, JSON.stringify(bericht));
