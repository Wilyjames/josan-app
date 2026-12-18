// PLANSPIEL-2 · 18.12.2026 — LOT 9 : captures de la vue d'un intérieur (InnenAnsicht.jsx) sur les données de banc de
// 4 domaines, Chromium, 390 et 1280, clair et sombre. Rendu statique (renderToStaticMarkup) par Vite SSR, sans réseau.
// Usage : node scripts/planspiel-1218/innen-captures.mjs <dossier-html> <dossier-captures>
import { createServer } from "vite";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const [htmlDir, capDir] = process.argv.slice(2);
fs.mkdirSync(htmlDir, { recursive: true }); fs.mkdirSync(capDir, { recursive: true });
const vite = await createServer({ configFile: false, logLevel: "error", appType: "custom", server: { middlewareMode: true, hmr: false }, esbuild: { jsx: "automatic" } });
const B = "/src/modules/planspiel1215/lesen/innen/ansicht/";
const { DOMAENEN: D4, PFADE: P4 } = await vite.ssrLoadModule(B + "__tests__/_daten.js");
const { DEMO, DEMO_PFADE } = await vite.ssrLoadModule(B + "__tests__/_demo.js");   // LOT 10 : les 11 autres intérieurs (démo)
const DOMAENEN = { ...D4, ...DEMO }, PFADE = { ...P4, ...DEMO_PFADE };
const { default: InnenAnsicht } = await vite.ssrLoadModule(B + "InnenAnsicht.jsx");
const { createElement: h } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const seiten = [];
const LAEUFE = [...Object.keys(DOMAENEN).flatMap((d) => [[d, "hell"], [d, "dunkel"]]), ["fuhrpark", "nacht"], ["zwilling", "nacht"]];
for (const [d, thema] of LAEUFE) {
  const nacht = thema === "nacht";
  const body = renderToStaticMarkup(h(InnenAnsicht, { innen: DOMAENEN[d](), pfad: PFADE[d], thema: nacht ? undefined : thema, nacht, onZiel: () => {}, onZurueck: () => {} }));
  const f = path.join(htmlDir, `${d}-${thema}.html`);
  fs.writeFileSync(f, `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${d}</title><style>html,body{margin:0;min-height:100%}body{background:${nacht ? "radial-gradient(circle at 30% 10%,#13283A,#08121B 60%)" : thema === "dunkel" ? "#090E14" : "#F6F4EE"}}</style></head><body>${body}</body></html>`);
  seiten.push([d, thema, f]);
}
await vite.close();
const browser = await chromium.launch();
const bericht = [];
for (const [d, thema, f] of seiten) for (const breite of [390, 1280]) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, deviceScaleFactor: 1, colorScheme: thema === "hell" ? "light" : "dark" });
  await page.route("**/*", (r) => (r.request().url().startsWith("file:") ? r.continue() : r.abort()));
  await page.goto("file://" + path.resolve(f));
  const m = await page.evaluate(() => {
    const doc = document.documentElement;
    const klein = [...document.querySelectorAll(".pi-innen button, .pi-innen a, .pi-innen summary")]
      .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.height < 43.5 || r.width < 43.5); }).length;
    return { scrollX: doc.scrollWidth > doc.clientWidth + 1, klein };
  });
  // focus visible : le premier bouton reçoit le focus clavier
  await page.keyboard.press("Tab");
  const fokus = await page.evaluate(() => { const e = document.activeElement; const s = e && getComputedStyle(e); return !!(s && s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0); });
  await page.screenshot({ path: path.join(capDir, `${d}-${thema}-${breite}.png`), fullPage: true });
  bericht.push({ d, thema, breite, ...m, fokus });
  await page.close();
}
await browser.close();
console.log(JSON.stringify(bericht));
