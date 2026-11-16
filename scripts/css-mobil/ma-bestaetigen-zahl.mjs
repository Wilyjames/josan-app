// ============================================================
//  08.11.2026 · MA-DESIGN-2c (A, DÉCIDÉ (c)) — le monde palette compte comme ses deux images :
//   · Heute, « Schichten bestätigen » : TOUT ce qui attend la réponse du MA (semaine en cours + semaines publiées
//     suivantes) → « 5 offen » (heute-nach.png : KW46 Mi/Fr/Sa + KW47 Mo/Di) ;
//   · Plan, bandeau : la semaine AFFICHÉE → « 3 Schichten warten auf deine Antwort » (plan.png).
//  App réelle du serveur de dev LOCAL (?dev=ma&welt=palette, MA-13, lun. 09.11 07:30) — jamais staging ni prod. 390.
//  Usage : node scripts/css-mobil/ma-bestaetigen-zahl.mjs [url] [sortie.json]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-bestaetigen-zahl.json";
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Berlin" });
await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
await p.goto(BASIS + "/ma/heute?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
const tab = async (w) => { await p.locator(".maapp .mx-tabbar button, .maapp nav button").filter({ hasText: w }).first().click(); await p.waitForTimeout(1500); };
await tab("Heute");
const heute = await p.evaluate(() => { const z = [...document.querySelectorAll(".maapp .macontent *")].find((e) => e.children.length === 0 && /^Schichten? bestätigen$/.test(e.textContent.trim()));
  if (!z) return null; const zeile = z.closest("button,li,a,[role=button],.mx-row") || z.parentElement.parentElement; return zeile.textContent.replace(/\s+/g, " ").trim(); });
await tab("Plan");
const plan = await p.evaluate(() => { const t = [...document.querySelectorAll(".maapp b")].map((e) => e.textContent.trim()).find((x) => /warten? auf deine Antwort/.test(x)); return t || null; });
await b.close();
const zahl = (s, re) => { const m = s && re.exec(s); return m ? +m[1] : null; };
const out = { heute, plan, heuteOffen: zahl(heute, /(\d+) offen/), planWartend: zahl(plan, /^(\d+) Schicht/) };
out.rot = (out.heuteOffen === 5 ? 0 : 1) + (out.planWartend === 3 ? 0 : 1);
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify(out)); process.exit(out.rot ? 1 : 0);
