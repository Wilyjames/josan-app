#!/usr/bin/env node
// FIX-HEUTE · 08.11.2026 (recette APRÈS-A) — Heute au bureau, comme la recette (jeu. 12.11 10:00, 1440×900, de-DE,
// réseau limité à localhost, arrivée directe sur /ma/heute pendant les semis). ROUGE si :
//  · la console dit « Encountered two children with the same key » ;
//  · Heute (data-anker="ma-heute") change dans le DOM pendant qu'un semis a remplacé globalThis.Date.
// Usage : node scripts/fix-heute/sonde-heute-schluessel.cjs [port=5173] [--mutant] (vite du même arbre).
// --mutant : la sonde remplace elle-même Date pendant que Heute est à l'écran et y touche — elle DOIT rougir.
const { chromium } = require("playwright");
const args = process.argv.slice(2); const mutant = args.includes("--mutant"); const port = args.find((a) => /^\d+$/.test(a)) || "5173";
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: "Europe/Berlin", locale: "de-DE", serviceWorkers: "block" });
  await ctx.route("**/*", (r) => { const u = new URL(r.request().url()); return (u.protocol === "data:" || u.protocol === "blob:" || ["127.0.0.1", "localhost"].includes(u.hostname)) ? r.continue() : r.abort("blockedbyclient"); });
  await ctx.addInitScript(() => {
    // La référence : l'horloge installée en premier (celle de Playwright, setFixedTime) ; ensuite, tout remplacement
    // est celui d'un semis (mitUhr) jusqu'à ce qu'il remette la référence.
    let base = window.Date, cur = base, erste = true; window.__sonde = { wechsel: 0, unterFalsch: 0 };
    Object.defineProperty(window, "Date", { configurable: true, get: () => cur, set: (v) => { if (erste) { erste = false; base = v; } cur = v; if (v !== base) window.__sonde.wechsel++; } });
    new MutationObserver((ms) => { if (cur === base) return; if (ms.some((m) => m.target && m.target.closest && m.target.closest('[data-anker="ma-heute"]'))) window.__sonde.unterFalsch++; })
      .observe(document, { subtree: true, childList: true, characterData: true, attributes: true });
  });
  const p = await ctx.newPage(); const keys = [];
  p.on("console", (m) => { if (/same key/.test(m.text())) keys.push(m.text().slice(0, 120)); });
  await p.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
  await p.goto(`http://127.0.0.1:${port}/ma/heute?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 90000 });
  const k = p.locator(".mx-side nav button").filter({ hasText: /^\s*Heute/ }).last(); if (await k.count()) await k.click().catch(() => {});
  await p.waitForSelector('[data-anker="ma-heute"]', { timeout: 30000 });
  await p.waitForTimeout(4000);
  if (mutant) await p.evaluate(() => new Promise((ok) => { const E = window.Date; class F extends E {} window.Date = F;
    document.querySelector('[data-anker="ma-heute"]').setAttribute("data-sonde", "1"); setTimeout(() => { window.Date = E; ok(); }, 50); }));
  await p.waitForTimeout(500);
  const s = await p.evaluate(() => ({ ...window.__sonde, tage: [...document.querySelectorAll(".mx-week .mx-day")].length }));
  await b.close();
  const rot = [...(keys.length ? [`console : ${keys.length} × same key`] : []), ...(s.unterFalsch ? [`Heute a bougé ${s.unterFalsch} fois sous une horloge truquée`] : []), ...(s.tage !== 7 ? [`semaine : ${s.tage} jours`] : [])];
  console.log(JSON.stringify({ mutant, ...s, cles: keys.length, rot }));
  process.exit(rot.length ? 1 : 0);
})().catch((e) => { console.error(e.message); process.exit(2); });
