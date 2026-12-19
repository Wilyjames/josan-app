#!/usr/bin/env node
// K-CSS-INVENTAIRE (19.12) — relevé chiffré des 9 défauts du Chef, par écran × largeur, sur l'app LOCALE (vite dev 127.0.0.1,
// harnais ?dev=, données démo). Tout autre hôte est coupé. Écrans de paie jamais ouverts. Sortie : JSON (--json) + résumé.
//   node scripts/css-feinschliff-1219/befund.mjs --profil admin --views lage,mein_zwilling --breiten 390,768,1280 [--fein] [--json f]
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { karte } from "./karte.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const FEIN = process.argv.includes("--fein");
const PROFIL = arg("profil", "admin");
const VIEWS = arg("views", "lage,mein_zwilling").split(",");
const BREITEN = arg("breiten", "390,768,1280,1440,1920").split(",").map(Number);
const BASIS = "http://127.0.0.1:5199/";
const PAIE = /lohn|gehalt|abrechnung|abwesen|urlaub|krank|zeitkonto|stunden|minijob|vorschuss|kosten|abschluss/i;
const PROFILE = { admin: ["?dev=dispo", "Administrator"], dispo: ["?dev=dispo", "Einsatzleitung"], ma: ["?dev=ma&mid=" + arg("mid", "enno-sandmark"), null] };

const MESSEN = () => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const grund = (e) => { for (let x = e; x; x = x.parentElement) { const c = rgba(getComputedStyle(x).backgroundColor); if (c[3] > 0.5 && !/gradient/.test(getComputedStyle(x).backgroundImage)) return c; if (/gradient/.test(getComputedStyle(x).backgroundImage)) return rgba(getComputedStyle(x).backgroundColor)[3] > 0.5 ? rgba(getComputedStyle(x).backgroundColor) : [255, 255, 255, 1]; } return [255, 255, 255, 1]; };
  const kontrast = (e) => { const f = rgba(getComputedStyle(e).color), g = grund(e); const a = lum(f), b = lum(g); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
  const kurz = (e) => (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 40);
  const sicht = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
  const B = { d1: [], d2: [], d3: [], d4: [], d5: [], d6: [], d7: [], d8: [], d9: [] };
  // d1 — marque « neu · V2 » : écart vertical entre deux cadres pointillés (outline + offset) ; la marque déborde sur la carte précédente
  const neu = [...document.querySelectorAll(".v2e-neu")].filter(sicht);
  for (const e of neu) {
    const s = getComputedStyle(e); const aussen = (parseFloat(s.outlineOffset) || 0) + (parseFloat(s.outlineWidth) || 0);
    const r = e.getBoundingClientRect(); const m = e.querySelector(":scope > .v2e-marke"); const mr = m && m.getBoundingClientRect();
    let vor = e.parentElement; let prev = null; for (let x = e; x && !prev; x = x.parentElement) { let p = x.previousElementSibling; while (p && !sicht(p)) p = p.previousElementSibling; if (p) prev = p; if (x.classList && x.classList.contains("content")) break; }
    const pr = prev && prev.getBoundingClientRect(); const ps = prev && getComputedStyle(prev);
    const prevAussen = prev && prev.classList.contains("v2e-neu") ? (parseFloat(ps.outlineOffset) || 0) + (parseFloat(ps.outlineWidth) || 0) : 0;
    const luecke = pr ? Math.round((r.top - aussen) - (pr.bottom + prevAussen)) : null;
    const markeUeber = pr && mr ? Math.round(pr.bottom + prevAussen - mr.top) : null;
    if ((luecke !== null && luecke < 8) || (markeUeber !== null && markeUeber > -4)) B.d1.push(`${kurz(e).slice(0, 25)} : écart ${luecke}px, marque ${markeUeber}px sur la précédente`);
  }
  // d2 — double cadre : contour pointillé + bord/ombre de la carte
  for (const e of neu) { const s = getComputedStyle(e); if (s.outlineStyle === "dashed" && (parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== "none")) B.d2.push(`${kurz(e).slice(0, 25)} : outline ${s.outlineOffset} + bord ${s.borderTopWidth} + ombre ; largeur perdue ${Math.round(2 * ((parseFloat(s.outlineOffset) || 0) + 1))}px`); }
  // d3 — pastilles de source sur plusieurs lignes avec un rayon de pilule
  for (const e of [...document.querySelectorAll(".v2e *")].filter(sicht)) { const s = getComputedStyle(e); const h = e.getBoundingClientRect().height; const zeilen = new Set(); for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > 1) zeilen.add(Math.round(q.top)); } if ((parseFloat(s.borderTopWidth) > 0 || rgba(s.backgroundColor)[3] > 0) && zeilen.size > 1 && h < 200 && parseFloat(s.borderTopLeftRadius) >= h / 2 - 1) B.d3.push(`${kurz(e)} : ${Math.round(h)}px de haut, rayon ${s.borderTopLeftRadius}`); }
  // d4 — le bouton J (et son badge) couvre une cible ou une pastille (mesuré à la position de défilement courante)
  const j = document.querySelector(".jd-knopf"); if (j && sicht(j)) { const jr = j.getBoundingClientRect(); const z = j.querySelector(".jd-zahl"); const zr = z ? z.getBoundingClientRect() : jr;
    const box = { l: Math.min(jr.left, zr.left), t: Math.min(jr.top, zr.top), r: Math.max(jr.right, zr.right), b: Math.max(jr.bottom, zr.bottom) };
    const leiste = [...document.querySelectorAll(".mobbar,.tabbar,.mx-tabbar")].find((e) => sicht(e) && getComputedStyle(e).position === "fixed"); const unterkante = leiste ? leiste.getBoundingClientRect().top : innerHeight;   // ce qui passe sous la barre est déjà caché par elle
    for (const e of [...document.querySelectorAll(".content button,.content a[href],.content summary,.content .v2e-chip,.content .v2e-vd")].filter(sicht)) { if (e.closest(".jd-knopf,.jt-tor")) continue; const r = e.getBoundingClientRect(); const bb = Math.min(box.b, unterkante); if (r.left < box.r && r.right > box.l && r.top < bb && r.bottom > box.t && bb > box.t) B.d4.push(`J couvre « ${kurz(e)} » (J ${Math.round(box.t)}–${Math.round(box.b)}, barre ${Math.round(unterkante)}, ${j.className.replace("jd-knopf no-print","").trim()}, bottom ${getComputedStyle(j).bottom})`); } }
  // d5 — le bas du contenu passe sous la barre du bas (mesuré défilé tout en bas)
  const bar = [...document.querySelectorAll(".mobbar,.tabbar,.mx-tabbar")].filter((e) => sicht(e) && getComputedStyle(e).position === "fixed")[0];
  const c = document.querySelector(".content");
  if (bar && c) { const top = bar.getBoundingClientRect().top; const cs = getComputedStyle(c); const unten = c.getBoundingClientRect().bottom - parseFloat(cs.paddingBottom); const seite = document.documentElement.scrollHeight - innerHeight - scrollY;   // bas du CONTENU (boîte .content sans sa marge basse), défilé tout en bas
    if (seite <= 1 && unten > top - 8) B.d5.push(`bas du contenu à ${Math.round(unten)}px, barre à ${Math.round(top)}px (padding-bottom .content = ${cs.paddingBottom})`); }
  // d6 — titres des cartes V2 : contraste < 4,5
  const muted = rgba(getComputedStyle(document.documentElement).getPropertyValue("--tx-muted").trim() || "#000").join();
  for (const e of [...document.querySelectorAll(".v2e h2,.v2e h3,.v2e h4,.v2e-satz,.v2mz-satz,.v2mz-titel,.v2e-ueber")].filter(sicht)) { const k = kontrast(e); if (k < 4.5 || (rgba(getComputedStyle(e).color).join() === muted && !e.classList.contains("v2e-ueber"))) B.d6.push(`« ${kurz(e)} » ${k.toFixed(2)}:1 (${getComputedStyle(e).color})`); }
  // d7 — boutons inactifs sans raison VISIBLE (title seul ne se voit pas au toucher)
  for (const e of [...document.querySelectorAll(".v2e button:disabled,.v2e [aria-disabled=true]")].filter(sicht)) { const nah = e.nextElementSibling && /grund|warum|hinweis/i.test(e.nextElementSibling.className); const pseudo = getComputedStyle(e, "::after").content; if (!nah && (!pseudo || pseudo === "none" || pseudo === "normal")) B.d7.push(`« ${kurz(e)} » inactif, raison ${e.title ? "seulement en title" : "absente"}`); }
  // d8 — trait de séparation plus court que sa carte
  for (const k of [...document.querySelectorAll(".v2e-karte")].filter(sicht)) { const kr = k.getBoundingClientRect(); const ks = getComputedStyle(k); const innen = kr.width - parseFloat(ks.paddingLeft) - parseFloat(ks.paddingRight) - 2;
    for (const e of [...k.querySelectorAll("*")].filter(sicht)) { const s = getComputedStyle(e); const w = e.getBoundingClientRect().width; const strich = (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== "none" && parseFloat(s.borderLeftWidth) === 0) || (parseFloat(s.borderBottomWidth) > 0 && parseFloat(s.borderLeftWidth) === 0 && s.borderBottomStyle !== "none") || e.tagName === "HR";
      if (strich && e.closest(".v2e-karte") === k && w < innen - 8 && w > innen * 0.5 && !e.closest("table,li,.v2l-offen,.v2e-vgl-zeile")) B.d8.push(`« ${kurz(e).slice(0, 25) || e.className} » ${Math.round(w)}px pour ${Math.round(innen)}px`); } }
  // d9 — barre du haut sans titre
  const t = document.querySelector('[data-anker="schale-schirm-titel"]'); const vor = t && getComputedStyle(t, "::before").content; if (t && sicht(t.parentElement) && !(t.textContent || "").trim() && !(vor && /^".+"$/.test(vor))) B.d9.push("titre de la barre du haut vide");
  return B;
};

const b = await chromium.launch();
const alle = {};
for (const breite of BREITEN) {
  const mobil = breite < 600;
  const ctx = await b.newContext({ viewport: { width: breite, height: mobil ? 844 : 900 }, deviceScaleFactor: 1, isMobile: mobil, hasTouch: mobil, locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.route(/.*/, (r) => (r.request().url().startsWith(BASIS) ? r.continue() : r.abort()));
  for (const v of VIEWS) {
    const p = await ctx.newPage();
    const [q, wahl] = PROFILE[PROFIL];
    await p.goto(BASIS + q, { waitUntil: "networkidle", timeout: 120000 });
    await p.evaluate(async (k) => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(k); }, karte({ fein: FEIN }));
    if (wahl) await p.getByText(wahl, { exact: true }).first().click();
    await p.waitForTimeout(4000);
    if (PAIE.test(v)) continue;
    if (v !== "-") { const [vv, tab] = v.split("+"); const ok = await p.evaluate(([v, tab]) => { const e = document.querySelector(`[data-view="${v}"]`) || [...document.querySelectorAll(".mx-tabbar button,.tabbar button,nav button")].find((x) => (x.innerText || "").trim().split("\n")[0].toLowerCase() === v); if (!e) return false; e.click(); return true; }, [vv, tab]); if (!ok) { alle[`${PROFIL}·${v}·${breite}`] = "pas d'entrée"; continue; } await p.waitForTimeout(2500); if (tab) { await p.evaluate((t) => { const b = [...document.querySelectorAll("button,[role=tab]")].find((x) => (x.innerText || "").trim() === t); if (b) b.click(); }, tab); await p.waitForTimeout(3000); } }
    const B = { d1: new Set(), d2: new Set(), d3: new Set(), d4: new Set(), d5: new Set(), d6: new Set(), d7: new Set(), d8: new Set(), d9: new Set() };
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; ; y += 500) { await p.evaluate((y) => scrollTo(0, y), Math.min(y, H)); await p.waitForTimeout(150); const r = await p.evaluate(MESSEN); for (const k in r) for (const x of r[k]) if (k !== "d5" || y >= H - 900) B[k].add(x); if (y >= H) break; }
    await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(300);
    for (const x of (await p.evaluate(MESSEN)).d5) B.d5.add(x);
    alle[`${PROFIL}·${v}·${breite}`] = Object.fromEntries(Object.entries(B).map(([k, s]) => [k, [...s]]));
  }
  await ctx.close();
}
await b.close();
// Règle 18:37Z : aucun texte d'élément dans les JSON (ni paie, ni lieu, ni nom) : chaque « … » est vidé, puis vérifié.
for (const v of Object.values(alle)) if (v && typeof v === "object") for (const d of Object.keys(v)) v[d] = v[d].map((x) => x.replace(/«[^»]*»/g, "«·»").replace(/^[^«:]* : /, d === "d3" ? "pastille : " : "carte « neu » : "));
{ const roh = JSON.stringify(alle); if (/lohn|€|\bEUR\b|Bf\b|\d{5}|[0-9a-f]{8}-[0-9a-f]{4}/i.test(roh)) { console.error("befund : texte interdit dans le JSON, rien n'est écrit"); process.exit(3); } }
if (arg("json")) { fs.mkdirSync(path.dirname(arg("json")), { recursive: true }); } if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(alle, null, 1));
for (const [w, B] of Object.entries(alle)) console.log(w, typeof B === "string" ? B : Object.entries(B).map(([k, l]) => `${k}=${l.length}`).join(" "));
