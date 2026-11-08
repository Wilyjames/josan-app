#!/usr/bin/env node
// ============================================================
//  08.11.2026 · LAUF 4 · B2 — PORTE PIXELS de la navigation MA (palette de Wilfrid).
//  Compare la navigation montée seule (scripts/ma-nav/nav-vorschau.jsx : feuille de
//  la maison + jetons et composants de la palette, données de démo) avec les captures
//  de référence coord/uebergabe · maquettes/palette/ecrans :
//    · téléphone : la bande de la barre du bas, au bas de <écran>.png (530 px de large
//      = 390 px × 530/390 : la capture est prise à ce facteur, rien n'est rééchantillonné) ;
//    · bureau : la colonne du menu de gauche de dk-<écran>.png. La référence montre le cadre
//      « desktop » du prototype (1280 × 820) à un facteur MESURÉ sur elle-même (largeur de
//      la colonne sombre / 232 px) : l'app est capturée à ce même facteur.
//  Recalage : la référence est une capture pleine page (téléphone : marge d'ombre sous la
//  barre ; bureau : bordure du cadre). La bande de l'app est cherchée dans la référence au
//  meilleur alignement vertical (±, sans rééchantillonnage) ; le décalage est affiché.
//  Écart = pixels dont un canal diffère de plus de TOL niveaux. Porte : < 5 %.
//  Usage : node scripts/ma-nav/nav-porte.cjs <dossier de sortie> [seuil%=5] [tol=24]
//  Sortie : une ligne par cas ; EXIT=1 si un cas dépasse le seuil.
// ============================================================
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { PNG } = require("pngjs");
const { chromium } = require("playwright");

const WURZEL = path.resolve(__dirname, "..", "..");
const [, , aus = "/tmp/ma-nav-porte", seuilArg = "5", tolArg = "24"] = process.argv;
const SEUIL = Number(seuilArg), TOL = Number(tolArg);
const REF = "origin/coord/uebergabe";
const git = (pfad) => execFileSync("git", ["show", `${REF}:${pfad}`], { cwd: WURZEL, maxBuffer: 64 << 20 });

// Cas : [nom, capture de référence, onglet actif, bureau ?]
const FAELLE = [
  ["tel-heute", "maquettes/palette/ecrans/heute-vor.png", "heute", false],
  ["tel-team", "maquettes/palette/ecrans/team.png", "chat", false],
  ["tel-tank", "maquettes/palette/ecrans/tank.png", "tank", false],
  ["dk-heute", "maquettes/palette/ecrans/dk-heute.png", "heute", true],
  ["dk-team", "maquettes/palette/ecrans/dk-team.png", "chat", true],
];

/** La colonne sombre du menu de gauche dans la référence, sur la ligne y. */
function dunkleSpalte(png, y) {
  let x0 = -1, x1 = -1;
  for (let x = 0; x < Math.min(png.width, 600); x++) {
    const i = (y * png.width + x) * 4, dunkel = png.data[i] + png.data[i + 1] + png.data[i + 2] < 200;
    if (dunkel && x0 < 0) x0 = x;
    if (dunkel) x1 = x; else if (x0 >= 0) break;
  }
  if (x0 < 0) throw new Error("colonne du menu introuvable dans la référence");
  return [x0, x1];
}
/** Le y de la référence où la bande de l'app s'aligne le mieux (moins de pixels hors tolérance). */
function bestesY(ref, z, xRef, kandidaten) {
  // La référence peut couper le bas de la bande (capture pleine page arrêtée au bord de
  // l'écran) : on compare sur la partie commune, au moins 55 % de la bande, en proportion.
  let best = kandidaten[0], bestN = Infinity;
  for (const y0 of kandidaten) {
    const hoch = Math.min(z.height, ref.height - y0);
    if (hoch < z.height * 0.55) continue;
    let n = 0, m = 0;
    for (let y = 0; y < hoch; y += 2) for (let x = 0; x < z.width; x += 2) {
      const i = (y * z.width + x) * 4, j = ((y0 + y) * ref.width + xRef + x) * 4;
      if (z.data[i] + z.data[i + 1] + z.data[i + 2] > 660) continue;     // fond clair : ne guide pas le recalage
      m++;
      if (Math.max(Math.abs(z.data[i] - ref.data[j]), Math.abs(z.data[i + 1] - ref.data[j + 1]), Math.abs(z.data[i + 2] - ref.data[j + 2])) > TOL) n++;
    }
    const anteil = m ? n / m : Infinity;
    if (anteil < bestN) { bestN = anteil; best = y0; }
  }
  return best;
}

function zuschnitt(png, x, y, w, h) {
  const o = new PNG({ width: w, height: h });
  PNG.bitblt(png, o, x, y, w, h, 0, 0);
  return o;
}
function vergleich(a, b, diffPfad) {
  const D = new PNG({ width: a.width, height: a.height }); let n = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    const d = Math.max(Math.abs(a.data[i] - b.data[i]), Math.abs(a.data[i + 1] - b.data[i + 1]), Math.abs(a.data[i + 2] - b.data[i + 2]));
    const rot = d > TOL; if (rot) n++;
    D.data[i] = rot ? 220 : a.data[i] * 0.3 + 178; D.data[i + 1] = rot ? 30 : a.data[i + 1] * 0.3 + 178;
    D.data[i + 2] = rot ? 30 : a.data[i + 2] * 0.3 + 178; D.data[i + 3] = 255;
  }
  fs.writeFileSync(diffPfad, PNG.sync.write(D));
  return n / (a.width * a.height) * 100;
}

(async () => {
  fs.mkdirSync(aus, { recursive: true });
  // La palette telle que livrée ; seul l'import des jetons de la maison est rendu absolu.
  const cache = path.join(WURZEL, "node_modules/.cache/ma-nav");
  fs.mkdirSync(cache, { recursive: true });
  fs.writeFileSync(path.join(cache, "ma-app-tokens.js"),
    git("maquettes/palette/files/ma-app-tokens.js").toString().replace('from "./tokens.js"', 'from "/src/styles/tokens.js"'));
  const palette = git("maquettes/palette/files/ma-app-komponenten.css").toString();

  const { createServer } = await import("vite");
  const server = await createServer({ root: WURZEL, logLevel: "error", server: { port: 0, hmr: false } });
  await server.listen();
  const port = server.httpServer.address().port, base = `http://localhost:${port}`;
  const b = await chromium.launch();
  let rot = 0;
  try {
    for (const [name, refPfad, tab, breit] of FAELLE) {
      const ref = PNG.sync.read(git(refPfad));
      const dunkel = breit ? dunkleSpalte(ref, 60) : null;            // [x0, x1] de la colonne du menu
      const dpr = breit ? (dunkel[1] - dunkel[0] + 1) / 232 : ref.width / 390;
      const vp = breit ? { width: 1280, height: 820 } : { width: 390, height: 844 };
      const p = await b.newPage({ viewport: vp, deviceScaleFactor: dpr });
      await p.goto(base + "/scripts/ma-nav/nav-vorschau.jsx");
      await p.setContent("<!doctype html><html lang=de><head><meta charset=utf-8></head><body></body></html>");
      await p.addScriptTag({ type: "module", content:
        `import {monte} from "${base}/scripts/ma-nav/nav-vorschau.jsx";` +
        `import {MA_APP_TOKENS_CSS} from "${base}/node_modules/.cache/ma-nav/ma-app-tokens.js";` +
        `await monte({palette:${JSON.stringify(palette)},tokens:MA_APP_TOKENS_CSS,tab:${JSON.stringify(tab)},breit:${breit}});window.__ok=1;` });
      await p.waitForFunction(() => window.__ok === 1, null, { timeout: 60000 });
      await p.evaluate(() => document.fonts.ready);
      const sel = breit ? ".mx-side" : ".mx-tabbar";
      const r = await p.evaluate((s) => { const e = document.querySelector(s).getBoundingClientRect(); return { x: e.x, y: e.y, w: e.width, h: e.height }; }, sel);
      const shot = PNG.sync.read(await p.screenshot());
      await p.addStyleTag({ content: ".app-bg::after{display:none}" });
      const shotOhne = PNG.sync.read(await p.screenshot());
      await p.close();
      // Même cadre des deux côtés : la nav dans la capture de l'app, la même place dans la référence
      // (téléphone : la bande du bas ; bureau : la colonne de gauche, toute la hauteur).
      const x = Math.round(r.x * dpr), w = Math.round(r.w * dpr);
      const yApp = Math.round(r.y * dpr);
      const h0 = Math.min(Math.round(r.h * dpr), shot.height - yApp);
      const xRef = breit ? dunkel[0] : x;
      const z0 = zuschnitt(shot, x, yApp, w, h0);
      const kand = breit ? [...Array(41).keys()] : [...Array(361).keys()].map((i) => ref.height - h0 + 60 - i);
      const yRef = bestesY(ref, z0, xRef, kand.filter((y) => y >= 0));
      const h = Math.min(h0, ref.height - yRef), gekappt = h0 - h;    // ce que la référence ne montre pas
      const z = zuschnitt(shot, x, yApp, w, h);
      const a = zuschnitt(ref, xRef, yRef, w, h);
      fs.writeFileSync(path.join(aus, `${name}-ref.png`), PNG.sync.write(a));
      fs.writeFileSync(path.join(aus, `${name}-app.png`), PNG.sync.write(z));
      const pct = vergleich(a, z, path.join(aus, `${name}-diff.png`));
      const pctOhne = vergleich(a, zuschnitt(shotOhne, x, yApp, w, h), path.join(aus, `${name}-diff-ohne-rahmen.png`));
      const ok = pct < SEUIL; if (!ok) rot++;
      console.log(`${ok ? "vert " : "ROUGE"} ${name} : ${pct.toFixed(2)} % · sans le voile .app-bg::after de la maison : ${pctOhne.toFixed(2)} % (${w}×${h}${gekappt ? `, ${gekappt} px du bas absents de la référence` : ""}, facteur ${dpr.toFixed(4)}, réf x=${xRef} y=${yRef}, seuil ${SEUIL} %, tol ${TOL})`);
    }
  } finally { await b.close(); await server.close(); }
  process.exit(rot ? 1 : 0);
})().catch((e) => { console.error(e.message); process.exit(2); });
