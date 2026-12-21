// ============================================================
//  09.11.2026 · MA-DESIGN-2c (A 00:17Z, recette APRÈS-A) — Stunden, MA sans aucune heure : graphique à zéros + bloc
//  « Verlauf » presque vide, page de ~1500 px pour « 0:00 h ». Désormais une carte vide compacte (« Noch keine
//  Stunden »), sans graphique ni Verlauf ; un MA à heures garde la page d'avant.
//  Vide : MA-2 (palette) et sverre-morgental (démo) ; réel : MA-13 (palette) et enno-sandmark (démo). 412 et 1440,
//  clair et sombre. Serveur de dev LOCAL — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-stunden-leer.mjs [url] [sortie.json] [--mutant]
//   --mutant : Stunden.jsx servi sans la carte vide (ganzLeer = false, la page d'avant) → rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-stunden-leer.json";
const WELTEN = [["ma-2", "/ma/plan?dev=ma&welt=palette&mid=ma-2", true], ["sverre-morgental", "/?dev=ma&mid=sverre-morgental", true],
  ["ma-13", "/ma/plan?dev=ma&welt=palette&mid=ma-13", false], ["enno-sandmark", "/?dev=ma&mid=enno-sandmark", false]];
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const [mid, url, leer] of WELTEN) for (const w of [412, 1440]) for (const thema of ["hell", "dunkel"]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
  if (MUTANT) await p.route(/\/src\/modules\/maDesign2\/stunden\/Stunden\.jsx/, async (r) => { const res = await r.fetch(); const t = await res.text();
    await r.fulfill({ response: res, body: t.replace("const ganzLeer = !teil.geleistet.length && !teil.geplant.length;", "const ganzLeer = false;") }); });
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(BASIS + url); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }); await p.waitForTimeout(2500);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.locator('[data-anker="ma-tab-stunden"]').first().click(); await p.waitForSelector('[data-anker="mitarbeiter-stunden"]', { timeout: 30000 }); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    const k = document.querySelector('[data-anker="ma-stunden-leer"]'); const hs = [...document.querySelectorAll('[data-anker="mitarbeiter-stunden"] h3')].map((h) => h.textContent.trim());
    let karte = null;
    if (k) { const q = k.getBoundingClientRect(); const i = k.querySelector(".mx-q-stunden-leer-i, .mx-q-std-leer-i").getBoundingClientRect();
      karte = { h: Math.round(q.height), innen: Math.round(i.left - q.left), gekappt: k.scrollWidth > k.clientWidth + 1, kachelGrund: getComputedStyle(k.querySelector(".mx-q-std-leer-i")).backgroundColor !== "rgba(0, 0, 0, 0)" }; }
    return { karte, balken: hs.includes("Netto je Woche"), verlauf: hs.includes("Verlauf"), urlaub: hs.includes("Urlaub & Stundenkonto"), seite: document.documentElement.scrollHeight };
  });
  const fehler = [];
  if (!r.urlaub) fehler.push("Urlaub & Stundenkonto absent");
  if (leer) {
    if (!r.karte) fehler.push("carte vide absente");
    else { if (r.karte.h > 160) fehler.push(`carte vide trop haute ${r.karte.h}`); if (r.karte.innen < 12) fehler.push("tuile collée"); if (r.karte.gekappt) fehler.push("texte coupé"); if (!r.karte.kachelGrund) fehler.push("tuile sans fond"); }
    if (r.balken) fehler.push("graphique à zéros affiché"); if (r.verlauf) fehler.push("Verlauf vide affiché");
    if (w === 412 && r.seite > 1200) fehler.push(`page trop longue ${r.seite}`);
  } else { if (r.karte) fehler.push("carte vide chez un MA à heures"); if (!r.balken || !r.verlauf) fehler.push("graphique ou Verlauf perdu"); }
  out.faelle[`${mid}-${w}-${thema}`] = { ...r, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot, a: out.faelle["ma-2-412-hell"], b: out.faelle["enno-sandmark-1440-dunkel"] })); process.exit(0);
