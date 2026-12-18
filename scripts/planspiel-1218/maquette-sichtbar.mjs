// ============================================================
//  PLANSPIEL-3 · 18.12.2026 — E8 (part génération) : RELEVÉ de ce que la ville MONTRE encore de la maquette
//  (« Übungswelt », « (erfunden) », « erfunden ») dans l'app, scène du banc navigateur (DONNÉES INVENTÉES), clé
//  planspiel:innen_ansicht_1218 AN. Deux canaux : le texte du DOM (.ps1215, fiches ouvertes une à une par PL_SEITE.oeffne)
//  et le texte DESSINÉ (CanvasRenderingContext2D.fillText/strokeText, relevé par un script posé avant la page).
//  Lecture seule : aucun clic d'écriture ; toute requête hors 127.0.0.1 est bloquée.
//  Usage : node scripts/planspiel-1218/maquette-sichtbar.mjs [--query=<scène>] [--aus=<fichier.json>]
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const SZENE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
const QUERY = typeof ARG.query === "string" ? ARG.query : "p=chefin&an=1&bau=1&design=1&innen=1";
const MUSTER = /Übungswelt|erfunden/;

const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const aus = { query: QUERY, am: new Date().toISOString(), canvas: [], dom: {}, fiche: {} };
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: "Europe/Berlin", locale: "de-DE" });
  await ctx.addInitScript(() => {
    window.__ms_canvas = new Set();
    for (const f of ["fillText", "strokeText"]) {
      const o = CanvasRenderingContext2D.prototype[f];
      CanvasRenderingContext2D.prototype[f] = function (t, ...r) { try { if (/Übungswelt|erfunden/.test(String(t))) window.__ms_canvas.add(String(t)); } catch { /* relevé */ } return o.call(this, t, ...r); };
    }
  });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1" ? r.continue() : r.abort()));
  await page.goto(`${basis}${SZENE}?${QUERY}`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 120000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true && !!window.PL_SEITE, null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  const domTreffer = () => page.evaluate(() => {
    const w = document.createTreeWalker(document.querySelector(".ps1215") || document.body, NodeFilter.SHOW_TEXT), l = new Set();
    while (w.nextNode()) { const t = w.currentNode.nodeValue; if (/Übungswelt|erfunden/.test(t)) l.add(t.trim().slice(0, 200)); }
    for (const e of document.querySelectorAll(".ps1215 [title], .ps1215 [aria-label]")) for (const a of ["title", "aria-label"]) { const t = e.getAttribute(a); if (t && /Übungswelt|erfunden/.test(t)) l.add(`@${a}: ${t.slice(0, 200)}`); }
    return [...l];
  });
  aus.dom.stadt = await domTreffer();
  const ids = await page.evaluate(() => [...new Set([...document.querySelectorAll(".ps1215 .o[data-o]")].map((e) => e.dataset.o))]);
  for (const id of ids) {
    for (const reiter of ["was", "passiert"]) {
      await page.evaluate(([i, r]) => { try { window.PL_SEITE.oeffne(i, r); } catch { /* relevé */ } }, [id, reiter]);
      await page.waitForTimeout(60);
      const t = await domTreffer();
      const neu = t.filter((x) => !aus.dom.stadt.includes(x));
      if (neu.length) aus.fiche[`${id}#${reiter}`] = neu;
    }
    await page.keyboard.press("Escape");
  }
  aus.canvas = await page.evaluate(() => [...window.__ms_canvas]);
  await ctx.close();
} finally { await browser.close(); await server.close(); }
const n = aus.canvas.length + aus.dom.stadt.length + Object.keys(aus.fiche).length;
aus.anzahl = { canvas: aus.canvas.length, stadt: aus.dom.stadt.length, fichen: Object.keys(aus.fiche).length };
const ziel = typeof ARG.aus === "string" ? ARG.aus : null;
if (ziel) fs.writeFileSync(ziel, JSON.stringify(aus, null, 1) + "\n");
console.log(JSON.stringify({ treffer: n, ...aus.anzahl, muster: String(MUSTER) }));
