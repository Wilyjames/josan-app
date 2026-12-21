// N1 (13.12.2026) — captures de la carte Diagnose « Fehler · SQLSTATE » (colonne Meldung) : 2560×1080, 1920×1080, 1440, 390,
// clair et sombre ; 127.0.0.1 seulement (toute autre requête est coupée) ; mesure le débordement horizontal et les erreurs.
// Usage : node scripts/n1-captures-client-fehler.mjs <dossier-de-sortie>
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
const W = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), OUT = process.argv[2];
const server = await createServer({ root: W, configFile: path.join(W, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const base = "http://127.0.0.1:" + server.httpServer.address().port + "/src/modules/diagnose/__tests__/browser/client-fehler.html";
const browser = await chromium.launch();
const res = [];
for (const [w, h] of [[2560, 1080], [1920, 1080], [1440, 900], [390, 844]]) for (const dark of [false, true]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: "reduce" });
  const p = await ctx.newPage(); const fehler = [];
  p.on("pageerror", (e) => fehler.push(String(e))); p.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  await p.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await p.goto(base + (dark ? "?dark=1" : ""));
  await p.getByRole("button", { name: "Laden" }).click();
  await p.waitForSelector("table.dg-log tbody tr", { timeout: 60000 }); await p.waitForTimeout(400);
  const m = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, zellen: [...document.querySelectorAll("table.dg-log [data-anker=cf-meldung] td")].map((x) => x.textContent), tab: document.querySelector("table.dg-log").getBoundingClientRect().right }));
  const f = `${OUT}/client-fehler-${w}-${dark ? "dunkel" : "hell"}.png`;
  await p.screenshot({ path: f, fullPage: true });
  res.push({ w, dark, ueberlauf: m.sw > m.iw, sw: m.sw, iw: m.iw, tabRechts: Math.round(m.tab), meldungen: m.zellen.length, fehler });
  await ctx.close();
}
console.log(JSON.stringify(res, null, 1));
await browser.close(); await server.close();
