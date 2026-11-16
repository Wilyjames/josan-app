// ============================================================
//  09.11.2026 · MA-DESIGN-2c (APRÈS-A 01:08Z, mondes démo réel et vide) — la bande Josan de fin de page (.jd-band-ende)
//  et le panneau « Frage an Josan » (section [assistent.feld]) allaient de bord à bord (412 : x 0 ; 1440 : 232 → 1440)
//  au lieu de suivre la gouttière des cartes (412 : 16 → 396 ; 1440 : 264 → 1408). En palette la bande est cachée, la
//  porte pixels ne la voyait pas. La bande n'ayant plus de phrase dans ces mondes (pilule Antrag retirée), la sonde y
//  pose une phrase réelle (« Eine deiner Unterlagen läuft bald ab. ») pour la mesurer.
//  enno-sandmark et sverre-morgental, 412 et 1440 : bande (Material) et panneau (Heute → Frag Josan) dans la gouttière.
//  Serveur de dev LOCAL — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-josan-gouttiere.mjs [url] [sortie.json] [--mutant]
//   --mutant : les marges retirées (bord à bord, l'état d'avant) → rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-josan-gouttiere.json";
const ALT = '.maapp .macontent>.jd-band-ende,.maapp .macontent>[data-anker="assistent.feld"]{margin-inline:0!important}';
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const mid of ["enno-sandmark", "sverre-morgental"]) for (const w of [412, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
  await p.goto(BASIS + "/?dev=ma&mid=" + mid); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }); await p.waitForTimeout(2500);
  if (MUTANT) await p.addStyleTag({ content: ALT });
  const soll = w >= 1024 ? [264, 1408] : [16, w - 16];
  await p.locator('[data-anker="ma-tab-material"]').first().click(); await p.waitForTimeout(1500);
  const band = await p.evaluate(() => { const e = document.querySelector(".macontent>.jd-band-ende"); if (!e) return null;
    e.innerHTML = '<div class="jd-band" style="min-height:40px">Eine deiner Unterlagen läuft bald ab.</div>'; const q = e.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.right)]; });
  await p.locator('[data-anker="ma-tab-heute"]').first().click(); await p.waitForTimeout(1500);
  await p.locator('[data-anker="heute.josan"]').first().click(); await p.waitForTimeout(1200);
  const feld = await p.evaluate(() => { const e = document.querySelector('[data-anker="assistent.feld"]'); if (!e) return null; const q = e.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.right)]; });
  const fehler = [];
  if (!band) fehler.push("bande absente"); else if (Math.abs(band[0] - soll[0]) > 1 || Math.abs(band[1] - soll[1]) > 1) fehler.push(`bande ${band} au lieu de ${soll}`);
  if (!feld) fehler.push("panneau Josan absent"); else if (Math.abs(feld[0] - soll[0]) > 1 || Math.abs(feld[1] - soll[1]) > 1) fehler.push(`panneau ${feld} au lieu de ${soll}`);
  out.faelle[`${mid}-${w}`] = { soll, band, feld, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot, faelle: out.faelle })); process.exit(0);
