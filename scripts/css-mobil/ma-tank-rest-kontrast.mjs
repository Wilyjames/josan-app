// ============================================================
//  09.11.2026 · MA-DESIGN-2c (finitions, A 02:35Z) — Tank « Meine Woche Kraftstoff », tuile « Rest » (fond nachtblau) :
//  un Rest négatif (b.neg, sverre-morgental : « -0,10 € ») gardait le rouge de jour, contraste 2,6 sur la nuit. Il prend le
//  rouge de nuit (--mx-rot-nacht). sverre-morgental, 412 et 1440, clair et sombre : contraste ≥ 4,5.
//  Serveur de dev LOCAL — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-tank-rest-kontrast.mjs [url] [sortie.json] [--mutant]
//   --mutant : la règle annulée (rouge de jour, --st-gefahr) → rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-tank-rest-kontrast.json";
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const w of [412, 1440]) for (const thema of ["hell", "dunkel"]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.goto(BASIS + "/?dev=ma&mid=sverre-morgental"); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }); await p.waitForTimeout(2500);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.locator('[data-anker="ma-tab-tank"]').first().click(); await p.waitForTimeout(2000);
  if (MUTANT) await p.addStyleTag({ content: ".maapp .mx-tkwk button.mx-on b.neg{color:var(--st-gefahr)!important}" });
  const r = await p.evaluate(() => {
    const e = document.querySelector(".mx-tkwk button.mx-on b.neg"); if (!e) return { da: false };
    const rgb = (s) => (/rgba?\(([\d.]+), ([\d.]+), ([\d.]+)/.exec(s) || []).slice(1).map(Number);
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const fg = rgb(getComputedStyle(e).color), bg = rgb(getComputedStyle(e.closest("button")).backgroundColor);
    const L1 = lum(fg), L2 = lum(bg); return { da: true, text: e.textContent, kontrast: +((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)).toFixed(2) }; });
  const fehler = []; if (!r.da) fehler.push("Rest négatif introuvable"); else if (r.kontrast < 4.5) fehler.push(`contraste ${r.kontrast}`);
  out.faelle[`${w}-${thema}`] = { ...r, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot, faelle: out.faelle })); process.exit(0);
