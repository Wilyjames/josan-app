// PLANSPIEL-2 · E6 — captures du quartier « Autopilot / Vernetzung » (ZentraleAnsicht.jsx) sur la démo (_zentrale-demo.js :
// vrai relevé pupitre.gen.json, réglages et ordres inventés). Chromium 390 / 1440, clair / sombre / nuit ; Leitung et hors Leitung.
// Usage : node scripts/planspiel-1218/zentrale-captures.mjs <dossier-html> <dossier-captures>
import { createServer } from "vite";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const [htmlDir, capDir] = process.argv.slice(2);
fs.mkdirSync(htmlDir, { recursive: true }); fs.mkdirSync(capDir, { recursive: true });
const vite = await createServer({ configFile: false, logLevel: "error", appType: "custom", server: { middlewareMode: true, hmr: false }, esbuild: { jsx: "automatic" } });
const B = "/src/modules/planspiel1215/lesen/innen/ansicht/";
const { demoZentrale } = await vite.ssrLoadModule(B + "__tests__/_zentrale-demo.js");
const { default: ZentraleAnsicht } = await vite.ssrLoadModule(B + "ZentraleAnsicht.jsx");
const { createElement: h } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const leitung = demoZentrale(), buero = demoZentrale({}, { profil: "einsatzleiter" });
const LAEUFE = [];
for (const thema of ["hell", "dunkel", "nacht"]) {
  LAEUFE.push(["uebersicht", thema, leitung, null], ["eingestellt", thema, leitung, "quartier:eingestellt"], ["getan", thema, leitung, "quartier:getan"]);
  if (thema !== "nacht") LAEUFE.push(["uebersicht-buero", thema, buero, null]);
}
const seiten = [];
for (const [name, thema, q, auswahl] of LAEUFE) {
  const nacht = thema === "nacht";
  const body = renderToStaticMarkup(h(ZentraleAnsicht, { zentrale: q, auswahl, thema: nacht ? undefined : thema, nacht, onAuswahl: () => {}, onZiel: () => {}, onZurueck: () => {} }));
  const f = path.join(htmlDir, `zentrale-${name}-${thema}.html`);
  const bg = nacht ? "radial-gradient(circle at 30% 10%,#13283A,#08121B 60%)" : thema === "dunkel" ? "#090E14" : "#F6F4EE";
  fs.writeFileSync(f, `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name}</title><style>html,body{margin:0;min-height:100%}body{background:${bg}}</style></head><body>${body}</body></html>`);
  seiten.push([name, thema, f]);
}
await vite.close();
const browser = await chromium.launch();
const bericht = [];
for (const [name, thema, f] of seiten) for (const breite of [390, 1440]) {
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
  await page.screenshot({ path: path.join(capDir, `zentrale-${name}-${thema}-${breite}.png`), fullPage: true });
  bericht.push({ name, thema, breite, ...m, fokus });
  await page.close();
}
await browser.close();
console.log(JSON.stringify(bericht));
