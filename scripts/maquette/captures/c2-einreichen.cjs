#!/usr/bin/env node
// Captures des feuilles Einreichen et Suche de la palette (MA-C2) : node scripts/maquette/captures/c2-einreichen.cjs <dossier> <tag> <largeur> [port=5179]
//  · env ONLY=menu,krank,suche (défaut : toutes les vues) · THEME=dark pour le sombre (html[data-theme=dark]).
require("../../sondes-garde/nur-vitest.cjs");   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
const { chromium } = require("../../lib/playwright-garde.mjs");
const [, , dir, tag, w = "390", port = "5179"] = process.argv;
const VUES = (process.env.ONLY ? process.env.ONLY.split(",") : ["menu", "krank", "gespraech", "sonst", "vorschuss", "problem", "ln", "tank", "urlaub", "tausch", "material", "suche"]);
(async () => {
  const b = await chromium.launch(); const log = [];
  for (const v of VUES) {
    const p = await b.newPage({ viewport: { width: +w, height: 900 }, timezoneId: "Europe/Berlin", locale: "de-DE" });
    await p.clock.setFixedTime(new Date("2026-11-09T10:00:00+01:00"));
    await p.goto(`http://localhost:${port}/ma/heute?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
    await p.waitForSelector(".maapp", { timeout: 60000 }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(2000);
    if (process.env.THEME === "dark") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
    await p.addStyleTag({ content: ".nbell-ruf{display:none!important}*{caret-color:transparent!important;animation:none!important;transition:none!important}" });
    try {
      if (v === "suche") {
        const auf = +w < 1024 ? p.locator('[data-anker="ma-avatar"], .mx-avb').first() : p.locator('[data-anker="ma-tab-profil"]').first();
        await auf.click({ timeout: 6000 }); await p.waitForTimeout(600);
        await p.locator(".mx-sheet.on button").filter({ hasText: /Suche|Such/ }).first().click({ timeout: 4000 });
        await p.waitForSelector('[data-anker="ma-suche"]', { timeout: 5000 });
      } else {
        let ok = false;
        for (const re of [null, /Team/, /Plan/, /Stunden/]) {
          try { if (re) { const t = p.locator("button,[role=tab]").filter({ hasText: re }).first(); if (await t.count() && await t.isVisible()) { await t.click(); await p.waitForTimeout(800); } }
            await p.getByText(/Einreichen/).first().click({ timeout: 3000 }); ok = true; break; } catch { /* onglet suivant */ }
        }
        if (!ok) throw new Error("Einreichen introuvable");
        await p.waitForSelector(".ma-c2-hote", { timeout: 5000 });
        if (v !== "menu") await p.locator(`.ma-c2-hote [data-v="${v}"]`).first().click({ timeout: 4000 });
      }
      await p.waitForTimeout(700); await p.mouse.move(0, 0); await p.screenshot({ path: `${dir}/c2-${tag}-${w}-${v}.png` }); log.push(v + ":ok");
    } catch (e) { log.push(v + ":KO(" + e.message.split("\n")[0].slice(0, 40) + ")"); }
    await p.close();
  }
  console.log(log.join(" ")); await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
