#!/usr/bin/env node
// ============================================================
//  08.11.2026 · B1-r8 (dt 4n0k) — JosanWahl AU DOIGT dans le fil Disposition (Thema), app réelle ?dev=ma&welt=palette.
//  Écran tactile (hasTouch, isMobile) : chaque ligne .jw-zeile de la feuille ouverte mesure ≥ 44 px de haut,
//  y compris téléphone COUCHÉ (568×320, plus large que 560 px : la règle ne doit pas regarder que la largeur).
//  Rouge aussi si la feuille ne s'ouvre pas ou n'a aucune ligne. Usage : node jw-toucher.cjs [basis] ; EXIT=0 si vert.
//  Mutant : la règle d'origine `@media(max-width:560px)` seule → ROUGE à 568×320 (lignes 36 px).
// ============================================================
const { chromium } = require("playwright");
const B = process.argv[2] || "http://localhost:5173";
const G = process.env.GR ? process.env.GR.split(",").map((x) => x.split("x").map(Number)) : [[568, 320], [844, 390], [390, 844], [320, 568]];
(async () => {
  const b = await chromium.launch(); let rot = 0;
  for (const [w, h] of G) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
    try {
      await p.goto(B + "/ma/team?dev=ma&welt=palette&mid=ma-13", { waitUntil: "domcontentloaded", timeout: 60000 });
      await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
      const k = p.locator('[data-anker="ma-tab-chat"]'); if (await k.count()) await k.first().click(); await p.waitForTimeout(4000);
      await p.evaluate(() => { for (const x of document.querySelectorAll(".nbell-ruf, .toast, .toasts")) x.style.display = "none"; });
      const tap = async (sel) => { const m = await p.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: "center", behavior: "instant" });
        const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel); if (!m) return false; await p.touchscreen.tap(m.x, m.y); await p.waitForTimeout(600); return true; };
      if (!(await tap('[data-a="w-open"][data-v="dispo"]'))) { rot++; console.log(`${w}x${h}: ligne Disposition absente`); continue; }
      if (!(await tap('[data-anker="ma-team-b1.dispo"] .mx-comp [aria-haspopup="listbox"]'))) { rot++; console.log(`${w}x${h}: bouton Thema absent`); continue; }
      const r = await p.evaluate(() => ({ grob: matchMedia("(hover:none) and (pointer:coarse)").matches,
        z: [...document.querySelectorAll('[role="listbox"] .jw-zeile')].map((e) => Math.round(e.getBoundingClientRect().height)) }));
      const klein = r.z.filter((x) => x < 44);
      if (!r.z.length || klein.length) rot++;
      console.log(`${w}x${h} (pointer grob=${r.grob}): ${r.z.length} lignes, hauteurs ${[...new Set(r.z)].join("/")} px${!r.z.length ? " — feuille vide/fermée" : klein.length ? ` — ${klein.length} < 44` : ""}`);
    } catch (e) { rot++; console.log(`${w}x${h} fehler ${String(e.message).slice(0, 120)}`); }
    await ctx.close();
  }
  await b.close(); console.log(rot ? "ROUGE " + rot : "VERT"); process.exit(rot ? 1 : 0);
})();
