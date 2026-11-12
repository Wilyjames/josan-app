// ============================================================
//  09.11.2026 · MA-DESIGN-2c (le propriétaire en prod, via A 23:58Z) — Material, monde vide : « Noch bei mir (0) » n'est plus
//  une carte creuse. MA-2 (rien chez lui) : un état vide soigné (tuile or, phrase, geste), dans la carte, à ses marges
//  (≥ 12), rien de coupé ; aucune liste vide. MA-13 (monde réel, du matériel chez lui) : la liste, sans état vide.
//  390 et 1440, clair et sombre. App réelle du serveur de dev LOCAL — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-material-leer.mjs [url] [sortie.json] [--mutant]
//   --mutant : l'état vide retiré et ses marges collées au bord (l'ancienne carte creuse) → rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-material-leer.json";
const ALT = ".maapp .mxb3-leer{margin:0!important;padding:0!important}.maapp .mxb3-leer .mx-tic{background:none!important}.maapp .mxb3-leer-t small{display:none!important}";
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const mid of ["ma-2", "ma-13"]) for (const w of [390, 1440]) for (const thema of ["hell", "dunkel"]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(BASIS + "/ma/plan?dev=ma&welt=palette&mid=" + mid); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }); await p.waitForTimeout(3000);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.locator('[data-anker="ma-tab-material"]').first().click(); await p.waitForTimeout(1500);
  if (MUTANT) await p.addStyleTag({ content: ALT }); await p.waitForTimeout(600);
  const r = await p.evaluate(() => {
    const q = (e) => e.getBoundingClientRect();
    const h = [...document.querySelectorAll("h3")].find((x) => /Noch bei mir \(/.test(x.textContent) && x.getClientRects().length);
    if (!h) return { titel: null };
    const sec = h.closest("section"); const s = q(sec); const leer = sec.querySelector('[data-anker="ma-material-leer"]');
    const karten = sec.querySelectorAll(".mx-mtc").length; const liste = !!sec.querySelector(".mx-mtl");
    let e = null;
    if (leer) { const l = q(leer), t = q(leer.querySelector(".mx-tic")); const tx = leer.querySelector(".mxb3-leer-t");
      const bg = getComputedStyle(leer.querySelector(".mx-tic")).backgroundColor; const sm = leer.querySelector("small");
      e = { links: Math.round(l.left - s.left), rechts: Math.round(s.right - l.right), unten: Math.round(s.bottom - l.bottom),
        innen: Math.round(t.left - l.left), kachel: Math.round(t.width), kachelGrund: bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent",
        geste: !!sm && sm.getClientRects().length > 0, gekappt: tx.scrollWidth > tx.clientWidth + 1 || q(tx).right > l.right + 0.5 }; }
    return { titel: h.textContent.trim(), karten, liste, leer: e };
  });
  const fehler = [];
  if (!r.titel) fehler.push("titre « Noch bei mir » absent");
  else if (mid === "ma-2") {
    if (!/\(0\)/.test(r.titel)) fehler.push(`MA-2 pas à zéro : ${r.titel}`);
    if (r.liste) fehler.push("liste vide rendue (carte creuse)");
    if (!r.leer) fehler.push("état vide absent");
    else { const e = r.leer;
      if (Math.min(e.links, e.rechts) < 12) fehler.push(`état vide collé au bord ${e.links}/${e.rechts}`);
      if (e.unten < 12) fehler.push(`état vide collé en bas ${e.unten}`);
      if (e.innen < 12) fehler.push(`tuile collée ${e.innen}`);
      if (e.kachel < 36 || !e.kachelGrund) fehler.push(`tuile sans fond ou trop petite ${e.kachel}`);
      if (!e.geste) fehler.push("geste (QR-Code) absent");
      if (e.gekappt) fehler.push("texte coupé"); }
  } else { if (r.leer) fehler.push("état vide affiché avec du matériel"); if (!r.karten) fehler.push("monde réel sans carte"); }
  out.faelle[`${mid}-${w}-${thema}`] = { ...r, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot, a: out.faelle["ma-2-390-hell"], b: out.faelle["ma-13-1440-dunkel"] })); process.exit(0);
