// ============================================================
//  PLANSPIEL-2 · 19.12.2026 — vérif demandée par COORD avant le hotfix Klickzonen : aucune donnée de DÉMONSTRATION
//  (« Kopie », « Baustelle A », « Baustelle B ») n'est VISIBLE dans le Planspiel avec la carte de prod (scène de PLANSPIEL-3,
//  clés de 01:40, ist-prod-1219-0050.json). Texte visible = innerText de la page + textes SVG affichés (display ≠ none, opacité > 0).
//  Usage : node scripts/planspiel-1219/demo-sichtbar-1219.mjs [--innen] [--breiten=390,1280]   → sortie 0 si rien, 1 sinon
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const BREITEN = (typeof ARG.breiten === "string" ? ARG.breiten : "390,1280").split(",").map(Number);
const MUSTER = /\bKopie\b|\bBaustelle [AB]\b/;
const server = await createServer({ root: W, configFile: path.join(W, "vite.config.js"), server: { port: 0, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
await server.listen();
const basis = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch();
let treffer = 0;
try {
  for (const breite of BREITEN) for (const p of ["chefin", "einsatzleiter"]) {
    const page = await (await browser.newContext({ viewport: { width: breite, height: breite <= 414 ? 844 : 900 }, timezoneId: "Europe/Berlin", locale: "de-DE" })).newPage();
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
    await page.goto(`${basis}/scripts/planspiel-1219/szene/visuel.html?p=${p}${ARG.innen ? "&innen=1" : ""}`, { timeout: 180000 });
    await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 180000 });
    await page.click('[data-geste="planspiel-reiter-planspiel"]');
    await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 180000 });
    await page.waitForTimeout(1500);
    const texte = await page.evaluate(() => {
      const sicht = (el) => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0) return false; } return true; };
      const svgT = [...document.querySelectorAll(".ps1215 svg text, .ps1215 svg tspan")].filter(sicht).map((t) => t.textContent);
      return { html: (document.querySelector(".ps1215") || document.body).innerText, svg: svgT.join("\n") };
    });
    const zeilen = `${texte.html}\n${texte.svg}`.split("\n").filter((z) => MUSTER.test(z));
    console.log(`== ${breite} ${p}${ARG.innen ? " (Innen AN)" : ""} : ${zeilen.length} ligne(s) de démonstration visible(s)${zeilen.length ? " : " + [...new Set(zeilen)].slice(0, 5).join(" | ") : ""}`);
    treffer += zeilen.length;
    await page.context().close();
  }
} finally { await browser.close(); await server.close(); }
process.exit(treffer ? 1 : 0);
