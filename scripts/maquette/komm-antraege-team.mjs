// 09.11.2026 · KOMM-11 — APRÈS-A (ordre d'A) : « dans KommTeam un clic sur un Antrag ouvre la liste, pas l'Antrag lui-même ».
// Le banc (app locale, ?dev=dispo&welt=komm), à 1440 et 390 : Team › Anträge, clic sur la 2e ligne →
//  ① l'écran Anträge s'ouvre (le même que l'onglet Anträge : ses gardes, ses boutons de décision) ;
//  ② la ligne de CET Antrag (.antrag-row[data-id]) est marquée (data-fokus), dans la vue et focalisée ; aucune autre n'est marquée.
// (Le rangement par service et le compteur : src/modules/dispoteam/__tests__/komm-antraege-dienst.test.jsx.)
// Mutant : MUTANT=liste (le clic retombe sur la liste générale, sans l'Antrag : la marque est effacée) → ROUGE.
// Usage : node scripts/maquette/komm-antraege-team.mjs [url-dev-local]   — sortie 1 si un rouge.
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const BASIS = process.argv[2] || "http://127.0.0.1:5198";
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(BASIS)) { console.error("dev local seulement"); process.exit(2); }
const MUTANT = process.env.MUTANT || "";
const rot = [];
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const g = `${w}x${h}`; const T = w < 900;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: T, isMobile: T, locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.addInitScript(() => { try { localStorage.setItem("komm.team.kopf", "auf"); } catch { /* */ } });
  const p = await ctx.newPage(); const fehler = []; p.on("pageerror", (e) => fehler.push(e.message.slice(0, 120)));
  await p.goto(BASIS + "/?dev=dispo&welt=komm", { waitUntil: "domcontentloaded", timeout: 120000 });
  await p.waitForSelector(".pw-tile, .side-grp-items", { timeout: 120000 }); if (await p.$(".pw-tile")) await p.$eval(".pw-tile", (e) => e.click());
  await p.waitForSelector('[data-view="showroom"]', { state: "attached", timeout: 60000 }); await p.$eval('[data-view="showroom"]', (e) => e.click());
  await p.waitForSelector("#komm-maquette", { timeout: 60000 }); await p.waitForTimeout(1500);
  if (MUTANT === "liste") await p.evaluate(() => new MutationObserver(() => { for (const e of document.querySelectorAll(".antrag-row[data-fokus]")) e.removeAttribute("data-fokus"); }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-fokus"] }));
  await p.evaluate(() => { const r = document.querySelector('#komm-maquette [data-anker="team.rail.antr"]'); if (r) r.click(); }); await p.waitForTimeout(1200);
  const id = await p.evaluate(() => { const zeilen = [...document.querySelectorAll("#komm-maquette button.an-row")]; const z = zeilen[1] || zeilen[0]; if (!z) return null; z.click(); return z.getAttribute("data-anker").replace("team.antr.", ""); });
  if (!id) { rot.push({ g, was: "Anträge", art: "aucune-ligne" }); await ctx.close(); continue; }
  await p.waitForTimeout(3000);
  const z = await p.evaluate(() => { const f = [...document.querySelectorAll(".antrag-row[data-fokus]")]; const e = f[0]; const r = e && e.getBoundingClientRect();
    return { ecran: !!document.querySelector(".antrag-row"), team: !!document.querySelector("#komm-maquette"), n: f.length, id: e ? e.getAttribute("data-id") : null, imBild: !!r && r.top >= 0 && r.bottom <= innerHeight, aktiv: !!e && document.activeElement === e }; });
  if (!z.ecran || z.team) rot.push({ g, was: "écran Anträge", art: "pas-ouvert", sur: JSON.stringify(z) });
  if (z.n !== 1 || z.id !== id || !z.imBild || !z.aktiv) rot.push({ g, was: "Antrag " + id, art: "pas-l-Antrag-cliqué", sur: JSON.stringify(z) });
  if (fehler.length) rot.push({ g, was: "page", art: "erreur", sur: fehler.join(" | ") });
  console.log(g, id, rot.filter((r) => r.g === g).map((r) => r.was + ":" + r.art + (r.sur ? "@" + r.sur : "")).join(" ; ") || "ok");
  await ctx.close();
}
await b.close();
console.log(`ANTRAEGE_TEAM ${rot.length ? "ROUGE" : "VERT"} ${rot.length}${MUTANT ? " · mutant " + MUTANT : ""}`);
process.exit(rot.length ? 1 : 0);
