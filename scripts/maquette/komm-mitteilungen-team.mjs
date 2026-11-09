// 09.11.2026 · KOMM-11 — ORDRE DE WILFRID 08.11 23:52Z : « Mitteilungen löschen partout… Team le remplace ».
// Le banc (app locale, ?dev=dispo&welt=komm, Geschäftsführung) :
//  ① le menu n'a plus d'entrée « Mitteilungen » (ni data-view="msgs", ni le mot dans la barre latérale / le menu du téléphone) ;
//  ② la bande de la Zentrale Kommunikation ne la montre plus (ni « Chats | Mitteilungen ») ;
//  ③ l'accueil ne montre plus « Neue Mitteilungen » ;
//  ④ une cible {view:"msgs"} — le VRAI `go` de l'app (pris sur ZentraleBand) — ouvre TEAM › Postfach, avec l'ancien contenu
//     (Anfragen der Mitarbeiter, filtres, recherche MA, courrier, fils de chantier) titré « Postfach » ;
//  ⑤ une cible {view:"msgs", konvId} passée à la fonction de cible de Team (`ziel`, l'oeffneZiel d'App) ouvre aussi Team › Postfach ;
//  ⑥ au bureau, la rubrique Postfach du rail montre ce contenu dans la colonne du milieu.
// Mutants : MUTANT=eintrag (une entrée « Mitteilungen » réapparaît dans le menu) → ROUGE ; MUTANT=ohneteam (le Postfach de Team
// ne s'affiche pas : la cible msgs n'ouvre pas Team) → ROUGE.
// Usage : node scripts/maquette/komm-mitteilungen-team.mjs [url-dev-local]   — sortie 1 si un rouge.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const BASIS = process.argv[2] || "http://127.0.0.1:5198";
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(BASIS)) { console.error("dev local seulement"); process.exit(2); }
const MUTANT = process.env.MUTANT || "";
const rot = [];
const b = await chromium.launch();
const zustand = (p) => p.evaluate(() => { const sicht = (q) => { const e = document.querySelector(q); return !!(e && e.getClientRects().length && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== "hidden"); };
  const z = document.querySelector('.km-postfach-inhalt .mz-zentrale');
  return { team: sicht("#komm-maquette.teamapp"), voll: sicht('[data-anker="team.postfach.voll"]'), inhalt: !!document.querySelector('.km-postfach-inhalt [data-anker="mitteilungen"]'),
    titel: z ? z.getAttribute("aria-label") : "", filter: !!document.querySelector(".km-postfach-inhalt [data-mz-bereich]"), ausserhalb: !!document.querySelector('[data-anker="mitteilungen"]:not(.km-postfach-inhalt *)') }; });
// Le `go` de l'app : la prop d'un composant monté (ZentraleBand, ou TeamChat dans Team) — le même chemin que la cloche ou un lien.
const rufe = (p, wer, arg) => p.evaluate(([wer, arg]) => {
  const fiberVon = (el) => { const k = Object.keys(el).find((x) => x.startsWith("__reactFiber$")); return k ? el[k] : null; };
  for (const el of document.querySelectorAll(wer === "go" ? ".zentrale, .zentrale-glieder, .shell .content > *" : "#komm-maquette")) {
    for (let f = fiberVon(el); f; f = f.return) { const pr = f.memoizedProps || {}; const fn = wer === "go" ? pr.go : pr.ziel; if (typeof fn === "function") { fn(arg); return true; } }
  }
  return false; }, [wer, arg]);
for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
  const g = `${w}x${h}`; const T = w < 900;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: T, isMobile: T, locale: "de-DE", timezoneId: "Europe/Berlin" });
  const p = await ctx.newPage(); const fehler = []; p.on("pageerror", (e) => fehler.push(e.message.slice(0, 120)));
  await p.goto(BASIS + "/?dev=dispo&welt=komm", { waitUntil: "domcontentloaded", timeout: 120000 });
  await p.waitForSelector(".pw-tile, .side-grp-items", { timeout: 120000 }); if (await p.$(".pw-tile")) await p.$eval(".pw-tile", (e) => e.click());
  await p.waitForTimeout(2500);
  if (MUTANT === "eintrag") await p.evaluate(() => { const s = document.querySelector(".side .side-grp-items") || document.querySelector(".side"); if (s) { const a = document.createElement("button"); a.setAttribute("data-view", "msgs"); a.textContent = "Mitteilungen"; s.appendChild(a); } });
  if (MUTANT === "ohneteam") await p.addStyleTag({ content: '[data-anker="team.postfach.voll"]{display:none!important}' });
  // ① ② ③ menu, bande, accueil
  const m = await p.evaluate(() => ({ eintrag: !!document.querySelector('.side [data-view="msgs"], .mobbar [data-view="msgs"], nav [data-view="msgs"]'),
    wort: [...document.querySelectorAll(".side, .mobbar")].some((e) => /\bMitteilungen\b/.test(e.textContent)),
    bande: [...document.querySelectorAll(".zentrale")].some((e) => /\bMitteilungen\b/.test(e.textContent) || !!e.querySelector('[data-view="msgs"],[data-anker*="msgs"]')),
    kpi: /Neue Mitteilungen|neue Mitteilungen lesen/.test(document.body.innerText) }));
  if (m.eintrag || m.wort) rot.push({ g, was: "menu", art: "Mitteilungen-präsent" });
  if (m.bande) rot.push({ g, was: "bande", art: "Mitteilungen-präsent" });
  if (m.kpi) rot.push({ g, was: "accueil", art: "Neue-Mitteilungen" });
  // ④ go("msgs") depuis un écran hors de Team
  if (!(await rufe(p, "go", "msgs"))) rot.push({ g, was: "go", art: "introuvable" });
  await p.waitForTimeout(2500);
  const z1 = await zustand(p);
  if (!z1.team || !z1.voll || !z1.inhalt || !z1.filter || z1.titel !== "Postfach" || z1.ausserhalb) rot.push({ g, was: "cible msgs", art: "pas-Team-Postfach", sur: JSON.stringify(z1) });
  // ⑤ la fonction de cible de Team (oeffneZiel) avec un konvId : Team › Postfach reste/redevient ouvert
  await p.evaluate(() => { const b = document.querySelector('#komm-maquette [data-anker="team.rail.chats"]'); if (b) b.click(); }); await p.waitForTimeout(500);
  if (!(await rufe(p, "ziel", { view: "msgs", konvId: "msg:demo" }))) rot.push({ g, was: "ziel", art: "introuvable" });
  await p.waitForTimeout(2000);
  const z2 = await zustand(p);
  if (!z2.team || !z2.voll || !z2.inhalt) rot.push({ g, was: "cible msgs+konvId", art: "pas-Team-Postfach", sur: JSON.stringify(z2) });
  // ⑥ au bureau : la rubrique Postfach du rail montre le contenu
  if (!T) {
    await p.evaluate(() => { const k = document.querySelector('#komm-maquette [data-anker="team.kopf.umschalten.liste"]'); if (k && k.getAttribute("aria-expanded") !== "true") k.click(); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const b = document.querySelector('#komm-maquette [data-anker="team.rail.chats"]'); if (b) b.click(); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const b = document.querySelector('#komm-maquette [data-anker="team.rail.post"]'); if (b) b.click(); }); await p.waitForTimeout(1500);
    const z3 = await zustand(p);
    if (!z3.voll || !z3.inhalt) rot.push({ g, was: "rail Postfach", art: "pas-de-contenu", sur: JSON.stringify(z3) });
  }
  if (fehler.length) rot.push({ g, was: "page", art: "erreur", sur: fehler.join(" | ") });
  console.log(g, rot.filter((r) => r.g === g).map((r) => r.was + ":" + r.art + (r.sur ? "@" + r.sur : "")).join(" ; ") || "ok");
  await ctx.close();
}
await b.close();
console.log(`MITTEILUNGEN_TEAM ${rot.length ? "ROUGE" : "VERT"} ${rot.length}${MUTANT ? " · mutant " + MUTANT : ""}`);
process.exit(rot.length ? 1 : 0);
