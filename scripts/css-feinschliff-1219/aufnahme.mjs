#!/usr/bin/env node
// K-CSS-INVENTAIRE (19.12) — captures de l'app LOCALE (vite dev sur 127.0.0.1, harnais ?dev=, données démo locales).
// Tout autre hôte que 127.0.0.1 est coupé (route abort) : jamais la prod, le staging ni Supabase.
// Carte = karte.mjs (clés AN de la prod relevées dans le dépôt) ; --fein ajoute css:v2_feinschliff_1219.
//   node scripts/css-feinschliff-1219/aufnahme.mjs --profil admin|dispo|ma --views lage,mein_zwilling --breiten 390,768,1280 --out <dir> [--fein]
// Écrans de paie : jamais ouverts (filtre PAIE sur la vue). Avant chaque capture : relevé du texte visible (montant, motif, id, ville
// chez le MA) → si un motif tombe, la capture est REFUSÉE (pas de fichier) et le refus est écrit.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { karte } from "./karte.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const FEIN = process.argv.includes("--fein");
const PROFIL = arg("profil", "admin");
const VIEWS = arg("views", "lage,mein_zwilling").split(",");
const BREITEN = arg("breiten", "390,768,1280,1440,1920").split(",").map(Number);
const OUT = arg("out", "docs/c3/css-1219/vorher");
const BASIS = arg("basis", "http://127.0.0.1:5199/");
const PAIE = /lohn|gehalt|abrechnung|abwesen|urlaub|krank|zeitkonto|stunden|minijob|vorschuss|kosten|abschluss/i;
const PROFILE = { admin: ["?dev=dispo", "Administrator"], dispo: ["?dev=dispo", "Einsatzleitung"], ma: ["?dev=ma&mid=" + arg("mid", "enno-sandmark"), null] };
const VERBOTEN = [["Betrag", /\d+(?:[.,]\d{1,2})?\s?(?:€|EUR\b)/], ["Motiv", /\b(Krank|krankgeschrieben|Urlaub|Elternzeit|Sonderurlaub|Kur)\b/], ["UUID", /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i], ["Kennung", /v2·[0-9a-f]{4}/]];
// Texte RÉELLEMENT visible (couleur non transparente), dans `wurzel` (ou l'écran) : c'est lui que la garde lit.
const sichtbarerText = (wurzel) => { const vh = innerHeight; const w = wurzel || document.body; const raus = [];
  for (const e of [w, ...w.querySelectorAll("*")]) { if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; const r = e.getBoundingClientRect(); if (r.width === 0 || r.height === 0) continue; if (!wurzel && (r.bottom < 0 || r.top > vh || r.right <= 0 || r.left >= innerWidth)) continue;
    const s = getComputedStyle(e); if (s.visibility === "hidden" || s.display === "none") continue; const c = s.color.match(/[\d.]+/g); if (c && c.length === 4 && Number(c[3]) === 0) continue; if (s.color === "transparent") continue;
    raus.push([...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(" ")); }
  return raus.join(" \n"); };
const STRENG = [["paie", /lohn/i], ["lieu", /\b(Bf|Hbf|Gbf|Rbf|Musterweg)\b|\b\d{5}\b/]];
const MA_VERBOTEN = [["Name", /Person |Enno|Sandmark|Tannreich|Brachfeld/], ["Adresse", /Musterweg|\b\d{5}\b/], ["Planspiel", /Planspiel/]];
// Masques (gris) : tout le texte HORS des cartes V2 (aucune ville, aucun nom, aucun montant de l'écran hôte) ; dans les cartes,
// les lignes d'Einsatz / de Baustelle et tout texte qui porte un lieu (Bf, Hbf, « Baustelle X », adresse).
const ORT = /\b(Bf|Hbf|Gbf|Rbf|Baustelle\s+\S|Musterweg|\d{5})\b|\b[A-ZÄÖÜ][a-zäöüß]+(heim|burg|stadt|dorf|feld|hausen|bach|berg|ingen|furt|tal|lautern|ruhe|loch)\b/;
async function verbergen(p) {   // feuille de CAPTURE seulement (jamais dans l'app) : texte transparent, mise en page intacte
  await p.evaluate((quelle) => { const ORT = new RegExp(quelle);
    const LOHN = /lohn|€|\bEUR\b/i; const treffer = [];
    for (const e of document.querySelectorAll(".v2e-karte *")) { if (e.children.length) continue; const t = e.textContent || ""; if (ORT.test(t)) { e.setAttribute("data-k-maske", ""); treffer.push("lieu"); } if (LOHN.test(t)) { e.setAttribute("data-k-maske", ""); treffer.push("paie(mot)"); } }
    window.__kMaske = [...new Set(treffer)];
    if (!document.getElementById("k-maske")) { const st = document.createElement("style"); st.id = "k-maske";
      st.textContent = ".content :not(.v2e-karte):not(.v2e-karte *):not(:has(.v2e-karte)){color:transparent!important;text-shadow:none!important}.content :not(.v2e-karte):not(.v2e-karte *):not(:has(.v2e-karte)) :is(img,svg){visibility:hidden}.side-nav *,.v2e-karte :is(.v2l-zeile,.v2l-chip,.v2l-offen li),.v2e-karte :is(.v2l-zeile,.v2l-chip,.v2l-offen li) *,[data-k-maske]{color:transparent!important}";
      document.head.appendChild(st); } }, ORT.source);
}
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
const bericht = [];
for (const breite of BREITEN) {
  const mobil = breite < 600;
  const ctx = await b.newContext({ viewport: { width: breite, height: mobil ? 844 : 900 }, deviceScaleFactor: 1, isMobile: mobil, hasTouch: mobil, locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.route(/.*/, (r) => (r.request().url().startsWith(BASIS) ? r.continue() : r.abort()));
  const fehler = [];
  for (const v of VIEWS) {
    const p = await ctx.newPage(); p.on("pageerror", (e) => fehler.push(e.message));
    const [q, wahl] = PROFILE[PROFIL];
    await p.goto(BASIS + q, { waitUntil: "networkidle", timeout: 120000 });
    await p.evaluate(async (k) => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(k); }, karte({ fein: FEIN }));
    if (wahl) await p.getByText(wahl, { exact: true }).first().click();
    await p.waitForTimeout(4000);
    if (PAIE.test(v)) { bericht.push(`${v} : paie, jamais ouvert`); continue; }
    if (v !== "-") {
      const [vv, tab] = v.split("+"); const ok = await p.evaluate(([v, tab]) => { const e = document.querySelector(`[data-view="${v}"]`) || [...document.querySelectorAll(".mx-tabbar button,.tabbar button,nav button")].find((x) => (x.innerText || "").trim().split("\n")[0].toLowerCase() === v); if (!e) return false; e.click(); return true; }, [vv, tab]);
      if (!ok) { bericht.push(`${PROFIL} · ${v} · ${breite} : pas d'entrée de menu`); continue; }
      await p.waitForTimeout(2500); if (tab) { await p.evaluate((t) => { const b = [...document.querySelectorAll("button,[role=tab]")].find((x) => (x.innerText || "").trim() === t); if (b) b.click(); }, tab); await p.waitForTimeout(3000); }
    }
    const karten = await p.$$eval("[data-v2-neu]", (es) => es.length);
    const stellen = await p.evaluate(() => { const ys = [...document.querySelectorAll("[data-v2-neu]")].map((e) => Math.max(0, e.getBoundingClientRect().top + scrollY - 40)); return [...new Set(ys.map((y) => Math.round(y)))]; });
    if (!stellen.length) stellen.push(0);   // écran sans carte V2 (contre-épreuve : Assistent) : le haut
    stellen.push(await p.evaluate(() => document.documentElement.scrollHeight));   // le bas de la page (barre du bas)
    let i = 0; await verbergen(p);
    if (PROFIL !== "ma") {
    // 1) écran (bouton J, barres, marges) aux positions des cartes « neu · V2 » et en bas de page
    for (const y of [...stellen.slice(0, 2), stellen[stellen.length - 1]]) {
      await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(400);
      const text = await p.evaluate(sichtbarerText, null);
      const treffer = [...VERBOTEN, ...STRENG].filter(([, re]) => re.test(text)).map(([n]) => n);
      const name = `${PROFIL}-${v.replace("+", "-")}-${breite}-${String(i).padStart(2, "0")}.jpg`; i += 1;
      if (treffer.length) { bericht.push(`${name} : REFUSÉE (${treffer.join(",")})`); continue; }
      await p.screenshot({ path: path.join(OUT, name), type: "jpeg", quality: 70 });
      bericht.push(`${name} : ok (cartes V2 : ${karten})`);
    }
    }
    // 2) chaque carte V2 seule (capture d'élément) — seule forme pour le MA (ni nom, ni adresse hors carte)
    const roots = await p.$$(".v2e-karte");
    let k = 0;
    for (const el of roots.slice(0, 5)) {
      const hoch = await el.evaluate((e) => e.getBoundingClientRect().height > 0);
      if (!hoch) continue;
      const t = await el.evaluate(sichtbarerText);
      const treffer = [...VERBOTEN, ...STRENG, ...(PROFIL === "ma" ? MA_VERBOTEN : [])].filter(([, re]) => re.test(t)).map(([n]) => n);
      const name = `${PROFIL}-${v.replace("+", "-")}-${breite}-karte${String(k).padStart(2, "0")}.jpg`; k += 1;
      if (treffer.length) { bericht.push(`${name} : REFUSÉE (${treffer.join(",")})`); continue; }
      await el.scrollIntoViewIfNeeded(); const bx = await el.boundingBox(); const sy = await p.evaluate(() => scrollY);
      const clip = { x: Math.max(0, bx.x - 12), y: Math.max(0, bx.y + sy - 16), width: Math.min(breite - Math.max(0, bx.x - 12), bx.width + 24), height: Math.min(bx.height + 28, 4000) };
      await p.screenshot({ path: path.join(OUT, name), type: "jpeg", quality: 70, clip, fullPage: true });
      const m = await p.evaluate(() => window.__kMaske || []); if (m.length) bericht.push(`${name} : masqué dans la carte : ${m.join(",")}`); bericht.push(`${name} : ok`);
    }
  }
  if (fehler.length) bericht.push(`${PROFIL} · ${breite} : erreurs de page ${fehler.length} : ${fehler.slice(0, 2).join(" | ").slice(0, 200)}`);
  await ctx.close();
}
await b.close();
fs.writeFileSync(path.join(OUT, `bericht-${PROFIL}.txt`), bericht.join("\n") + "\n");
console.log(bericht.join("\n"));
