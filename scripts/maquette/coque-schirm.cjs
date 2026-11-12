#!/usr/bin/env node
// La COQUE ENTIÈRE de l'app MA (en-tête + écran + barre du bas), comme les images de la palette :
// l'app réelle en ?dev=ma&welt=palette (monde de démo palette, DEV), horloge figée, page entière.
// Usage : node scripts/maquette/coque-schirm.cjs <sortie.png> <uhr ISO> [onglet=heute] [largeur=390] [port=5173] [échelle=1]
// Les avis passagers (toasts, et la bannière « Neue Benachrichtigung » .nbell-ruf-x, 2c) sont fermés avant la capture : les images n'en ont pas.
require("../sondes-garde/nur-vitest.cjs");   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
const { chromium } = require("../lib/playwright-garde.mjs");
const [, , png, uhr, tab = "heute", w = "390", port = "5173", echelle = "1"] = process.argv;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: 900 }, deviceScaleFactor: echelle.split("/").map(Number).reduce((x, y) => x / y), timezoneId: "Europe/Berlin" });
  if (uhr) await p.clock.setFixedTime(new Date(uhr));
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(`http://localhost:${port}/ma/${tab}?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp", { timeout: 60000 });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(2500);
  // L'app s'ouvre sur Plan (décision de le propriétaire) : on passe à l'onglet voulu par la barre du bas, comme un doigt.
  const wort = { heute: "Heute", plan: "Plan", stunden: "Stunden", team: "Team", tank: "Tank", material: "Material" }[tab] || tab;
  const knopf = p.locator(".tabbar button, .mx-tabbar button, nav button").filter({ hasText: new RegExp("^\\s*" + wort) }).last();
  if (await knopf.count()) await knopf.click();
  // la bannière « Neue Benachrichtigung » du harnais de dev reste ~5 s : on attend qu'elle parte (A, 04:24Z)
  await p.waitForTimeout(6500);
  await p.evaluate(() => document.querySelectorAll('.toast button, .toasts button, [data-anker*="toast"] button, .nbell-ruf-x').forEach((x) => { try { x.click(); } catch { /* rien */ } }));
  await p.waitForTimeout(600);
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  await p.setViewportSize({ width: +w, height: h }); await p.waitForTimeout(500);
  await p.screenshot({ path: png });
  console.log(png, w, h, errs.slice(0, 3).join(" | "));
  await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
