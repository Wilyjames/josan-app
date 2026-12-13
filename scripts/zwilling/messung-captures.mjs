// MESURE (13.12.2026) — captures « Mein Regelkreis » avec la mesure (zwilling:messung_alles_1213), 4 largeurs × clair/sombre.
// Usage : node scripts/zwilling/messung-captures.mjs <dossier> [profil,profil,…]. Scène : src/modules/zwillingRegler/messung/__tests__/browser/messung.html ; MESSUNG_EXTRA="&leer=1" pour les sources vides
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const EXTRA = process.env.MESSUNG_EXTRA || "";
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const PROFILE = (process.argv[3] || "master,chefin,lohn,projektmanager,fuhrpark,verwaltung,qm,material,unterkunft,fahrgemeinschaft,statistiker").split(",");
const BREITEN = [[2560, 1080], [1920, 1080], [1440, 900], [390, 844]];
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const bericht = [];
for (const p of PROFILE) for (const [w, h] of BREITEN) for (const dark of [0, 1]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e))); page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  await page.goto(`${basis}/src/modules/zwillingRegler/messung/__tests__/browser/messung.html?p=${p}&dark=${dark}${EXTRA}`, { waitUntil: "networkidle" });
  await page.waitForSelector("[data-messung-profil] section, [data-messung-profil] div", { timeout: 20000 });
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => {
    const d = document.documentElement;
    const roh = /\b(undefined|null|NaN|Error|TypeError|\[object)\b/.test(document.body.innerText);
    return { hscroll: d.scrollWidth > d.clientWidth + 1, selects: document.querySelectorAll("select").length,
      dates: document.querySelectorAll('input[type="date"]').length, roh, text: document.body.innerText.slice(0, 4000) };
  });
  const f = `${OUT}/${p}-${w}-${dark ? "dunkel" : "hell"}.png`;
  await page.screenshot({ path: f, fullPage: true });
  bericht.push({ p, w, dark, ...m, fehler, text: undefined, textLen: m.text.length });
  if (w === 1440 && !dark) fs.writeFileSync(`${OUT}/${p}.txt`, m.text);
  await page.close();
}
await browser.close(); await server.close();
fs.writeFileSync(`${OUT}/bericht.json`, JSON.stringify(bericht, null, 1));
const schlecht = bericht.filter((b) => b.hscroll || b.selects || b.dates || b.roh || b.fehler.length);
console.log("captures", bericht.length, "problèmes", schlecht.length, JSON.stringify(schlecht.slice(0, 10)));
