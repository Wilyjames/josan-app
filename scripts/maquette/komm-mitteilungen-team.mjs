// 09.11.2026 · KOMM-11 — ORDRE DE LE PROPRIÉTAIRE 08.11 23:52Z : « Mitteilungen löschen partout… Team le remplace » ; AUDIT DE PARITÉ d'A (09.11) :
// rien ne se perd — la file des Anfragen (réponse sur place), le Baustellen-Chat (DispoChatFaeden), le Posteingang des Abteilungen
// (DispoPosteingang), les Nachrichten MA↔Dispo (MsgsView) et le Schwarzes Brett (création) vivent dans Team › Anfragen, rubrique du rail.
// Le banc (app locale, ?dev=dispo&welt=komm, Geschäftsführung) :
//  ① le menu n'a plus d'entrée « Mitteilungen » (ni data-view="msgs", ni le mot dans la barre latérale / le menu du téléphone) ;
//  ② la bande de la Zentrale Kommunikation ne la montre plus (ni « Chats | Mitteilungen ») ;
//  ③ l'accueil ne montre plus « Neue Mitteilungen » ;
//  ④ une cible {view:"msgs"} — le VRAI `go` de l'app (pris sur ZentraleBand) — ouvre Team › Anfragen : la file (filtres par sorte) dans la
//     colonne du milieu, sans le tableau « N warten » ; la Zentrale n'est jamais montée hors de Team ;
//  ⑤ une cible {view:"msgs", konvId} passée à la fonction de cible de Team (`ziel`, l'oeffneZiel d'App) ouvre aussi Team › Anfragen ;
//  ⑥ le rail de Team ne dit plus « Mitteilungen » : « Benachrichtigungen » et « Anfragen » ;
//  ⑦ onglet « Nachrichten » : Baustellen-Chat, Posteingang des Abteilungen, Nachrichten MA↔Dispo et Schwarzes Brett sont rendus, dans Team ;
//  ⑧ au bureau, une ligne MA → Abteilung du Postfach (« Kraftstoff ») s'ouvre dans Team, avec un champ pour répondre.
// Mutants : MUTANT=eintrag (une entrée « Mitteilungen » réapparaît dans le menu) → ROUGE ; MUTANT=ohneteam (la cible msgs n'ouvre pas
// Team › Anfragen) → ROUGE ; MUTANT=verloren (un des blocs de l'ancienne vue disparaît : MsgsView) → ROUGE.
// Usage : node scripts/maquette/komm-mitteilungen-team.mjs [url-dev-local]   — sortie 1 si un rouge.
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const BASIS = process.argv[2] || "http://127.0.0.1:5198";
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(BASIS)) { console.error("dev local seulement"); process.exit(2); }
const MUTANT = process.env.MUTANT || "";
const rot = [];
const b = await chromium.launch();
const zustand = (p) => p.evaluate(() => { const sicht = (q) => { const e = document.querySelector(q); return !!(e && e.getClientRects().length && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== "hidden"); };
  const z = document.querySelector('.km-postfach-inhalt .mz-zentrale');
  return { team: sicht("#komm-maquette.teamapp"), voll: sicht('[data-anker="team.anfragen.voll"]'), inhalt: !!document.querySelector('[data-anker="team.anfragen.voll"] .km-postfach-inhalt [data-anker="mitteilungen"]'),
    titel: z ? z.getAttribute("aria-label") : "", filter: !!document.querySelector(".km-postfach-inhalt [data-mz-bereich]"), tafel: !!(z && z.querySelector(".modul-kopf, [data-anker='mitteilungen.kopf']")) || /\b\d+ warte(t|n)\b/.test(z ? z.innerText.slice(0, 300) : ""),
    ausserhalb: !!document.querySelector('[data-anker="mitteilungen"]:not(.km-postfach-inhalt *)') }; });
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
  if (MUTANT === "ohneteam") await p.addStyleTag({ content: '[data-anker="team.anfragen.voll"]{display:none!important}' });
  if (MUTANT === "verloren") await p.addStyleTag({ content: '.km-postfach-inhalt>.mz-mod>div:last-child{display:none!important}' });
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
  if (!z1.team || !z1.voll || !z1.inhalt || !z1.filter || z1.titel !== "Anfragen" || z1.tafel || z1.ausserhalb) rot.push({ g, was: "cible msgs", art: "pas-Team-Anfragen", sur: JSON.stringify(z1) });
  // ⑤ la fonction de cible de Team (oeffneZiel) avec un konvId, depuis la rubrique Chats
  await p.evaluate(() => { const b = document.querySelector('#komm-maquette [data-anker="team.rail.chats"]'); if (b) b.click(); }); await p.waitForTimeout(500);
  if (!(await rufe(p, "ziel", { view: "msgs", konvId: "msg:demo" }))) rot.push({ g, was: "ziel", art: "introuvable" });
  await p.waitForTimeout(2000);
  const z2 = await zustand(p);
  if (!z2.team || !z2.voll || !z2.inhalt) rot.push({ g, was: "cible msgs+konvId", art: "pas-Team-Anfragen", sur: JSON.stringify(z2) });
  // ⑥ le rail
  const rail = await p.evaluate(() => { const r = [...document.querySelectorAll('#komm-maquette [data-anker^="team.rail."]')]; const l = r.map((e) => e.textContent + " " + (e.getAttribute("aria-label") || "")).join(" | ");
    return { wort: /\bMitteilungen\b/.test(l), bell: /Benachrichtigungen/.test(l), anfr: /Anfragen/.test(l) }; });
  if (rail.wort || !rail.bell || !rail.anfr) rot.push({ g, was: "rail", art: JSON.stringify(rail) });
  // ⑦ onglet Nachrichten : les quatre blocs de l'ancienne vue, dans Team
  await p.evaluate(() => { const b = document.querySelector('.km-postfach-inhalt [data-anker="mitteilungen.bereich-nachrichten"]'); if (b) b.click(); }); await p.waitForTimeout(1500);
  const n = await p.evaluate(() => { const w = document.querySelector('[data-anker="team.anfragen.voll"] .km-postfach-inhalt'); const sicht = (e) => !!(e && e.getClientRects().length && e.getBoundingClientRect().height > 0);
    return { baustellen: sicht(w && w.querySelector(".bc-liste, .dispo-chat")), posteingang: sicht(w && w.querySelector('[data-anker="postfach.zeige-archiv"], [data-anker="postfach.ma-wahl"]')) || /Posteingang der Mitarbeiter/.test(w ? w.innerText : ""),
      msgs: (() => { const mv = w && w.querySelector('.mz-mod>div:last-child'); return sicht(mv) && /Allgemein/.test(mv.innerText) && /Problem/.test(mv.innerText); })(),   // MsgsView : la barre des Topics du fil state:msgs
      brett: /Schwarze[sn] Brett|Aushang/.test(w ? w.innerText : "") }; });
  for (const [k, v] of Object.entries(n)) if (!v) rot.push({ g, was: "Nachrichten", art: k + "-absent" });
  // ⑧ au bureau : une ligne MA → Abteilung du Postfach s'ouvre dans Team, avec un champ pour répondre
  if (!T) {
    await p.evaluate(() => { const k = document.querySelector('#komm-maquette [data-anker="team.kopf.umschalten.liste"]'); if (k && k.getAttribute("aria-expanded") !== "true") k.click(); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const b = document.querySelector('#komm-maquette [data-anker="team.rail.post"]'); if (b) b.click(); }); await p.waitForTimeout(1200);
    await p.evaluate(() => { const b = [...document.querySelectorAll("#komm-maquette button")].find((x) => /Kraftstoff/.test(x.textContent) && x.closest("aside")); if (b) b.click(); }); await p.waitForTimeout(2000);
    const z3 = await p.evaluate(() => { const s = document.querySelector('#komm-maquette [data-anker="team.postfach.faden"]'); return { faden: !!(s && s.getClientRects().length), feld: !!(s && s.querySelector("textarea, input[type=text]")), titel: s ? (s.innerText.match(/Kraftstoff[^\n]*/) || [""])[0] : "" }; });
    if (!z3.faden || !z3.feld || !z3.titel) rot.push({ g, was: "Postfach Kraftstoff", art: "pas-de-fil-Team", sur: JSON.stringify(z3) });
  }
  if (fehler.length) rot.push({ g, was: "page", art: "erreur", sur: fehler.join(" | ") });
  console.log(g, rot.filter((r) => r.g === g).map((r) => r.was + ":" + r.art + (r.sur ? "@" + r.sur : "")).join(" ; ") || "ok");
  await ctx.close();
}
await b.close();
console.log(`MITTEILUNGEN_TEAM ${rot.length ? "ROUGE" : "VERT"} ${rot.length}${MUTANT ? " · mutant " + MUTANT : ""}`);
process.exit(rot.length ? 1 : 0);
