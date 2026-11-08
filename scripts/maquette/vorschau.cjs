#!/usr/bin/env node
// Capture à 390×844 d'un composant de la maquette, monté seul par le serveur vite local
// (npx vite, port 5173). Usage : node scripts/maquette/vorschau.cjs <chemin /src/...jsx> <sortie.png>
const { chromium } = require("playwright");
// 08.11.2026 (B1, ajout ; sans option rien ne change) : [port] puis --stil </src/…css|js> (style de plus)
//   et --element <sél> (capture de cet élément seul, pour une découpe : .tabbar, #sheet…),
//   --app-schrift ja (la police de l'app, /fonts/inter.css comme index.html : sans elle la page vide
//   rend dans une police de repli, et l'écart mesuré vient du texte, pas de l'écran).
const [, , comp, png, ...rest] = process.argv;
const port = rest[0] && !rest[0].startsWith("--") ? rest.shift() : "5173";
const opt = {}; for (let i = 0; i < rest.length; i += 2) {
  if (!["--stil", "--element", "--app-schrift", "--viewport"].includes(rest[i]) || rest[i + 1] === undefined) { console.error("option inconnue ou sans valeur : " + rest[i]); process.exit(2); }
  opt[rest[i].slice(2)] = rest[i + 1]; }
(async () => {
  const [VB, VH] = (opt.viewport || "390x844").split("x").map(Number);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: VB, height: VH }, deviceScaleFactor: 1 });
  await p.goto(`http://localhost:${port}/scripts/maquette/vorschau-mount.jsx`);
  await p.goto(`http://localhost:${port}/__vorschau_leer__`).catch(() => {});
  await p.setContent(`<!doctype html><html><head><meta charset=utf-8>${opt["app-schrift"] ? `<link rel="stylesheet" href="http://localhost:${port}/fonts/inter.css">` : ""}</head><body></body></html>`);
  await p.addScriptTag({ type: "module", content: `import {monte} from "http://localhost:${port}/scripts/maquette/vorschau-mount.jsx";await monte("http://localhost:${port}${comp}"${opt.stil ? `, "http://localhost:${port}${opt.stil}"` : ""});window.__ok=1;` });
  await p.waitForFunction(() => window.__ok === 1, null, { timeout: 30000 });
  await p.waitForTimeout(500); if (opt["app-schrift"]) await p.evaluate(() => document.fonts.ready); if (opt.element) await p.locator(opt.element).first().screenshot({ path: png }); else await p.screenshot({ path: png }); await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
