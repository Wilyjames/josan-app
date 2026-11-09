// 09.11.2026 · KOMM-11 — ORDRE DE WILFRID 08.11 23:52Z : « Mitteilungen löschen partout… Team le remplace » ; précisé : MitteilungenZentrale,
// DispoPosteingang et MsgsView ne sont plus montés nulle part, « Team = juste le Chat », aucune donnée, porte ni droit ne disparaît.
// Le banc (app locale, ?dev=dispo&welt=komm, Geschäftsführung) :
//  ① le menu n'a plus d'entrée « Mitteilungen » (ni data-view="msgs", ni le mot dans la barre latérale / le menu du téléphone) ;
//  ② la bande de la Zentrale Kommunikation ne la montre plus (ni « Chats | Mitteilungen ») ;
//  ③ l'accueil ne montre plus « Neue Mitteilungen » ;
//  ④ une cible {view:"msgs"} — le VRAI `go` de l'app (pris sur ZentraleBand) — ouvre Team, et MitteilungenZentrale n'est montée nulle part ;
//  ⑤ une cible {view:"msgs", konvId} passée à la fonction de cible de Team (`ziel`, l'oeffneZiel d'App) laisse Team ouvert, sans MZ ;
//  ⑥ le rail de Team ne dit plus « Mitteilungen » (la rubrique s'appelle « Benachrichtigungen ») ;
//  ⑦ au bureau, une ligne MA → Abteilung du Postfach (« Kraftstoff ») s'ouvre dans Team, dans la colonne du milieu, avec un champ pour répondre.
// Mutants : MUTANT=eintrag (une entrée « Mitteilungen » réapparaît dans le menu) → ROUGE ; MUTANT=ohneteam (la cible msgs n'ouvre pas Team :
// Team caché) → ROUGE ; MUTANT=mz (une MitteilungenZentrale est montée) → ROUGE.
// Usage : node scripts/maquette/komm-mitteilungen-team.mjs [url-dev-local]   — sortie 1 si un rouge.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const BASIS = process.argv[2] || "http://127.0.0.1:5198";
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(BASIS)) { console.error("dev local seulement"); process.exit(2); }
const MUTANT = process.env.MUTANT || "";
const rot = [];
const b = await chromium.launch();
const zustand = (p) => p.evaluate(() => { const sicht = (q) => { const e = document.querySelector(q); return !!(e && e.getClientRects().length && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== "hidden"); };
  return { team: sicht("#komm-maquette.teamapp"), mz: !!document.querySelector('[data-anker="mitteilungen"], .mz-zentrale, .mz-mod') }; });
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
  if (MUTANT === "ohneteam") await p.addStyleTag({ content: "#komm-maquette{display:none!important}" });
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
  if (MUTANT === "mz") await p.evaluate(() => { const d = document.createElement("div"); d.className = "mz-mod"; d.setAttribute("data-anker", "mitteilungen"); document.body.appendChild(d); });
  const z1 = await zustand(p);
  if (!z1.team || z1.mz) rot.push({ g, was: "cible msgs", art: z1.mz ? "MZ-montée" : "pas-Team", sur: JSON.stringify(z1) });
  // ⑤ la fonction de cible de Team (oeffneZiel) avec un konvId
  if (!(await rufe(p, "ziel", { view: "msgs", konvId: "msg:demo" }))) rot.push({ g, was: "ziel", art: "introuvable" });
  await p.waitForTimeout(2000);
  const z2 = await zustand(p);
  if (!z2.team || z2.mz) rot.push({ g, was: "cible msgs+konvId", art: z2.mz ? "MZ-montée" : "pas-Team", sur: JSON.stringify(z2) });
  // ⑥ le rail ne dit plus « Mitteilungen »
  const rail = await p.evaluate(() => { const r = [...document.querySelectorAll('#komm-maquette [data-anker^="team.rail."]')]; return { wort: r.some((e) => /\bMitteilungen\b/.test(e.textContent + " " + (e.getAttribute("aria-label") || ""))), bell: r.some((e) => /Benachrichtigungen/.test(e.getAttribute("aria-label") || "")) }; });
  if (rail.wort || !rail.bell) rot.push({ g, was: "rail", art: rail.wort ? "Mitteilungen-präsent" : "Benachrichtigungen-absent" });
  // ⑦ au bureau : une ligne MA → Abteilung du Postfach s'ouvre dans Team, avec un champ pour répondre
  if (!T) {
    await p.evaluate(() => { const k = document.querySelector('#komm-maquette [data-anker="team.kopf.umschalten.liste"]'); if (k && k.getAttribute("aria-expanded") !== "true") k.click(); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const b = document.querySelector('#komm-maquette [data-anker="team.rail.post"]'); if (b) b.click(); }); await p.waitForTimeout(1200);
    await p.evaluate(() => { const b = [...document.querySelectorAll("#komm-maquette button")].find((x) => /Kraftstoff/.test(x.textContent) && x.closest("aside")); if (b) b.click(); }); await p.waitForTimeout(2000);
    const z3 = await p.evaluate(() => { const s = document.querySelector('#komm-maquette [data-anker="team.postfach.faden"]'); return { faden: !!(s && s.getClientRects().length), feld: !!(s && s.querySelector("textarea, input[type=text]")), titel: s ? (s.innerText.match(/Kraftstoff[^\n]*/) || [""])[0] : "", mz: !!document.querySelector('[data-anker="mitteilungen"], .mz-zentrale') }; });
    if (!z3.faden || !z3.feld || !z3.titel || z3.mz) rot.push({ g, was: "Postfach Kraftstoff", art: "pas-de-fil-Team", sur: JSON.stringify(z3) });
  }
  if (fehler.length) rot.push({ g, was: "page", art: "erreur", sur: fehler.join(" | ") });
  console.log(g, rot.filter((r) => r.g === g).map((r) => r.was + ":" + r.art + (r.sur ? "@" + r.sur : "")).join(" ; ") || "ok");
  await ctx.close();
}
await b.close();
console.log(`MITTEILUNGEN_TEAM ${rot.length ? "ROUGE" : "VERT"} ${rot.length}${MUTANT ? " · mutant " + MUTANT : ""}`);
process.exit(rot.length ? 1 : 0);
