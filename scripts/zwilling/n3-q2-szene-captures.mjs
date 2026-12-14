// N3 « reste Q2 » (13.12.2026) — captures d'une scène navigateur, 4 largeurs × clair/sombre (modèle : n3-q2-4-captures.mjs).
// Usage : node scripts/zwilling/n3-q2-szene-captures.mjs <scène .html relative à la racine> <dossier> <préfixe> <sélecteur attendu> [query]
// Optionnel : N3_KLICK=<texte à cliquer d'abord> (ex. ouvrir un projet), N3_ZIEL=<sélecteur> (capture de la section qui le
// contient, à la largeur de la fenêtre, au lieu de la page entière).
// Ex. : node scripts/zwilling/n3-q2-szene-captures.mjs src/modules/zwillingRegler/__tests__/browser/n3-engpass.html docs/z1-rapports/captures-n3-q2-1213 a1-engpass '[data-anker="zwilling.engpass_traeger"]'
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const [SZENE, OUT, PREFIX, WARTE, EXTRA = ""] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const BREITEN = [[2560, 1080], [1920, 1080], [1440, 900], [390, 844]];
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const bericht = [];
for (const [w, h] of BREITEN) for (const dark of [0, 1]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e))); page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  await page.goto(`${basis}/${SZENE}?dark=${dark}${EXTRA ? `&${EXTRA}` : ""}`, { waitUntil: "networkidle" });
  if (process.env.N3_KLICK) {
    await page.waitForSelector("body *", { timeout: 20000 });
    await page.getByText(process.env.N3_KLICK, { exact: true }).filter({ visible: true }).first().click({ timeout: 90000 });
  }
  await page.waitForSelector(WARTE, { timeout: 60000 });
  await page.waitForTimeout(800);
  const m = await page.evaluate((sel) => {
    const d = document.documentElement;
    const roh = /\b(undefined|null|NaN|Error|TypeError|\[object)\b/.test(document.body.innerText);
    const breit = [...document.querySelectorAll(`${sel} *`)].filter((el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === "visible" && el.clientWidth > 0 && !/^(svg|path|circle|rect)$/i.test(el.tagName)).length;
    return { hscroll: d.scrollWidth > d.clientWidth + 1, selects: document.querySelectorAll("select").length, breit,
      dates: document.querySelectorAll('input[type="date"]').length, roh, text: document.body.innerText.slice(0, 6000) };
  }, WARTE);
  const f = `${OUT}/${PREFIX}-${w}-${dark ? "dunkel" : "hell"}.png`;
  if (process.env.N3_ZIEL) await page.locator(process.env.N3_ZIEL).first().locator("xpath=ancestor::section[1]").screenshot({ path: f });
  else await page.screenshot({ path: f, fullPage: true });
  bericht.push({ w, dark, ...m, fehler, text: w === 1440 && !dark ? m.text : undefined });
  await page.close();
}
await browser.close(); await server.close();
const schlecht = bericht.filter((b) => b.hscroll || b.selects || b.dates || b.roh || b.breit || b.fehler.length);
console.log("captures", bericht.length, "problèmes", schlecht.length, JSON.stringify(bericht.map(({ text, ...x }) => ({ ...x, text: text ? text.slice(0, 1500) : undefined }))));
