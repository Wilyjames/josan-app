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
//   MJ-K2b paysage bas : page défilée jusqu'en bas AVANT d'ouvrir le fil ; fil ouvert = plus aucun défilement de page, puis vrai tap sur ➤.
// Mutants (un par défaut, chacun DOIT rendre le banc rouge) : MUTANT=k1 | k2 | k2b | k3 | k4 | k4b | css1 | css3 | css4 | css5 | t6 | t7 | t1 | t3.
//   t6 : un 🔍 sans action dans l'en-tête du fil et un chevron sans action dans la 1re ligne (l'état d'avant B6/B9).
// Usage : node scripts/maquette/team-taps.mjs [sortie.json]   → code 0 = tout vert.
import { chromium } from "playwright";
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
  k2b: "@media (max-height:520px){.content:has(#komm-maquette .app[data-view=\"thread\"])>.zentrale{display:flex!important}body [data-anker=\"josan-knopf\"]{display:flex!important}}",
};
const PORT = 5197, BASE = `http://127.0.0.1:${PORT}`;
const vite = spawn("npx", ["vite", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore" });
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
    await ctx.close();
    console.log(w + "x" + h, rot.filter((r) => r.g === `${w}x${h}`).map((r) => r.was + ":" + r.art + (r.sur ? "@" + r.sur : "") + (r.px ? "[" + r.px + "]" : "") + (r.box ? "[" + r.box + "]" : "")).join(" ") || "ok");
  }
} finally { await browser.close(); vite.kill(); }
if (AUS) fs.writeFileSync(AUS, JSON.stringify({ mutant: MUTANT || null, rot }, null, 1));
console.log(`TEAM_TAPS ${rot.length ? "ROUGE" : "VERT"} ${rot.length} défaut(s)${MUTANT ? " · mutant " + MUTANT : ""}`);
process.exit(rot.length ? 1 : 0);
