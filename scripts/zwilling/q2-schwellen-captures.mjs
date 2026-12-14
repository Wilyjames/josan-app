// N3 · Q2 reste (13.12.2026), point 3 — captures de la scène q2-schwellen (4 largeurs × clair/sombre) + contrôle : rien d'écrit avant le Ja, le Ja passe par la porte.
// Usage : node scripts/zwilling/q2-schwellen-captures.mjs (vite + playwright chromium déjà installés).
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const OUT = path.join(WURZEL, "docs/z1-rapports/captures-n3-q2-1213"); fs.mkdirSync(OUT, { recursive: true });
const BREITEN = [[2560, 1080], [1920, 1080], [1440, 900], [390, 844]];
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port + "/src/modules/zwillingRegler/__tests__/browser/q2-schwellen.html";
const browser = await chromium.launch();
const bericht = [];
const pruefen = async (page) => page.evaluate(() => {
  const d = document.documentElement;
  return { hscroll: d.scrollWidth > d.clientWidth + 1, selects: document.querySelectorAll("select").length, dates: document.querySelectorAll('input[type="date"]').length,
    roh: /\b(undefined|null|NaN|Error|TypeError|\[object)\b/.test(document.body.innerText), vorschlaege: document.querySelectorAll("[data-vorschlag]").length, schreib: window.__schreib.length,
    tab: !!document.querySelector('[data-tab="schwellen"]') };
});
for (const [w, h] of BREITEN) for (const dark of [0, 1]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e))); page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  await page.goto(`${basis}?dark=${dark}&auf=1`, { waitUntil: "networkidle" });
  await page.waitForSelector("[data-vorschlag]", { timeout: 20000 }); await page.waitForTimeout(600);
  const m = await pruefen(page);
  await page.screenshot({ path: `${OUT}/3-schwellen-${w}-${dark ? "dunkel" : "hell"}.png`, fullPage: true });
  bericht.push({ w, dark, ...m, fehler });
  await page.close();
}
// le Ja, et Verwerfen ; sans droit ; clé AUS
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const fehler = []; page.on("pageerror", (e) => fehler.push(String(e))); page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
await page.goto(basis, { waitUntil: "networkidle" }); await page.waitForSelector("[data-vorschlag]"); await page.waitForTimeout(300);
const vor = await pruefen(page);
await page.click('[data-vorschlag="frist:nachtrag#1:1>2"] [data-geste="schwelle-verwerfen"]'); await page.waitForTimeout(200);
const nachVerwerfen = await pruefen(page);
await page.click('[data-vorschlag="frist:aufnahme#1:5>4"] [data-geste="schwelle-uebernehmen"]'); await page.waitForTimeout(400);
const ja = await page.evaluate(() => ({ schreib: window.__schreib, meldung: (document.querySelector(".zrg-meldung") || {}).textContent || "" }));
await page.reload({ waitUntil: "networkidle" }); await page.waitForSelector("[data-vorschlag]"); await page.waitForTimeout(300);
const nachReload = await pruefen(page);
await page.goto(basis + "?drole=lohn", { waitUntil: "networkidle" }); await page.waitForSelector("[data-vorschlag]"); await page.waitForTimeout(300);
const lohn = await page.evaluate(() => ({ knoepfe: document.querySelectorAll('[data-geste^="schwelle-"]').length, text: document.body.innerText.includes("Nur ansehen") }));
await page.goto(basis + "?aus=1", { waitUntil: "networkidle" }); await page.waitForTimeout(800);
const aus = await pruefen(page);
await page.close();
await browser.close(); await server.close();
const kontrolle = { vor, nachVerwerfen, ja, nachReload, lohn, aus, fehler };
fs.writeFileSync(`${OUT}/3-schwellen-bericht.json`, JSON.stringify({ bericht, kontrolle }, null, 1));
console.log(JSON.stringify({ bericht, kontrolle }, null, 1));
