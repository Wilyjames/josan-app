// ============================================================
//  09.11.2026 · MA-DESIGN-2c (A 00:42Z, décision) — la pastille « Material » de la barre compte le matériel DU MA,
//  comme l'écran (« Noch bei mir (n) ») : 0 → pas de pastille. Avant : 4 fixe dans le monde palette (MA-2 compris),
//  et en vrai meinMaterial brut (MA-13 : 5 quand l'écran dit 4, une remise en cours comptée).
//  MA-13 / MA-2 (palette), enno-sandmark / sverre-morgental (démo), 412 et 1440 : pastille = n de « Noch bei mir », ou
//  aucune à 0. Serveur de dev LOCAL — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-material-pastille.mjs [url] [sortie.json] [--mutant]
//   --mutant : paletteKopf.js servi avec l'ancienne pastille fixe (Material 4) → rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-material-pastille.json";
const WELTEN = [["ma-13", "/ma/plan?dev=ma&welt=palette&mid=ma-13"], ["ma-2", "/ma/plan?dev=ma&welt=palette&mid=ma-2"], ["enno-sandmark", "/?dev=ma&mid=enno-sandmark"], ["sverre-morgental", "/?dev=ma&mid=sverre-morgental"]];
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const [mid, url] of WELTEN) for (const w of [412, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
  if (MUTANT) await p.route(/\/src\/modules\/ma-design\/paletteKopf\.js/, async (r) => { const res = await r.fetch(); const t = await res.text();
    await r.fulfill({ response: res, body: t.replace('id === "material" ? echt(id, klasse) :', 'id === "material" ? createElement("i", { className: klasse || "tab-badge" }, 4) :') }); });
  if (url.includes("palette")) await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(BASIS + url); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }); await p.waitForTimeout(4000);
  const pastille = await p.evaluate(() => { const t = [...document.querySelectorAll('[data-anker="ma-tab-material"]')].find((x) => x.getClientRects().length); const i = t && t.querySelector("i"); return i ? i.textContent.trim() : null; });
  await p.locator('[data-anker="ma-tab-material"]').first().click(); await p.waitForTimeout(1500);
  const bei = await p.evaluate(() => { const h = [...document.querySelectorAll("h3")].find((x) => /Noch bei mir/.test(x.textContent)); const m = h && /\((\d+)\)/.exec(h.textContent); return m ? +m[1] : null; });
  const soll = bei ? String(bei) : null;
  const fehler = []; if (bei === null) fehler.push("« Noch bei mir » introuvable"); else if (pastille !== soll) fehler.push(`pastille ${pastille} au lieu de ${soll}`);
  out.faelle[`${mid}-${w}`] = { pastille, nochBeiMir: bei, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot, faelle: out.faelle })); process.exit(0);
