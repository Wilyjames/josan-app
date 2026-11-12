// 08.11.2026 · B.css-mobile (LAUF 4) · contraste du texte en theme sombre (>= 4,5:1, 3:1 pour le grand texte)
// sur les vues du bureau ou la mesure a trouve des rouges : la cloche (.nbell-ruf-k, toutes vues), System-Health
// (cartes au fond pale en ligne, KPI a l encre fixe), et le geste principal de la tete de module survole (LN). Dev local, ?demo=dispo, Administrator, 320x568 et 844x390.
// Usage : node scripts/css-mobil/bureau-kontrast-dunkel.mjs <url-dev-local> <sortie.json>   — sortie 1 si un rouge.
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const [BASIS, AUS] = process.argv.slice(2);
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(BASIS || "")) { console.error("dev local seulement"); process.exit(2); }
const G = [[320, 568], [844, 390]]; const VUES = ["assistent", "diagnose", "ln"];
const ZONE = ".nbell-ruf, fieldset.diagnose, .dg-gesamt, .dg-cards, .kpis, .ln-kopf-aktionen, .mod-kopf-aktionen";
const b = await chromium.launch(); const out = []; let rot = 0;
for (const [w, h] of G) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, colorScheme: "dark" })).newPage();
  await p.goto(BASIS + "/?demo=dispo", { waitUntil: "networkidle" }); await p.waitForTimeout(800);
  await p.getByText("Administrator", { exact: true }).first().click(); await p.waitForTimeout(2500);
  for (const v of VUES) {
    await p.evaluate((v) => { const x = document.querySelector(`.side-nav [data-view="${v}"]`); x && x.click(); }, v); await p.waitForTimeout(1200);
    await p.evaluate(() => { document.documentElement.dataset.theme = "dark"; }); await p.waitForTimeout(150);
    // le geste principal de la tete, SURVOLE (au doigt, le survol reste apres le tap) : LN, « 5 Rückgaben prüfen »
    const kopf = p.locator(":is(.ln-kopf-aktionen,.mod-kopf-aktionen)>button:first-child").first();
    if (await kopf.count()) { await kopf.scrollIntoViewIfNeeded(); await kopf.hover(); }
    await p.waitForTimeout(600);
    const R = await p.evaluate((zone) => {
      const pc = (s) => { const m = s.match(/[\d.]+/g); if (!m) return [0, 0, 0, 0]; let a = m.map(Number); if (s.startsWith("color(")) a = a.map((x, i) => (i < 3 ? x * 255 : x)); return a; };
      const L = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
      const R = [];
      for (const z of document.querySelectorAll(zone)) for (const e of [z, ...z.querySelectorAll("*")]) {
        const r = e.getBoundingClientRect(); if (r.width <= 2 || r.height <= 2) continue;
        if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0)) continue;
        const cs = getComputedStyle(e); if (cs.visibility === "hidden") continue;
        let bg = null; for (let a = e; a; a = a.parentElement) { const s = getComputedStyle(a); if (s.backgroundImage !== "none") { bg = null; break; } const c = pc(s.backgroundColor); if ((c[3] === undefined ? 1 : c[3]) > 0.9) { bg = c; break; } }
        if (!bg) continue; const fg = pc(cs.color); if ((fg[3] === undefined ? 1 : fg[3]) < 0.5) continue;
        const k = (Math.max(L(fg), L(bg)) + 0.05) / (Math.min(L(fg), L(bg)) + 0.05);
        const gross = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.6 && +cs.fontWeight >= 700);
        if (k < (gross ? 3 : 4.5)) R.push(`${e.tagName.toLowerCase()}.${String(e.className).trim().split(/\s+/)[0]} ${k.toFixed(2)} « ${e.textContent.trim().slice(0, 18)} »`);
      }
      return [...new Set(R)]; }, ZONE);
    out.push({ w, h, v, R }); rot += R.length;
  }
  await p.context().close();
}
await b.close(); writeFileSync(AUS, JSON.stringify({ rot, out }, null, 1));
console.log(`bureau-kontrast-dunkel : ${G.length} tailles x ${VUES.length} vues, ${rot} rouge(s)`);
for (const e of out) if (e.R.length) console.log(`${e.w}x${e.h} ${e.v} : ${e.R.slice(0, 5).join(" | ")}`);
process.exit(rot ? 1 : 0);
