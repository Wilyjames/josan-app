// MESURE · ligne 49 (13.12.2026, + points de la ligne 44 repris de HF1) — captures du Leitstand (scène leitstand.html?einheit=1, vue classique et premium),
// 4 largeurs × clair/sombre. Usage : node scripts/zwilling/einheit-captures.mjs <dossier>
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const BREITEN = [[2560, 1080], [1920, 1080], [1440, 900], [390, 844]];
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const bericht = [];
for (const P of [0, 1]) for (const [w, h] of BREITEN) for (const dark of [0, 1]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e))); page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  await page.goto(`${basis}/src/modules/zwillingRegler/leitstand/__tests__/browser/leitstand.html?einheit=1&premium=${P}&dark=${dark}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  const m = await page.evaluate(() => { const d = document.documentElement; return { hscroll: d.scrollWidth > d.clientWidth + 1, selects: document.querySelectorAll("select").length, dates: document.querySelectorAll('input[type="date"]').length, roh: /\b(undefined|NaN|TypeError|\[object)\b/.test(document.body.innerText), text: document.body.innerText.slice(0, 6000) }; });
  await page.screenshot({ path: `${OUT}/leitstand${P ? "-premium" : ""}-${w}-${dark ? "dunkel" : "hell"}.png`, fullPage: true });
  bericht.push({ P, w, dark, hscroll: m.hscroll, selects: m.selects, dates: m.dates, roh: m.roh, fehler });
  if (w === 1440 && !dark) fs.writeFileSync(`${OUT}/leitstand${P ? "-premium" : ""}.txt`, m.text);
  await page.close();
}
await browser.close(); await server.close();
fs.writeFileSync(`${OUT}/bericht.json`, JSON.stringify(bericht, null, 1));
const schlecht = bericht.filter((b) => b.hscroll || b.selects || b.dates || b.roh || b.fehler.length);
console.log("captures", bericht.length, "problèmes", schlecht.length, JSON.stringify(schlecht.slice(0, 5)));
