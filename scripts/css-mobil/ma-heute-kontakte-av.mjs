// ============================================================
//  09.11.2026 · MA-DESIGN-2c (finitions, A 02:35Z) — Heute « Alles zur Schicht » › Kontakte : les pastilles se
//  chevauchent (pile de la maquette). Avec des initiales en LETTRES (dorian-hellmann : « FM », « FN »), la seconde
//  pastille couvrait la seconde lettre de la première. Elles ne se chevauchent plus (data-buchst) ; les autres piles
//  gardent le chevauchement de la maquette. dorian-hellmann, 412 et 1440, clair et sombre : écart ≥ 0, 2 lettres lisibles.
//  Serveur de dev LOCAL — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-heute-kontakte-av.mjs [url] [sortie.json] [--mutant]
//   --mutant : la règle annulée (chevauchement rétabli) → rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-heute-kontakte-av.json";
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const w of [412, 1440]) for (const thema of ["hell", "dunkel"]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.goto(BASIS + "/?dev=ma&mid=dorian-hellmann"); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }); await p.waitForTimeout(2500);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.locator('[data-anker="ma-tab-heute"]').first().click(); await p.waitForTimeout(2500);
  if (MUTANT) await p.addStyleTag({ content: ".maapp .mx-avs .mx-av:not(:first-child){margin-left:-7px!important}" });
  const r = await p.evaluate(() => {
    const z = document.querySelector('[data-k="kontakte"] .mx-avs'); if (!z) return { da: false };
    const av = [...z.querySelectorAll(".mx-av")]; const rs = av.map((e) => e.getBoundingClientRect());
    const luecken = rs.slice(1).map((q, i) => +(q.left - rs[i].right).toFixed(1));
    return { da: true, texte: av.map((e) => e.textContent), buchst: av.every((e) => e.hasAttribute("data-buchst")), luecken }; });
  const fehler = [];
  if (!r.da) fehler.push("pile Kontakte introuvable");
  else { if (r.texte.length < 2) fehler.push("moins de 2 pastilles"); if (!r.buchst) fehler.push("attribut data-buchst absent");
    for (const l of r.luecken) if (l < 0) fehler.push(`chevauchement ${l}px`); }
  out.faelle[`${w}-${thema}`] = { ...r, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot, faelle: out.faelle })); process.exit(0);
