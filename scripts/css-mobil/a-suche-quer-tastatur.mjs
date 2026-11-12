// 08.11.2026 · CSS-MOBILE-A (LAUF 4) · la recherche de toute l'app (.suche-modal), téléphone couché, clavier sorti.
// Mesure d'avant (568×320 → 568×144 quand le clavier sort, Capacitor redimensionne la vue web) : la boîte fait
// 118 px, son en-tête collé (.modal-h, sticky) en garde 84 ; le champ finit sous le bord de la boîte, et le
// dernier résultat, amené dans la vue, reste caché sous l'en-tête.
// Le banc : on tape une requête (« Lohn »), le clavier sort (45 % de la hauteur), puis
//  ① le champ, focalisé et amené dans la vue, est entièrement visible et libre (rien ne le couvre) ;
//  ② le dernier résultat, amené dans la vue, est visible et libre.
// Usage : node scripts/css-mobil/a-suche-quer-tastatur.mjs <url-dev-local> <sortie.json>   — sortie 1 si un rouge.
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const [BASIS, AUS] = process.argv.slice(2);
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(BASIS || "")) { console.error("dev local seulement"); process.exit(2); }
const b = await chromium.launch(); const out = []; let rot = 0;
const frei = (p, sel) => p.evaluate((sel) => {
  const m = document.querySelector(".suche-modal"); const e = sel === "feld" ? m.querySelector("input") : [...m.querySelectorAll(".suche-treffer button, .suche-treffer [role=option], .suche-merk button")].pop();
  if (!e) return { fehlt: true };
  e.scrollIntoView({ block: "nearest", behavior: "instant" });
  const r = e.getBoundingClientRect(), mr = m.getBoundingClientRect();
  const pts = [[r.left + 6, r.top + 3], [r.left + r.width / 2, r.top + r.height / 2], [r.left + 6, r.bottom - 3]];
  const zu = pts.map(([x, y]) => { const h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)) ? null : (h ? h.className : "hors écran"); }).filter(Boolean);
  return { text: (e.tagName === "INPUT" ? "champ" : e.textContent.trim().slice(0, 30)), top: Math.round(r.top), bottom: Math.round(r.bottom), box: [Math.round(mr.top), Math.round(mr.bottom)], innen: r.top >= mr.top - 1 && r.bottom <= mr.bottom + 1, zu };
}, sel);
for (const [w, h] of [[568, 320], [844, 390]]) for (const thema of ["hell", "dunkel"]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, colorScheme: thema === "dunkel" ? "dark" : "light" });
  const p = await ctx.newPage();
  await p.goto(BASIS + "/?demo=dispo", { waitUntil: "networkidle" }); await p.waitForTimeout(600);
  await p.getByText("Administrator", { exact: true }).first().click(); await p.waitForTimeout(2200);
  await p.evaluate((t) => { document.documentElement.dataset.theme = t === "dunkel" ? "dark" : "light"; }, thema);
  await p.keyboard.press("Control+k"); await p.waitForTimeout(500);
  if (!(await p.evaluate(() => !!document.querySelector(".suche-modal")))) { out.push({ w, h, thema, fall: "ouverture", zu: ["la recherche ne s'ouvre pas"] }); rot++; await ctx.close(); continue; }
  await p.locator(".suche-modal input").first().fill("Lohn"); await p.waitForTimeout(700);
  await p.setViewportSize({ width: w, height: Math.round(h * 0.45) }); await p.waitForTimeout(400);
  for (const fall of ["feld", "treffer"]) {
    const m = await frei(p, fall);
    if (m.fehlt) { out.push({ w, h, thema, fall, zu: ["aucun " + fall] }); rot++; continue; }
    if (!m.innen || m.zu.length) { out.push({ w, h, thema, fall, ...m }); rot++; }
  }
  await ctx.close();
}
await b.close(); writeFileSync(AUS, JSON.stringify({ rot, out }, null, 1));
console.log(`a-suche-quer-tastatur : ${rot} rouge(s)`); for (const e of out.slice(0, 8)) console.log(JSON.stringify(e));
process.exit(rot ? 1 : 0);
