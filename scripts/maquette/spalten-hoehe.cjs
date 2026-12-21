#!/usr/bin/env node
// BANC DE HAUTEUR du Profil à ≥ 1024 px (constat k4 c1q, 08.11) : l'écart entre les deux colonnes est BORNÉ.
// Usage : node scripts/maquette/spalten-hoehe.cjs [largeur=1440] [port=5179] [--mutant]   → code 0 si écart ≤ 250 px, 1 sinon.
//  · --mutant : remet l'ANCIENNE répartition (A[0..5]+B à gauche, A[6..]+pied à droite) dans le DOM → l'écart dépasse la borne : code 1.
require("../sondes-garde/nur-vitest.cjs");   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
const { chromium } = require("../lib/playwright-garde.mjs");
const args = process.argv.slice(2); const mutant = args.includes("--mutant"); const [w = "1440", port = "5179"] = args.filter((a) => !a.startsWith("--"));
const BORNE = 250;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: 900 }, timezoneId: "Europe/Berlin", locale: "de-DE" });
  await p.clock.setFixedTime(new Date("2026-11-09T10:00:00+01:00"));
  await p.goto(`http://localhost:${port}/ma/heute?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp", { timeout: 60000 }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(2500);
  await p.locator('[data-anker="ma-tab-profil"]').first().click(); await p.waitForTimeout(600);
  const m = p.locator(".mx-sheet.on button").filter({ hasText: /Profil/ }).first(); if (await m.count()) await m.click();
  await p.waitForSelector(".mx-prof-page", { timeout: 15000 }); await p.waitForTimeout(2500);
  if (mutant) await p.evaluate(() => {
    const [l, r] = document.querySelectorAll(".mx-prof-page > .mx-col"); const q = (id) => document.getElementById(id);
    for (const id of ["pf-fz", "pf-unterk", "pf-fg"]) l.appendChild(q(id));
    r.appendChild(r.querySelector(".mx-prof-foot"));
  });
  const h = await p.evaluate(() => [...document.querySelectorAll(".mx-prof-page > .mx-col")].map((c) => Math.round(c.getBoundingClientRect().height)));
  const d = Math.abs(h[0] - h[1]);
  console.log(`${w}px${mutant ? " (mutant : ancienne répartition)" : ""} : colonnes ${h.join(" / ")} px, écart ${d} px (borne ${BORNE})`);
  await b.close(); process.exit(d <= BORNE ? 0 : 1);
})().catch((e) => { console.error(e.message); process.exit(2); });
