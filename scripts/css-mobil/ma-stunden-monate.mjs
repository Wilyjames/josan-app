// ============================================================
//  09.11.2026 · MA-DESIGN-2c (le propriétaire en prod, via A 23:58Z) — Stunden : on passe d'un mois à l'autre, précédent ET
//  suivant, dans le monde palette (données) ET un MA sans aucune donnée (MA-2 du monde palette : fiche, 0 Einsatz — le harnais sans monde n'a pas de fiche MA), 390 et 1440, clair et
//  sombre. Suite attendue depuis lun. 09.11 : November 2026 → (Vormonat) Oktober 2026 → (Nächster Monat) November 2026
//  → (Nächster Monat) Dezember 2026.
//  App réelle du serveur de dev LOCAL — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-stunden-monate.mjs [url] [sortie.json] [--mutant]
//   --mutant : « Nächster Monat » éteinte (l'ancienne borne n°44) → la suite s'arrête : rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-stunden-monate.json";
const SOLL = ["November 2026", "Oktober 2026", "November 2026", "Dezember 2026"];
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const welt of ["palette", "leer"]) for (const w of [390, 1440]) for (const thema of ["hell", "dunkel"]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin", colorScheme: thema === "dunkel" ? "dark" : "light" });
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(BASIS + "/ma/stunden?dev=ma&welt=palette&mid=" + (welt === "palette" ? "ma-13" : "ma-2")); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }); await p.waitForTimeout(1500);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.locator('[data-anker="ma-tab-stunden"]').first().click(); await p.waitForSelector(".maapp .mx-mnav", { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(1200);
  if (MUTANT) await p.evaluate(() => { const n = document.querySelector('.maapp .mx-mnav button[aria-label="Nächster Monat"]'); if (n) n.disabled = true; });
  const label = () => p.evaluate(() => document.querySelector(".maapp .mx-mnav span")?.textContent.trim() || null);
  const klick = async (name) => { const k = p.locator(`.maapp .mx-mnav button[aria-label="${name}"]`).first(); if (!(await k.count()) || await k.isDisabled()) return false; await k.click(); await p.waitForTimeout(500); return true; };
  const folge = [await label()]; const fehler = [];
  for (const n of ["Vormonat", "Nächster Monat", "Nächster Monat"]) { if (!(await klick(n))) fehler.push(`${n} éteinte ou absente`); folge.push(await label()); }
  if (JSON.stringify(folge) !== JSON.stringify(SOLL)) fehler.push("suite " + folge.join(" → "));
  out.faelle[`${welt}-${w}-${thema}`] = { folge, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot, beispiel: out.faelle["leer-390-hell"] })); process.exit(0);
