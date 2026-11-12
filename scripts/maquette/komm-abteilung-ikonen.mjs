// 09.11.2026 · KOMM-11 — FIX-TEAM (ordre de le propriétaire relayé par A) : « chaque Abteilung a son émoticône ». Côté Dispo, un service se montre
// par un rond de SA couleur et un pictogramme blanc (table partagée src/lib/abteilungIkonen.js) — plus jamais d'initiales (LN, KR, EI…).
// Le banc (app locale, ?dev=dispo&welt=komm, Geschäftsführung), à 1440 et 390 :
//  ① Team › Postfach : chaque ligne de service porte un rond .km-abt avec son pictogramme (svg path), sans texte ; ≥ 5 services ;
//     deux services n'ont pas la même couleur ; le pictogramme est blanc ;
//  ② au bureau, le fil d'un service (Kraftstoff) ouvert dans Team montre le rond du service dans son en-tête (à la place du 💬) ;
//  ③ Team › Aufgaben : une tâche d'Abteilung ne montre pas d'initiales.
// Mutant : MUTANT=initialen (les ronds reprennent des initiales « KR ») → ROUGE.
// Usage : node scripts/maquette/komm-abteilung-ikonen.mjs [url-dev-local]   — sortie 1 si un rouge.
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const BASIS = process.argv[2] || "http://127.0.0.1:5198";
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(BASIS)) { console.error("dev local seulement"); process.exit(2); }
const MUTANT = process.env.MUTANT || "";
const rot = [];
const b = await chromium.launch();
const klick = (p, q) => p.evaluate((q) => { const e = document.querySelector(q); if (e) e.click(); return !!e; }, q);
const mutiere = (p) => MUTANT === "initialen" && p.evaluate(() => { for (const e of document.querySelectorAll(".km-abt")) e.textContent = "KR"; });
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const g = `${w}x${h}`; const T = w < 900;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: T, isMobile: T, locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.addInitScript(() => { try { localStorage.setItem("komm.team.kopf", "auf"); } catch { /* */ } });
  const p = await ctx.newPage(); const fehler = []; p.on("pageerror", (e) => fehler.push(e.message.slice(0, 120)));
  await p.goto(BASIS + "/?dev=dispo&welt=komm", { waitUntil: "domcontentloaded", timeout: 120000 });
  await p.waitForSelector(".pw-tile, .side-grp-items", { timeout: 120000 }); if (await p.$(".pw-tile")) await p.$eval(".pw-tile", (e) => e.click());
  await p.waitForSelector('[data-view="showroom"]', { state: "attached", timeout: 60000 }); await p.$eval('[data-view="showroom"]', (e) => e.click());
  await p.waitForSelector("#komm-maquette", { timeout: 60000 }); await p.waitForTimeout(1500);
  // ① Postfach
  if (!(await klick(p, '#komm-maquette [data-anker="team.rail.post"]'))) rot.push({ g, was: "rail post", art: "introuvable" });
  await p.waitForTimeout(1500); await mutiere(p);
  const pf = await p.evaluate(() => [...document.querySelectorAll("#komm-maquette .pf-t, #komm-maquette aside .row")].map((r) => r.querySelector(".av")).filter(Boolean)
    .map((a) => ({ abt: a.classList.contains("km-abt"), pfad: !!a.querySelector("svg path[d]"), text: a.textContent.trim(), bg: getComputedStyle(a).backgroundColor, fg: getComputedStyle(a).color, soft: a.classList.contains("soft") })));
  const dienste = pf.filter((x) => x.abt);
  if (dienste.length < 5) rot.push({ g, was: "Postfach", art: "ronds-de-service<5", sur: dienste.length });
  const ini = pf.filter((x) => !x.soft && /^[A-ZÄÖÜ]{2}$/.test(x.text) && !/^\d/.test(x.text));
  if (ini.length || dienste.some((x) => x.text || !x.pfad)) rot.push({ g, was: "Postfach", art: "initiales", sur: JSON.stringify(ini.concat(dienste.filter((x) => x.text || !x.pfad)).slice(0, 3)) });
  if (new Set(dienste.map((x) => x.bg)).size < Math.min(5, dienste.length)) rot.push({ g, was: "Postfach", art: "couleurs-identiques" });
  if (dienste.some((x) => x.fg !== "rgb(255, 255, 255)")) rot.push({ g, was: "Postfach", art: "pictogramme-pas-blanc" });
  // ② le fil d'un service, au bureau
  if (!T) {
    await p.evaluate(() => { const b = [...document.querySelectorAll("#komm-maquette aside button")].find((x) => /Kraftstoff/.test(x.textContent)); if (b) b.click(); }); await p.waitForTimeout(2000); await mutiere(p);
    const k = await p.evaluate(() => { const e = document.querySelector('[data-anker="team.postfach.faden"] .sec-n .km-abt'); return e ? { pfad: !!e.querySelector("svg path[d]"), text: e.textContent.trim() } : null; });
    if (!k || !k.pfad || k.text) rot.push({ g, was: "fil Kraftstoff", art: "pas-de-rond", sur: JSON.stringify(k) });
  }
  // ③ Aufgaben
  await klick(p, '#komm-maquette [data-anker="team.rail.aufg"]'); await p.waitForTimeout(1200); await mutiere(p);
  const au = await p.evaluate(() => [...document.querySelectorAll('#komm-maquette [data-anker="team.aufgaben"] .row')].filter((r) => /Abteilung/.test(r.textContent))
    .map((r) => { const a = r.querySelector(".an-av .av"); return a ? a.textContent.trim() : "?"; }));
  if (au.some((t) => t)) rot.push({ g, was: "Aufgaben", art: "initiales", sur: JSON.stringify(au.slice(0, 3)) });
  if (fehler.length) rot.push({ g, was: "page", art: "erreur", sur: fehler.join(" | ") });
  console.log(g, `services=${dienste.length} aufgAbt=${au.length}`, rot.filter((r) => r.g === g).map((r) => r.was + ":" + r.art + (r.sur ? "@" + r.sur : "")).join(" ; ") || "ok");
  await ctx.close();
}
await b.close();
console.log(`ABTEILUNG_IKONEN ${rot.length ? "ROUGE" : "VERT"} ${rot.length}${MUTANT ? " · mutant " + MUTANT : ""}`);
process.exit(rot.length ? 1 : 0);
