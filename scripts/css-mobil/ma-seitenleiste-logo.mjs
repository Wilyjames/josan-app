// ============================================================
//  08.11.2026 · MA-DESIGN-2c (le propriétaire 18:07Z « je garde josan cockpit », A 18:06Z) — le logo au trait « JOSAN COCKPIT »
//  COMPACT : la liste du menu commence où dk-*.png la met. Protocole de la porte bureau (1285 CSS × DPR 1374/1285) :
//  le CENTRE de « Heute » à y ≈ 101 px image (± 2), le pas de la liste ≈ 45 px image (la cible 44 CSS = 47 px image
//  reste le plancher), le logo entier dans l'en-tête (au-dessus de Heute), rien de rogné, en clair et sombre.
//  App réelle du serveur de dev LOCAL (?dev=ma&welt=palette, MA-13, 07:30) — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-seitenleiste-logo.mjs [url] [sortie.json] [--mutant]
//   --mutant : l'ancien logo (168 de large, ~100 px image de haut, marges d'avant) → Heute descend : rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-seitenleiste-logo.json";
const DPR = 1374 / 1285; const b = await chromium.launch(); const out = { mutant: MUTANT, dpr: DPR, themen: {} }; let rot = 0;
for (const thema of ["hell", "dunkel"]) {
  const p = await b.newPage({ viewport: { width: 1285, height: 900 }, deviceScaleFactor: DPR, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(BASIS + "/ma/plan?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp .mx-side nav button", { timeout: 60000 });
  await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t === "dunkel" ? "dark" : "light"), thema);
  if (MUTANT) await p.addStyleTag({ content: ".maapp .mx-brand svg{width:168px!important;height:71px!important}.maapp .mx-brand .linien-logo{gap:8px!important}.maapp .mx-side{padding-top:22px!important}.maapp .mx-brand{padding-bottom:24px!important}" });
  await p.waitForTimeout(1500);
  const r = await p.evaluate((dpr) => {
    const z = (q) => ({ top: q.top * dpr, bottom: q.bottom * dpr, mitte: (q.top + q.height / 2) * dpr });
    const knoepfe = [...document.querySelectorAll(".maapp .mx-side nav button")].map((e) => z(e.getBoundingClientRect()));
    const logo = document.querySelector(".maapp .mx-brand .linien-logo"); const lq = logo.getBoundingClientRect();
    const schrift = [...logo.querySelectorAll(".linien-schrift b, .linien-schrift i")].map((e) => ({ t: e.textContent, sw: e.scrollWidth, cw: e.clientWidth, right: e.getBoundingClientRect().right }));
    const seite = document.querySelector(".maapp .mx-side").getBoundingClientRect();
    return { heute: Math.round(knoepfe[0].mitte * 10) / 10, pas: Math.round((knoepfe[1].mitte - knoepfe[0].mitte) * 10) / 10,
      logo: { top: Math.round(lq.top * dpr), bottom: Math.round(lq.bottom * dpr), hoehe: Math.round(lq.height * dpr), breite: Math.round(lq.width * dpr) },
      heuteTop: Math.round(knoepfe[0].top), rechts: Math.max(...schrift.map((s) => s.right)) <= seite.right, schrift };
  }, DPR);
  const fehler = [];
  if (Math.abs(r.heute - 101) > 2) fehler.push({ art: "heute", y: r.heute });
  if (r.pas < 44 || r.pas > 48) fehler.push({ art: "pas", pas: r.pas });
  if (r.logo.bottom > r.heuteTop) fehler.push({ art: "logo-ueber-liste", logo: r.logo.bottom, heute: r.heuteTop });
  if (!r.rechts) fehler.push({ art: "schrift-rogne" });
  out.themen[thema] = { ...r, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot, hell: out.themen.hell && { heute: out.themen.hell.heute, pas: out.themen.hell.pas, logo: out.themen.hell.logo } })); process.exit(0);
