// MESURE · ligne 32 (13.12.2026) — captures « Kette der Stunde » avec le maillon 7 mesuré depuis les Abrufe du LV
// (scène hotfix-kette.html?v=erfasst&wahr=1&mess=1, vue d'hier et vue premium, maillon Bilanz ouvert), 4 largeurs × clair/sombre.
// Usage : node scripts/zwilling/bilanz32-captures.mjs <dossier> [maillon ouvert : bilanz | nachgewiesen (ligne 30)] [requête en plus : « &lv=1 » (ligne 20)]
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const OUT = process.argv[2]; const GLIED = process.argv[3] || "bilanz";   // ligne 30 : « nachgewiesen »
const EXTRA = process.argv[4] || "";   // ligne 20 : « &lv=1 » (enveloppes LV en heures)
fs.mkdirSync(OUT, { recursive: true });
const BREITEN = [[2560, 1080], [1920, 1080], [1440, 900], [390, 844]];
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const bericht = [];
for (const premium of [0, 1]) for (const [w, h] of BREITEN) for (const dark of [0, 1]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e))); page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  await page.goto(`${basis}/src/modules/zwillingRegler/__tests__/browser/hotfix-kette.html?v=erfasst&wahr=1&mess=1&premium=${premium}&dark=${dark}${EXTRA}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  const knopf = page.locator(`button[data-glied="${GLIED}"]`).first();
  if (await knopf.count()) { await knopf.click(); await page.waitForTimeout(300); }
  const m = await page.evaluate(() => { const d = document.documentElement; return { hscroll: d.scrollWidth > d.clientWidth + 1, selects: document.querySelectorAll("select").length, dates: document.querySelectorAll('input[type="date"]').length, roh: /\b(undefined|NaN|TypeError|\[object)\b/.test(document.body.innerText), text: document.body.innerText.slice(0, 6000) }; });
  const name = `${premium ? "premium" : "kette"}-${w}-${dark ? "dunkel" : "hell"}`;
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
  bericht.push({ name, hscroll: m.hscroll, selects: m.selects, dates: m.dates, roh: m.roh, fehler });
  if (w === 1440 && !dark) fs.writeFileSync(`${OUT}/${premium ? "premium" : "kette"}.txt`, m.text);
  await page.close();
}
await browser.close(); await server.close();
fs.writeFileSync(`${OUT}/bericht.json`, JSON.stringify(bericht, null, 1));
const schlecht = bericht.filter((b) => b.hscroll || b.selects || b.dates || b.roh || b.fehler.length);
console.log("captures", bericht.length, "problèmes", schlecht.length, JSON.stringify(schlecht.slice(0, 5)));
