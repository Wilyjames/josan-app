// ============================================================
//  08.11.2026 · MA-DESIGN-2c (A, recette APRÈS-A) — la feuille « Urlaub / Abwesenheit » (AntragModal, App.jsx) se
//  ferme à Échap, comme toute boîte de dialogue : la recette l'ouvre (« Urlaub beantragen ») puis appuie sur Escape ;
//  restée ouverte, elle masquait Stunden et laissait ses champs de date à l'écran.
//  App réelle du serveur de dev LOCAL (?dev=ma&welt=palette, MA-13, lun. 09.11 10:00) — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-urlaub-escape.mjs [url] [sortie.json] [--mutant]
//   --mutant : Échap avalé avant la fenêtre (stopImmediatePropagation) → la feuille reste ouverte (rouge).
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-urlaub-escape.json";
const b = await chromium.launch(); const out = { mutant: MUTANT, tailles: {} }; let rot = 0;
for (const w of [390, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T10:00:00+01:00"));
  await p.goto(BASIS + "/ma/stunden?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 60000 }); await p.waitForTimeout(1500);
  await p.locator('[data-anker="ma-tab-stunden"]').first().click(); await p.waitForTimeout(1500);
  if (MUTANT) await p.evaluate(() => document.addEventListener("keydown", (e) => { if (e.key === "Escape") e.stopImmediatePropagation(); }, true));
  const R = { fehler: [] };
  const l = p.locator("body button").filter({ hasText: /Urlaub beantragen/ }); let k = null;
  for (let i = 0; i < await l.count(); i++) if (await l.nth(i).isVisible()) { k = l.nth(i); break; }
  if (!k) R.fehler.push("Urlaub beantragen introuvable");
  else {
    await k.click(); await p.waitForTimeout(800);
    R.offen = await p.locator(".modal.mx-q-ub").count();
    if (R.offen !== 1) R.fehler.push("feuille non ouverte");
    await p.keyboard.press("Escape"); await p.waitForTimeout(500);
    R.nachEsc = await p.locator(".modal.mx-q-ub").count();
    R.datumSichtbar = await p.evaluate(() => [...document.querySelectorAll("input[type=date]")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).length);
    if (R.nachEsc !== 0) R.fehler.push("feuille encore ouverte après Échap");
    if (R.datumSichtbar) R.fehler.push(`${R.datumSichtbar} champ(s) de date encore à l'écran`);
  }
  out.tailles[w] = R; rot += R.fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot })); process.exit(0);
