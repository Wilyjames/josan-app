// ============================================================
//  09.11.2026 · MA-DESIGN-2c (A 00:11Z, recette APRÈS-A, monde démo ?dev=ma&mid=…) — « Neue Benachrichtigung ·
//  Schicht erfasst » s'ouvrait à l'ouverture de Heute chez un MA qui n'avait rien saisi. Cause : le semis démo
//  (demoWeltRest : semaine passée « durchgeführt » → cloche `schicht_erfasst`) écrivait ses avis APRÈS la première
//  lecture de la cloche, qui les prenait pour des arrivées. La cloche attend désormais la fin du semis démo
//  (paletteSaat.js, demoSaatKette), comme dans le monde palette.
//  sverre-morgental (vide) et enno-sandmark (réel), Heute, 390 et 1440 : 14 s après l'ouverture, aucune bannière
//  « Neue Benachrichtigung », et la cloche est bien montée. Serveur de dev LOCAL — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-heute-glocke.mjs [url] [sortie.json] [--mutant]
//   --mutant : le module servi sans l'attente du semis démo (demoFertig = true d'emblée) → la bannière revient, rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-heute-glocke.json";
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const mid of ["sverre-morgental", "enno-sandmark"]) for (const w of [390, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
  if (MUTANT) await p.route(/\/src\/modules\/ma-design\/paletteSaat\.js/, async (r) => { const res = await r.fetch(); const t = await res.text();
    await r.fulfill({ response: res, body: t.replace("let demoFertig = !demoSaatAktiv();", "let demoFertig = true;") }); });
  await p.goto(BASIS + "/?dev=ma&mid=" + mid); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 });
  await p.locator('[data-anker="ma-tab-heute"]').first().click();   // l'ouverture à froid mène au Plan (maStartPlan) : on va à Heute tout de suite
  let ruf = null; const ende = Date.now() + 14000;
  while (Date.now() < ende) { ruf = ruf || await p.evaluate(() => { const e = document.querySelector(".nbell-ruf"); return e && e.getClientRects().length ? e.innerText.replace(/\s+/g, " ").trim() : null; }); await p.waitForTimeout(400); }
  const r = await p.evaluate(() => ({ heute: !!document.querySelector('[data-anker="ma-heute"]'), glocke: !!document.querySelector(".nbell") || !!document.querySelector('[class*="nbell"]') }));
  const fehler = [];
  if (ruf) fehler.push(`bannière à l'ouverture : ${ruf}`);
  if (!r.glocke) fehler.push("cloche absente");
  if (!r.heute) fehler.push("Heute absent");
  out.faelle[`${mid}-${w}`] = { ruf, ...r, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot, faelle: out.faelle })); process.exit(0);
