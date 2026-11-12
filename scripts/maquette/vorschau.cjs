#!/usr/bin/env node
// Capture d'un composant monté seul par le serveur vite local (npx vite, port 5173).
// Usage : node scripts/maquette/vorschau.cjs <chemin /src/...jsx> <sortie.png> [port=5173] [largeur=390] [hauteur=844] [props JSON] [pleine=1] [échelle=1] [uhr=ISO]
// uhr : l'horloge du navigateur figée (page.clock, fuseau Europe/Berlin), comme le harnais vorschau-uhr de 2b.
// échelle : deviceScaleFactor ; 530/390 rend l'app à la taille des images ecrans/*.png (530 px), sans rééchantillonner la référence.
// pleine=1 : la page entière (fullPage), pour la comparer aux images ecrans/*.png qui montrent l'écran de haut en bas.
// La police est la vraie (Inter, /fonts/inter.css) et la capture attend document.fonts.ready :
// une police de repli fausserait les mesures d'écart (défaut signalé par B).
// 08.11.2026 (B1, ajout, les positionnels restent ceux de A1) : --stil </src/…css|js> (style de plus), --element <sél>
//   (capture de cet élément seul), --viewport LxH (= largeur hauteur), --dsf <n> (= échelle), --app-schrift ja (sans effet).
require("../sondes-garde/nur-vitest.cjs");   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
const { chromium } = require("../lib/playwright-garde.mjs");
const [, , comp, png, ...rest] = process.argv;
const pos = []; const opt = {};
for (let i = 0; i < rest.length; i++) {
  if (!rest[i].startsWith("--")) { pos.push(rest[i]); continue; }
  if (!["--stil", "--element", "--app-schrift", "--viewport", "--dsf"].includes(rest[i]) || rest[i + 1] === undefined) { console.error("option inconnue ou sans valeur : " + rest[i]); process.exit(2); }
  opt[rest[i].slice(2)] = rest[++i];
}
const [port = "5173", w0 = "390", h0 = "844", props = "{}", pleine = "0", echelle = "1", uhr = ""] = pos;
const [w, h] = opt.viewport ? opt.viewport.split("x") : [w0, h0];
const dsf = String(opt.dsf || echelle).split("/").map(Number).reduce((a, b) => a / b);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: dsf, timezoneId: "Europe/Berlin" });
  if (uhr) await p.clock.setFixedTime(new Date(uhr));
  const base = `http://localhost:${port}`;
  await p.goto(`${base}/__vorschau_leer__`).catch(() => {});
  await p.setContent(`<!doctype html><html><head><meta charset=utf-8><link rel="stylesheet" href="${base}/fonts/inter.css"></head><body></body></html>`);
  const zweites = opt.stil ? `"${base}${opt.stil}", ${props}` : props;
  await p.addScriptTag({ type: "module", content: `import {monte} from "${base}/scripts/maquette/vorschau-mount.jsx";await monte("${base}${comp}", ${zweites});window.__ok=1;` });
  await p.waitForFunction(() => window.__ok === 1, null, { timeout: 30000 });
  await p.evaluate(() => document.fonts.ready);
  const ok = await p.evaluate(() => document.fonts.check('16px "Inter"'));
  if (!ok) { console.error("police Inter non chargée : capture refusée"); process.exit(3); }
  await p.waitForTimeout(500);
  if (opt.element) await p.locator(opt.element).first().screenshot({ path: png }); else await p.screenshot({ path: png, fullPage: pleine === "1" });
  await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
