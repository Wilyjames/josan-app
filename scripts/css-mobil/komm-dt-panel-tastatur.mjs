// 08.11.2026 · KOMM-11 (K-1 de CSS-MOBILE-A) · le panneau Dispo-Team (.modal.dt-panel) au téléphone, clavier sorti.
// Mesure d'avant (568×320 → 568×144 quand le clavier sort, Capacitor redimensionne la vue web) : la boîte fait 96 px, l'en-tête
// .dt-panel-h en garde ~75, la liste (aside.dt-seite) n'a que 24 px visibles ; le champ « Name oder Profil suchen » et les lignes
// restent sous l'en-tête.
// Le banc : panneau ouvert, focus dans la recherche, le clavier sort (couché : 45 % de la hauteur ; 360×640 : 55 %), puis
//  ① le champ, focalisé et amené dans la vue, est entièrement visible et libre (rien ne le couvre) ;
//  ② la liste garde une hauteur utile : ≥ 88 px visibles et libres (deux lignes de 44) entre le haut de la liste et le bas de la fenêtre ;
//  ③ la dernière ligne, amenée dans la vue, est visible et libre.
// Mutant : MUTANT=dtkopf (l'en-tête de 72 et la marge de 48 d'avant reviennent au clavier) → ROUGE.
// Usage : node scripts/css-mobil/komm-dt-panel-tastatur.mjs <url-dev-local> [sortie.json]   — sortie 1 si un rouge.
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const [BASIS, AUS] = process.argv.slice(2);
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(BASIS || "")) { console.error("dev local seulement"); process.exit(2); }
const MUTANT = process.env.MUTANT || "";
const MUT = { dtkopf: ".modal-bg:has(>.modal.dt-panel){padding:24px!important}.modal-bg .modal.dt-panel{height:calc(100dvh - 48px)!important;overflow:hidden!important}.modal-bg .modal.dt-panel>.modal-h.dt-panel-h{display:flex!important;min-height:72px!important;padding:12px 12px 12px 16px!important;position:static!important}.dt-panel-ic{display:block!important}" };
const b = await chromium.launch(); const out = []; let rot = 0;
const frei = (p, was) => p.evaluate(async (was) => {
  const m = document.querySelector(".modal.dt-panel"); if (!m) return { fehlt: "panneau" };
  const zwei = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  const sichtbar = (e) => { const r = e.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;   // hors des coins arrondis (une ligne a 12–16 de rayon)
    const pts = [[cx, cy], [r.left + 20, cy], [cx, r.top + 4], [cx, r.bottom - 4]];
    const zu = pts.map(([x, y]) => { if (y < 0 || y > innerHeight || x < 0 || x > innerWidth) return "hors écran"; const h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)) ? null : (h ? String(h.className).slice(0, 40) || h.tagName : "rien"); }).filter(Boolean);
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), zu }; };
  if (was === "feld") { const e = m.querySelector(".dt-suche-feld"); if (!e) return { fehlt: "champ" }; e.scrollIntoView({ block: "nearest", behavior: "instant" }); await zwei(); return sichtbar(e); }
  const s = m.querySelector(".dt-seite"); if (!s) return { fehlt: "liste" };
  const zeilen = [...s.querySelectorAll(".dt-zeile, button.dt-zeile, [role=listitem]")].filter((x) => x.getClientRects().length);
  if (was === "hoehe") {
    // la hauteur libre de la liste : du haut visible de la liste (sous tout ce qui la couvre) au bas de la fenêtre / de la boîte
    const sr = s.getBoundingClientRect(), mr = m.getBoundingClientRect(); const x = sr.left + Math.min(40, sr.width / 2);
    let frei = 0; for (let y = Math.max(0, sr.top); y < Math.min(innerHeight, sr.bottom, mr.bottom); y++) { const h = document.elementFromPoint(x, y); if (h && (h === s || s.contains(h))) frei++; }
    return { frei, liste: [Math.round(sr.top), Math.round(sr.bottom)], boite: [Math.round(mr.top), Math.round(mr.bottom)], zu: [] };
  }
  const e = zeilen[zeilen.length - 1]; if (!e) return { fehlt: "ligne" }; e.scrollIntoView({ block: "nearest", behavior: "instant" }); await zwei(); return sichtbar(e);
}, was);
const FAELLE = [[568, 320, 0.45], [844, 390, 0.45], [360, 640, 0.55]];
for (const [w, h, k] of FAELLE) for (const thema of ["hell", "dunkel"]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, colorScheme: thema === "dunkel" ? "dark" : "light" });
  const p = await ctx.newPage();
  await p.goto(BASIS + "/?demo=dispo", { waitUntil: "networkidle" }); await p.waitForTimeout(600);
  await p.getByText("Administrator", { exact: true }).first().click(); await p.waitForTimeout(2200);
  await p.evaluate((t) => { document.documentElement.dataset.theme = t === "dunkel" ? "dark" : "light"; }, thema);
  if (MUT[MUTANT]) await p.addStyleTag({ content: MUT[MUTANT] });
  await p.evaluate(() => { const k = document.querySelector('[data-anker="dispoteam.kopf"]'); if (k) k.click(); }); await p.waitForTimeout(1200);
  if (!(await p.evaluate(() => !!document.querySelector(".modal.dt-panel .dt-suche-feld")))) { out.push({ w, h, thema, fall: "ouverture", zu: ["le panneau ne s'ouvre pas"] }); rot++; await ctx.close(); continue; }
  await p.locator(".modal.dt-panel .dt-suche-feld").first().focus();
  await p.setViewportSize({ width: w, height: Math.round(h * k) }); await p.waitForTimeout(500);
  for (const fall of ["feld", "hoehe", "zeile"]) {
    const m = await frei(p, fall);
    if (m.fehlt) { out.push({ w, h, thema, fall, zu: ["aucun " + m.fehlt] }); rot++; continue; }
    const schlecht = fall === "hoehe" ? m.frei < 88 : m.zu.length > 0;
    if (schlecht) { out.push({ w, h, thema, fall, ...m }); rot++; }
    console.log(`${w}x${h}→${Math.round(h * k)} ${thema} ${fall} ${schlecht ? "ROUGE" : "ok"} ${JSON.stringify(m)}`);
  }
  await ctx.close();
}
await b.close(); if (AUS) writeFileSync(AUS, JSON.stringify({ mutant: MUTANT || null, rot, out }, null, 1));
console.log(`DT_PANEL_TASTATUR ${rot ? "ROUGE" : "VERT"} ${rot}${MUTANT ? " · mutant " + MUTANT : ""}`);
process.exit(rot ? 1 : 0);
