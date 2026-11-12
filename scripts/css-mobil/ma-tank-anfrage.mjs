// ============================================================
//  09.11.2026 · MA-DESIGN-2c (le propriétaire en prod, via A 23:58Z) — feuille Tank « Neue Kraftstoff-Anfrage », étape ① :
//   · le cadre d'aide « Keine anstehende Schicht gefunden … » a sa marge intérieure (≥ 12) et rien n'y est coupé ;
//   · la carte « Schicht » : icône à gauche du titre, centrée sur le bloc titre + ligne ;
//   · les quatre motifs hors plan : deux par rangée, largeurs égales.
//  MA-2 (aucune Schicht : l'aide) et MA-13 (Schichten : la liste), 390 et 1440, clair et sombre.
//  App réelle du serveur de dev LOCAL — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-tank-anfrage.mjs [url] [sortie.json] [--mutant]
//   --mutant : l'ancien dessin (aide sans marge, motifs en flex libre, carte en colonne centrée) → rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-tank-anfrage.json";
const ALT = ".maapp .mxb3-nk .kfs-list>.hint{padding:0!important}.maapp .mxb3-nk .kfs-motive{display:flex!important}.maapp .mxb3-nk .kfs-motiv{width:auto!important}"
  + ".maapp .mxb3-nk .kfs-opts .kfs-opt{display:flex!important;flex-direction:column!important;align-items:center!important}";
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const mid of ["ma-2", "ma-13"]) for (const w of [390, 1440]) for (const thema of ["hell", "dunkel"]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(BASIS + "/ma/plan?dev=ma&welt=palette&mid=" + mid); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }); await p.waitForTimeout(3000);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.locator('[data-anker="ma-tab-tank"]').first().click(); await p.waitForTimeout(1200);
  const l = p.locator("body button").filter({ hasText: /Neue Anfrage/ }); for (let i = 0; i < await l.count(); i++) if (await l.nth(i).isVisible()) { await l.nth(i).click(); break; }
  await p.waitForSelector(".mxb3-nk .kfs-opts", { timeout: 20000 }); if (MUTANT) await p.addStyleTag({ content: ALT }); await p.waitForTimeout(800);
  const r = await p.evaluate(() => {
    const q = (e) => e.getBoundingClientRect();
    const opt = document.querySelector(".mxb3-nk .kfs-opts .kfs-opt"); const ic = opt.firstElementChild; const tb = opt.querySelector("b"); const ts = opt.querySelector("span:last-child");
    const icQ = q(ic), bQ = q(tb), sQ = q(ts);
    const motive = [...document.querySelectorAll(".mxb3-nk .kfs-motiv")].map((m) => { const x = q(m); return [Math.round(x.left), Math.round(x.top), Math.round(x.width)]; });
    const hint = document.querySelector(".mxb3-nk .kfs-list>.hint"); let hilfe = null;
    if (hint) { const h = q(hint), list = q(hint.parentElement); const r = document.createRange(); r.selectNodeContents(hint); const t = r.getBoundingClientRect();
      hilfe = { links: Math.round(t.left - list.left), unten: Math.round(list.bottom - t.bottom), gekappt: hint.parentElement.scrollHeight > hint.parentElement.clientHeight + 1 || t.bottom > list.bottom + 0.5 }; }
    return { iconLinks: icQ.right <= bQ.left, iconMitte: Math.round(Math.abs((icQ.top + icQ.bottom) / 2 - (bQ.top + sQ.bottom) / 2)), motive, hilfe };
  });
  const fehler = [];
  if (!r.iconLinks) fehler.push("icône pas à gauche du titre");
  if (r.iconMitte > 4) fehler.push(`icône décentrée ${r.iconMitte}`);
  const breiten = r.motive.map((m) => m[2]); if (r.motive.length !== 4 || Math.max(...breiten) - Math.min(...breiten) > 1) fehler.push(`motifs inégaux ${breiten}`);
  if (r.motive.length === 4 && (r.motive[0][1] !== r.motive[1][1] || r.motive[2][1] !== r.motive[3][1] || r.motive[0][1] === r.motive[2][1])) fehler.push("motifs pas deux par rangée");
  if (mid === "ma-2") { if (!r.hilfe) fehler.push("aide absente"); else { if (r.hilfe.links < 12) fehler.push(`aide collée ${r.hilfe.links}`); if (r.hilfe.gekappt || r.hilfe.unten < 8) fehler.push(`aide coupée ${r.hilfe.unten}`); } }
  out.faelle[`${mid}-${w}-${thema}`] = { ...r, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot, b: out.faelle["ma-2-390-hell"] })); process.exit(0);
