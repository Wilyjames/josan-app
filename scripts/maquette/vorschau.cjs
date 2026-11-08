#!/usr/bin/env node
// Capture à 390×844 d'un composant de la maquette, monté seul par le serveur vite local
// (npx vite, port 5173). Usage : node scripts/maquette/vorschau.cjs <chemin /src/...jsx> <sortie.png>
const { chromium } = require("playwright");
const [, , comp, png, port = "5173"] = process.argv;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await p.goto(`http://localhost:${port}/scripts/maquette/vorschau-mount.jsx`);
  await p.goto(`http://localhost:${port}/__vorschau_leer__`).catch(() => {});
  await p.setContent("<!doctype html><html><head><meta charset=utf-8></head><body></body></html>");
  await p.addScriptTag({ type: "module", content: `import {monte} from "http://localhost:${port}/scripts/maquette/vorschau-mount.jsx";await monte("http://localhost:${port}${comp}");window.__ok=1;` });
  await p.waitForFunction(() => window.__ok === 1, null, { timeout: 30000 });
  await p.waitForTimeout(500); await p.screenshot({ path: png }); await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
