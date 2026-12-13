// N1 (13.12.2026) — captures de la ligne 215 (Cockpit : trois cartes qui doublent le catalogue, cachées sous zwilling:alt_rueckbau_1213
// + zwilling:katalog_verteilung_1213) : 390, 1440, 2560 ; clair et sombre ; clé AUS et AN. 127.0.0.1 seulement (toute autre requête
// est coupée) ; dit, par capture, les cartes présentes, le débordement horizontal et les erreurs.
// Usage : node scripts/n1-captures-215.mjs <racine-du-dépôt> <dossier-de-sortie> <préfixe>
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
const [W, OUT, PRE] = [path.resolve(process.argv[2]), path.resolve(process.argv[3]), process.argv[4]];
const server = await createServer({ root: W, configFile: path.join(W, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const base = "http://127.0.0.1:" + server.httpServer.address().port + "/src/modules/tagesbericht/__tests__/browser/n1-rueckbau-karten-215.html";
const KARTEN = { eskalation: "Eskalation: Kette und verantwortliche Funktion", profil: "Profil-Verteilung (v3)", stufe3: "Alles auf Stufe 3", verteilung: "Verteilung übernehmen" };
const browser = await chromium.launch();
const res = [];
for (const rueckbau of [false, true]) for (const [w, h] of [[390, 844], [1440, 900], [2560, 1080]]) for (const dark of [false, true]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: "reduce" });
  const p = await ctx.newPage(); const fehler = [];
  p.on("pageerror", (e) => fehler.push(String(e))); p.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  await p.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await p.goto(base + "?" + [dark ? "dark=1" : "", rueckbau ? "rueckbau=1" : "", "was=zu"].filter(Boolean).join("&"));
  await p.waitForSelector("[data-anker='tagesbericht.team'] *", { timeout: 60000 }); await p.waitForTimeout(1500);
  const m = await p.evaluate((K) => { const t = document.body.innerText; return { sw: document.documentElement.scrollWidth, iw: innerWidth,
    karten: Object.fromEntries(Object.entries(K).map(([k, v]) => [k, t.includes(v)])) }; }, KARTEN);
  const f = `${OUT}/${PRE}-${rueckbau ? "an" : "aus"}-${w}-${dark ? "dunkel" : "hell"}.png`;
  await p.screenshot({ path: f, fullPage: true });
  res.push({ datei: path.basename(f), ueberlauf: m.sw > m.iw, karten: m.karten, fehler });
  await ctx.close();
}
console.log(JSON.stringify(res));
await browser.close(); await server.close();
