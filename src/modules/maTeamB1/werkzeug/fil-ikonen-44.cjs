#!/usr/bin/env node
// FIX-TEAM (recette APRÈS-A, scripts/recette/ecrans-ma-komm.mjs : « cibles » = la BOÎTE de chaque bouton ≥ 44 × 44 au
//  téléphone) · les icônes des fils MA de Team (Zurück, Alle Funktionen, Anhängen : .mx-ib0, 38 × 44) prennent 44 × 44.
//  La zone grandit, pas le dessin : le SVG garde sa taille (mesurée ici aussi, identique avant/après).
//  Fil d'une Baustelle (TeamFil) et fil Disposition (DispoFaden), 390 × 844, vraie app sur le serveur de dev LOCAL.
//  Usage : node fil-ikonen-44.cjs [port=5173]  → EXIT 0 si chaque bouton du fil fait ≥ 44 × 44, EXIT 1 sinon.
const { chromium } = require("playwright");
(async () => {
  const port = process.argv[2] || 5173, fehler = [];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T09:00:00Z"));
  const team = async () => {
    await p.goto(`http://localhost:${port}/ma/team?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
    await p.waitForSelector(".maapp"); await p.waitForTimeout(2000);
    await p.locator('[data-anker="ma-tab-chat"]').first().click(); await p.waitForSelector(".maapp .macontent .mx-team"); await p.waitForTimeout(2500);
  };
  const messen = (fil) => p.evaluate((fil) => [...document.querySelectorAll(`[data-anker="${fil}"] :is(button,a[href],[role=button],input:not([type=hidden]),textarea,select)`)]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && !e.disabled; })
    .map((e) => { const r = e.getBoundingClientRect(), s = e.querySelector("svg"), sr = s && s.getBoundingClientRect();
      return { name: e.getAttribute("aria-label") || (e.innerText || "").trim().slice(0, 16), w: r.width, h: r.height, svg: sr ? `${Math.round(sr.width)}×${Math.round(sr.height)}` : "" }; }), fil);
  await team(); await p.locator(".mx-trow").filter({ hasText: "BS-014" }).first().click(); await p.waitForSelector('[data-anker="ma-team-b1.fil"]'); await p.waitForTimeout(1500);
  const a = await messen("ma-team-b1.fil");
  await team(); await p.locator(".mx-team-fab").first().click(); await p.waitForSelector('[data-anker="ma-team-b1.dispo"]'); await p.waitForTimeout(1000);
  const d = await messen("ma-team-b1.dispo");
  for (const [fil, l] of [["Baustelle", a], ["Disposition", d]]) {
    if (!l.length) fehler.push(`${fil} : aucun bouton mesuré`);
    for (const x of l) {
      console.log(fil, `« ${x.name} »`, `${Math.round(x.w)}×${Math.round(x.h)}`, x.svg ? `icône ${x.svg}` : "");
      if (x.w < 44 || x.h < 44) fehler.push(`${fil} « ${x.name} » ${Math.round(x.w)}×${Math.round(x.h)} < 44`);
    }
  }
  await b.close();
  if (fehler.length) { console.error(fehler.join("\n")); process.exitCode = 1; }
})();
