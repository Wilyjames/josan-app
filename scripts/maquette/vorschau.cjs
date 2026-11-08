#!/usr/bin/env node
// Capture d'un composant monté seul par le serveur vite local (npx vite, port 5173).
// Usage : node scripts/maquette/vorschau.cjs <chemin /src/...jsx> <sortie.png> [port=5173] [largeur=390] [hauteur=844]
// La police est la vraie (Inter, /fonts/inter.css) et la capture attend document.fonts.ready :
// une police de repli fausserait les mesures d'écart (défaut signalé par B).
// 08.11.2026 (B1, ajout) : options --stil </src/…css|js> (style de plus), --element <sél> (capture de
//   cet élément seul), --viewport LxH (équivaut à largeur hauteur), --dsf <n> (échelle de la capture, ex. 1.359 pour ecrans/team.png), --app-schrift ja (sans effet : la police est toujours chargée).
const { chromium } = require("playwright");
const [, , comp, png, ...rest] = process.argv;
const pos = []; const opt = {};
for (let i = 0; i < rest.length; i++) {
  if (!rest[i].startsWith("--")) { pos.push(rest[i]); continue; }
  if (!["--stil", "--element", "--app-schrift", "--viewport", "--dsf"].includes(rest[i]) || rest[i + 1] === undefined) { console.error("option inconnue ou sans valeur : " + rest[i]); process.exit(2); }
  opt[rest[i].slice(2)] = rest[++i];
}
const [port = "5173", w0 = "390", h0 = "844"] = pos;
const [w, h] = opt.viewport ? opt.viewport.split("x") : [w0, h0];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(opt.dsf || 1) });
  const base = `http://localhost:${port}`;
  await p.goto(`${base}/__vorschau_leer__`).catch(() => {});
  await p.setContent(`<!doctype html><html><head><meta charset=utf-8><link rel="stylesheet" href="${base}/fonts/inter.css"></head><body></body></html>`);
  await p.addScriptTag({ type: "module", content: `import {monte} from "${base}/scripts/maquette/vorschau-mount.jsx";await monte("${base}${comp}"${opt.stil ? `, "${base}${opt.stil}"` : ""});window.__ok=1;` });
  await p.waitForFunction(() => window.__ok === 1, null, { timeout: 30000 });
  await p.evaluate(() => document.fonts.ready);
  const ok = await p.evaluate(() => document.fonts.check('16px "Inter"'));
  if (!ok) { console.error("police Inter non chargée : capture refusée"); process.exit(3); }
  await p.waitForTimeout(500);
  if (opt.element) await p.locator(opt.element).first().screenshot({ path: png }); else await p.screenshot({ path: png });
  await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
