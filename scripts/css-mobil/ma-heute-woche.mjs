// ============================================================
//  09.11.2026 · MA-DESIGN-2c (feuille démo de la recette) — Heute « Diese Woche » : dans le monde réel, une Baustelle
//  sans code à trois chiffres (« Kaiserslautern Hbf ») débordait de la tuile du jour, sur les voisines. Le libellé tient
//  désormais dans sa tuile (une ligne, « … »), le nom entier en title. dorian-hellmann (démo, noms longs) et MA-13
//  (palette, codes 014/021/040 inchangés), 412 et 1440. Serveur de dev LOCAL — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-heute-woche.mjs [url] [sortie.json] [--mutant]
//   --mutant : la règle annulée (retour à la ligne, débordement visible) → rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-heute-woche.json";
const WELTEN = [["dorian-hellmann", "/?dev=ma&mid=dorian-hellmann"], ["ma-13", "/ma/plan?dev=ma&welt=palette&mid=ma-13"]];
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const [mid, url] of WELTEN) for (const w of [412, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
  if (url.includes("palette")) await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(BASIS + url); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }); await p.waitForTimeout(2500);
  await p.locator('[data-anker="ma-tab-heute"]').first().click(); await p.waitForSelector('[data-anker="start.ma.woche"]', { timeout: 30000 }); await p.waitForTimeout(1500);
  if (MUTANT) await p.addStyleTag({ content: ".maapp .mx-week .mx-day i{display:inline!important;overflow:visible!important;white-space:nowrap!important;max-width:none!important}" });
  const tage = await p.evaluate(() => [...document.querySelectorAll('[data-anker="start.ma.woche"] .mx-day')].map((d) => {
    const i = d.querySelector("i"); const q = d.getBoundingClientRect(); const r = document.createRange(); r.selectNodeContents(i); const t = r.getBoundingClientRect();
    const sichtbar = getComputedStyle(i).overflow === "hidden" ? Math.min(t.right, i.getBoundingClientRect().right) : t.right;
    const links = getComputedStyle(i).overflow === "hidden" ? Math.max(t.left, i.getBoundingClientRect().left) : t.left;
    return { text: i.textContent, title: d.getAttribute("title") || "", raus: Math.round(Math.max(q.left - links, sichtbar - q.right)) }; }));
  const fehler = tage.filter((t) => t.raus > 0).map((t) => `« ${t.text} » déborde de ${t.raus}px`);
  if (mid === "ma-13" && tage.map((t) => t.text).join(",") !== "014,014,021,frei,021,040,frei") fehler.push(`codes palette changés : ${tage.map((t) => t.text)}`);
  out.faelle[`${mid}-${w}`] = { tage, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot, a: out.faelle["dorian-hellmann-412"].fehler })); process.exit(0);
