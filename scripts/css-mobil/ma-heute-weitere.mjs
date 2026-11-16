// ============================================================
//  09.11.2026 · MA-DESIGN-2c (A 00:35Z, audit de parité) — « Weitere Schichten heute » (MaWeitereSchichten.jsx) :
//  seulement quand la Mappe du jour a PLUS d'une Schicht, sans la principale. Les mondes de la recette ont une seule
//  Schicht (ou aucune) aujourd'hui, SAUF enno-sandmark (démo, Sakra : trois Schichten dans sa Mappe) : la carte montre
//  ses DEUX autres, et seulement là ; les images palette (MA-13, MA-2) ne bougent pas. MA-13 / MA-2 (palette), enno-sandmark / sverre-morgental (démo), 412 et 1440.
//  Serveur de dev LOCAL — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-heute-weitere.mjs [url] [sortie.json] [--mutant]
//   --mutant : MaHeute servi sans la condition ni le filtre (la principale répétée) → la carte paraît, rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-heute-weitere.json";
const WELTEN = [["ma-13", "/ma/plan?dev=ma&welt=palette&mid=ma-13"], ["ma-2", "/ma/plan?dev=ma&welt=palette&mid=ma-2"], ["enno-sandmark", "/?dev=ma&mid=enno-sandmark"], ["sverre-morgental", "/?dev=ma&mid=sverre-morgental"]];
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const [mid, url] of WELTEN) for (const w of [412, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
  if (MUTANT) await p.route(/\/src\/modules\/ma-design\/MaHeute\.jsx/, async (r) => { const res = await r.fetch(); const t = await res.text();
    await r.fulfill({ response: res, body: t.replace("q.mappe.schichten.length > 1", "q.mappe.schichten.length > 0").replace(".filter((x) => x !== ms)", "") }); });
  if (url.includes("palette")) await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(BASIS + url); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }); await p.waitForTimeout(2500);
  await p.locator('[data-anker="ma-tab-heute"]').first().click(); await p.waitForSelector('[data-anker="ma-heute"]', { timeout: 30000 }); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => ({ weitere: document.querySelectorAll('[data-anker="ma-heute-weitere-schichten"] [data-anker="ma-heute-ws-schicht"]').length,
    alles: !!document.querySelector('[data-anker="ma-heute"] .mx-card [data-anker="sakra-mappe-zur-unterschrift"], [data-anker="ma-heute"] [data-anker*="alles"]') }));
  const soll = mid === "enno-sandmark" ? 2 : 0;   // la Mappe du jour de dorian : trois Schichten (la principale + deux)
  const fehler = []; if (r.weitere !== soll) fehler.push(`« Weitere Schichten » : ${r.weitere} au lieu de ${soll}`);
  out.faelle[`${mid}-${w}`] = { ...r, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot, faelle: out.faelle })); process.exit(0);
