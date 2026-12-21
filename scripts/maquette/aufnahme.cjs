#!/usr/bin/env node
// LA CAPTURE DE LA MAQUETTE, côté gauche de la porte (08.11.2026, B1 — ajout à l'outil commun).
// L'écran complet tel que le Mitarbeiter le voit, 390×844, deviceScaleFactor 1 : en-tête, contenu,
// barre du bas, feuille ouverte avec l'écran derrière. Rien n'est retouché, sauf le MASQUE.
//
// Masque « chrome » (défaut) : cache le panneau de démo (.demo : Moment, Netz, étiquettes) et rend
// toute la hauteur à l'écran (.device est calé sur 100dvh MOINS ce panneau) ; puis resize + render()
// pour que la maquette replace ses couches (l'onglet Team est une iframe posée par placeTeam()).
// Ne pas cacher .device : à 390 px c'est l'écran lui-même (la règle « .demo,.device,.status » du
// README rendait une page vide à l'onglet Team).
//
// Usage : node scripts/maquette/aufnahme.cjs <maquette.html> <sortie.png> [options]
//   --tab <onglet> --moment <vor|waehrend|nach|frei>   via W/render() (ma-mitarbeiter-app.html)
//   --hash <#x>             ajouté à l'URL (team.html seul : --hash "#ma" --maske aus)
//   --klicks '<json>'       clics dans la page, dans l'ordre (feuilles : ["[data-a=\"tkNew\"]"])
//   --frame-klicks '<json>' clics DANS l'iframe Team (team.html#ma) : ["[data-a=\"w-tab\"][data-v=\"todo\"]"]
//   --maske chrome|aus|<css> --element <sél> (capture de cet élément seul : .tabbar, #sheet…)
//   --viewport <LxH>        défaut 390x844 (bureau : 1440x900)
//   --dsf <n>               échelle de la capture (défaut 1 ; 1.359 pour ecrans/team.png, 530 px pour 390)
require("../sondes-garde/nur-vitest.cjs");   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
const path = require("path");
const { chromium } = require("../lib/playwright-garde.mjs");

const [, , quelle, png, ...rest] = process.argv;
if (!png) { console.error("usage: <maquette.html> <sortie.png> [options]"); process.exit(2); }
const opt = {};
for (let i = 0; i < rest.length; i += 2) {
  if (!["--tab", "--moment", "--hash", "--klicks", "--frame-klicks", "--maske", "--element", "--viewport", "--dsf"].includes(rest[i]) || rest[i + 1] === undefined) {
    console.error("option inconnue ou sans valeur : " + rest[i]); process.exit(2);
  }
  opt[rest[i].slice(2)] = rest[i + 1];
}
const CHROME = ".demo{display:none!important}.device{height:100dvh!important;min-height:0!important}";
const maske = opt.maske === undefined || opt.maske === "chrome" ? CHROME : opt.maske === "aus" ? "" : opt.maske;

(async () => {
  const b = await chromium.launch();
  const [VB, VH] = (opt.viewport || "390x844").split("x").map(Number);
  const p = await b.newPage({ viewport: { width: VB, height: VH }, deviceScaleFactor: +(opt.dsf || 1) });
  const fehler = []; p.on("pageerror", (e) => fehler.push(e.message));
  await p.goto("file://" + path.resolve(quelle) + (opt.hash || ""), { waitUntil: "load" });
  await p.waitForTimeout(500);
  /* global W, render */
  if (opt.tab) await p.evaluate(({ tab, moment }) => { W.view = "ph"; W.tab = tab; if (moment) W.moment = moment; W.sheet = null; render(); }, { tab: opt.tab, moment: opt.moment || null });
  if (maske) await p.addStyleTag({ content: maske });
  await p.evaluate(() => { dispatchEvent(new Event("resize")); try { if (typeof render === "function") render(); } catch { /* maquette sans render */ } });
  for (const k of JSON.parse(opt.klicks || "[]")) { await p.click(k); await p.waitForTimeout(200); }
  if (opt["frame-klicks"]) {
    const fr = p.frames().find((f) => /team\.html/.test(f.url()));
    if (!fr) throw new Error("iframe team.html introuvable");
    for (const k of JSON.parse(opt["frame-klicks"])) { await fr.click(k); await p.waitForTimeout(200); }
  }
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  if (fehler.length) throw new Error("erreur JS de la maquette : " + fehler[0]);
  if (opt.element) await p.locator(opt.element).first().screenshot({ path: png });
  else await p.screenshot({ path: png });
  await b.close();
  console.log(png);
})().catch((e) => { console.error(e.message); process.exit(1); });
