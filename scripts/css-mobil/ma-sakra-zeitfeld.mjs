// ============================================================
//  09.11.2026 · MA-DESIGN-2c (APRÈS-A 01:04Z, recette MA réelle) — la « Zeiterfassung — mein Team » de la Sakra, montée
//  dans le Plan MA (App.jsx, sakraTeil, sicht="sakra"), avait deux <input type="time"> nus (Ist von / Ist bis) : un champ
//  natif du navigateur. Ils passent au champ d'heure de la maison (ZeitFeld, .zeit-feld) dans la vue sakra ; les vues
//  Dispo (lohn, ln, durchführung) gardent les leurs. MA-13 (palette, Sakra de BS-014 aujourd'hui), Plan, 412 et 1440,
//  clair et sombre : chaque input[time] visible de la Zeiterfassung est dans un .zeit-feld. Serveur de dev LOCAL.
//  Usage : node scripts/css-mobil/ma-sakra-zeitfeld.mjs [url] [sortie.json] [--mutant]
//   --mutant : Zeiterfassung.jsx servi avec IstFeld = input pour la Sakra aussi (les input[time] nus) → rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-sakra-zeitfeld.json";
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const w of [412, 1440]) for (const thema of ["hell", "dunkel"]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
  if (MUTANT) await p.route(/\/src\/modules\/zeitbefund\/components\/Zeiterfassung\.jsx/, async (r) => { const res = await r.fetch(); const t = await res.text();
    await r.fulfill({ response: res, body: t.replace('sicht === "sakra" ? ZeitFeld', 'false ? ZeitFeld') }); });
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(BASIS + "/ma/plan?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }); await p.waitForTimeout(2500);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.locator('[data-anker="ma-tab-plan"]').first().click(); await p.waitForTimeout(1500);
  const karten = p.locator(".mx-pl-days button, .mx-pl-days article");
  for (let i = 0; i < Math.min(await karten.count(), 3); i++) { await karten.nth(i).click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(700); if (await p.locator('[data-anker="ze-ist-von"]').count()) break; }
  const r = await p.evaluate(() => { const f = [...document.querySelectorAll('[data-anker="ma-sakra-zeit"] input[type="time"]')];
    return { felder: f.length, nackt: f.filter((i) => !i.closest(".zeit-feld")).length, sichtbar: f.filter((i) => i.closest(".zeit-feld, td") && (i.closest(".zeit-feld") || i).getClientRects().length > 0).length }; });
  const fehler = [];
  if (!r.felder) fehler.push("Zeiterfassung de la Sakra introuvable");
  if (r.nackt) fehler.push(`${r.nackt} input[time] nu(s)`);
  out.faelle[`${w}-${thema}`] = { ...r, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot, faelle: out.faelle })); process.exit(0);
