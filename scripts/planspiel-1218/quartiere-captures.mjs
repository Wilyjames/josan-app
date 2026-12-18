// PLANSPIEL-2 · E5 — captures des quartiers V2 réels (QuartiereAnsicht.jsx) sur la démo (_quartiere-demo.js : vrais
// moteurs V2, monde fictif). Chromium 390 / 1280, clair / sombre / nuit ; Leitung, bureau (einsatzleiter) et compte MA. Rendu statique, sans réseau.
// Usage : node scripts/planspiel-1218/quartiere-captures.mjs <dossier-html> <dossier-captures>
import { createServer } from "vite";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const [htmlDir, capDir] = process.argv.slice(2);
fs.mkdirSync(htmlDir, { recursive: true }); fs.mkdirSync(capDir, { recursive: true });
const vite = await createServer({ configFile: false, logLevel: "error", appType: "custom", server: { middlewareMode: true, hmr: false }, esbuild: { jsx: "automatic" } });
const B = "/src/modules/planspiel1215/lesen/innen/ansicht/";
const { demoQuartiere } = await vite.ssrLoadModule(B + "__tests__/_quartiere-demo.js");
const { default: QuartiereAnsicht } = await vite.ssrLoadModule(B + "QuartiereAnsicht.jsx");
const { createElement: h } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const leitung = demoQuartiere(), fp = demoQuartiere({ profil: "fuhrpark", rechte: ["fzliste"] });
const buero = demoQuartiere({ profil: "einsatzleiter", rechte: ["plan", "unterkunft"] });
const ma = demoQuartiere({ profil: "mitarbeiter", selbst: "m1", rechte: ["plan"] });
const LAEUFE = [];
for (const thema of ["hell", "dunkel", "nacht"]) {
  LAEUFE.push(["uebersicht", thema, leitung, null], ["woche", thema, leitung, "quartier:woche"]);
  if (thema !== "nacht") LAEUFE.push(["garage", thema, leitung, "quartier:garage"], ["lager", thema, leitung, "quartier:lager"], ["uebersicht-fuhrpark", thema, fp, null],
    ["woche-buero", thema, buero, "quartier:woche"], ["uebersicht-ma", thema, ma, null], ["woche-ma", thema, ma, "quartier:woche"]);
}
const seiten = [];
for (const [name, thema, q, auswahl] of LAEUFE) {
  const nacht = thema === "nacht";
  const body = renderToStaticMarkup(h(QuartiereAnsicht, { quartiere: q, auswahl, thema: nacht ? undefined : thema, nacht, onAuswahl: () => {}, onZiel: () => {}, onZurueck: () => {} }));
  const f = path.join(htmlDir, `quartiere-${name}-${thema}.html`);
  const bg = nacht ? "radial-gradient(circle at 30% 10%,#13283A,#08121B 60%)" : thema === "dunkel" ? "#090E14" : "#F6F4EE";
  fs.writeFileSync(f, `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name}</title><style>html,body{margin:0;min-height:100%}body{background:${bg}}</style></head><body>${body}</body></html>`);
  seiten.push([name, thema, f]);
}
await vite.close();
const browser = await chromium.launch();
const bericht = [];
for (const [name, thema, f] of seiten) for (const breite of [390, 1280]) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, deviceScaleFactor: 1, colorScheme: thema === "hell" ? "light" : "dark" });
  await page.route("**/*", (r) => (r.request().url().startsWith("file:") ? r.continue() : r.abort()));
  await page.goto("file://" + path.resolve(f));
  const m = await page.evaluate(() => {
    const doc = document.documentElement;
    const klein = [...document.querySelectorAll(".pi-innen button, .pi-innen a, .pi-innen summary")]
      .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.height < 43.5 || r.width < 43.5); }).length;
    return { scrollX: doc.scrollWidth > doc.clientWidth + 1, klein };
  });
  await page.keyboard.press("Tab");
  const fokus = await page.evaluate(() => { const e = document.activeElement; const s = e && getComputedStyle(e); return !!(s && s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0); });
  await page.screenshot({ path: path.join(capDir, `quartiere-${name}-${thema}-${breite}.png`), fullPage: true });
  bericht.push({ name, thema, breite, ...m, fokus });
  await page.close();
}
await browser.close();
console.log(JSON.stringify(bericht));
