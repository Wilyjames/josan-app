// PLANSPIEL-3 · 18.12.2026 — LOT 11 : captures des vues spéciales (Baustelle, Mitarbeiter, Wochenplan) avec les données
// de banc (lesen/innen/ansicht/__tests__/bankdaten.js, KW 51, inventées). Hors de l'app : une page de banc servie par vite
// (module virtuel), rien dans host/**. Chromium 390 / 1280, clair / sombre ; « baustellen » = l'aperçu sans ziel. Fil d'Ariane : celui des vues (pfadVon), avec « Zurück ». Aucune requête hors 127.0.0.1.
// Mesures : largeur de défilement = largeur de la fenêtre (pas de défilement horizontal), focus visible au clavier.
// Usage : node scripts/planspiel-1218/ansicht-captures.mjs [sortie]   (défaut docs/planspiel-1215/jumeau-1218/captures/innen)
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const OUT = path.resolve(process.argv[2] || path.join(WURZEL, "docs/planspiel-1215/jumeau-1218/captures/innen"));
const A = "/src/modules/planspiel1215/lesen/innen/ansicht";
const SEITE = "/__innen_bank.html";
const EINSTIEG = "virtual:innen-bank";

const bankPlugin = {
  name: "innen-bank",
  resolveId(id) { return id === EINSTIEG || id === "/@id/" + EINSTIEG ? "\0" + EINSTIEG : null; },
  load(id) {
    if (id !== "\0" + EINSTIEG) return null;
    return `import React from "react"; import { createRoot } from "react-dom/client";
import BaustelleAnsicht from "${A}/baustelle.jsx"; import MitarbeiterAnsicht from "${A}/mitarbeiter.jsx"; import WochenplanAnsicht from "${A}/wochenplan.jsx"; import ProfilAnsicht from "${A}/profil.jsx";
import { bank } from "${A}/__tests__/bankdaten.js"; import { JETONS } from "${A}/stil.js";
const p = new URLSearchParams(location.search); const d = p.get("d"), thema = p.get("thema");
const V = { profilChefin: ProfilAnsicht, profilEinsatzleiter: ProfilAnsicht, baustelle: BaustelleAnsicht, baustellen: BaustelleAnsicht, mitarbeiter: MitarbeiterAnsicht, wochenplan: WochenplanAnsicht }[d];
document.documentElement.style.colorScheme = thema === "dunkel" ? "dark" : "light";
document.body.style.background = thema === "dunkel" ? JETONS.dunkel.grund : JETONS.hell.grund; document.body.style.margin = "0";
createRoot(document.getElementById("w")).render(React.createElement("main", { style: { padding: "0", maxWidth: "90rem", margin: "0 auto" } },
  React.createElement(V, { innen: bank("chefin")[d], thema, onZurueck: () => {}, onZiel: () => {} })));`;
  },
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url.startsWith(SEITE)) return next();
      const html = await server.transformIndexHtml(req.url, `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Innen</title></head><body><div id="w"></div><script type="module" src="/@id/${EINSTIEG}"></script></body></html>`);
      res.setHeader("content-type", "text/html"); res.end(html);
    });
  },
};

const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, plugins: [bankPlugin] });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
fs.mkdirSync(OUT, { recursive: true });
const fremd = [], befunde = [];
const DATEI = { profilChefin: "profil-chefin", profilEinsatzleiter: "profil-einsatzleiter" };
const HOEHE = { 390: 844, 1280: 900 };
for (const d of (process.env.NUR ? process.env.NUR.split(",") : ["baustelle", "baustellen", "mitarbeiter", "wochenplan", "profilChefin", "profilEinsatzleiter"])) for (const breite of [390, 1280]) for (const thema of ["hell", "dunkel"]) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: HOEHE[breite] }, colorScheme: thema === "dunkel" ? "dark" : "light", timezoneId: "Europe/Berlin", locale: "de-DE", reducedMotion: "reduce", deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(`${basis}${SEITE}?d=${d}&thema=${thema}`);
  await page.waitForSelector(".pi-innen", { timeout: 120000 });
  await page.waitForTimeout(400);
  const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  await page.keyboard.press("Tab");
  const fokus = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const s = getComputedStyle(e); return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0; });
  const datei = path.join(OUT, `${DATEI[d] || d}-${thema}-${breite}.png`);
  await page.screenshot({ path: datei, fullPage: true });
  befunde.push({ datei: path.relative(WURZEL, datei), d, breite, thema, horizontal: m.sw > m.cw, fokusSichtbar: fokus, fehler });
  await ctx.close();
}
await browser.close(); await server.close();
fs.writeFileSync(path.join(OUT, "messungen-p3.json"), JSON.stringify({ fremdeHosts: fremd, befunde }, null, 1) + "\n");
console.log(JSON.stringify({ fremd: fremd.length, horizontal: befunde.filter((b) => b.horizontal).map((b) => b.datei), fehler: befunde.flatMap((b) => b.fehler), fokus: befunde.map((b) => b.fokusSichtbar) }));
