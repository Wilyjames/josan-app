#!/usr/bin/env node
// t-mateam · PR-ma-c-06 — SONDE RÉELLE : le brouillon d'un fil de Team survit au changement d'onglet (app locale, démo, 390 × 844).
// Fil de Baustelle (TeamFil) : taper, onglet Plan, retour Team, rouvrir le même fil → le champ porte le brouillon ;
// puis effacer le champ, changer d'onglet, revenir → vide (rien de collé). EXIT 0 / 1.   Usage : node entwurf-reiter.cjs [port=5173]
const { chromium } = require("playwright");
(async () => {
  const port = process.argv[2] || 5173, fehler = [];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Berlin" });
  const pf = []; p.on("pageerror", (e) => pf.push(String(e && e.message)));
  await p.goto(`http://localhost:${port}/?dev=ma&mid=dorian-hellmann`);
  await p.waitForSelector(".maapp", { timeout: 90000 }); await p.waitForTimeout(2500);
  const reiter = async (t) => { await p.locator(".maapp nav button").filter({ hasText: t }).first().click(); await p.waitForTimeout(1500); };
  const oeffne = async () => { await p.locator(".mx-trow[data-a=w-open]").first().click(); await p.waitForTimeout(1500); };
  const feld = () => p.locator('[data-anker="ma-team-b1.fil"] .mx-comp input:not([type=file])');
  await reiter("Team"); await oeffne();
  await feld().fill("Entwurf vor dem Reiterwechsel");
  await reiter("Plan"); await reiter("Team");
  if (!(await p.locator('[data-anker="ma-team-b1.fil"]').count())) await oeffne();
  const v1 = await feld().inputValue();
  if (v1 !== "Entwurf vor dem Reiterwechsel") fehler.push(`brouillon perdu : « ${v1} »`);
  await feld().fill("");
  await reiter("Plan"); await reiter("Team");
  if (!(await p.locator('[data-anker="ma-team-b1.fil"]').count())) await oeffne();
  const v2 = await feld().inputValue();
  if (v2 !== "") fehler.push(`champ vidé, mais revient : « ${v2} »`);
  if (pf.length) fehler.push("erreurs de page : " + pf.slice(0, 3).join(" | "));
  console.log(JSON.stringify({ v1, v2 }));
  await b.close();
  if (fehler.length) { console.error(fehler.join("\n")); process.exit(1); }
  console.log("entwurf-reiter : OK"); process.exit(0);
})();
