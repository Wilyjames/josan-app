#!/usr/bin/env node
// B1-r6 (M27, M28) · BANC DE CLIC SUR LA VRAIE APP (?dev=ma&welt=palette, 390 px) : un clic doit CHANGER LE DOM.
//  M27 : « Mitteilungen 20 » → le segment est actif (aria-pressed) et SES lignes s'affichent (≥ 3) ; « Chats » revient à la liste.
//  M28 : « Archiviert 2 » → une vraie liste filtrée : exactement les 2 chats archivés (BS-003 Westkreuz, BS-007 Lindenhof), plus le héros ; retour par la ligne.
// Mutant (avant B1-r6 : segment et ligne morts) : DOM identique → EXIT 1.
// Usage : node klick-team.cjs [port=5173]
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 900 }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T05:30:00Z"));
  await p.goto(`http://localhost:${process.argv[2] || 5173}/ma/team?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp"); await p.waitForTimeout(2500);
  await p.locator('[data-anker="ma-tab-chat"]').first().click();
  await p.waitForSelector(".maapp .macontent .mx-team"); await p.waitForTimeout(4000);
  const dom = () => p.evaluate(() => document.querySelector(".maapp .macontent").innerHTML);
  const text = () => p.evaluate(() => document.querySelector(".maapp .macontent").innerText);
  const fehler = [];
  const liste = await dom();
  // M27
  await p.locator('.mx-tseg [data-v="bell"]').first().click(); await p.waitForTimeout(1200);
  const bell = await dom();
  if (bell === liste) fehler.push("M27 : le clic sur « Mitteilungen » ne change pas le DOM");
  if ((await p.locator('.mx-tseg [data-v="bell"][aria-pressed="true"]').count()) !== 1) fehler.push("M27 : le segment n'est pas actif");
  const n = await p.locator('[data-anker="ma-team-b1.mitteilung"]').count();
  if (n < 3) fehler.push(`M27 : ${n} ligne(s) de Mitteilungen (≥ 3 attendues)`);
  await p.locator('.mx-tseg [data-v="list"]').first().click(); await p.waitForTimeout(1000);
  if ((await dom()) !== liste) fehler.push("M27 : « Chats » ne ramène pas la liste");
  // M28
  const arch = p.locator(".mx-trow.arch").first();
  if (!(await arch.count())) fehler.push("M28 : la ligne « Archiviert » est absente");
  else {
    await arch.click(); await p.waitForTimeout(1200);
    const a = await dom(), t = await text();
    if (a === liste) fehler.push("M28 : le clic sur « Archiviert » ne change pas le DOM");
    const zeilen = await p.locator(".mx-trow:not(.arch)").count();
    if (zeilen !== 2) fehler.push(`M28 : ${zeilen} ligne(s) dans la liste archivée (2 attendues)`);
    for (const w of ["BS-003 Westkreuz", "BS-007 Lindenhof"]) if (!t.includes(w)) fehler.push(`M28 : « ${w} » manque`);
    if (t.includes("Ich bin da") || t.includes("BS-014 Nordring")) fehler.push("M28 : la liste archivée montre encore le héros / un chat actif");
    await p.locator(".mx-trow.arch").first().click(); await p.waitForTimeout(1000);
    if ((await dom()) !== liste) fehler.push("M28 : le retour ne ramène pas la liste");
  }
  console.log(fehler.length ? "ROUGE : " + fehler.join(" ; ") : "clics : « Mitteilungen » et « Archiviert » changent le DOM (3 lignes ; 2 chats archivés ; retours ok)");
  await b.close(); process.exit(fehler.length ? 1 : 0);
})().catch((e) => { console.error(e.message); process.exit(1); });
