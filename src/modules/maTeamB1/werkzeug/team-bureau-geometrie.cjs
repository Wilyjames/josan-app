#!/usr/bin/env node
// FIX-TEAM (porte MA Team bureau, nouvelle géométrie : 1285 × 1373/1285, fenêtre 837, lun. 09.11 06:30) · la colonne Team au pas
//  de dk-team.png. Mesuré dans le DOM (vraie app, ?dev=ma&welt=palette, serveur de dev LOCAL) :
//   ① la liste (.mx-tl) descend jusqu'au bas de la fenêtre (le bouton flottant par-dessus, comme l'image) ;
//   ② défilée jusqu'en bas, la dernière rangée finit AU-DESSUS du bouton flottant, et la réserve de la liste (padding-bottom)
//      couvre la zone du bouton (≥ bas de fenêtre − haut du bouton) — le monde palette est trop court pour que ② seul le prouve ;
//   ③ haut de liste 5 px ; ④ rangées au pas de 74 px ; ⑤ bandeau push ≥ 49 px ; ⑥ en-tête 22 px à gauche, 12 à droite ;
//   ⑦ l'écart par bandes contre dk-team.png (ecart-bandes 120/60 --tolerance 3) < 5 %.
//  Usage : node team-bureau-geometrie.cjs <dk-team.png> [port=5173]  → EXIT 0 si tout tient, EXIT 1 sinon.
const { chromium } = require("playwright");
const { spawnSync } = require("node:child_process");
const os = require("node:os"), path = require("node:path"), fs = require("node:fs");
const [, , ref, port = "5173"] = process.argv;
if (!ref) { console.error("usage : team-bureau-geometrie.cjs <dk-team.png> [port]"); process.exit(2); }
(async () => {
  const fehler = [], b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1285, height: 837 }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T05:30:00Z"));
  await p.goto(`http://localhost:${port}/?dev=ma&welt=palette&mid=ma-13`); await p.waitForSelector(".maapp"); await p.waitForTimeout(2500);
  await p.locator(".maapp nav button, .maapp nav a").filter({ hasText: "Team" }).first().click(); await p.waitForTimeout(5000);
  const m = await p.evaluate(async () => {
    const tl = document.querySelector(".mx-team-dk > .mx-tl"), fab = document.querySelector(".mx-team-fab"), top = document.querySelector(".mx-top");
    const rows = [...tl.querySelectorAll(".mx-trow:not(.arch)")].map((r) => r.getBoundingClientRect());
    const c = getComputedStyle(top), push = document.querySelector(".mx-team-push").getBoundingClientRect();
    const out = { tlBas: tl.getBoundingClientRect().bottom, fenetre: innerHeight, padTop: parseFloat(getComputedStyle(tl).paddingTop), reserve: parseFloat(getComputedStyle(tl).paddingBottom),
      pas: rows.length > 1 ? rows[1].top - rows[0].top : 0, push: push.height, gauche: parseFloat(c.paddingLeft), droite: parseFloat(c.paddingRight) };
    tl.scrollTop = tl.scrollHeight; await new Promise((r) => setTimeout(r, 300));
    const last = [...tl.querySelectorAll(".mx-trow")].pop().getBoundingClientRect();
    out.letzteBas = last.bottom; out.fabHaut = fab ? fab.getBoundingClientRect().top : Infinity;
    return out;
  });
  console.log(JSON.stringify(m));
  const t = (ok, s) => { if (!ok) fehler.push(s); };
  t(Math.abs(m.tlBas - m.fenetre) <= 1, `① liste finit à ${m.tlBas} (fenêtre ${m.fenetre})`);
  t(m.letzteBas <= m.fabHaut, `② dernière rangée (bas ${Math.round(m.letzteBas)}) sous le bouton flottant (haut ${Math.round(m.fabHaut)})`);
  t(m.reserve >= m.fenetre - m.fabHaut, `② réserve de liste ${m.reserve} px < zone du bouton ${Math.round(m.fenetre - m.fabHaut)} px`);
  t(Math.abs(m.padTop - 5) < 0.5, `③ haut de liste ${m.padTop} px (5 attendus)`);
  t(Math.abs(m.pas - 74) < 0.5, `④ pas des rangées ${m.pas} px (74 attendus)`);
  t(m.push >= 49, `⑤ bandeau push ${m.push} px (≥ 49)`);
  t(Math.abs(m.gauche - 22) < 0.5 && Math.abs(m.droite - 12) < 0.5, `⑥ en-tête ${m.gauche} / ${m.droite} px (22 / 12 attendus)`);
  await b.close();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "team-bureau-")), png = path.join(tmp, "app.png");
  spawnSync("node", ["scripts/maquette/captures/app-uhr.cjs", "Team", png, port, "1285", String(1373 / 1285), "hell", "", "2026-11-09T05:30:00Z", "837"], { encoding: "utf8" });
  const r = spawnSync("node", ["scripts/maquette/ecart-bandes.cjs", ref, png, png + ".diff.png", "5", "120", "60", "24", "--tolerance", "3"], { encoding: "utf8" });
  const e = /ECART_BANDES\s+([0-9.]+)/.exec(r.stdout + r.stderr), pct = e ? +e[1] : NaN;
  console.log(`⑦ écart par bandes contre dk-team.png : ${pct} %`);
  t(pct < 5, `⑦ écart ${pct} % ≥ 5`);
  if (fehler.length) { console.error(fehler.join("\n")); process.exitCode = 1; }
})();
