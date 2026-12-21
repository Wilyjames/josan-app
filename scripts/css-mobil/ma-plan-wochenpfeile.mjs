// ============================================================
//  08.11.2026 · MA-DESIGN-2c (A, recette APRÈS-A point 3) — les flèches de semaine du Plan se trouvent par leur NOM,
//  comme la recette (scripts/recette/ecrans-ma-komm.mjs : `button` filtré par texte « Nächste Woche » / « Vorherige
//  Woche », visible), et elles changent bien la KW affichée. Le nom est aussi le nom accessible (aria-label).
//  Le texte est masqué à l'œil (.mx-q-sr) : la flèche garde la taille et la place de la maquette.
//  App réelle du serveur de dev LOCAL (?dev=ma&welt=palette, MA-13, lun. 09.11 07:30) — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-plan-wochenpfeile.mjs [url] [sortie.json] [--mutant]
//   --mutant : retire le texte masqué des flèches → la recherche par nom doit échouer (rouge).
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-plan-wochenpfeile.json";
const b = await chromium.launch(); const out = { mutant: MUTANT, tailles: {} }; let rot = 0;
for (const w of [390, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(BASIS + "/ma/plan?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp .mx-q-wkziel", { timeout: 60000 }); await p.waitForTimeout(1500);
  if (MUTANT) await p.evaluate(() => document.querySelectorAll(".maapp .mx-q-wkziel .mx-q-sr").forEach((s) => s.remove()));
  const kw = () => p.evaluate(() => { const m = /KW\s*(\d{2})/.exec(document.querySelector(".maapp .macontent, .maapp")?.textContent || ""); return m ? +m[1] : null; });
  const finde = async (re) => { const l = p.locator("body button").filter({ hasText: re }); const n = await l.count(); for (let i = 0; i < n; i++) if (await l.nth(i).isVisible()) return l.nth(i); return null; };
  const R = { kw0: await kw(), fehler: [] };
  const naechste = await finde(/Nächste Woche/);
  if (!naechste) R.fehler.push("Nächste Woche introuvable"); else { await naechste.click(); await p.waitForTimeout(800); R.kwNach = await kw(); if (R.kwNach !== R.kw0 + 1) R.fehler.push(`Nächste Woche : KW ${R.kw0} → ${R.kwNach}`); }
  const vorige = await finde(/Vorherige Woche/);
  if (!vorige) R.fehler.push("Vorherige Woche introuvable"); else { await vorige.click(); await p.waitForTimeout(800); R.kwZurueck = await kw(); if (R.kwZurueck !== R.kw0) R.fehler.push(`Vorherige Woche : → KW ${R.kwZurueck}`); }
  R.namen = await p.evaluate(() => [...document.querySelectorAll(".maapp .mx-q-wkziel")].map((x) => x.getAttribute("aria-label")));
  R.groesse = await p.evaluate(() => [...document.querySelectorAll(".maapp .mx-q-wkziel")].map((x) => { const r = x.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
  out.tailles[w] = R; rot += R.fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot })); process.exit(0);
