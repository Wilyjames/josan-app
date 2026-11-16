// ============================================================
//  08.11.2026 · MA-DESIGN-2b (inventaire MA, A 10:06Z) — PLAN S'OUVRE SUR LA SEMAINE DU JOUR.
//  App réelle sur le serveur de dev LOCAL (?dev=ma&welt=palette, MA-13) — jamais prod. Horloge figée (Berlin),
//  on ouvre l'onglet Plan et on NE TOUCHE À RIEN : la rangée KW (.mx-wk-c b) doit dire la KW du jour.
//  Rouge : autre KW, ou la rangée absente. Tailles 390 et 1280 ; horloges lun. 09.11 10:00 (KW 46) et mer. 11.11 08:00.
//  Usage : node scripts/css-mobil/ma-plan-woche-heute.mjs [url] [sortie.json]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const BASIS = process.argv[2] || "http://localhost:5179"; const AUS = process.argv[3] || "ma-plan-woche-heute.json";
const FAELLE = [["2026-11-09T10:00:00+01:00", 46], ["2026-11-11T08:00:00+01:00", 46]];
const b = await chromium.launch(); const out = { faelle: {} }; let rot = 0;
for (const w of [390, 1280]) for (const [uhr, kw] of FAELLE) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date(uhr));
  await p.goto(BASIS + "/?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
  await p.locator(".maapp nav button, .maapp nav a, .maapp [role=tab], .maapp .mx-side button").filter({ hasText: "Plan" }).first().click(); await p.waitForTimeout(2000);
  const t = await p.evaluate(() => { const e = document.querySelector(".maapp .mx-wk-c b"); return e ? e.textContent.trim() : null; });
  const ist = t && /KW\s*(\d+)/.exec(t) ? +/KW\s*(\d+)/.exec(t)[1] : null;
  const ok = ist === kw; if (!ok) rot++;
  out.faelle[`${w}|${uhr}`] = { soll: kw, ist, text: t, ok }; await p.close();
}
await b.close(); out.rot = rot; writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
console.log(`ROUGE ${rot} · ` + Object.entries(out.faelle).map(([k, v]) => `${k.split("|")[0]}@${k.split("|")[1].slice(5, 16)}:KW${v.ist}`).join(" "));
process.exit(rot ? 1 : 0);
