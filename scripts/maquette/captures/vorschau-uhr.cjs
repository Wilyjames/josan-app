// MA-DESIGN-2b · comme scripts/maquette/vorschau.cjs (vraie feuille, Inter), plus l'horloge
// figée au jour des images (Mo., 09.11.2026 10:00 Berlin) et la page entière.
// node vorschau-uhr.cjs <chemin /scripts|/src ...jsx> <sortie.png> [port=5179] [largeur=390]
require("../../sondes-garde/nur-vitest.cjs");   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
const { chromium } = require("../../lib/playwright-garde.mjs");
const [, , comp, png, port = "5179", w = "390", dpr = "1", thema = "hell"] = process.argv;   // thema : hell | dunkel ([data-theme=dark], wie die App)   // dpr : 530/390 = 1.359 pour comparer aux ecrans/*.png sans rééchantillonner
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: 900 }, deviceScaleFactor: +dpr, timezoneId: "Europe/Berlin", colorScheme: thema === "dunkel" ? "dark" : "light" });
  await p.clock.setFixedTime(new Date("2026-11-09T09:00:00Z"));
  const base = `http://localhost:${port}`;
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(`${base}/__vorschau_leer__`).catch(() => {});
  await p.setContent(`<!doctype html><html><head><meta charset=utf-8><link rel="stylesheet" href="${base}/fonts/inter.css"></head><body></body></html>`);
  await p.addScriptTag({ type: "module", content: `import {monte} from "${base}/scripts/maquette/vorschau-mount.jsx";await monte("${base}${comp}");window.__ok=1;` });
  await p.waitForFunction(() => window.__ok === 1, null, { timeout: 60000 });
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.evaluate(() => document.fonts.ready);
  if (!(await p.evaluate(() => document.fonts.check('16px "Inter"')))) { console.error("Inter fehlt"); process.exit(3); }
  await p.waitForTimeout(600);
  const h = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: +w, height: h }); await p.waitForTimeout(300);
  await p.screenshot({ path: png }); console.log(png, w, h, errs.slice(0, 3)); await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
