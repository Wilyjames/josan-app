// ULTRA (14.12.2026) — captures de la photo du signalement d'écart : 390 et 1440, clair, clé AUS et AN. 127.0.0.1 seulement.
// Usage : node src/__tests__/ultra-uploads-1214/browser/captures-foto-1214.mjs <racine-du-dépôt> <dossier-de-sortie>
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
const [W, OUT] = [path.resolve(process.argv[2]), path.resolve(process.argv[3])];
const server = await createServer({ root: W, configFile: path.join(W, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const base = "http://127.0.0.1:" + server.httpServer.address().port + "/src/__tests__/ultra-uploads-1214/browser/foto-1214.html";
const browser = await chromium.launch();
const res = [];
for (const an of [false, true]) for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE" });
  const p = await ctx.newPage(); const fehler = [];
  p.on("pageerror", (e) => fehler.push(String(e))); p.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  await p.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
  await p.goto(base + (an ? "?an=1" : ""));
  await p.waitForSelector("[data-anker='ultra.szene.qm'] *", { timeout: 60000 }); await p.waitForTimeout(1500);
  const m = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth,
    fotoFeld: !!document.querySelector("[data-anker='ma.abweichung.foto']"),
    fotoLinks: document.querySelectorAll("[data-anker='nk.meldung.foto']").length }));
  const f = `${OUT}/ultra-foto-${an ? "an" : "aus"}-${w}.png`;
  await p.screenshot({ path: f, fullPage: true });
  res.push({ datei: path.basename(f), ueberlauf: m.sw > m.iw, fotoFeld: m.fotoFeld, fotoLinks: m.fotoLinks, fehler });
  await ctx.close();
}
console.log(JSON.stringify(res, null, 1));
await browser.close(); await server.close();
