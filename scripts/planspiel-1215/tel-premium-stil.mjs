// Mesure : la couche « téléphone premium » change-t-elle un style calculé sous .ps1215 ? (390, AN Planspiel)
// usage : NODE_PATH=$(npm root -g) node scripts/planspiel-1215/tel-premium-stil.mjs <app> [chefin|master|einsatzleiter] — sortie 0 si aucun style ne change
import path from "node:path";
import { createRequire } from "node:module";
const app = path.resolve(process.argv[2]); const profil = process.argv[3] || "chefin";
const KNOPF = { chefin: "Geschäftsführung", master: "Administrator", einsatzleiter: "Einsatzleitung" };
const req = createRequire(path.join(app, "package.json"));
const { chromium } = createRequire(import.meta.url)("playwright");
const { createServer } = await import(req.resolve("vite"));
const server = await createServer({ root: app, configFile: path.join(app, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false, watch: { ignored: ["**/*"] } } });
await server.listen(); const url = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
let code = 0;
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1" ? r.continue() : r.abort()));
  await page.goto(`${url}/?dev=dispo`, { timeout: 180000 });
  const knopf = page.getByRole("button", { name: new RegExp("^" + KNOPF[profil]) }).first();
  await knopf.waitFor({ timeout: 180000 });
  await page.evaluate(async (k) => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(k); },
    { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "concept:planspiel_1215": "an" });
  await knopf.click();
  const nav = page.getByRole("button", { name: /^Mein digitaler Zwilling/ }).first(); await nav.waitFor({ timeout: 120000 }); await nav.click();
  await page.waitForTimeout(1500);
  await page.click('[data-geste="planspiel-reiter-planspiel"]', { timeout: 60000 });
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 120000 });
  await page.setViewportSize({ width: 390, height: 760 }); await page.evaluate(() => window.dispatchEvent(new Event("resize")));
  await page.waitForTimeout(1500);
  const messen = () => page.evaluate(() => {
    const P = ["font-weight", "font-size", "font-family", "line-height", "color", "background-color", "padding-top", "padding-left", "margin-top", "margin-left", "border-top-width", "border-radius", "min-height", "min-width", "width", "height", "display", "position", "gap", "letter-spacing", "text-transform", "box-shadow", "scroll-margin-top", "outline-style"];
    const aus = {}; const alle = [...document.querySelectorAll(".ps1215, .ps1215 *, .ps1215-platz, .ps1215-tor")];
    alle.forEach((el, i) => { const cs = getComputedStyle(el); const k = `${i}:${el.tagName.toLowerCase()}.${String(el.className && el.className.baseVal != null ? el.className.baseVal : el.className).trim().split(/\s+/).slice(0, 2).join(".")}`; aus[k] = P.map((p) => cs.getPropertyValue(p)).join("|"); });
    return { n: alle.length, aus, P };
  });
  await page.evaluate(() => document.documentElement.removeAttribute("data-tel-premium"));
  await page.waitForTimeout(300);
  const ohne = await messen();
  await page.evaluate(() => document.documentElement.setAttribute("data-tel-premium", "an"));
  await page.waitForTimeout(300);
  const mit = await messen();
  const diffs = [];
  for (const k of Object.keys(ohne.aus)) {
    if (ohne.aus[k] === mit.aus[k]) continue;
    const a = ohne.aus[k].split("|"), b = (mit.aus[k] || "").split("|");
    diffs.push(`${k} : ` + ohne.P.map((p, i) => (a[i] !== b[i] ? `${p} ${a[i]} → ${b[i]}` : null)).filter(Boolean).join(", "));
  }
  console.log(`éléments sous .ps1215 : ${ohne.n} / ${mit.n} ; styles changés par data-tel-premium : ${diffs.length}`);
  const zaehl = {}; diffs.forEach((d) => { const s = d.replace(/^\d+:/, ""); zaehl[s] = (zaehl[s] || 0) + 1; });
  Object.entries(zaehl).slice(0, 40).forEach(([d, n]) => console.log(` ${n}× ${d}`));
  code = diffs.length ? 1 : 0;
} catch (e) { console.error(e); code = 2; }
await browser.close(); await server.close(); process.exit(code);
