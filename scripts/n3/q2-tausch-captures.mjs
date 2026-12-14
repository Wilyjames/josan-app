// N3 Q2 point 2 (13.12.2026) — captures du Tausch vérifié, d après scripts/zwilling/q4-captures.mjs (4 largeurs × clair/sombre).
// Usage : node scripts/n3/q2-tausch-captures.mjs. Scène : src/modules/antraege/__tests__/browser/tausch-pruefung-1213.html
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const OUT = path.join(WURZEL, "docs/z1-rapports/captures-n3-q2-1213"); fs.mkdirSync(OUT, { recursive: true });
const BREITEN = [[2560, 1080], [1920, 1080], [1440, 900], [390, 844]];
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const bericht = [];
for (const [w, h] of BREITEN) for (const dark of [0, 1]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e))); page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  await page.goto(`${basis}/src/modules/antraege/__tests__/browser/tausch-pruefung-1213.html?dark=${dark}`, { waitUntil: "networkidle" });
  await page.waitForSelector('[data-anker="tausch-pruefung"][data-stufe="ok"]', { timeout: 30000 });
  await page.waitForTimeout(400);
  // l'interrupteur de la 2e carte reste tel quel (Einweisung offen) ; on n'allume rien
  const m = await page.evaluate(() => {
    const d = document.documentElement;
    const roh = /\b(undefined|null|NaN|Error|TypeError|\[object)\b/.test(document.body.innerText);
    const breit = [...document.querySelectorAll(".tpr, .tpr *")].filter((e) => e.getBoundingClientRect().right > d.clientWidth + 1).length;
    return { hscroll: d.scrollWidth > d.clientWidth + 1, breit, selects: document.querySelectorAll("select").length,
      dates: document.querySelectorAll('input[type="date"]').length, roh, stufen: [...document.querySelectorAll("[data-stufe]")].map((e) => e.dataset.stufe).join(","),
      ma: !!document.querySelector('[data-anker="tausch-pruefung-ma"]'), text: document.body.innerText.slice(0, 5000) };
  });
  const f = `${OUT}/2-tausch-${w}-${dark ? "dunkel" : "hell"}.png`;
  await page.screenshot({ path: f, fullPage: true });
  bericht.push({ w, dark, ...m, fehler, text: undefined });
  if (w === 1440 && !dark && process.env.Q2_TEXT) fs.writeFileSync(process.env.Q2_TEXT, m.text);
  await page.close();
}
await browser.close(); await server.close();
console.log(JSON.stringify(bericht, null, 1));
