// ============================================================
//  09.11.2026 · MA-DESIGN-2c (le propriétaire en prod : « c'est trop moche, c'est ça la nouvelle app quand il n'y a pas
//  d'Einsatz ? ») — la semaine SANS Einsatz reste une semaine : résumé court (« KW 46 · keine Einsätze », « Meine
//  Verfügbarkeit »), puis les 7 jours Mo–So au dessin des jours libres du Plan, aujourd'hui marqué ; plus de grand vide.
//  MA-2 du monde palette (fiche, aucun Einsatz), lun. 09.11 07:30 ; 360 et 390 clair/sombre, 1285 clair.
//  App réelle du serveur de dev LOCAL — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-plan-leerwoche.mjs [url] [sortie.json] [--mutant]
//   --mutant : les 7 jours retirés (retour à la carte seule) → rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-plan-leerwoche.json";
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const [w, h, thema] of [[360, 780, "hell"], [360, 780, "dunkel"], [390, 844, "hell"], [390, 844, "dunkel"], [1285, 900, "hell"]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin", colorScheme: thema === "dunkel" ? "dark" : "light" });
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(BASIS + "/ma/plan?dev=ma&welt=palette&mid=ma-2"); await p.waitForSelector('[data-anker="ma-plan-leer"]', { timeout: 120000 }); await p.waitForTimeout(1200);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  if (MUTANT) await p.evaluate(() => document.querySelector('[data-anker="ma-plan-leerwoche"]')?.remove());
  await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const tage = [...document.querySelectorAll('[data-anker="ma-plan-leerwoche"] .mx-pd')];
    const leer = document.querySelector('[data-anker="ma-plan-leer"]');
    const unten = Math.max(...[...document.querySelectorAll(".maapp .mx-page *")].map((e) => e.getBoundingClientRect().bottom));
    const tab = document.querySelector(".maapp .mx-tabbar"); const boden = tab && getComputedStyle(tab).display !== "none" ? tab.getBoundingClientRect().top : innerHeight;
    const rogne = [...document.querySelectorAll('[data-anker="ma-plan-leer"] *, [data-anker="ma-plan-leerwoche"] *')].some((e) => e.scrollWidth > e.clientWidth + 1 && ["hidden", "clip"].includes(getComputedStyle(e).overflowX));
    const btn = document.querySelector('[data-anker="ma-plan-verfuegbarkeit"]'); const bq = btn && btn.getBoundingClientRect();
    return { tage: tage.length, frei: tage.filter((t) => /frei/.test(t.textContent)).length, heute: tage.filter((t) => t.querySelector(".mx-pd-d.td")).length,
      titel: leer ? leer.querySelector("b").textContent : null, knopf: bq ? [Math.round(bq.width), Math.round(bq.height)] : null,
      vide: Math.round(boden - unten), boden: Math.round(boden), rogne, ueberlauf: document.documentElement.scrollWidth > innerWidth };
  });
  const fehler = [];
  if (r.tage !== 7 || r.frei !== 7) fehler.push(`jours ${r.tage}/${r.frei}`);
  if (r.heute !== 1) fehler.push(`aujourd'hui ${r.heute}`);
  if (r.titel !== "KW 46 · keine Einsätze") fehler.push(`titre ${r.titel}`);
  if (!r.knopf || r.knopf[1] < 44) fehler.push(`Meine Verfügbarkeit ${r.knopf}`);
  if (w < 1000 && r.vide > r.boden * 0.25) fehler.push(`grand vide ${r.vide}px`);
  if (r.rogne || r.ueberlauf) fehler.push("rogné/débord");
  out.faelle[`${w}-${thema}`] = { ...r, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot, b390: out.faelle["390-hell"] })); process.exit(0);
