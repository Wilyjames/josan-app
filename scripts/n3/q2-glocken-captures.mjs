// N3 Q2 (13.12.2026), point 1 — captures de la scène src/modules/notifications/__tests__/browser/glocken-buendel.html (modèle : scripts/zwilling/q4-captures.mjs). Usage : node scripts/n3/q2-glocken-captures.mjs . <dossier> [query] [préfixe]
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
const WURZEL = path.resolve(process.argv[2]);
const OUT = path.resolve(process.argv[3]); fs.mkdirSync(OUT, { recursive: true });
const EXTRA = process.argv[4] || ""; const PREFIX = process.argv[5] || "1-glocken";
const BREITEN = (process.env.BREITEN ? JSON.parse(process.env.BREITEN) : [[2560, 1080], [1920, 1080], [1440, 900], [390, 844]]);
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const bericht = [];
for (const [w, h] of BREITEN) for (const dark of [0, 1]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e))); page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  await page.goto(`${basis}/src/modules/notifications/__tests__/browser/glocken-buendel.html?dark=${dark}${EXTRA}`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__fertig === true, null, { timeout: 20000 });
  await page.waitForTimeout(400);
  const m = await page.evaluate(() => {
    const d = document.documentElement; const p = document.querySelector(".nbell-panel"); const r = p && p.getBoundingClientRect();
    const roh = /\b(undefined|null|NaN|Error|TypeError|\[object)\b/.test(document.body.innerText);
    const ueber = [...document.querySelectorAll(".nbell-panel *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === "visible" && e.clientWidth > 0).length;
    return { hscroll: d.scrollWidth > d.clientWidth + 1, panel: r && [Math.round(r.left), Math.round(r.right), innerWidth], selects: document.querySelectorAll("select").length,
      dates: document.querySelectorAll('input[type="date"]').length, roh, ueber, badge: (document.querySelector(".nbell-badge") || {}).textContent,
      zeilen: document.querySelectorAll(".nc-item").length, buendel: document.querySelectorAll(".nc-bd").length, text: document.querySelector(".ncenter").innerText.slice(0, 1500) };
  });
  const f = `${OUT}/${PREFIX}-${w}-${dark ? "dunkel" : "hell"}.png`;
  await page.screenshot({ path: f, fullPage: false });
  bericht.push({ w, dark, ...m, fehler, text: w === 1440 && !dark ? m.text : undefined });
  await page.close();
}
await browser.close(); await server.close();
console.log(JSON.stringify(bericht, null, 1));
