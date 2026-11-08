#!/usr/bin/env node
// B1-r6 (A sn0b) · BANC « BUREAU : SEULE LA LISTE DÉFILE ». Vraie app (?dev=ma&welt=palette), fenêtre 1285×836 (dk-team.png ÷1,0686) :
// la liste (.mx-tl) défile jusqu'en bas ; ni la tête (.mx-top), ni le panneau de droite (.mx-tc), ni la page (scrollY) ne bougent.
// Mutant « toute la page défile » (le CSS d'avant) : la liste ne défile pas, la page si → EXIT 1.
// Usage : node scroll-bureau.cjs [port=5173]
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1285, height: 836 }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T05:30:00Z"));
  await p.goto(`http://localhost:${process.argv[2] || 5173}/ma/team?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp"); await p.waitForTimeout(2500);
  await p.locator('[data-anker="ma-tab-chat"]').first().click(); await p.waitForTimeout(5000);
  await p.waitForSelector(".maapp .mx-tdk.mx-team-dk .mx-tl");
  const lies = () => p.evaluate(() => { const r = (s) => { const e = document.querySelector(s).getBoundingClientRect(); return [e.top, e.left, e.width, e.height].map((x) => Math.round(x)).join(","); };
    const l = document.querySelector(".mx-tdk .mx-tl"); return { kopf: r(".mx-top"), panel: r(".mx-tdk>.mx-tc"), liste: r(".mx-tdk>.mx-tl"), top: l.scrollTop, max: l.scrollHeight - l.clientHeight, seite: window.scrollY, doc: document.documentElement.scrollHeight, fenster: innerHeight }; });
  const vor = await lies();
  await p.evaluate(() => { const l = document.querySelector(".mx-tdk .mx-tl"); l.scrollTop = l.scrollHeight; window.scrollTo(0, 99999); });
  await p.waitForTimeout(300);
  const nach = await lies();
  const fehler = [];
  if (!(vor.max > 100)) fehler.push(`la liste ne déborde pas (max ${vor.max}) : elle ne peut pas défiler`);
  if (!(nach.top > 100)) fehler.push(`la liste n'a pas défilé (scrollTop ${nach.top})`);
  if (nach.seite !== 0) fehler.push(`la PAGE a défilé (scrollY ${nach.seite})`);
  if (nach.doc > nach.fenster) fehler.push(`la page est plus haute que la fenêtre (${nach.doc} > ${nach.fenster})`);
  if (nach.kopf !== vor.kopf) fehler.push(`la tête a bougé ${vor.kopf} → ${nach.kopf}`);
  if (nach.panel !== vor.panel) fehler.push(`le panneau a bougé ${vor.panel} → ${nach.panel}`);
  console.log(JSON.stringify({ vor, nach }));
  console.log(fehler.length ? "ROUGE : " + fehler.join(" ; ") : "bureau : seule la liste défile, tête et panneau fixes");
  await b.close(); process.exit(fehler.length ? 1 : 0);
})().catch((e) => { console.error(e.message); process.exit(1); });
