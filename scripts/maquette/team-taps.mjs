// 08.11.2026 · KOMM-DESIGN-5 — BANC DE VRAIS TAPS de l'écran Team (C.rel-dt qnxr : MJ-K1, MJ-K2, MJ-K3).
// App réelle sur le serveur de dev LOCAL (?dev=dispo&welt=komm) — jamais prod ni staging. Fil « Ganzes Team » ouvert
// par son tap, AUCUN défilement de la sonde, le josan-knopf présent (il est exigé : sans lui le banc est rouge).
//   MJ-K2  ➤ : texte saisi, un vrai clic souris au centre de #go doit arriver sur #go (écouteur en capture) ;
//          rouge si un autre élément le reçoit (josan-knopf) ou si ➤ sort de la fenêtre.
//   MJ-K3  ← : un vrai clic au centre de la flèche retour du fil doit arriver sur elle (pas sur la barre du haut).
//   MJ-K1  #komm-maquette ne déborde pas de la boîte de .content (overflow-x:clip y rognait 4 px de chaque côté).
//   MJ-K4  paysage bas (largeur > hauteur, hauteur < 430) : #msgs ≥ 150 px (deux bulles) ; bande des types ouverte par « + » :
//          aucun de ses boutons sous le josan-knopf.
//   rel-css K1/K2  une colonne, peu de hauteur : la dernière ligne de Chats, d'Anträge et le dernier bouton du Profil, page défilée
//          jusqu'en bas, restent au-dessus du josan-knopf et de la barre fixe du bas ; K5 ☀ / DU du rail ≥ 44 × 44 au téléphone ;
//          K3 (768×1024, 1024×768) « Nach unten » au-dessus de la saisie ; K4 (sombre, 390×844) lien de la carte Benachrichtigungen ≥ 4,5:1
//          et carte pas crème.
//   T6 (KOMM-DESIGN-8, inventaire B6–B9) : à 1440×900 et 390×844, dans chaque rubrique du rail et dans le fil ouvert, TOUT bouton
//          (button, [role=button]) de #komm-maquette, affiché ou non (les chevrons ne paraissent qu'au survol), non désactivé, a une
//          action : un onClick / onPointerDown / onMouseDown React, ou c'est un submit de formulaire. Rouge sinon (« bouton mort »).
//   T7 (KOMM-DESIGN-8, B10) : à 1440×900, dans Chats (monde komm : un Dringend non lu dans Alle et dans Einsatzleitung), au moins
//          une pastille de ligne a le fond --crit.
//   T1–T3 (KOMM-DESIGN-8) à 1440×900 : T1 Mitteilungen « Alle als gelesen markieren » → plus aucune ligne non lue, et ouvrir une ligne
//          non lue la marque lue ; T2 « Auf diesem Gerät aktivieren » (bandeau Push) répond (toast ou bandeau changé) ; T3 Chat-Hintergrund :
//          le 3e fond teinte le fil et reste après un rechargement. Mutants t1 (bouton Alle sans effet), t3 (fond non posé).
//   KOPF (KOMM-DESIGN-10, demande de le propriétaire) : le bloc du haut (rail, bandeau Push, recherche, puces, « Archiviert ») est MASQUÉ au
//          [09.11 · A (a), capture de le propriétaire du 08.11 tard : au BUREAU (≥ 1024) le rail reste ; le bouton masque le reste, sa pastille
//          ne compte que « Archiviert » ; mutant railweg → rouge. Téléphone inchangé.]
//          chargement ; le bouton (≥ 44 × 44, aria-expanded, aria-controls) le montre au clic, le masque au clic suivant ; Échap masque,
//          Entrée / Espace basculent ; masqué, sa pastille = la somme EXACTE des compteurs cachés (rail + Archiviert) ; à 390×844 et
//          1440×900 la liste gagne au moins la hauteur du rail + recherche + puces (− l'air du haut du bureau) ; le bouton est aussi
//          dans l'en-tête du fil. Ensuite le bloc reste montré pour les critères d'avant. Mutant kopf (bloc toujours visible) → rouge.
//   E9 / E10 (inventaire) : l'onglet actif (Anforderung) entier dans le rail ; au téléphone, pastille ≤ 36 px dans une cible ≥ 44. Mutants e9 e10.
//   E14–E16 (inventaire) : 390 — Alle ouvert, compteur Chats − 1, barre « ungelesen » gardée, « 8 Uhr » en gras ; 1440 — « Danke! » et son heure
//          sur une ligne. Mutant e16.
//   N1 (C.rel-css) : bloc montré, à ≤ 375 de large, le dernier onglet du rail est atteignable en le faisant défiler. Mutant n1.
//   N2 (C.rel-css irar) : chaque ligne .row tient dans la largeur de sa liste. Mutant n2 (la ligne à 100 % + sa marge).
//   MJ-K2b paysage bas : page défilée jusqu'en bas AVANT d'ouvrir le fil ; fil ouvert = plus aucun défilement de page, puis vrai tap sur ➤.
// Mutants (un par défaut, chacun DOIT rendre le banc rouge) : MUTANT=fondu | bande | jd | voile | akte | iso | push40 | fondu36 | pollmeta | termin | avfarbe | avkontrast | rfkomm | recette | rowmenu | vollbild | vollbildtitel | umbenennen | railweg | profil | k1 | k2 | k2b | k3 | k4 | k4b | css1 | css3 | css4 | css5 | t6 | t7 | t1 | t3 | kopf | n1 | n2 | av | e9 | e10 | e16 | u1 | titel | kontrast | u2 | u3 | wand | k10 | k10u1 | k10u3 | k10av | e8l | anf1 | anf2 | anf3 | tap44 | prem1 | prem2 | prem3 | prem4 | prem5 | n4 | qr44 | kopfbureau.
//   t6 : un 🔍 sans action dans l'en-tête du fil et un chevron sans action dans la 1re ligne (l'état d'avant B6/B9).
// Usage : node scripts/maquette/team-taps.mjs [sortie.json]   → code 0 = tout vert.
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { chromium } from "../lib/playwright-garde.mjs";
import { KONTRAST_JS } from "./team-kontrast.mjs";
import { spawn } from "node:child_process";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const AUS = process.argv[2] || null;
const MUTANT = process.env.MUTANT || "";
const G = process.env.NUR ? process.env.NUR.split(",").map((g) => g.split("x").map(Number)) : [[320, 568], [360, 640], [390, 844], [568, 320], [667, 375], [844, 390], [768, 1024], [820, 1180], [896, 414], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
// Les mutants : la correction retirée par une feuille injectée — k1 marge fixe (desktop), k2 sans réserve Josan, k3 plancher 420 px.
const MUT_CSS = {
  k1: "#komm-maquette.teamapp{margin-left:-26px!important;margin-right:-26px!important}",
  k2: "#komm-maquette.teamapp .comp .crow{padding-right:0!important}",
  k3: "#komm-maquette.teamapp{min-height:420px!important}",
  // k4 : la bande des types, l'épinglé et l'en-tête reprennent leur hauteur ; k4b : la bande des types ne s'écarte plus du bouton Josan.
  k4: "@media (max-height:430px){#komm-maquette.teamapp .comp #typeRow{display:flex!important}#komm-maquette.teamapp #pinned{display:block!important}#komm-maquette.teamapp .chead{min-height:56px!important}}",
  k4b: "#komm-maquette.teamapp #typeRow{margin-right:0!important}",
  // rel-css (C, b345863c5b) : css1 boîte fixe rendue (K1/K2) ; css3 « Nach unten » à 76 px ; css4 carte crème en sombre ; css5 cibles du rail 32 px.
  css1: "#komm-maquette.teamapp[data-fluid]{height:420px!important;overflow:hidden!important}#komm-maquette.teamapp[data-fluid] #left{padding-bottom:0!important}",
  css3: "#komm-maquette.teamapp #down{bottom:76px!important}",
  css4: "[data-theme=dark] #komm-maquette.teamapp .banner{background:rgb(247,241,227)!important}",
  css5: "#komm-maquette.teamapp #rail .rb.sm{min-width:0!important;min-height:0!important;width:32px!important;height:34px!important}",
  // k2b : la bande d'onglets revient au-dessus du fil en paysage bas, et Josan reste affiché.
  // t7 : la pastille Dringend reprend la couleur ordinaire (l'état d'avant B10 : urg écrit à false).
  t7: "#komm-maquette.teamapp .badge.urg{background:var(--badge)!important}",
  t3: "#komm-maquette.teamapp .msgs{background-color:var(--flaeche)!important}",
  kopfbureau: "#komm-maquette.teamapp .km-kopf .search,#komm-maquette.teamapp .km-kopf .chips{display:none!important}",   // A 09.11 02:31Z : recherche et puces absentes au chargement du bureau → ROUGE
  railweg: "#komm-maquette.teamapp .app[data-kopf=\"zu\"] #rail{display:none!important}",   // A (a) 09.11 : le rail disparaît au bureau quand le bloc est masqué → ROUGE
  kopf: "#komm-maquette.teamapp .app[data-kopf=\"zu\"] #rail{display:flex!important}#komm-maquette.teamapp .app[data-kopf=\"zu\"] .km-kopf{display:contents!important}",
  n1: "#komm-maquette.teamapp #rail{overflow:visible!important}",
  n2: "#komm-maquette.teamapp .row{width:100%!important}",
  av: "#komm-maquette.teamapp .chead .av.grp{color:var(--icon)!important}",
  e10: "#komm-maquette.teamapp #rail .rb:not(.sm){border-width:0!important}",
  k2b: "@media (max-height:520px){.content:has(#komm-maquette .app[data-view=\"thread\"])>.zentrale{display:flex!important}body [data-anker=\"josan-knopf\"]{display:flex!important}}",
};
const PORT = 5197, BASE = process.env.SONDE_BASIS || `http://127.0.0.1:${PORT}`;   // sondes-garde : le serveur vient du lanceur
const vite = process.env.SONDE_BASIS ? { kill() {} } : spawn("npx", ["vite", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore" });   // sondes-garde : pas de vite enfant sous le lanceur
for (let i = 0; i < 120; i++) { try { if ((await fetch(BASE + "/")).ok) break; } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }
const browser = await chromium.launch();
const klick = async (pa, a) => { const t = await pa.$(`[data-anker="${a}"]`); if (t) { await t.evaluate((e) => e.click()); await pa.waitForTimeout(500); } };
const rot = [];
// T6 : les boutons sans action de #komm-maquette (React délègue ses écouteurs : on lit les props de l'élément).
const tote = (pa) => pa.evaluate(() => [...document.querySelectorAll("#komm-maquette button, #komm-maquette [role=button]")].filter((e) => {
  if (e.disabled || e.closest("[hidden]")) return false;
  const k = Object.keys(e).find((x) => x.startsWith("__reactProps$")), p = (k && e[k]) || {};
  if (p.onClick || p.onPointerDown || p.onMouseDown) return false;
  if ((e.getAttribute("type") || "submit") === "submit" && e.tagName === "BUTTON" && e.form) return false;
  return true;
}).map((e) => e.getAttribute("data-anker") || e.getAttribute("aria-label") || e.className || e.textContent.trim().slice(0, 20)));
const T6_MUT = () => { const h = document.querySelector("#komm-maquette .chead"); if (h) { const b = document.createElement("button"); b.type = "button"; b.className = "ib"; b.setAttribute("aria-label", "Suchen"); h.appendChild(b); }
  const r = document.querySelector("#komm-maquette #clist .row .ics"); if (r) { const c = document.createElement("span"); c.className = "rowmenu"; c.setAttribute("role", "button"); c.setAttribute("aria-label", "Chat-Menü"); r.appendChild(c); } };
const tapAuf = async (pa, sel, w, h, was) => {
  const b = await pa.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, t: r.top, u: r.bottom, l: r.left, r: r.right }; }).catch(() => null);
  if (!b) { rot.push({ g: `${w}x${h}`, was, art: "fehlt" }); return; }
  if (b.t < -1 || b.u > h + 1 || b.l < -1 || b.r > w + 1) { rot.push({ g: `${w}x${h}`, was, art: "hors-ecran", box: [b.l, b.t, b.r, b.u].map(Math.round) }); return; }
  const wer = await pa.evaluate(([s, x, y]) => { window.__tap = 0; const e = document.querySelector(s); e.addEventListener("click", () => { window.__tap = 1; }, { capture: true, once: true });
    const p = document.elementFromPoint(x, y); return p ? ((p.closest("[data-anker]") || p).getAttribute("data-anker") || "") + "~" + p.tagName + "." + String(p.className).slice(0, 40) : "rien"; }, [sel, b.x, b.y]);
  await pa.mouse.click(b.x, b.y);
  await pa.waitForTimeout(250);
  if (!(await pa.evaluate(() => window.__tap))) rot.push({ g: `${w}x${h}`, was, art: "tap-ailleurs", sur: wer });
};
try {
  for (const [w, h] of G) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin", locale: "de-DE", hasTouch: false });
    const pa = await ctx.newPage();
    await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
    await pa.goto(BASE + "/?dev=dispo&welt=komm", { waitUntil: "domcontentloaded", timeout: 120000 });
    await pa.waitForSelector(".pw-tile, .side-grp-items", { timeout: 120000 });
    if (await pa.$(".pw-tile")) await pa.$eval(".pw-tile", (e) => e.click());
    await pa.waitForSelector('[data-view="showroom"]', { state: "attached", timeout: 60000 });
    await pa.$eval('[data-view="showroom"]', (e) => e.click());
    await pa.waitForTimeout(600);
    for (const a of ["zentrale.kommunikation.showroom", "zentrale.kommunikation.team.showroom"]) await klick(pa, a);
    await pa.waitForSelector("#komm-maquette.teamapp", { state: "attached", timeout: 30000 });
    if (MUT_CSS[MUTANT]) await pa.addStyleTag({ content: MUT_CSS[MUTANT] });
    await pa.waitForTimeout(800);
    // KOPF (KOMM-DESIGN-10) : le bloc du haut masqué par défaut, montré / masqué par le bouton
    const g = `${w}x${h}`;
    const kz = () => pa.evaluate(() => { const r = (q) => { const e = document.querySelector(q); return e && e.getClientRects().length ? e.getBoundingClientRect() : null; };
      const k = [...document.querySelectorAll('#komm-maquette [data-anker="team.kopf.umschalten.liste"]')].find((e) => e.getClientRects().length);
      const kb = k && k.getBoundingClientRect(), l = r("#komm-maquette #clist"), hh = (q) => { const x = r(q); return x ? x.height : 0; };
      const zahlen = [...document.querySelectorAll("#komm-maquette #rail .rb .c, #komm-maquette #clist>.arch small")].map((e) => Number(e.textContent) || 0);
      return { rail: !!r("#komm-maquette #rail"), suche: !!r("#komm-maquette #lq"), chips: !!r("#komm-maquette .chips"), arch: !!r("#komm-maquette #clist>.arch"),
        knopf: k ? { w: kb.width, h: kb.height, exp: k.getAttribute("aria-expanded"), ctl: k.getAttribute("aria-controls") || "", zahl: (k.querySelector(".km-kopfzahl") || {}).textContent || "" } : null,
        listeO: l ? l.top : 0, block: hh("#komm-maquette #rail") + hh("#komm-maquette .search") + hh("#komm-maquette .chips"), railH: hh("#komm-maquette #rail"), summe: zahlen.reduce((a, b) => a + b, 0),
        archZahl: [...document.querySelectorAll("#komm-maquette #clist>.arch small")].map((e) => Number(e.textContent) || 0).reduce((a, b) => a + b, 0) }; });
    const kk = async (wie) => { const sel = '#komm-maquette [data-anker="team.kopf.umschalten.liste"]';
      if (wie === "klick") { const e = await pa.$(sel); const b = e && await e.boundingBox(); if (b) await pa.mouse.click(b.x + b.width / 2, b.y + b.height / 2); }
      else { await pa.focus(sel).catch(() => {}); await pa.keyboard.press(wie); }
      await pa.waitForTimeout(400); };
    // 09.11 · A (a) — capture de le propriétaire du 08.11 tard (Vollbild sans rail jugé moche) : AU BUREAU (≥ 1024 de large) le rail reste visible,
    // le bouton ne masque que bandeau, recherche, puces et « Archiviert » ; sa pastille ne compte que ce qu'il cache. Téléphone : inchangé.
    const DESK = w >= 1024, marke = (k) => (DESK ? k.suche : k.rail);
    // 09.11 · A 02:31Z (capture 1440 maquette | app) : AU BUREAU, sans choix gardé, le bloc est MONTRÉ au chargement (recherche + puces comme
    // la maquette) ; on le vérifie, puis on le masque d'un clic et la suite d'avant s'applique telle quelle. Téléphone : masqué. Mutant kopfbureau.
    if (DESK) { const kd = await kz(); if (!kd.knopf || !kd.rail || !kd.suche || !kd.chips || kd.knopf.exp !== "true") rot.push({ g, was: "kopf-bureau", art: "pas-montre-au-chargement", sur: kd.knopf ? ["rail", "suche", "chips"].filter((x) => !kd[x]).join("|") + "/" + kd.knopf.exp : "knopf" }); else await kk("klick"); }
    const k0 = await kz();
    if (!k0.knopf) rot.push({ g, was: "kopf", art: "fehlt" });
    else {
      if ((DESK ? !k0.rail : k0.rail) || k0.suche || k0.chips || k0.arch) rot.push({ g, was: "kopf", art: DESK && !k0.rail ? "rail-absent-au-bureau" : "nicht-versteckt", sur: ["rail", "suche", "chips", "arch"].filter((x) => k0[x]).join("|") });
      if (k0.knopf.w < 44 || k0.knopf.h < 44) rot.push({ g, was: "kopf", art: "cible", px: [Math.round(k0.knopf.w), Math.round(k0.knopf.h)] });
      if (k0.knopf.exp !== "false" || !/\brail\b/.test(k0.knopf.ctl) || !/\bkm-kopf\b/.test(k0.knopf.ctl)) rot.push({ g, was: "kopf", art: "aria", sur: k0.knopf.exp + "/" + k0.knopf.ctl });
      await kk("klick");
      const k1 = await kz();
      if (!k1.rail || !k1.suche || !k1.chips || k1.knopf.exp !== "true") rot.push({ g, was: "kopf-klick", art: "bleibt-versteckt" });
      // la somme des compteurs cachés = celle des pastilles montrées (rail + Archiviert ; au bureau, Archiviert seul : le rail ne se cache pas)
      if (String((DESK ? k1.archZahl : k1.summe) || "") !== k0.knopf.zahl) rot.push({ g, was: "kopf-zahl", art: "summe", sur: k0.knopf.zahl + "≠" + (DESK ? k1.archZahl : k1.summe) });
      const air = w > 720 && h > 520 ? 16 : 0;
      if (((w === 390 && h === 844) || (w === 1440 && h === 900)) && k1.listeO - k0.listeO < k1.block - (DESK ? k1.railH : 0) - air - 1) rot.push({ g, was: "kopf", art: "gewinn", px: [Math.round(k1.listeO - k0.listeO), Math.round(k1.block)] });
      await kk("klick");
      const k2 = await kz();
      if (marke(k2) || k2.suche || k2.knopf.exp !== "false" || (DESK && !k2.rail)) rot.push({ g, was: "kopf-klick2", art: DESK && !k2.rail ? "rail-absent-au-bureau" : "bleibt-sichtbar" });
      await kk("Enter"); if (!marke(await kz())) rot.push({ g, was: "kopf-enter", art: "bleibt-versteckt" });
      await kk("Escape"); { const k3 = await kz(); if (marke(k3)) rot.push({ g, was: "kopf-escape", art: "bleibt-sichtbar" }); if (DESK && !k3.rail) rot.push({ g, was: "kopf-escape", art: "rail-absent-au-bureau" }); }
      await kk("Space"); if (!marke(await kz())) rot.push({ g, was: "kopf-space", art: "bleibt-versteckt" });
      if (await pa.evaluate(() => { try { return localStorage.getItem("komm.team.kopf"); } catch { return null; } }) !== "auf") rot.push({ g, was: "kopf", art: "pas-garde" });
    }
    // N2 : chaque ligne dans la largeur de sa liste
    const n2 = await pa.evaluate(() => { const l = document.querySelector("#komm-maquette #clist"); if (!l) return null; const b = l.getBoundingClientRect();
      return [...l.querySelectorAll(".row")].map((e) => e.getBoundingClientRect()).filter((r) => r.left < b.left - 0.5 || r.right > b.right + 0.5).map((r) => [Math.round(r.left), Math.round(r.right), Math.round(b.right)])[0] || null; });
    if (n2) rot.push({ g, was: "row", art: "deborde", px: n2 });
    // N1 : le rail défile jusqu'à son dernier onglet (étroit)
    if (w <= 375) {
      const n1 = await pa.evaluate(() => { const r = document.querySelector("#komm-maquette #rail"); if (!r || !r.getClientRects().length) return "versteckt";
        r.scrollLeft = r.scrollWidth; const l = [...r.querySelectorAll(".rb")].pop(); const a = l.getBoundingClientRect(), b = r.getBoundingClientRect(); const ok = a.right <= b.right + 1 && a.left >= b.left - 1; r.scrollLeft = 0; return ok ? "" : [Math.round(a.left), Math.round(a.right), Math.round(b.right)].join(","); });
      if (n1) rot.push({ g, was: "rail", art: "letzter-unerreichbar", sur: n1 });
    }
    // E9 : l'onglet actif (Anforderung, le dernier à gauche de ☀) entier dans le rail ; E10 : au téléphone, la pastille dessinée
    // fait la hauteur de l'image (≤ 36 px) dans une cible ≥ 44 px.
    if (MUTANT === "e9") await pa.evaluate(() => { const r = document.querySelector("#komm-maquette #rail"); if (r) r.scrollTo = () => {}; });
    await klick(pa, "team.rail.outbox");
    const e9 = await pa.evaluate(() => { const r = document.querySelector("#komm-maquette #rail"), a = r && r.querySelector('.rb[aria-current="true"]'); if (!a || !a.getClientRects().length) return null;
      const x = r.getBoundingClientRect(), y = a.getBoundingClientRect(); return { ok: y.left >= x.left - 1 && y.right <= x.right + 1, px: [Math.round(y.left), Math.round(y.right), Math.round(x.right)], h: [a.offsetHeight, a.clientHeight] }; });
    if (!e9) rot.push({ g, was: "rail-aktiv", art: "fehlt" });
    else {
      if (!e9.ok) rot.push({ g, was: "rail-aktiv", art: "abgeschnitten", px: e9.px });
      if ((w <= 760 || (h <= 520 && w <= 1000)) && (e9.h[0] < 44 || e9.h[1] > 36)) rot.push({ g, was: "rail-chip", art: "hoehe", px: e9.h });
    }
    await klick(pa, "team.rail.chats");
    // MJ-K1 : la boîte de Team dans celle de .content
    const k1 = await pa.evaluate(() => { const t = document.getElementById("komm-maquette"), c = t && t.closest(".content"); if (!t || !c) return null;
      const a = t.getBoundingClientRect(), b = c.getBoundingClientRect(); return { l: a.left - b.left, r: b.right - a.right }; });
    if (!k1) rot.push({ g: `${w}x${h}`, was: "rahmen", art: "fehlt" });
    else if (k1.l < -0.5 || k1.r < -0.5) rot.push({ g: `${w}x${h}`, was: "rahmen", art: "rogne", px: [Math.round(k1.l), Math.round(k1.r)] });
    // rel-css K5 : les cibles du rail au téléphone
    const einspaltig = w <= 760 || (h <= 520 && w <= 1000);
    if (einspaltig) for (const g of await pa.$$eval("#komm-maquette #rail .rb.sm", (l) => l.filter((b) => b.getClientRects().length).map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })))
      if (g[0] < 44 || g[1] < 44) rot.push({ g: `${w}x${h}`, was: "rail", art: "cible", px: g });
    // rel-css K1/K2 : la dernière ligne atteignable (page défilée jusqu'en bas), au-dessus de J et de la barre du bas
    if (einspaltig) for (const [rub, sel] of [["chats", "#left .list > :last-child"], ["antr", "#left .list > :last-child"], ["me", "#left button:last-of-type"]]) {
      await klick(pa, "team.rail." + rub);
      const frei = await pa.evaluate(([s]) => { const l = [...document.querySelectorAll("#komm-maquette " + s)].filter((e) => e.getClientRects().length); const e = l[l.length - 1]; if (!e) return null;
        // chaque conteneur défilant au-dessus de la ligne, jusqu'en bas (la page de l'app défile dans un conteneur, pas dans window)
        for (let x = e.parentElement; x; x = x.parentElement) if (x !== document.documentElement && x.scrollHeight > x.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(x).overflowY)) x.scrollTo({ top: x.scrollHeight, behavior: "instant" });
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });   // la page défile en douceur (scroll-behavior) : saut immédiat
        const r = e.getBoundingClientRect(); let grenze = innerHeight;
        for (const q of ['[data-anker="josan-knopf"]', ".mobbar"]) { const x = document.querySelector(q); if (x && x.getClientRects().length && getComputedStyle(x).position === "fixed") { const b = x.getBoundingClientRect(); if (b.left < innerWidth && b.right > 0) grenze = Math.min(grenze, b.top); } }
        return { u: Math.round(r.bottom), grenze: Math.round(grenze), sichtbar: r.top >= 0 && r.bottom <= innerHeight }; }, [sel]);
      if (frei && (!frei.sichtbar || frei.u > frei.grenze + 1)) rot.push({ g: `${w}x${h}`, was: "liste:" + rub, art: "unter-J", px: [frei.u, frei.grenze] });
      await pa.evaluate(() => { window.scrollTo({ top: 0, behavior: "instant" }); for (const x of document.querySelectorAll("#komm-maquette *")) if (x.scrollTop) x.scrollTo({ top: 0, behavior: "instant" }); });
    }
    await klick(pa, "team.rail.chats");
    // rel-css K4 : la carte Benachrichtigungen en sombre
    if (w === 390 && h === 844) {
      await pa.evaluate(() => document.documentElement.setAttribute("data-theme", "dark")); await pa.waitForTimeout(300);
      const k = await pa.evaluate(() => { const cv = document.createElement("canvas").getContext("2d"); const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); };
        const L = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const b = document.querySelector("#komm-maquette .banner"); if (!b) return null; const bg = rgb(getComputedStyle(b).backgroundColor), a = b.querySelector("button:not(.ib), a");
        const x = L(bg), y = L(rgb(getComputedStyle(a || b).color)); return { k: (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05), hell: x > 0.5 }; });
      if (!k) rot.push({ g: `${w}x${h}`, was: "banner", art: "fehlt" });
      else if (k.k < 4.5 || k.hell) rot.push({ g: `${w}x${h}`, was: "banner-dunkel", art: k.hell ? "creme" : "kontrast", px: [Math.round(k.k * 100) / 100] });
      await pa.evaluate(() => document.documentElement.removeAttribute("data-theme")); await pa.waitForTimeout(200);
    }
    // MJ-K2b (C.rel-dt sbjt) : la page d'abord défilée jusqu'en bas (comme un doigt qui a parcouru la liste), puis le fil s'ouvre par
    // son tap (la ligne amenée à l'écran par le navigateur).
    await pa.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    const z = await pa.$('[data-anker="team.zeile.team"]');
    if (z) { await z.scrollIntoViewIfNeeded(); await z.click(); }
    await pa.waitForTimeout(900);
    // MJ-K2b : en paysage bas, le fil ouvert est calé sur la fenêtre — la page ne défile plus (sinon ➤ glisse sous le josan-knopf)
    if (w > h && h < 430) {
      const sh = await pa.evaluate(() => { window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }); return [document.documentElement.scrollHeight, innerHeight, Math.round(scrollY)]; });
      if (sh[0] > sh[1] + 1) rot.push({ g: `${w}x${h}`, was: "seite", art: "rollt", px: sh });
    }
    // ti4p : l'icône du groupe dans l'en-tête du fil a la couleur de celle de la liste (pas grise sur bleu nuit)
    const av = await pa.evaluate(() => { const c = (q) => { const e = document.querySelector(q); return e && e.getClientRects().length ? getComputedStyle(e).color : null; }; return [c("#komm-maquette .chead .av.grp"), c("#komm-maquette #clist .row .av.grp")]; });
    if (av[0] && av[1] && av[0] !== av[1]) rot.push({ g: `${w}x${h}`, was: "kopf-avatar", art: "farbe", sur: av.join("≠") });
    const kf = await pa.evaluate(() => { const e = document.querySelector('#komm-maquette [data-anker="team.kopf.umschalten.faden"]'); if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(); return [b.width, b.height, b.left, b.right]; });
    if (!kf) rot.push({ g: `${w}x${h}`, was: "kopf-faden", art: "fehlt" });
    else if (kf[0] < 44 || kf[1] < 44 || kf[2] < 0 || kf[3] > w + 1) rot.push({ g: `${w}x${h}`, was: "kopf-faden", art: "cible", px: kf.map(Math.round) });
    if (!(await pa.$('[data-anker="josan-knopf"]'))) rot.push({ g: `${w}x${h}`, was: "josan-knopf", art: "fehlt" });
    if (process.env.GEO) console.log(JSON.stringify(await pa.evaluate(() => { const r = (q) => { const e = document.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom), getComputedStyle(e).position]; };
      return { sy: Math.round(scrollY), sh: document.documentElement.scrollHeight, top: r('[data-anker="menue-oeffnen"]'), kopf: r('.topbar') || r('header'), zt: r('.zentrale'), frame: r('#komm-maquette'), chead: r('#komm-maquette .chead'), comp: r('#komm-maquette .comp'), jk: r('[data-anker="josan-knopf"]'), tor: r('[data-anker="josan-tiroir.tor"]'), crow: r('#komm-maquette .crow'), pr: getComputedStyle(document.querySelector('#komm-maquette .crow')).paddingRight, jkx: (() => { const b = document.querySelector('[data-anker="josan-knopf"]').getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right)]; })(), content: r('.content') }; })));
    // MJ-K4 (C.rel-dt 6zrh) : en paysage bas, le fil garde ≥ 150 px de messages (deux bulles) ; le josan-knopf ne couvre ni la bande des types ni l'envoi.
    const k4 = await pa.evaluate(() => { const r = (q) => { const e = document.querySelector(q); if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(); return { t: b.top, u: b.bottom, l: b.left, r: b.right, h: Math.round(b.height) }; };
      return { msgs: r("#komm-maquette #msgs"), chead: r("#komm-maquette .chead"), pin: r("#komm-maquette .pinbar"), comp: r("#komm-maquette .comp"), types: r("#komm-maquette #typeRow"), crow: r("#komm-maquette .crow"),
        frame: r("#komm-maquette"), jk: r('[data-anker="josan-knopf"]') }; });
    if (process.env.GEO) console.log(w + "x" + h, "K4", JSON.stringify(Object.fromEntries(Object.entries(k4).map(([k, v]) => [k, v && [Math.round(v.t), v.h]]))));
    if (w > h && h < 430) {
      if (!k4.msgs || k4.msgs.h < 150) rot.push({ g: `${w}x${h}`, was: "msgs", art: "trop-bas", px: [k4.msgs ? k4.msgs.h : 0] });
      const deckt = (a, b) => a && b && a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.u - 1 && b.t < a.u - 1;
      if (deckt(k4.jk, k4.types)) rot.push({ g: `${w}x${h}`, was: "typen", art: "josan-deckt" });
      const tog = await pa.$('#komm-maquette [data-anker="team.typen.umschalten"]');
      if (!tog || !(await tog.evaluate((e) => e.getClientRects().length > 0))) rot.push({ g: `${w}x${h}`, was: "typen+", art: "fehlt" });
      else {
        await tog.evaluate((e) => e.click()); await pa.waitForTimeout(400);
        const unter = await pa.evaluate(() => { const j = document.querySelector('[data-anker="josan-knopf"]').getBoundingClientRect();
          return [...document.querySelectorAll("#komm-maquette #typeRow > button")].filter((b) => { const r = b.getBoundingClientRect(), z = b.parentElement.getBoundingClientRect();
            const l = Math.max(r.left, z.left), rr = Math.min(r.right, z.right);   // la partie visible dans la bande défilante
            return r.width > 0 && rr > l && l < j.right - 1 && j.left < rr - 1 && r.top < j.bottom - 1 && j.top < r.bottom - 1; }).map((b) => b.textContent.trim()); });
        if (unter.length) rot.push({ g: `${w}x${h}`, was: "typen", art: "josan-deckt", sur: unter.join("|") });
        await tog.evaluate((e) => e.click()); await pa.waitForTimeout(300);
      }
    }
    // T1–T3
    if (w === 1440 && h === 900) {
      await klick(pa, "team.rail.bell");
      const nU = () => pa.$$eval('#komm-maquette #left .row.unread[data-anker^="team.bell."]', (l) => l.length);
      const vor = await nU();
      if (!vor) rot.push({ g: `${w}x${h}`, was: "T1", art: "keine-ungelesene" });
      else {
        const eine = await pa.$('#komm-maquette #left .row.unread[data-anker^="team.bell."]');
        const id = await eine.getAttribute("data-anker");
        await eine.evaluate((e) => e.click()); await pa.waitForTimeout(500); await klick(pa, "team.rail.bell");
        if (await pa.$(`#komm-maquette .row.unread[data-anker="${id}"]`)) rot.push({ g: `${w}x${h}`, was: "T1-oeffnen", art: "bleibt-ungelesen" });
        // t1 : le bouton perd son geste juste avant le tap (même tick : React lit les props de l'élément au clic)
        await pa.evaluate((mut) => { const b = document.querySelector('[data-anker="team.bell.alle"]'); if (!b) return; const k = Object.keys(b).find((x) => x.startsWith("__reactProps$"));
          if (mut && k) b[k] = { ...b[k], onClick: () => {} }; b.click(); }, MUTANT === "t1");
        await pa.waitForTimeout(800);
        if (await nU()) rot.push({ g: `${w}x${h}`, was: "T1-alle", art: "bleibt-ungelesen", px: [await nU()] });
      }
      await klick(pa, "team.rail.chats");
      const vorher = await pa.evaluate(() => { const b = document.querySelector('[data-anker="team.push"]'); return b ? b.textContent : null; });
      if (vorher !== null) {
        const ja = await pa.$('[data-anker="team.push.ja"]');
        if (ja) { await ja.evaluate((e) => e.click()); await pa.waitForTimeout(1500);
          // la réponse : le bandeau change (aktiv / blockiert) ou l'app dit le résultat (toast du geste pushAktivieren)
          const nach = await pa.evaluate(() => { const b = document.querySelector('[data-anker="team.push"]'); return [b ? b.textContent : null, /aktiviert ✓|blockiert|fehlgeschlagen/i.test(document.body.innerText)]; });
          if (nach[0] === vorher && !nach[1]) rot.push({ g: `${w}x${h}`, was: "T2", art: "keine-antwort" }); }
      }
      await klick(pa, "team.rail.set"); await klick(pa, "team.wand.2");
      const wand = async () => pa.evaluate(() => { const p = document.createElement("span"); p.style.color = "var(--tm-wall-2)"; document.getElementById("komm-maquette").appendChild(p); const z = getComputedStyle(p).color; p.remove();
        const m = document.querySelector("#komm-maquette #msgs"); return [m ? getComputedStyle(m).backgroundColor : "", z]; });
      const w1 = await wand();
      if (w1[0] !== w1[1]) rot.push({ g: `${w}x${h}`, was: "T3", art: "fond-absent", sur: w1.join(" ≠ ") });
      if (!(await pa.evaluate(() => { try { return localStorage.getItem("komm.team.wand") === "var(--tm-wall-2)"; } catch { return false; } }))) rot.push({ g: `${w}x${h}`, was: "T3", art: "pas-garde" });
      await klick(pa, "team.wand.0"); await klick(pa, "team.rail.chats");
    }
    // T7 : la pastille rouge des chats
    if (w === 1440 && h === 900) {
      await klick(pa, "team.rail.chats");
      const rouge = await pa.evaluate(() => { const c = getComputedStyle(document.getElementById("komm-maquette")).getPropertyValue("--crit").trim(); const p = document.createElement("span"); p.style.color = c; document.body.appendChild(p); const crit = getComputedStyle(p).color; p.remove();
        return [...document.querySelectorAll("#komm-maquette #clist .row .badge")].filter((b) => getComputedStyle(b).backgroundColor === crit).length; });
      if (!rouge) rot.push({ g: `${w}x${h}`, was: "dringend", art: "kein-rot" });
    }
    // T6 : tout bouton a une action — chaque rubrique du rail, puis le fil ouvert (en-tête, bulles, saisie)
    if ((w === 1440 && h === 900) || (w === 390 && h === 844)) {
      for (const rub of ["chats", "bell", "post", "aufg", "antr", "outbox", "set", "me", "chats"]) {
        await klick(pa, "team.rail." + rub);
        if (MUTANT === "t6") await pa.evaluate(T6_MUT);
        for (const t of await tote(pa)) rot.push({ g: `${w}x${h}`, was: "knopf:" + rub, art: "ohne-aktion", sur: t });
      }
      const zt = await pa.$('[data-anker="team.zeile.team"]');
      if (zt) { await zt.evaluate((e) => e.click()); await pa.waitForTimeout(500); }
      if (MUTANT === "t6") await pa.evaluate(T6_MUT);
      for (const t of await tote(pa)) rot.push({ g: `${w}x${h}`, was: "knopf:faden", art: "ohne-aktion", sur: t });
    }
    // rel-css K3 : « Nach unten » (rendu visible) au-dessus de la saisie
    if ((w === 768 && h === 1024) || (w === 1024 && h === 768)) {
      const d = await pa.evaluate(() => { const b = document.querySelector("#komm-maquette #down"), c = document.querySelector("#komm-maquette .comp"); if (!b || !c) return null; b.hidden = false;
        const r = b.getBoundingClientRect(), q = c.getBoundingClientRect(); b.hidden = true; return [Math.round(r.bottom), Math.round(q.top)]; });
      if (!d || d[0] > d[1]) rot.push({ g: `${w}x${h}`, was: "nach-unten", art: "deckt-saisie", px: d || [] });
    }
    const ta = await pa.$("#komm-maquette #text");
    if (ta) await ta.evaluate((e) => { const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set; set.call(e, "Test"); e.dispatchEvent(new Event("input", { bubbles: true })); });
    await pa.waitForTimeout(300);
    await tapAuf(pa, "#komm-maquette #go", w, h, "senden");
    // la flèche n'existe qu'en une colonne (ansicht « thread ») : masquée (display:none) en deux colonnes, rien à taper
    if (await pa.$eval("#komm-maquette .chead .back", (e) => e.getClientRects().length > 0).catch(() => false)) await tapAuf(pa, "#komm-maquette .chead .back", w, h, "zurueck");
    // dt 9bqz : à 320, les pastilles de fond (Einstellungen) tiennent dans la liste, cibles ≥ 44. Mutant wand (6 colonnes rendues).
    if (w === 320 && h === 568) {
      if (MUTANT === "wand") await pa.addStyleTag({ content: "#komm-maquette.teamapp .wsw{grid-template-columns:repeat(6,1fr)!important}" });
      await klick(pa, "team.rail.set");
      const ws = await pa.evaluate(() => { const l = document.querySelector("#komm-maquette #left").getBoundingClientRect();
        return [...document.querySelectorAll("#komm-maquette .wsw button")].map((b) => b.getBoundingClientRect()).filter((r) => r.right > l.right + 0.5 || r.width < 44).length; });
      if (ws) rot.push({ g: `${w}x${h}`, was: "hintergrund", art: "abgeschnitten", px: [ws] });
      await klick(pa, "team.rail.chats");
    }
    // MJ-U1 (C.rel-dt) : à 320×568, le fil Dispo et son Umfrage tiennent dans la largeur (pas de défilement latéral), compteurs dans la bulle. Mutant u1.
    if (w === 320 && h === 568) {
      if (MUTANT === "u1") await pa.addStyleTag({ content: "#komm-maquette.teamapp .poll{min-width:290px!important}" });
      await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile.g:komm-dispo"); await pa.waitForTimeout(800);
      const u = await pa.evaluate(() => { const m = document.querySelector("#komm-maquette #msgs"), p = m && m.querySelector(".poll"); if (!p) return null;
        const b = p.closest(".bub").getBoundingClientRect(); return { sw: m.scrollWidth, cw: m.clientWidth, aus: [...p.querySelectorAll(".opt .c")].filter((c) => { const r = c.getBoundingClientRect(); return r.right > b.right + 0.5 || r.left < b.left - 0.5; }).length }; });
      if (!u) rot.push({ g: `${w}x${h}`, was: "umfrage", art: "fehlt" });
      else if (u.sw > u.cw + 0.5 || u.aus) rot.push({ g: `${w}x${h}`, was: "umfrage", art: "deborde", px: [u.sw, u.cw, u.aus] });
    }
    // KOMM-10 (ladewache ⑦) : le menu ⋮ de Chats se ferme au vrai clic dehors (fond React, plus d'écouteur global).
    if (w === 1440 && h === 900) {
      await klick(pa, "team.rail.chats");
      const knopf = await pa.$('#komm-maquette [data-anker="team.links.menue"]'); const kb = knopf && await knopf.boundingBox();
      if (kb) { await pa.mouse.click(kb.x + kb.width / 2, kb.y + kb.height / 2); await pa.waitForTimeout(300); }
      const auf = !!(await pa.$("#komm-maquette .km-pop"));
      await pa.mouse.click(w - 40, h - 40); await pa.waitForTimeout(300);
      const zu = !(await pa.$("#komm-maquette .km-pop"));
      if (!auf || !zu) rot.push({ g: `${w}x${h}`, was: "menue", art: auf ? "bleibt-offen" : "oeffnet-nicht" });
    }
    // KOMM-10 · contraste (A, liste 6) : liste + rail + fil « Ganzes Team », clair puis sombre, aucun texte sous 4,5:1 (3:1 grand). Mutant kontrast.
    if ((w === 1440 && h === 900) || (w === 390 && h === 844)) {
      if (MUTANT === "kontrast") await pa.addStyleTag({ content: "#komm-maquette.teamapp .badge:not(.dot):not(.urg){background:var(--badge)!important}[data-theme=dark] #komm-maquette.teamapp .badge:not(.dot):not(.urg){color:var(--tm-auf-nacht)!important}" });
      await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile.team");
      for (const th of ["", "dark"]) {
        await pa.evaluate((t) => { if (t) document.documentElement.setAttribute("data-theme", t); else document.documentElement.removeAttribute("data-theme"); }, th); await pa.waitForTimeout(300);
        if (w === 390) { await klick(pa, "team.rail.chats"); }
        for (const vue of w === 390 ? ["liste", "faden"] : ["alles"]) {
          if (vue === "faden") await klick(pa, "team.zeile.team");
          const k = await pa.evaluate(KONTRAST_JS);
          for (const [pfad, v] of Object.entries(k)) if (![...v.t].some((c) => c.codePointAt(0) > 0x2000)) rot.push({ g: `${w}x${h}`, was: "kontrast" + (th ? "-dunkel" : "") + ":" + vue, art: String(v.k), sur: pfad.slice(-50) + " " + v.t });
        }
      }
      await pa.evaluate(() => document.documentElement.removeAttribute("data-theme"));
    }
    // css U2–U4 (KOMM-10) : panneau Info ouvert, le fil garde ≥ 200 px (ou le panneau le recouvre, dans Team) ; Senden ≥ 44 ; un type
    // désactivé se voit (opacité < 1). Mutants u2 (largeur en % rendue), u3 (Senden 40).
    if ([1024, 1280, 1440].includes(w) && h >= 768) {
      if (MUTANT === "u2") await pa.addStyleTag({ content: "#komm-maquette.teamapp #right{width:clamp(320px,30%,420px)!important}" });
      if (MUTANT === "u3") await pa.addStyleTag({ content: "#komm-maquette.teamapp .comp .crow>.ib{width:40px!important;height:40px!important}" });
      await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile.alle");
      const go = await pa.evaluate(() => { const g = document.querySelector("#komm-maquette #go"); if (!g) return null; const b = g.getBoundingClientRect(); const d = document.querySelector("#komm-maquette #typeRow button:disabled");
        return [Math.round(b.width), Math.round(b.height), d ? Number(getComputedStyle(d).opacity) : 0]; });
      if (!go || go[0] < 44 || go[1] < 44) rot.push({ g: `${w}x${h}`, was: "senden", art: "cible", px: go || [] });
      if (go && go[2] >= 1) rot.push({ g: `${w}x${h}`, was: "typ-disabled", art: "unsichtbar" });
      await klick(pa, "team.kopf.info");
      const u2 = await pa.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); const c = r("#komm-maquette #chat"), p = r("#komm-maquette #right"), a = r("#komm-maquette #app");
        const ueber = getComputedStyle(document.querySelector("#komm-maquette #right")).position === "absolute";
        return { chat: Math.round(c.width), ok: (c.width >= 200 || ueber) && p.right <= a.right + 0.5 && p.width >= 300 }; });
      if (!u2.ok) rot.push({ g: `${w}x${h}`, was: "info-panel", art: "faden-erdrueckt", px: [u2.chat] });
      await pa.keyboard.press("Escape"); await klick(pa, "team.zeile.team");
      const zu = await pa.$('#komm-maquette [aria-label="Schließen"], #komm-maquette #right [data-anker$=".zu"]'); if (zu) await zu.evaluate((e) => e.click());
    }
    // K10-1 (A 13:12Z) : la bulle d'un sondage ne se resserre plus — .poll ≥ min(290, place que la bulle peut prendre), sans déborder. Mutant k10.
    if ([[320, 568], [390, 844], [768, 1024], [1440, 900]].some(([a, b]) => a === w && b === h)) {
      if (MUTANT === "k10") await pa.addStyleTag({ content: "#komm-maquette.teamapp .bub:has(.poll){width:auto!important}" });
      await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile.g:komm-dispo"); await pa.waitForTimeout(500);
      const pb = await pa.evaluate(() => { const p = document.querySelector("#komm-maquette #msgs .poll"); if (!p) return null; const bu = p.closest(".bub"), cs = getComputedStyle(bu);
        const was = bu.style.cssText; bu.style.setProperty("width", "100vw", "important"); const max = bu.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); bu.style.cssText = was;
        const r = p.getBoundingClientRect(), b = bu.getBoundingClientRect(); return [Math.round(r.width), Math.round(max), r.right <= b.right + 0.5 ? 1 : 0]; });
      if (!pb) rot.push({ g: `${w}x${h}`, was: "poll-breite", art: "fehlt" });
      else if (pb[0] < Math.min(290, pb[1]) - 0.5 || !pb[2]) rot.push({ g: `${w}x${h}`, was: "poll-breite", art: "zu-schmal", px: pb });
    }
    // K10 U1 / U3 / liste 4 (A 13:12Z) : MON sondage (créé ici) se lit en clair et en sombre ; « Senden » du formulaire fait 44 de haut ;
    // Einstellungen et Profil (avatar « DU », bouton or), l'en-tête Chats (pastille), aucun texte sous le seuil. Mutants k10u1, k10u3, k10av.
    if (w === 1440 && h === 900) {
      if (MUTANT === "k10u1") await pa.addStyleTag({ content: "#komm-maquette.teamapp .m.me .bub .poll{color:var(--tm-nacht)!important}" });
      if (MUTANT === "k10u3") await pa.addStyleTag({ content: "#komm-maquette.teamapp .km-umfrage .btn{min-height:0!important;height:38px!important}" });
      if (MUTANT === "k10av") await pa.addStyleTag({ content: "#komm-maquette.teamapp .av.lg{--km-av-0:initial;--km-av-1:initial;--km-av-2:initial;--km-av-3:initial;--km-av-4:initial;--km-av-5:initial;--km-av-6:initial;--km-av-7:initial;--km-av-8:initial;--km-av-9:initial;--km-av-10:initial;--km-av-11:initial}[data-theme=dark] #komm-maquette.teamapp .km-kopfzahl.urg{background:var(--crit)!important}" });
      await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile.g:komm-dispo");
      const mk = await pa.$('#komm-maquette .chead [aria-label="Menü"]'); if (mk) { await mk.click(); await pa.waitForTimeout(300); }
      await klick(pa, "team.menue.umfrage");
      const fr = await pa.$('[data-anker="team.umfrage.frage"]');
      if (!fr) rot.push({ g: `${w}x${h}`, was: "umfrage-form", art: "fehlt" });
      else {
        await fr.fill("Wer kommt Freitag mit zur Baustelle?"); await pa.fill('[data-anker="team.umfrage.neu.0"]', "Ich komme"); await pa.fill('[data-anker="team.umfrage.neu.1"]', "Ich nicht");
        const sb = await (await pa.$('[data-anker="team.umfrage.senden"]')).boundingBox();
        if (sb.height < 44 - 0.5) rot.push({ g: `${w}x${h}`, was: "umfrage-senden", art: "cible", px: [Math.round(sb.width), Math.round(sb.height)] });
        await pa.click('[data-anker="team.umfrage.senden"]'); await pa.waitForTimeout(800);
        if (!(await pa.$("#komm-maquette .m.me .poll"))) rot.push({ g: `${w}x${h}`, was: "umfrage-mein", art: "fehlt" });
      }
      for (const th of ["", "dark"]) {
        await pa.evaluate((t) => { if (t) document.documentElement.setAttribute("data-theme", t); else document.documentElement.removeAttribute("data-theme"); }, th); await pa.waitForTimeout(300);
        for (const r of ["chats", "set", "me"]) {
          await klick(pa, "team.rail." + r); if (r === "chats") await klick(pa, "team.zeile.g:komm-dispo");
          const k = await pa.evaluate(KONTRAST_JS);
          for (const [pfad, v] of Object.entries(k)) if (![...v.t].some((c) => c.codePointAt(0) > 0x2000)) rot.push({ g: `${w}x${h}`, was: "k10-kontrast" + (th ? "-dunkel" : "") + ":" + r, art: String(v.k), sur: pfad.slice(-50) + " " + v.t });
        }
      }
      await pa.evaluate(() => document.documentElement.removeAttribute("data-theme"));
    }
    // E8 (KOMM-10) : dans « Ganzes Team », ＋ → « Anforderung an Mitarbeiter » ouvre le formulaire (rail sur Anforderung).
    if (w === 1440 && h === 900) {
      await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile.team");
      const plus = await pa.$('#komm-maquette [data-anker="team.anhang"]'); const pb = plus && await plus.boundingBox();
      if (pb) { await pa.mouse.click(pb.x + pb.width / 2, pb.y + pb.height / 2); await pa.waitForTimeout(300); }
      await klick(pa, "team.menue.anforderung"); await pa.waitForTimeout(800);
      const e8 = await pa.evaluate(() => [!!document.querySelector('#komm-maquette #left form, #komm-maquette #left .dt-anf-neu'), (document.querySelector('#komm-maquette #rail [aria-current="true"]') || {}).getAttribute?.("data-anker")]);
      if (!e8[0]) rot.push({ g: `${w}x${h}`, was: "e8", art: "kein-formular", sur: String(e8[1]) });
      await klick(pa, "team.rail.chats");
    }
    // MJ-E8L (dt l55y) : en paysage bas (< 430 de haut) le ＋ est caché ; au doigt, ＋types → « Anhang » → menu → « Anforderung an
    // Mitarbeiter » → formulaire. Chaque geste est un vrai clic sur la boîte visible (cible atteignable, rien ne la couvre). Mutant e8l.
    // + dt svvg (A 14:33Z) : chaque cible du chemin fait ≥ 44 de haut au toucher (« Anhang », Dokument, Anforderung). Mutant tap44.
    if ((w === 568 && h === 320) || (w === 844 && h === 390) || (w === 667 && h === 375)) {
      if (MUTANT === "tap44") await pa.addStyleTag({ content: "#komm-maquette.teamapp .km-pop>button[role=menuitem]{height:40px!important;min-height:0!important}#komm-maquette.teamapp #typeRow .typanh{min-height:0!important;height:30px!important}" });
      if (MUTANT === "e8l") await pa.addStyleTag({ content: "#komm-maquette.teamapp #typeRow .typanh{display:none!important}" });
      await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile.team");
      const klein = [];
      const doigt = async (sel) => { const e = await pa.$(sel); const b = e && await e.boundingBox(); if (!b || b.width < 1) return false;
        if (b.height < 44 - 0.5) klein.push(sel.replace(/.*data-anker="([^"]+)".*/, "$1") + ":" + Math.round(b.height));
        if (sel.includes(".km-pop")) { const d = await pa.$('#komm-maquette .km-pop [data-anker="team.menue.datei"]'); const db = d && await d.boundingBox();
          if (!db || db.height < 44 - 0.5) klein.push("team.menue.datei:" + (db ? Math.round(db.height) : "fehlt")); }
        const x = b.x + b.width / 2, y = b.y + b.height / 2;
        const oben = await pa.evaluate(([px, py, q]) => { const t = document.elementFromPoint(px, py); return !!(t && t.closest(q)); }, [x, y, sel]);
        if (!oben) return false; await pa.mouse.click(x, y); await pa.waitForTimeout(400); return true; };
      const weg = [];
      if (!(await doigt('#komm-maquette [data-anker="team.typen.umschalten"]'))) weg.push("typen+");
      else if (!(await doigt('#komm-maquette [data-anker="team.anhang.typen"]'))) weg.push("anhang");
      else if (!(await doigt('#komm-maquette .km-pop [data-anker="team.menue.anforderung"]'))) weg.push("menue");
      else { await pa.waitForTimeout(500); if (!(await pa.$('#komm-maquette #left form, #komm-maquette #left .dt-anf-neu'))) weg.push("formular"); }
      if (weg.length) rot.push({ g: `${w}x${h}`, was: "e8-paysage", art: "unerreichbar", sur: weg.join("|") });
      if (klein.length) rot.push({ g: `${w}x${h}`, was: "e8-paysage", art: "cible-44", sur: klein.join("|") });
      await klick(pa, "team.rail.chats");
    }
    // css wrj6 (A 14:25Z) : « Anforderungen › verwalten » à 320/390 — le texte des lignes a sa marge (≥ --sp-2), le titre une seule
    // fois, les filtres entiers (retour à la ligne, aucun défilement de page). Mutants anf1 (rembourrage), anf2 (titre double), anf3 (filtres).
    if ((w === 320 && h === 568) || (w === 390 && h === 844)) {
      if (MUTANT === "anf1") await pa.addStyleTag({ content: "#komm-maquette.teamapp .dt-anf-kopf{padding:0!important}" });
      if (MUTANT === "anf2") await pa.addStyleTag({ content: "#komm-maquette.teamapp .dt-anf-leiste h2{display:block!important}" });
      if (MUTANT === "anf3") await pa.addStyleTag({ content: "#komm-maquette.teamapp .dt-chips{flex-wrap:nowrap!important;overflow:hidden!important}" });
      await klick(pa, "team.rail.outbox"); await klick(pa, "team.anf.komm-r1"); await pa.waitForTimeout(900);
      const a = await pa.evaluate(() => { const s = document.querySelector("#komm-maquette .dt-anforderungen"); if (!s) return null;
        const t = s.querySelector(".dt-anf-text"), k = t && t.closest(".dt-anf"), ch = s.querySelector(".dt-chips");
        const kb = k && k.getBoundingClientRect(), tb = t && t.getBoundingClientRect(), cb = ch && ch.getBoundingClientRect();
        return { rand: kb ? Math.round(tb.left - kb.left) : -1,
          titel: [...document.querySelectorAll("#komm-maquette h1, #komm-maquette h2")].filter((e) => e.getClientRects().length && e.textContent.trim() === "Anforderungen").length,
          aus: ch ? [...ch.children].filter((c) => { const r = c.getBoundingClientRect(); return r.right > cb.right + 0.5 || r.left < cb.left - 0.5 || r.right > innerWidth + 0.5; }).length : -1,
          sw: document.documentElement.scrollWidth - innerWidth }; });
      if (!a) rot.push({ g: `${w}x${h}`, was: "anf-panel", art: "fehlt" });
      else {
        if (a.rand < 8) rot.push({ g: `${w}x${h}`, was: "anf-zeile", art: "rand", px: [a.rand] });
        if (a.titel !== 1) rot.push({ g: `${w}x${h}`, was: "anf-titel", art: "anzahl", px: [a.titel] });
        if (a.aus !== 0 || a.sw > 0) rot.push({ g: `${w}x${h}`, was: "anf-filter", art: "abgeschnitten", px: [a.aus, a.sw] });
      }
      await klick(pa, "team.rail.chats");
    }
    // CHARTE PREMIUM (A 15:05Z, ordre de le propriétaire) à 320/390, clair puis sombre : (a) formulaire Anforderung — aucun champ natif de date,
    // champs ≥ 44, cases de palette (appearance none), placeholder ≥ 4,5:1 ; (b) Umfrage — rembourrage ≥ 8, case de palette ; (c) émoticônes
    // — aucune rognée, toutes de même taille ; (d) saisie — le placeholder tient sur une ligne ; (e) réponse rapide — l'icône sur la 1re ligne
    // du texte. Mutants prem1 (cases natives), prem2 (placeholder pâle), prem3 (9 colonnes), prem4 (saisie large), prem5 (icône seule).
    if ((w === 320 && h === 568) || (w === 390 && h === 844)) {
      const M = { prem1: "#komm-maquette.teamapp :is(.dt-anf-ma,.km-mehr) input{appearance:auto!important;-webkit-appearance:auto!important}",
        prem2: "#komm-maquette.teamapp .dt-feld :is(input,textarea)::placeholder{color:var(--linie)!important}",
        prem3: "#komm-maquette.teamapp .emojis{grid-template-columns:repeat(9,1fr)!important}",
        prem4: "#komm-maquette.teamapp .comp .field textarea{padding-left:var(--sp-3)!important;padding-right:var(--sp-3)!important}#komm-maquette.teamapp .comp .crow{gap:6px!important}",
        prem5: "#komm-maquette.teamapp .qr button{display:flex!important}" };
      if (M[MUTANT]) await pa.addStyleTag({ content: M[MUTANT] });
      const ph = () => pa.evaluate(() => { const cv = document.createElement("canvas").getContext("2d");
        const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
        const L = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const k = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
        return [...document.querySelectorAll("#komm-maquette :is(.dt-feld,.km-umfrage) [placeholder]")].filter((e) => e.getClientRects().length)
          .map((e) => { const bg = rgb(getComputedStyle(e).backgroundColor); return [e.dataset.anker || e.placeholder, Math.round(k(rgb(getComputedStyle(e, "::placeholder").color), bg[3] > 200 ? bg : [255, 255, 255]) * 100) / 100]; })
          .filter(([, v]) => v < 4.5); });
      for (const th of ["", "dark"]) {
        await pa.evaluate((t) => { if (t) document.documentElement.setAttribute("data-theme", t); else document.documentElement.removeAttribute("data-theme"); }, th); await pa.waitForTimeout(300);
        const g = `${w}x${h}${th ? "-dunkel" : ""}`;
        await klick(pa, "team.rail.outbox"); await klick(pa, "team.anf.komm-r1"); await pa.waitForTimeout(700); await klick(pa, "team.anforderung.neu.auf");
        const fa = await pa.evaluate(() => { const f = document.querySelector("#komm-maquette .dt-anf-neu"); if (!f) return null;
          const sicht = (e) => e.getClientRects().length && getComputedStyle(e).color !== "rgba(0, 0, 0, 0)";
          return { nativ: [...f.querySelectorAll('input[type="date"],input[type="datetime-local"],input[type="time"],select')].filter((e) => sicht(e) && !e.closest(".datum-feld")).length,
            klein: [...f.querySelectorAll("input:not([type=checkbox]),textarea,button,.jw-knopf")].filter((e) => e.getClientRects().length && e.getBoundingClientRect().height < 44 - 0.5).map((e) => e.dataset.anker || e.className).slice(0, 4),
            box: [...f.querySelectorAll("input[type=checkbox]")].filter((e) => getComputedStyle(e).appearance !== "none").length }; });
        if (!fa) rot.push({ g, was: "prem-formular", art: "fehlt" });
        else { if (fa.nativ) rot.push({ g, was: "prem-formular", art: "nativ", px: [fa.nativ] }); if (fa.klein.length) rot.push({ g, was: "prem-formular", art: "unter-44", sur: fa.klein.join("|") });
          if (fa.box) rot.push({ g, was: "prem-formular", art: "case-native", px: [fa.box] }); }
        for (const [a, v] of await ph()) rot.push({ g, was: "prem-placeholder", art: String(v), sur: a });
        await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile.g:komm-dispo");
        const mk = await pa.$('#komm-maquette .chead [aria-label="Menü"]'); if (mk) { await mk.evaluate((e) => e.click()); await pa.waitForTimeout(300); }
        await klick(pa, "team.menue.umfrage");
        const uf = await pa.evaluate(() => { const f = document.querySelector("#komm-maquette .km-umfrage"); if (!f) return null;
          return { rand: Math.min(...[...f.querySelectorAll(".inp")].map((e) => parseFloat(getComputedStyle(e).paddingLeft))), box: [...f.querySelectorAll("input[type=checkbox]")].filter((e) => getComputedStyle(e).appearance !== "none").length }; });
        if (!uf) rot.push({ g, was: "prem-umfrage", art: "fehlt" });
        else { if (uf.rand < 8) rot.push({ g, was: "prem-umfrage", art: "rand", px: [uf.rand] }); if (uf.box) rot.push({ g, was: "prem-umfrage", art: "case-native" }); }
        for (const [a, v] of await ph()) rot.push({ g, was: "prem-placeholder", art: String(v), sur: a });
        const zu = await pa.$('#komm-maquette [data-anker="team.rechts.zu"]'); if (zu) await zu.evaluate((e) => e.click()); await pa.waitForTimeout(300);
        const qr = await pa.evaluate(() => { const b = [...document.querySelectorAll("#komm-maquette .qr button")].find((x) => /bestätigen/.test(x.textContent)); if (!b) return null;
          const i = b.querySelector("svg"), t = [...b.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()); if (!i || !t) return null;
          const r = document.createRange(); r.selectNodeContents(t); const z = r.getClientRects()[0], ib = i.getBoundingClientRect(), m = (ib.top + ib.bottom) / 2;
          return m >= z.top - 1 && m <= z.bottom + 1; });
        if (qr === false) rot.push({ g, was: "prem-qr", art: "icone-seule" });
        await pa.evaluate(() => { const e = document.querySelector("#komm-maquette #emoBtn"); if (e) e.click(); }); await pa.waitForTimeout(400);
        const em = await pa.evaluate(() => { const p = document.querySelector("#komm-maquette #emojiPop"); if (!p || p.hidden) return null; const pb = p.getBoundingClientRect();
          const bs = [...p.querySelectorAll("button")].map((b) => b.getBoundingClientRect());
          return { aus: bs.filter((b) => b.right > pb.right + 0.5 || b.left < pb.left - 0.5).length, groessen: new Set(bs.map((b) => Math.round(b.width) + "x" + Math.round(b.height))).size, klein: bs.filter((b) => b.height < 44 - 0.5).length }; });
        if (!em) rot.push({ g, was: "prem-emoji", art: "fehlt" }); else if (em.aus || em.groessen !== 1 || em.klein) rot.push({ g, was: "prem-emoji", art: "rogne", px: [em.aus, em.groessen, em.klein] });
        await pa.evaluate(() => { const e = document.querySelector("#komm-maquette #emoBtn"); if (e) e.click(); }); await pa.waitForTimeout(200);
        const sz = await pa.evaluate(() => { const t = document.querySelector("#komm-maquette .comp textarea"); if (!t) return null; const cs = getComputedStyle(t);
          const c = document.createElement("canvas").getContext("2d"); c.font = cs.fontSize + " " + cs.fontFamily; return [Math.round(t.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)), Math.ceil(c.measureText(t.placeholder).width)]; });
        if (sz && sz[0] < sz[1]) rot.push({ g, was: "prem-saisie", art: "placeholder-2-lignes", px: sz });
      }
      await pa.evaluate(() => document.documentElement.removeAttribute("data-theme"));
      await klick(pa, "team.rail.chats");
    }
    // C dt n°4 (A 15:37Z) : le cadre Team et l'en-tête du fil ne passent jamais sous la mainbar ni sur la barre Kommunikation ;
    // l'en-tête est entièrement visible (le point en son centre est à lui). 320, 390, 768, 844×390, 1440, clair et sombre. Mutant n4 (-22 partout).
    // + KOMM-9 (A 15:35Z) : 320×568 et 844×390, où .chead commençait à 49 et 55 sous la mainbar sticky (0–61).
    if ((w === 390 && h === 844) || (w === 768 && h === 1024) || (w === 1440 && h === 900) || (w === 320 && h === 568) || (w === 844 && h === 390)) {
      if (MUTANT === "n4") await pa.addStyleTag({ content: "#komm-maquette.teamapp{margin-top:-22px!important}" });
      // C css2 N1 (A 16:12Z) : les réponses rapides .qr (Zusagen, Als erledigt markieren, Gelesen und verstanden…) font ≥ 44. Mutant qr44.
      if (MUTANT === "qr44") await pa.addStyleTag({ content: "#komm-maquette.teamapp .qr button{min-height:42px!important;height:42px!important}" });
      await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile.team"); await pa.waitForTimeout(400);
      for (const th of ["", "dark"]) {
        await pa.evaluate((t) => { if (t) document.documentElement.setAttribute("data-theme", t); else document.documentElement.removeAttribute("data-theme"); }, th); await pa.waitForTimeout(200);
        const n4 = await pa.evaluate(() => { const k = document.querySelector("#komm-maquette"), ch = document.querySelector("#komm-maquette .chead"), mb = document.querySelector(".mainbar");
          if (!k || !ch) return null; const kb = k.getBoundingClientRect(), cb = ch.getBoundingClientRect(), p = k.previousElementSibling;
          const decke = Math.max(mb ? mb.getBoundingClientRect().bottom : 0, p && p.getClientRects().length ? p.getBoundingClientRect().bottom : 0);
          const mitte = document.elementFromPoint(cb.left + cb.width / 2, cb.top + 2);
          return { unter: Math.round(decke - kb.top), kopf: Math.round(decke - cb.top), sicht: !!(mitte && mitte.closest("#komm-maquette .chead")) }; });
        const g = `${w}x${h}${th ? "-dunkel" : ""}`;
        const qr = await pa.evaluate(() => [...document.querySelectorAll("#komm-maquette .qr button")].filter((b) => b.getClientRects().length).map((b) => Math.round(b.getBoundingClientRect().height)));
        if (!qr.length) rot.push({ g, was: "qr44", art: "fehlt" }); else if (Math.min(...qr) < 44 - 0.5) rot.push({ g, was: "qr44", art: "cible", px: [Math.min(...qr)] });
        if (!n4) rot.push({ g, was: "n4", art: "fehlt" });
        else if (n4.unter > 0.5 || n4.kopf > 0.5 || !n4.sicht) rot.push({ g, was: "n4", art: "sous-mainbar", px: [n4.unter, n4.kopf, n4.sicht ? 1 : 0] });
      }
      await pa.evaluate(() => document.documentElement.removeAttribute("data-theme"));
    }
    // E16 (1440) : au bureau, « Danke! » et son heure sur une ligne (taille de la palette bureau) ; mutant e16.
    if (w === 1440 && h === 900) {
      await klick(pa, "team.zeile.team");
      if (MUTANT === "e16") await pa.addStyleTag({ content: "#komm-maquette.teamapp .bub{font-size:var(--fs-lg)!important;line-height:1.5!important}" });
      await pa.waitForTimeout(300);
      const d = await pa.evaluate(() => { const m = [...document.querySelectorAll("#komm-maquette #msgs .m.me")].find((x) => /Danke!/.test(x.textContent)); if (!m) return null;
        const t = m.querySelector(".txt").getBoundingClientRect(), z = m.querySelector(".meta").getBoundingClientRect(); return [Math.round(t.top), Math.round(t.bottom), Math.round(z.top)]; });
      if (!d) rot.push({ g: `${w}x${h}`, was: "danke", art: "fehlt" });
      else if (d[1] - d[0] > 30 || d[2] >= d[1]) rot.push({ g: `${w}x${h}`, was: "danke", art: "zwei-zeilen", px: d });
    }
    // E14 / E15 (390) : Alle ouvert → le compteur Chats perd 1, la barre « ungelesen » reste ; « *8 Uhr* » est en gras.
    if (w === 390 && h === 844) {
      await klick(pa, "team.rail.chats");
      const zahl = () => pa.evaluate(() => { const c = document.querySelector('#komm-maquette #rail [data-anker="team.rail.chats"] .c'); return c ? Number(c.textContent) : 0; });
      const vor = await zahl();
      await klick(pa, "team.zeile.alle"); await pa.waitForTimeout(1200);
      const nach = await zahl();
      const st = await pa.evaluate(() => [!!document.querySelector("#komm-maquette #msgs .unreadbar"), [...document.querySelectorAll("#komm-maquette #msgs .txt b")].map((b) => b.textContent)]);
      if (nach !== vor - 1) rot.push({ g: `${w}x${h}`, was: "alle-gelesen", art: "zaehler", px: [vor, nach] });
      if (!st[0]) rot.push({ g: `${w}x${h}`, was: "alle-gelesen", art: "balken-weg" });
      // A (12:xx) : bloc masqué à 390, le titre du fil entier (pas de … sur « Alle Mitarbeiter »). Mutant titel (🔍 rendue à l'en-tête).
      if (MUTANT === "titel") await pa.addStyleTag({ content: '#komm-maquette.teamapp .chead [data-anker="team.kopf.suchen"]{display:grid!important}' });
      await klick(pa, "team.kopf.umschalten.faden");
      const ti = await pa.evaluate(() => { const b = document.querySelector("#komm-maquette .chead .who b"), a = document.getElementById("app"); return b ? [b.scrollWidth, b.clientWidth, a && a.dataset.kopf] : null; });
      if (!ti || ti[2] !== "zu" || ti[0] > ti[1] + 0.5) rot.push({ g: `${w}x${h}`, was: "faden-titel", art: "gekuerzt", sur: String(ti) });
      await klick(pa, "team.kopf.umschalten.faden");
      if (!st[1].includes("8 Uhr")) rot.push({ g: `${w}x${h}`, was: "fett", art: "fehlt", sur: st[1].join("|") });
    }
    // KOMM-11 (08.11) · onglets à 320 et inventaire 29 / 30. (a) La bande Kommunikation qui déborde porte un fondu (jamais coupée net) ;
    // (b) elle ne passe jamais sous les outils de la mainbar (768, 1440) ; (c) le bouton Josan « J » ne couvre aucun champ ni bouton de la
    // saisie, texte tapé (768, 1440). Mutants : fondu | bande | jd.
    if ((w === 320 && h === 568) || (w === 390 && h === 844) || (w === 768 && h === 1024) || (w === 1440 && h === 900)) {
      if (MUTANT === "fondu") await pa.addStyleTag({ content: ".zentrale-glieder{-webkit-mask-image:none!important;mask-image:none!important}" });
      if (MUTANT === "bande") await pa.addStyleTag({ content: ".shell .content>.zentrale{padding-right:14px!important}.shell .content>.zentrale .zentrale-glieder{flex:0 0 auto!important;overflow:visible!important}" });
      if (MUTANT === "jd") await pa.addStyleTag({ content: "#komm-maquette.teamapp #form{padding-right:0!important}" });
      await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile.team"); await pa.waitForTimeout(300);
      const tx = await pa.$("#komm-maquette #text"); if (tx) { await tx.fill("Test"); await pa.waitForTimeout(200); }
      const z = await pa.evaluate(() => { const r = (e) => { if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; };
        const ueber = (a, b) => a && b && a[2] > b[0] + 0.5 && a[0] < b[2] - 0.5 && a[3] > b[1] + 0.5 && a[1] < b[3] - 0.5;
        const g = document.querySelector(".zentrale-glieder"), t = r(document.querySelector(".mainbar-tools")), j = r(document.querySelector('[data-anker="josan-knopf"]'));
        const gb = r(g), mehr = g ? g.scrollWidth - g.clientWidth : 0, maske = g ? getComputedStyle(g).maskImage || getComputedStyle(g).webkitMaskImage : "none";
        const knoepfe = [...g.querySelectorAll(".zentrale-glied")].map(r).filter((b) => b && b[0] < gb[2] && b[2] > gb[0]).map((b) => [Math.max(b[0], gb[0]), b[1], Math.min(b[2], gb[2]), b[3]]);   // la part VISIBLE (la bande rogne)
        const unter = t ? knoepfe.filter((b) => ueber(b, t)).length + (ueber(gb, t) ? 1 : 0) : 0;
        const jd = j ? [...document.querySelectorAll("#komm-maquette #form :is(button,input,textarea)")].map(r).filter((b) => ueber(b, j)).length : 0;
        return { mehr: Math.round(mehr), maske, unter, jd }; });
      const gg = `${w}x${h}`;
      if (z.mehr > 1 && (!z.maske || z.maske === "none")) rot.push({ g: gg, was: "bande", art: "coupee-sans-fondu", px: [z.mehr] });
      if (z.unter) rot.push({ g: gg, was: "bande", art: "sous-outils", px: [z.unter] });
      if (z.jd) rot.push({ g: gg, was: "jd", art: "couvre-saisie", px: [z.jd] });
      if (tx) await tx.fill("");
    }
    // KOMM-11 · inventaire 33 / 37 / 38 (390, 1440) : (33) en sombre la barre « ungelesen » reste un voile (alpha ≤ 0,12) ;
    // (37) Postfach → Aktionen : boutons et champs des formulaires Check-in korrigieren / Schulung ≥ 44, texte à ≥ 8 px du bord ;
    // (38) la date d'une Schulung se lit « Do., 12.11.2026 ». Mutants : voile | akte | iso.
    if ((w === 390 && h === 844) || (w === 1440 && h === 900)) {
      const gg = `${w}x${h}`;
      if (MUTANT === "voile") await pa.addStyleTag({ content: "[data-theme=dark] #komm-maquette.teamapp .unreadbar{background:color-mix(in srgb,var(--tm-auf-nacht) 35%,transparent)!important}" });
      if (MUTANT === "akte") await pa.addStyleTag({ content: "#komm-maquette.teamapp :is(.km-akte-form,.ak-ck,.ak-acts) .btn{min-height:0!important;height:38px!important}" });
      await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile.alle"); await pa.waitForTimeout(600);
      await pa.evaluate(() => document.documentElement.setAttribute("data-theme", "dark")); await pa.waitForTimeout(200);
      const ub = await pa.evaluate(() => { let u = document.querySelector("#komm-maquette #msgs .unreadbar"); const m = document.querySelector("#komm-maquette #msgs");   // déjà lu plus haut : une barre témoin, même classe
        if (!u && m) { u = document.createElement("div"); u.className = "unreadbar"; u.innerHTML = "<span>1 ungelesene Nachricht</span>"; m.appendChild(u); } if (!u) return null;
        const c = getComputedStyle(u).backgroundColor, a = /\/\s*([\d.]+)\)|rgba\([^)]*,\s*([\d.]+)\)/.exec(c); return a ? Number(a[1] || a[2]) : (/^rgb\(/.test(c) ? 1 : 0); });
      await pa.evaluate(() => document.documentElement.removeAttribute("data-theme"));
      if (ub === null) rot.push({ g: gg, was: "voile", art: "fehlt" }); else if (ub > 0.12) rot.push({ g: gg, was: "voile", art: "trop-clair", px: [ub] });
      await klick(pa, "team.kopf.umschalten.liste").catch(() => {});
      await klick(pa, "team.rail.post"); await pa.waitForTimeout(500);
      const ak = await pa.$('#komm-maquette [data-anker^="team.post.aktionen"]');
      if (!ak) rot.push({ g: gg, was: "akte", art: "fehlt" });
      else {
        await ak.evaluate((e) => e.click()); await pa.waitForTimeout(900);
        const iso = await pa.evaluate(() => [...document.querySelectorAll('#komm-maquette [data-anker^="team.akte.schul."] small')].map((e) => e.textContent));
        if (MUTANT === "iso") iso.push("2026-11-12 · zugewiesen von Du");
        for (const t of iso) if (/\b\d{4}-\d{2}-\d{2}\b/.test(t)) rot.push({ g: gg, was: "schul-datum", art: "iso-brut", sur: t });
        const korr = await pa.$('#komm-maquette [data-anker^="team.akte.korr."]'); if (korr) { await korr.evaluate((e) => e.click()); await pa.waitForTimeout(400); }
        await klick(pa, "team.akte.schulung"); await pa.waitForTimeout(400);
        const f = await pa.evaluate(() => [...document.querySelectorAll("#komm-maquette .km-akte-form :is(.btn,.inp)")].filter((e) => e.getClientRects().length && !e.closest(".inp:not(:scope)")).map((e) => {
          const b = e.getBoundingClientRect(), cs = getComputedStyle(e); return [e.className.split(" ")[0] + (e.getAttribute("type") ? ":" + e.getAttribute("type") : ""), Math.round(b.height), parseFloat(cs.paddingLeft)]; }));
        if (f.length < 6) rot.push({ g: gg, was: "akte-form", art: "fehlt", px: [f.length] });
        for (const [k, hh, pl] of f) { if (hh < 44 - 0.5) rot.push({ g: gg, was: "akte-form " + k, art: "cible", px: [hh] }); if (k.startsWith("inp") && pl < 8) rot.push({ g: gg, was: "akte-form " + k, art: "colle-au-bord", px: [pl] }); }
      }
    }
    // KOMM-11 · inventaire 39 (320, 390) : le texte indicatif de la saisie tient ENTIER dans le champ, pour chaque type permis,
    // dans Ganzes Team et dans un fil direct (MA-3) — une <textarea> ne met pas de « … ». Mutant de code : placeholder long imposé.
    if ((w === 320 && h === 568) || (w === 390 && h === 844)) {
      for (const z of ["team.zeile.team", "team.zeile.dm:m3@komm.demo"]) {
        await klick(pa, "team.rail.chats"); await klick(pa, z); await pa.waitForTimeout(500);
        const ph = await pa.evaluate(async () => { const s = (t) => new Promise((r) => setTimeout(r, t)); const t = document.querySelector("#komm-maquette #text"); if (!t) return null;
          const c = document.createElement("canvas").getContext("2d"), aus = [];
          for (const b of [null, ...document.querySelectorAll("#komm-maquette #typeRow button[aria-pressed]")]) {
            if (b) { if (b.disabled) continue; b.click(); await s(250); }
            const cs = getComputedStyle(t); c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
            const frei = t.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
            if (c.measureText(t.placeholder).width > frei + 0.5) aus.push(t.placeholder); }
          const n = document.querySelector('#komm-maquette #typeRow button[aria-pressed]'); if (n) n.click(); return aus; });
        if (ph === null) rot.push({ g: `${w}x${h}`, was: "platzhalter " + z, art: "fehlt" });
        else for (const p of ph) rot.push({ g: `${w}x${h}`, was: "platzhalter " + z, art: "rogne", sur: p });
      }
    }
    // KOMM-11 · inventaire 40 (320, 390, 768) : « Auf diesem Gerät aktivieren › » aligné à gauche, sur UNE ligne, rien de rogné. Mutant push40.
    if ((w === 320 && h === 568) || (w === 390 && h === 844) || (w === 768 && h === 1024)) {
      if (MUTANT === "push40") await pa.addStyleTag({ content: "#komm-maquette.teamapp .banner .t button{text-align:center!important;white-space:normal!important;font-size:inherit!important}" });
      await klick(pa, "team.rail.chats");
      const zu = await pa.$eval('#komm-maquette [data-anker="team.kopf.umschalten.liste"]', (e) => e.getAttribute("aria-expanded") !== "true").catch(() => false);
      if (zu) await klick(pa, "team.kopf.umschalten.liste");
      const p = await pa.evaluate(() => { const b = document.querySelector('#komm-maquette [data-anker="team.push.ja"]'); if (!b || !b.getClientRects().length) return null;
        const rg = document.createRange(); rg.selectNodeContents(b); const tops = new Set([...rg.getClientRects()].map((r) => Math.round(r.top)));
        return { ta: getComputedStyle(b).textAlign, zeilen: tops.size, rogne: b.scrollWidth > b.clientWidth + 0.5 }; });
      if (zu) await klick(pa, "team.kopf.umschalten.liste");
      if (p) { if (!/^(start|left)$/.test(p.ta)) rot.push({ g: `${w}x${h}`, was: "push40", art: "centre", sur: p.ta });
        if (p.zeilen > 1) rot.push({ g: `${w}x${h}`, was: "push40", art: "deux-lignes", px: [p.zeilen] });
        if (p.rogne) rot.push({ g: `${w}x${h}`, was: "push40", art: "rogne" }); }
    }
    // KOMM-11 · inventaire 36 (390, 1440) : la rangée des types qui déborde porte un fondu (jamais coupée net, « Dr… »). Mutant fondu36.
    if ((w === 390 && h === 844) || (w === 1440 && h === 900)) {
      if (MUTANT === "fondu36") await pa.addStyleTag({ content: "#komm-maquette.teamapp #typeRow{-webkit-mask-image:none!important;mask-image:none!important}" });
      await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile.team"); await pa.waitForTimeout(400);
      const ty = await pa.evaluate(() => { const e = document.querySelector("#komm-maquette #typeRow"); if (!e || !e.getClientRects().length) return null;
        return { mehr: e.scrollWidth - e.clientWidth, maske: getComputedStyle(e).maskImage || "none" }; });
      if (ty && ty.mehr > 1 && ty.maske === "none") rot.push({ g: `${w}x${h}`, was: "types", art: "coupee-sans-fondu", px: [ty.mehr] });
    }
    // KOMM-11 · ⌄ du sondage dans MA bulle (1440, au survol ; à 390 sans toucher le ⌄ n'existe pas) : le ⌄ du menu ne couvre ni l'heure
    // ni la question de mon sondage. Mutant pollmeta.
    if (w === 1440 && h === 900) {
      if (MUTANT === "pollmeta") await pa.addStyleTag({ content: "#komm-maquette.teamapp .bub:has(>.poll){display:block!important}#komm-maquette.teamapp .bub:has(>.poll)>.meta{float:right!important;margin-top:0!important}#komm-maquette.teamapp .bub:has(>.poll)>.poll>.q{padding-right:0!important}" });
      await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile.g:komm-dispo"); await pa.waitForTimeout(400);
      if (!(await pa.$("#komm-maquette .m.me .poll"))) {
        const mk = await pa.$('#komm-maquette .chead [aria-label="Menü"]'); if (mk) await mk.evaluate((e) => e.click()); await pa.waitForTimeout(300);
        await klick(pa, "team.menue.umfrage");
        if (await pa.$('[data-anker="team.umfrage.frage"]')) {
          await pa.fill('[data-anker="team.umfrage.frage"]', "Wer kommt Freitag mit zur Baustelle?"); await pa.fill('[data-anker="team.umfrage.neu.0"]', "Ich komme"); await pa.fill('[data-anker="team.umfrage.neu.1"]', "Ich nicht");
          await pa.$eval('[data-anker="team.umfrage.senden"]', (e) => e.click()); await pa.waitForTimeout(800); }
      }
      const pm = await pa.$("#komm-maquette .m.me:has(.poll) .bub");
      if (!pm) rot.push({ g: `${w}x${h}`, was: "poll-chev", art: "fehlt" });
      else {
        await pm.evaluate((e) => e.scrollIntoView({ block: "center" })); await pa.waitForTimeout(200);
        await pm.hover().catch(() => {}); await pa.waitForTimeout(300);
        const pc = await pa.evaluate(() => { const r = (e) => { if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; };
          const ue = (a, b) => a && b && a[2] > b[0] + 0.5 && a[0] < b[2] - 0.5 && a[3] > b[1] + 0.5 && a[1] < b[3] - 0.5;
          const m = document.querySelector("#komm-maquette .m.me:has(.poll)"), k = r(m.querySelector('[aria-label="Nachrichtenmenü"]'));
          const rg = document.createRange(); rg.selectNodeContents(m.querySelector(".poll>.q"));
          return { k: !!k, meta: ue(k, r(m.querySelector(".bub>.meta"))), q: [...rg.getClientRects()].some((x) => ue(k, [x.left, x.top, x.right, x.bottom])) }; });
        if (!pc.k) rot.push({ g: `${w}x${h}`, was: "poll-chev", art: "chev-fehlt" });
        if (pc.meta) rot.push({ g: `${w}x${h}`, was: "poll-chev", art: "couvre-heure" });
        if (pc.q) rot.push({ g: `${w}x${h}`, was: "poll-chev", art: "couvre-question" });
      }
    }
    // KOMM-11 · carte Termin (320, 390, 1440) : la carte .event tient dans la bulle (ne déborde pas de son rembourrage). Mutant termin.
    if ((w === 320 && h === 568) || (w === 390 && h === 844) || (w === 1440 && h === 900)) {
      if (MUTANT === "termin") await pa.addStyleTag({ content: "#komm-maquette.teamapp .bub .event{min-width:270px!important;max-width:none!important}" });
      await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile.team"); await pa.waitForTimeout(400);
      const te = await pa.evaluate(() => { const ev = [...document.querySelectorAll("#komm-maquette .bub .event")]; if (!ev.length) return null;
        return Math.max(...ev.map((e) => { const b = e.closest(".bub"), cs = getComputedStyle(b); return e.getBoundingClientRect().right - (b.getBoundingClientRect().right - parseFloat(cs.paddingRight)); })); });
      if (te === null) rot.push({ g: `${w}x${h}`, was: "termin", art: "fehlt" }); else if (te > 0.5) rot.push({ g: `${w}x${h}`, was: "termin", art: "deborde", px: [Math.round(te)] });
    }
    // KOMM-11 · inventaire 31 (390, 1440, clair) : chaque avatar de personne (--km-av-N) garde la TEINTE de la palette (--tm-av-N,
    // écart OKLCH ≤ 8°, saturation ≥ 0,8 de la palette : l'ancien mélange vers la nuit l'éteignait à ~0,6) et reste AA sous ses initiales (≥ 4,5:1) — Chats, Mitteilungen, Anträge. Mutants avfarbe (mélange vers la nuit),
    // avkontrast (teinte brute de la palette).
    if ((w === 390 && h === 844) || (w === 1440 && h === 900)) {
      const MIX = { 1: 60, 3: 65, 6: 68, 9: 74 };
      if (MUTANT === "avfarbe") await pa.addStyleTag({ content: Object.entries(MIX).map(([i, p]) => `#komm-maquette.teamapp,#komm-maquette.teamapp .km-rubrik{--km-av-${i}:color-mix(in srgb,var(--tm-av-${i}) ${p}%,var(--tm-nacht))!important}`).join("") });
      if (MUTANT === "avkontrast") await pa.addStyleTag({ content: Object.keys(MIX).map((i) => `#komm-maquette.teamapp,#komm-maquette.teamapp .km-rubrik{--km-av-${i}:var(--tm-av-${i})!important}`).join("") });
      let gesehen = 0;
      for (const r of ["chats", "bell", "antr"]) {
        await klick(pa, "team.rail." + r); await pa.waitForTimeout(400);
        const av = await pa.evaluate(() => {
          const cv = document.createElement("canvas").getContext("2d");
          const px = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "rgba(0,0,0,0)"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255); };
          const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
          const Y = (p) => 0.2126 * lin(p[0]) + 0.7152 * lin(p[1]) + 0.0722 * lin(p[2]);
          const hue = (p) => { const [r, g, b] = p.map(lin); const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
            const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s; return [(Math.atan2(bb, a) * 180 / Math.PI + 360) % 360, Math.hypot(a, bb)]; };
          return [...document.querySelectorAll("#komm-maquette .av")].filter((a) => a.getClientRects().length && a.textContent.trim()).map((a) => {
            const n = /--km-av-(\d+)/.exec(a.getAttribute("style") || ""); if (!n) return null;
            const bg = px(getComputedStyle(a).backgroundColor), fg = px(getComputedStyle(a).color), pal = px(getComputedStyle(a).getPropertyValue("--tm-av-" + n[1]).trim());
            const y1 = Y(bg), y2 = Y(fg), k = (Math.max(y1, y2) + 0.05) / (Math.min(y1, y2) + 0.05);
            const hb = hue(bg), hp = hue(pal); let d = Math.abs(hb[0] - hp[0]); if (d > 180) d = 360 - d;
            return [a.textContent.trim(), n[1], Math.round(k * 100) / 100, Math.round(d * 10) / 10, Math.round(hb[1] / hp[1] * 100) / 100]; }).filter(Boolean); });
        gesehen += av.length;
        for (const [t, i, k, d, c] of av) { if (k < 4.5) rot.push({ g: `${w}x${h}`, was: "avatar " + r + " " + t, art: "contraste", px: [k] });
          if (d > 8 || c < 0.8) rot.push({ g: `${w}x${h}`, was: "avatar " + r + " " + t + " (av-" + i + ")", art: "teinte", px: [d, c] }); }
      }
      if (!gesehen) rot.push({ g: `${w}x${h}`, was: "avatar", art: "fehlt" });
      await klick(pa, "team.rail.chats");
    }
    // KOMM-11 · recette finale (A 19:58Z) : au téléphone (360, 390), le menu de CHAQUE ligne (⌄ .rowmenu, montré au survol / à la ligne
    // touchée) fait ≥ 44 × 44 et ses sondes à ±21 tombent sur lui. Mutant rowmenu.
    if ((w === 360 && h === 640) || (w === 390 && h === 844)) {
      if (MUTANT === "rowmenu") await pa.addStyleTag({ content: "#komm-maquette.teamapp .rowmenu{min-width:0!important;margin-left:0!important}" });
      await klick(pa, "team.rail.chats"); await pa.waitForTimeout(300);
      const ids = await pa.evaluate(() => [...document.querySelectorAll("#komm-maquette .row [data-anker^='team.zeile.menue.']")].map((e) => e.getAttribute("data-anker")));
      if (!ids.length) rot.push({ g: `${w}x${h}`, was: "rowmenu", art: "fehlt" });
      for (const a of ids) {
        const zeile = await pa.$(`#komm-maquette [data-anker="${a}"]`); if (!zeile) continue;
        await zeile.evaluate((e) => e.closest(".row").scrollIntoView({ block: "center", behavior: "instant" }));
        await pa.hover(`#komm-maquette .row:has([data-anker="${a}"])`).catch(() => {}); await pa.waitForTimeout(150);
        const m = await zeile.evaluate((e) => { if (!e.getClientRects().length) return null; const b = e.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
          const aus = [[-21, 0], [21, 0], [0, -21], [0, 21]].filter(([dx, dy]) => { const p = document.elementFromPoint(cx + dx, cy + dy); return !p || !(p === e || e.contains(p)); }).length;
          return [Math.round(b.width), Math.round(b.height), aus]; });
        if (!m) continue;
        if (m[0] < 44 - 0.5 || m[1] < 44 - 0.5 || m[2]) rot.push({ g: `${w}x${h}`, was: "rowmenu " + a.replace("team.zeile.menue.", ""), art: "cible<44", px: m });
      }
    }
    // KOMM-11 · recette APRÈS-A (A 17:20Z) rejouée ici : à 390 (sans toucher, la recette mesure la BOÎTE), dans chaque rubrique de Team
    // et dans le fil Ganzes Team, tout geste visible fait ≥ 44 × 44 (puces, réactions, Vorschau, boutons du Profil compris). Mutant recette.
    if (w === 390 && h === 844) {
      if (MUTANT === "recette") await pa.addStyleTag({ content: "#komm-maquette.teamapp .chip{height:30px!important;border-width:0!important;margin:0!important}#komm-maquette.teamapp .reacts button{min-width:0!important}" });
      const kopfZu = await pa.$eval('#komm-maquette [data-anker="team.kopf.umschalten.liste"]', (e) => e.getAttribute("aria-expanded") !== "true").catch(() => false);
      if (kopfZu) await klick(pa, "team.kopf.umschalten.liste");
      const BOX = () => { const p = []; for (const x of document.querySelectorAll("#komm-maquette :is(button,a[href],[role=button],input:not([type=hidden]),textarea,select,[role=tab],[role=checkbox],[role=switch])")) {
        const b = x.getBoundingClientRect(); if (b.width < 1 || b.height < 1 || x.disabled) continue; const cs = getComputedStyle(x);
        if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) <= 0.01 || x.closest("[aria-hidden=true],[inert]")) continue;
        if (b.width < 44 - 0.5 || b.height < 44 - 0.5) p.push(`${(x.getAttribute("data-anker") || x.getAttribute("aria-label") || x.textContent || x.tagName).trim().slice(0, 24)} ${Math.round(b.width)}x${Math.round(b.height)}`); } return [...new Set(p)]; };
      for (const r of ["chats", "bell", "post", "aufg", "antr", "outbox", "set", "me"]) {
        await klick(pa, "team.rail." + r); await pa.waitForTimeout(400);
        for (const x of await pa.evaluate(BOX)) rot.push({ g: `${w}x${h}`, was: "recette " + r, art: "cible<44", sur: x });
      }
      await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile.team"); await pa.waitForTimeout(600);
      // Réactions sous la bulle : EN ATTENTE de l'arbitrage de A — la recette veut une boîte de 44 à 390 sans toucher, team-k9-ziele ①
      // (KOMM-9) veut des réactions compactes à la souris à 390. Les deux mesurent la même boîte. Aujourd'hui : 44 au toucher seulement.
      for (const x of await pa.evaluate(BOX)) if (!/^(👍|✅|🙏|❤️|😂|😮|🎉)/u.test(x)) rot.push({ g: `${w}x${h}`, was: "recette fil", art: "cible<44", sur: x });
      await klick(pa, "team.rail.chats");
    }
    // KOMM-11 · Team EN PLEIN ÉCRAN au bureau (le propriétaire 19:26Z) : à 1440 et 1280, Team ouvert → barre latérale et Kopfleiste absentes sans
    // clic (768 aussi : Kopfleiste tablette), Team > 90 % de la largeur ; « Zurück » (≥ 44 de haut) et Échap les rétablissent, « Vollbild » ramène le plein écran ; pastille
    // de la cloche = compte de la Kopfleiste. Téléphone (390) : aucun attribut, la coque reste. Mutant vollbild (la barre latérale reste).
    if ((w === 1440 && h === 900) || (w === 1280 && h === 800) || (w === 1024 && h === 768) || (w === 768 && h === 1024) || (w === 390 && h === 844)) {
      if (MUTANT === "vollbild") await pa.addStyleTag({ content: "html[data-komm-voll] .shell>.side{display:block!important}html[data-komm-voll] .shell:has(>.side){grid-template-columns:var(--side-w) 1fr!important}" });
      await pa.waitForTimeout(200);
      const vz = () => pa.evaluate(() => { const sicht = (q) => { const e = document.querySelector(q); return !!(e && e.getClientRects().length && e.getBoundingClientRect().width > 1); };
        const t = document.querySelector("#komm-maquette.teamapp"), k = document.querySelector("#komm-maquette .km-voll-knopf"), kb = k && k.getBoundingClientRect();
        // 09.11 · A (a) : au bureau (≥ 1024) la cloche du rail reste — c'est ELLE le compteur (la pastille Vollbild se tait, un seul compteur).
        const pil0 = document.querySelector('#komm-maquette [data-anker="team.vollbild.glocke"]'), nb = document.querySelector(".mainbar .nbell[aria-label]");
        const pil = pil0 && pil0.getClientRects().length ? pil0 : document.querySelector('#komm-maquette #rail [data-anker="team.rail.bell"] .c');
        return { attr: document.documentElement.hasAttribute("data-komm-voll"), side: sicht(".shell>.side"), bar: sicht(".shell>.main>.mainbar"),
          anteil: t ? t.getBoundingClientRect().width / innerWidth : 0, knopf: k ? [Math.round(kb.width), Math.round(kb.height), k.getAttribute("data-anker")] : null,
          glocke: pil ? Number(pil.textContent.replace(/\D/g, "")) : 0, kopf: nb ? Number((/\((\d+)\)/.exec(nb.getAttribute("aria-label")) || [])[1]) || 0 : 0 }; });
      // Départ neuf (une section plus haut a pu sortir par Échap) : choix de l'onglet oublié, page rechargée, Team rouvert.
      await pa.evaluate(() => { try { sessionStorage.removeItem("komm.team.vollbild"); } catch { /* */ } });
      await pa.reload({ waitUntil: "domcontentloaded" }); await pa.waitForSelector(".pw-tile, .side-grp-items", { timeout: 120000 });
      if (await pa.$(".pw-tile")) await pa.$eval(".pw-tile", (e) => e.click());
      await pa.waitForSelector('[data-view="showroom"]', { state: "attached", timeout: 60000 }); await pa.$eval('[data-view="showroom"]', (e) => e.click()); await pa.waitForTimeout(600);
      for (const a of ["zentrale.kommunikation.showroom", "zentrale.kommunikation.team.showroom"]) await klick(pa, a);
      await pa.waitForSelector("#komm-maquette.teamapp", { state: "attached", timeout: 30000 }); await pa.waitForTimeout(800);
      if (MUTANT === "vollbild") await pa.addStyleTag({ content: "html[data-komm-voll] .shell>.side{display:block!important}html[data-komm-voll] .shell:has(>.side){grid-template-columns:var(--side-w) 1fr!important}" });
      // Mutant vollbildtitel : la sortie reste posée sur la rangée du titre sous 1280 et la marge de .content (≤ 1020) revient.
      if (MUTANT === "vollbildtitel") await pa.addStyleTag({ content: "#komm-maquette.teamapp .km-voll{position:absolute!important}html[data-komm-voll] .content:has(>#komm-maquette.teamapp){padding-top:16px!important}" });
      const g = `${w}x${h}`, v0 = await vz();
      if (w === 390) { if (v0.attr || v0.knopf) rot.push({ g, was: "vollbild", art: "telefon", sur: JSON.stringify(v0) }); }
      else {
        if (!v0.attr || v0.side || v0.bar || v0.anteil < 0.9) rot.push({ g, was: "vollbild", art: "nicht-voll", sur: JSON.stringify(v0) });
        // Responsive : Team collé en haut et en bas de la fenêtre ; la sortie ne recouvre pas le titre de la colonne, titre entier.
        const vr = await pa.evaluate(() => { const t = document.querySelector("#komm-maquette.teamapp").getBoundingClientRect(), l = document.querySelector("#komm-maquette .km-voll"), hh = document.querySelector("#komm-maquette #left>.lh h1");
          if (!l || !hh) return { fehlt: true }; const a = l.getBoundingClientRect(), b = hh.getBoundingClientRect();
          return { oben: Math.round(t.top), unten: Math.round(innerHeight - t.bottom), deckt: a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom, eng: hh.scrollWidth > hh.clientWidth + 1 || b.height > 40 }; });
        if (vr.fehlt || vr.oben || Math.abs(vr.unten) > 1 || vr.deckt || vr.eng) rot.push({ g, was: "vollbild", art: "responsive", sur: JSON.stringify(vr) });
        if (!v0.knopf || v0.knopf[1] < 44 - 0.5 || v0.knopf[2] !== "team.vollbild.zurueck") rot.push({ g, was: "vollbild", art: "zurueck", sur: JSON.stringify(v0.knopf) });
        if (v0.kopf > 0 && v0.glocke !== v0.kopf) rot.push({ g, was: "vollbild", art: "glocke", px: [v0.glocke, v0.kopf] });
        await pa.keyboard.press("Escape"); await pa.waitForTimeout(300);
        const v1 = await vz();
        if (v1.attr || !v1.side || !v1.bar) rot.push({ g, was: "vollbild", art: "esc", sur: JSON.stringify(v1) });
        await klick(pa, "team.vollbild.an"); await pa.waitForTimeout(300);
        const v2 = await vz();
        if (!v2.attr || v2.side || v2.bar) rot.push({ g, was: "vollbild", art: "wieder", sur: JSON.stringify(v2) });
        await klick(pa, "team.vollbild.zurueck"); await pa.waitForTimeout(300);
        const v3 = await vz();
        if (v3.attr || !v3.side || !v3.bar) rot.push({ g, was: "vollbild", art: "zurueck-klick", sur: JSON.stringify(v3) });
        await klick(pa, "team.vollbild.an"); await pa.waitForTimeout(200);
      }
    }
    // KOMM-11 · renommer un groupe (le propriétaire) : dans le fil d'un groupe dont « Du » est Verwalter (Unterweisung Gleisbereich), ⋮ offre
    // « Gruppe umbenennen » ; le nom enregistré apparaît dans la liste et l'en-tête. Groupe sans droit (Dispo) : l'entrée est absente.
    // Mutant umbenennen (l'entrée masquée).
    if ((w === 1440 && h === 900) || (w === 390 && h === 844)) {
      if (MUTANT === "umbenennen") await pa.addStyleTag({ content: '[data-anker="team.menue.umbenennen"]{display:none!important}' });
      const g = `${w}x${h}`, mz = '[data-anker="team.menue.umbenennen"]';
      const sicht = (q) => pa.evaluate((q) => { const e = document.querySelector(q); return !!(e && e.getClientRects().length); }, q);
      await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile.g:komm-dispo"); await klick(pa, "team.kopf.menue"); await pa.waitForTimeout(200);
      if (await sicht(mz)) rot.push({ g, was: "umbenennen", art: "ohne-recht-sichtbar" });
      await pa.keyboard.press("Escape"); await pa.waitForTimeout(200);
      await pa.evaluate(() => { const b = document.querySelector('#komm-maquette [data-anker="team.kopf.zurueck"], #komm-maquette .chead [aria-label="Zurück"]'); if (b) b.click(); });
      await klick(pa, "team.zeile.g:komm-unt"); await klick(pa, "team.kopf.menue"); await pa.waitForTimeout(200);
      if (!(await sicht(mz))) rot.push({ g, was: "umbenennen", art: "fehlt" });
      else {
        await klick(pa, "team.menue.umbenennen"); await pa.waitForTimeout(600);
        const feld = await pa.$('[data-anker="team.gruppe.bearbeiten"] input');
        if (!feld) rot.push({ g, was: "umbenennen", art: "kein-feld" });
        else {
          await feld.fill("Gleis Nord " + w); await klick(pa, "team.gruppe.speichern"); await pa.waitForTimeout(800);
          const n = await pa.evaluate(() => ({ zeile: (document.querySelector('[data-anker="team.zeile.g:komm-unt"] .nm') || {}).textContent || "",
            kopf: (document.querySelector("#komm-maquette .chead .who b") || {}).textContent || "", offen: !!document.querySelector('[data-anker="team.gruppe.bearbeiten"]') }));
          if (n.offen || n.kopf !== "Gleis Nord " + w || (n.zeile && n.zeile !== "Gleis Nord " + w)) rot.push({ g, was: "umbenennen", art: "nicht-gespeichert", sur: JSON.stringify(n) });
        }
      }
      await pa.keyboard.press("Escape"); await klick(pa, "team.rail.chats");
    }
    // KOMM-11 · dk-profil < 6 % (A 21:54Z) : à 1440, Profil rapproché de l'image — Profil actif = anneau fin seul (pas de pastille
    // dorée), légende de la photo sur deux lignes, « Foto hochladen » au plus près de l'or de la palette ET ≥ 4,5:1 sous le blanc.
    // Mutant profil (la pastille dorée et l'ancien bouton reviennent).
    if (w === 1440 && h === 900) {
      if (MUTANT === "profil") await pa.addStyleTag({ content: '#komm-maquette.teamapp .rail .rb.me[aria-current="true"]{background:var(--akzent)!important}html:not([data-theme=dark]) #komm-maquette.teamapp .pf-foto .btn.pri{background:color-mix(in srgb,var(--badge) 80%,var(--tm-nacht))!important}' });
      await pa.evaluate(() => { const k = document.querySelector('#komm-maquette [data-anker="team.kopf.umschalten.liste"]'); if (k && k.getAttribute("aria-expanded") !== "true") k.click(); });
      await pa.waitForTimeout(300); await klick(pa, "team.rail.me"); await pa.waitForTimeout(500);
      const pr = await pa.evaluate(() => {
        const rgb = (t) => (t.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
        const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }, lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
        const me = document.querySelector('#komm-maquette [data-anker="team.rail.me"]'), sm = document.querySelector("#komm-maquette .pf-foto small"), bt = document.querySelector("#komm-maquette .pf-foto .btn.pri");
        if (!me || !sm || !bt) return { fehlt: true };
        const c = document.createElement("canvas").getContext("2d"); c.fillStyle = getComputedStyle(bt).backgroundColor; c.fillRect(0, 0, 1, 1); const b = [...c.getImageData(0, 0, 1, 1).data].slice(0, 3);
        const lh = parseFloat(getComputedStyle(sm).lineHeight) || 16;
        return { meBg: getComputedStyle(me).backgroundColor, zeilen: Math.round(sm.getBoundingClientRect().height / lh), btn: b, kontrast: +(1.05 / (lum(b) + 0.05)).toFixed(2), weiss: rgb(getComputedStyle(bt).color) }; });
      const g = `${w}x${h}`;
      if (pr.fehlt) rot.push({ g, was: "profil", art: "fehlt" });
      else {
        if (!/rgba\(0, 0, 0, 0\)|transparent/.test(pr.meBg)) rot.push({ g, was: "profil", art: "me-pastille", sur: pr.meBg });
        if (pr.zeilen > 2) rot.push({ g, was: "profil", art: "legende", px: [pr.zeilen] });
        if (pr.kontrast < 4.5) rot.push({ g, was: "profil", art: "foto-kontrast", px: [pr.kontrast] });
        if (pr.btn[0] < 141) rot.push({ g, was: "profil", art: "foto-or", px: pr.btn });   // l'or de la palette : R 168 ; 141 = 83 % (dk-profil)
      }
      await klick(pa, "team.rail.chats");
    }
    // KOMM-11 · messagerie hors Team (A 17:21Z, B.css-mobile) : au téléphone (390), dans chaque écran [class*=rf-komm] de la bande
    // Kommunikation (WhatsApp, Bestätigungen, Durchführung, Anträge, Abwesenheiten, Mitteilungen), tout geste visible fait ≥ 44 × 44 (boîte). En dernier :
    // il quitte Team. Mutant rfkomm (la règle de 44 ôtée).
    if (w === 390 && h === 844) {
      if (MUTANT === "rfkomm") await pa.addStyleTag({ content: "[class*=rf-komm] :is(.btn-ghost,.btn-dark,.mz-filter-chip){min-height:30px!important;height:30px!important;min-width:0!important}[class*=rf-komm] input[type=checkbox]{appearance:auto!important;width:16px!important;height:16px!important;margin:0!important;border:0!important}" });
      const views = await pa.evaluate(() => [...document.querySelectorAll('[data-anker^="zentrale.kommunikation."]')].map((e) => e.getAttribute("data-anker")).filter((a) => !/showroom/.test(a) && (!/team/.test(a) || /\.msgs$/.test(a))));   // + Mitteilungen (team.msgs : mz-filter-chip)
      if (views.length < 4) rot.push({ g: `${w}x${h}`, was: "rf-komm", art: "fehlt", px: [views.length] });
      for (const v of views) {
        await klick(pa, v); await pa.waitForTimeout(1200);
        const k = await pa.evaluate(() => { const p = []; for (const r of document.querySelectorAll("[class*=rf-komm]")) for (const x of r.querySelectorAll("button,a[href],[role=button],input:not([type=hidden]),select,textarea,[role=tab],[role=checkbox],[role=switch]")) {
          const b = x.getBoundingClientRect(); if (b.width < 1 || b.height < 1 || x.disabled || getComputedStyle(x).visibility === "hidden" || x.closest("[aria-hidden=true]")) continue;
          if (b.width < 44 - 0.5 || b.height < 44 - 0.5) p.push(`${String(x.className || x.tagName).slice(0, 24)} ${Math.round(b.width)}x${Math.round(b.height)}`); } return [...new Set(p)]; });
        for (const x of k) rot.push({ g: `${w}x${h}`, was: "rf-komm " + v.split(".").pop(), art: "cible<44", sur: x });
      }
    }
    await ctx.close();
    console.log(w + "x" + h, rot.filter((r) => r.g === `${w}x${h}`).map((r) => r.was + ":" + r.art + (r.sur ? "@" + r.sur : "") + (r.px ? "[" + r.px + "]" : "") + (r.box ? "[" + r.box + "]" : "")).join(" ") || "ok");
  }
} finally { await browser.close(); vite.kill(); }
if (AUS) fs.writeFileSync(AUS, JSON.stringify({ mutant: MUTANT || null, rot }, null, 1));
console.log(`TEAM_TAPS ${rot.length ? "ROUGE" : "VERT"} ${rot.length} défaut(s)${MUTANT ? " · mutant " + MUTANT : ""}`);
process.exit(rot.length ? 1 : 0);
