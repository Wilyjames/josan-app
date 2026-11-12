// @vitest-environment node
// ROUGE VOULU tant qu'un écran fautif existe : la liste des écrans fautifs EST le rendu (fichier JSON, RNF_AUS).
// ============================================================
//  WORTLAUT 403 / 405 (12.11.2026, demande de M2.reste-non-fait, passée par M2.chef-preuves) — banc NAVIGATEUR.
//  L'app GEBAUTE + monde PGlite de toutes les migrations (p057-_welt.mjs), un compte par profil, aucun réseau.
//  Chaque profil, chaque entrée du menu (menu latéral [data-view] ; au téléphone MA : [data-anker^="ma-tab-"]).
//  ① 403 : 375 / 1024 / 1280 px, police 100 % et 160 % (le cran ≥ 150 % de SCHRIFT_STUFEN ; 150 tombe sur 140),
//     posée par le VRAI bouton « Schrift größer » (en-tête ; MA : Profil), cliqué jusqu'au cran :
//     débordement horizontal de la page, texte coupé dans les titres / onglets / têtes de groupe, et au téléphone
//     (375) les cibles < 44 px.
//  ② 405 : sombre par le VRAI bouton (« Hell / Dunkel » de l'en-tête ; MA : Profil › « Dunkel »), 375 et 1280 px :
//     contraste texte / fond < 4,5:1 (3:1 gros texte), fond blanc en dur visible.
//  Limites dites : seuls les écrans d'entrée du menu (pas les onglets intérieurs) ; le fond est la première
//  couleur de fond opaque des ancêtres (une image de fond n'est pas lue) ; les éléments désactivés sont exclus.
//  Profil choisi par le filtre -t (un profil par passage).
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltStarten } from "./p057-_welt.mjs";

const PROFILE = ["mitarbeiter", "einsatzleiter", "teamleiter", "chefin", "lohn", "kraftstoff", "unterkunft", "material", "verwaltung"];
const AUS = process.env.RNF_AUS || path.join(os.tmpdir(), "rnf-403-405");
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
let W;

beforeAll(async () => { W = await weltStarten(); fs.mkdirSync(AUS, { recursive: true }); }, 600000);
afterAll(async () => { if (W) await W.stoppen(); });

/** Mesure dans la page. `modus` : "403" ou "405". */
function messen({ modus, telefon }) {
  const sichtbar = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false;
    if (r.bottom <= 0 || r.right <= 0 || r.left >= innerWidth) return false;
    const s = getComputedStyle(e); if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) <= 0.05) return false;
    // 12.11 (reste-non-fait …9m9z) : un texte réservé au lecteur d'écran (clip rect(0 0 0 0), 1×1 px) n'est pas visible : écarté.
    if ((s.clip && /rect\(0(px)?,? 0(px)?,? 0(px)?,? 0(px)?\)/.test(s.clip)) || s.clipPath === "inset(50%)" || (r.width <= 1 && r.height <= 1)) return false;
    return true; };
  const name = (e) => { let s = e.tagName.toLowerCase(); const a = e.getAttribute("data-anker"); if (a) return s + `[data-anker="${a}"]`;
    if (e.id) return s + "#" + e.id; const c = typeof e.className === "string" ? e.className.trim().split(/\s+/).filter(Boolean).slice(0, 2) : [];
    return s + (c.length ? "." + c.join(".") : ""); };
  const txt = (e) => (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 40);
  const out = {};
  if (modus === "403") {
    // 12.11 (relevé /postfach) : le débordement de la PAGE est celui de html ; body ne compte que s'il défile lui-même.
    // Un contenu plus large que la page mais COUPÉ par body (overflow-x hidden/clip) n'est pas un débordement :
    // il est rangé à part dans « abgeschnitten » (contenu peut-être caché à droite).
    const d = document.documentElement; const bo = getComputedStyle(document.body).overflowX;
    const ueber = Math.max(d.scrollWidth - d.clientWidth, (bo === "auto" || bo === "scroll") ? document.body.scrollWidth - document.body.clientWidth : 0);
    out.ueberlauf = ueber > 1 ? ueber : 0;
    const geschnitten = document.body.scrollWidth - d.clientWidth;
    if (!out.ueberlauf && geschnitten > 1 && (bo === "hidden" || bo === "clip")) out.abgeschnitten = geschnitten;
    // 12.11 (reste-non-fait, /postfach) : contenu coupé → descendants de div.content (hors conteneurs qui défilent ou coupent)
    // dont le bord droit dépasse celui de div.content de plus de 1 px, triés par profondeur.
    if (out.abgeschnitten) {
      const c = document.querySelector("main div.content") || document.querySelector("div.content");
      if (c) {
        const cr = c.getBoundingClientRect().right; const tiefe = (e) => { let t = 0; for (let x = e; x && x !== c; x = x.parentElement) t++; return t; };
        const zu = (e) => { for (let x = e.parentElement; x && x !== c; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if (o !== "visible") return true; } return false; };
        out.abgeschnittenWer = { content: name(c), contentBreite: Math.round(c.getBoundingClientRect().width), contentRight: Math.round(cr),
          elemente: [...c.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > cr + 1 && !zu(e)).sort((x, y) => tiefe(x) - tiefe(y)).slice(0, 25)
            .map((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); const eltern = []; for (let x = e.parentElement, j = 0; x && j < 3; x = x.parentElement, j++) eltern.push(name(x));
              return { el: name(e), tiefe: tiefe(e), breite: Math.round(r.width), right: Math.round(r.right), minWidth: cs.minWidth, width: cs.width, flexBasis: cs.flexBasis, marginRight: cs.marginRight, eltern }; }) };
      }
      // 12.11 : si rien dans div.content ne dépasse, la largeur vient d'ailleurs : tout élément de body dont right > clientWidth + 1
      // (enfermé ou non), trié par profondeur, et la chaîne body → div.content avec marges, paddings, largeurs.
      const cw0 = document.documentElement.clientWidth; const tiefeB = (e) => { let t = 0; for (let x = e; x && x !== document.body; x = x.parentElement) t++; return t; };
      out.abgeschnittenBody = [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > cw0 + 1 || (e.scrollWidth > e.clientWidth + 1 && e.getBoundingClientRect().right >= cw0 - 1))
        .sort((x, y) => tiefeB(x) - tiefeB(y)).slice(0, 15).map((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
          return { el: name(e), tiefe: tiefeB(e), left: Math.round(r.left), right: Math.round(r.right), breite: Math.round(r.width), scrollWidth: e.scrollWidth, clientWidth: e.clientWidth, position: cs.position, overflowX: cs.overflowX, marginRight: cs.marginRight, paddingRight: cs.paddingRight, transform: cs.transform === "none" ? undefined : cs.transform }; });
      // chaîne de chaque élément de div.content qui dépasse (même enfermé) jusqu'à div.content : qui l'enferme, et avec quelle largeur
      if (c) { const vus = new Set(); out.abgeschnittenInnen = [...c.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > cw0 + 1 && ![...e.children].some((k) => k.getBoundingClientRect().right > cw0 + 1)).slice(0, 4)
        .map((e) => { const k = []; for (let x = e; x && x !== c.parentElement; x = x.parentElement) { if (vus.has(x) && x !== c) { k.push(name(x) + " …"); break; } vus.add(x); const r = x.getBoundingClientRect(); const cs = getComputedStyle(x);
          k.push({ el: name(x), left: Math.round(r.left), right: Math.round(r.right), breite: Math.round(r.width), scrollWidth: x.scrollWidth, clientWidth: x.clientWidth, overflowX: cs.overflowX, position: cs.position, width: cs.width, minWidth: cs.minWidth, maxWidth: cs.maxWidth, marginRight: cs.marginRight, paddingLeft: cs.paddingLeft, paddingRight: cs.paddingRight }); } return k; }); }
      // 12.11 (reste-non-fait) : zone div[data-anker="postfach"] — (1) enfants directs + pseudo, (2) descendants qui débordent
      // en overflow-x visible, (3) rectangles de TEXTE (Range) dont right dépasse le bord droit de la zone.
      const Z = document.querySelector('[data-anker="postfach"]');
      if (Z) { const zr = Z.getBoundingClientRect().right; const ps = (e, w) => { const q = getComputedStyle(e, w); return q.content === "none" || q.content === "normal" ? null : { content: q.content.slice(0, 20), width: q.width, left: q.left, right: q.right, position: q.position, whiteSpace: q.whiteSpace }; };
        out.zone = { el: name(Z), right: Math.round(zr), scrollWidth: Z.scrollWidth, clientWidth: Z.clientWidth,
          kinder: [...Z.children].map((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { el: name(e), left: Math.round(r.left), right: Math.round(r.right), breite: Math.round(r.width), scrollWidth: e.scrollWidth, clientWidth: e.clientWidth, whiteSpace: cs.whiteSpace, overflowX: cs.overflowX, before: ps(e, "::before"), after: ps(e, "::after") }; }),
          sichtbarUeber: [...Z.querySelectorAll("*")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === "visible").slice(0, 20)
            .map((e) => { const r = e.getBoundingClientRect(); return { el: name(e), right: Math.round(r.right), scrollWidth: e.scrollWidth, clientWidth: e.clientWidth, whiteSpace: getComputedStyle(e).whiteSpace, display: getComputedStyle(e).display, text: txt(e) }; }),
          textRechts: [] };
        const tw = document.createTreeWalker(Z, NodeFilter.SHOW_TEXT); const rg = document.createRange();
        for (let n = tw.nextNode(); n && out.zone.textRechts.length < 20; n = tw.nextNode()) { if (!n.textContent.trim()) continue; rg.selectNodeContents(n); const r = rg.getBoundingClientRect();
          if (r.right > zr) { const pe = n.parentElement; let zu = null; for (let x = pe; x && x !== Z; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if (o !== "visible") { zu = name(x) + " " + o; break; } }
            out.zone.textRechts.push({ parent: name(pe), right: Math.round(r.right), left: Math.round(r.left), text: n.textContent.replace(/\s+/g, " ").trim().slice(0, 30), whiteSpace: getComputedStyle(pe).whiteSpace, enfermeDans: zu }); } }
      }
      if (c) { out.abgeschnittenKette = []; for (let x = c; x; x = x.parentElement) { const r = x.getBoundingClientRect(); const cs = getComputedStyle(x);
        out.abgeschnittenKette.push({ el: name(x), left: Math.round(r.left), right: Math.round(r.right), breite: Math.round(r.width), scrollWidth: x.scrollWidth, marginLeft: cs.marginLeft, marginRight: cs.marginRight, paddingRight: cs.paddingRight, width: cs.width, minWidth: cs.minWidth, overflowX: cs.overflowX }); } }
    }
    // 12.11 (reste-non-fait …9m9z) : quand la page déborde, nommer l'élément le PLUS PROFOND qui dépasse à droite
    // (right > clientWidth + 1, aucun enfant qui dépasse aussi), avec sa largeur, son right et ses 3 parents.
    if (out.ueberlauf) {
      const cw = d.clientWidth; const depasse = (e) => e.getBoundingClientRect().right > cw + 1;
      // 12.11 (reste-non-fait « /postfach +31 px ») : un élément dans un conteneur qui défile ou coupe (overflow-x
      // auto/scroll/hidden/clip) ne pousse pas la page : écarté. Tri par bord droit le plus proche de clientWidth + débordement.
      const enferme = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") return true; } return false; };
      const ziel = cw + out.ueberlauf;
      const fautifs = [...document.querySelectorAll("body *")].filter((e) => depasse(e) && !enferme(e) && ![...e.children].some((c) => depasse(c) && !enferme(c)))
        .sort((x, y) => Math.abs(x.getBoundingClientRect().right - ziel) - Math.abs(y.getBoundingClientRect().right - ziel)).slice(0, 5);
      // diagnostic : d'où vient la largeur (html ou body), et tous les éléments non enfermés qui dépassent, du plus à droite
      out.ueberlaufDiag = { htmlScrollWidth: d.scrollWidth, bodyScrollWidth: document.body.scrollWidth, clientWidth: cw, htmlOverflowX: getComputedStyle(d).overflowX, bodyOverflowX: getComputedStyle(document.body).overflowX,
        bodyRight: Math.round(document.body.getBoundingClientRect().right),
        alleNichtEingeschlossen: [...document.querySelectorAll("body *")].filter((e) => depasse(e) && !enferme(e)).map((e) => [name(e), Math.round(e.getBoundingClientRect().right), Math.round(e.getBoundingClientRect().width), getComputedStyle(e).position]).sort((x, y) => y[1] - x[1]).slice(0, 8),
        scrollerBreiter: [...document.querySelectorAll("body *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && !enferme(e)).map((e) => [name(e), e.scrollWidth, e.clientWidth, getComputedStyle(e).overflowX]).slice(0, 8) };
      out.ueberlaufWer = fautifs.map((e, i) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); const eltern = [];
        for (let x = e.parentElement, j = 0; x && j < (i < 3 ? 4 : 3); x = x.parentElement, j++) eltern.push(name(x) + (i < 3 ? " " + Math.round(x.getBoundingClientRect().width) + "px" : ""));
        return { el: name(e), breite: Math.round(r.width), right: Math.round(r.right), ...(i < 3 ? { minWidth: cs.minWidth, width: cs.width, flexBasis: cs.flexBasis } : {}), eltern }; });
    }
    out.gekappt = [];
    for (const e of document.querySelectorAll("h1,h2,h3,h4,[role=tab],.tab,.tabs button,.side-grp-h,.kopf-titel,th")) {
      if (!sichtbar(e)) continue; const s = getComputedStyle(e);
      if (e.scrollWidth > e.clientWidth + 1 && (s.overflowX !== "visible" || s.textOverflow === "ellipsis" || s.whiteSpace === "nowrap"))
        out.gekappt.push(name(e) + " «" + txt(e) + "»");
    }
    if (telefon) {
      out.klein = [];
      for (const e of document.querySelectorAll("button,a[href],[role=button],[role=tab],input[type=checkbox],input[type=radio],select")) {
        if (!sichtbar(e) || e.disabled) continue;
        // une case / un bouton radio : la zone de toucher est le <label> qui l'entoure, s'il existe (demande reste-non-fait 10:27Z)
        const zone = (e.type === "checkbox" || e.type === "radio") && e.closest("label") ? e.closest("label") : e; const r = zone.getBoundingClientRect();
        // 12.11 (…ma3) : une zone ::after/::before en position absolue (ex. maB3/ma-b3.css:15-17) agrandit la cible.
        let zw = r.width, zh = r.height;
        for (const ps of ["::after", "::before"]) { const q = getComputedStyle(zone, ps); if (q.content && q.content !== "none" && q.position === "absolute") { const w = parseFloat(q.width), h = parseFloat(q.height); if (w > zw) zw = w; if (h > zh) zh = h; } }
        if (zh < 44 || zw < 44) out.klein.push(name(e) + " " + Math.round(r.width) + "×" + Math.round(r.height) + " «" + txt(e) + "»");
      }
    }
  } else {
    // 12.11 (reste-non-fait …ma3) : Chromium rend color-mix() en « color(srgb r g b / a) » (0..1) — lu aussi ; une autre fonction = INCONNUE.
    const rgba = (s) => { s = s || ""; let m = /rgba?\(([^)]+)\)/.exec(s); if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
      m = /color\(srgb ([^)]+)\)/.exec(s); if (m) { const p = m[1].split(/[ /]+/).filter(Boolean).map(Number); return [p[0] * 255, p[1] * 255, p[2] * 255, p.length > 3 ? p[3] : 1]; }
      return s === "transparent" ? [0, 0, 0, 0] : s ? "inconnu" : null; };
    const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    // une image / un dégradé de fond, ou une couleur de fond illisible, sur le chemin du fond : « fond non mesuré » (rendu null).
    const fond = (e) => { const schichten = []; for (let x = e; x; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.backgroundImage && cs.backgroundImage !== "none") return null; const c = rgba(cs.backgroundColor); if (c === "inconnu") return null; if (c && c[3] > 0) { schichten.push(c); if (c[3] >= 0.99) break; } }
      let f = [255, 255, 255]; for (const c of schichten.reverse()) f = [0, 1, 2].map((i) => c[i] * c[3] + f[i] * (1 - c[3])); return f; };
    out.kontrast = []; out.weiss = []; out.fondNonMesure = [];
    const gesehen = new Set();
    for (const e of document.querySelectorAll("body *")) {
      if (!sichtbar(e)) continue;
      const s = getComputedStyle(e);
      const bg = rgba(s.backgroundColor);
      if (bg && bg[3] >= 0.99 && bg[0] === 255 && bg[1] === 255 && bg[2] === 255) { const r = e.getBoundingClientRect(); if (r.width * r.height >= 16) { const eltern = []; for (let x = e.parentElement, i = 0; x && i < 3; x = x.parentElement, i++) eltern.push(name(x) + " bg=" + getComputedStyle(x).backgroundColor);
        out.weiss.push(name(e) + " «" + txt(e).slice(0, 25) + "» bg=" + s.backgroundColor + " | " + eltern.join(" < ")); } }
      const eigen = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
      if (!eigen || e.closest("[disabled],[aria-disabled=true]")) continue;
      const fg = rgba(s.color); if (!fg) continue;
      const b = fond(e); if (!b || fg === "inconnu") { const n = name(e); if (!gesehen.has("?" + n)) { gesehen.add("?" + n); out.fondNonMesure.push(n + " «" + txt(e).slice(0, 25) + "»"); } continue; }
      const f = [0, 1, 2].map((i) => fg[i] * fg[3] + b[i] * (1 - fg[3]));
      const l1 = lum(f), l2 = lum(b); const k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      const px = parseFloat(s.fontSize); const gross = px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700);
      if (k < (gross ? 3 : 4.5)) { const n = name(e) + " " + k.toFixed(2) + ":1"; if (!gesehen.has(n)) { gesehen.add(n); out.kontrast.push(n + " «" + txt(e).slice(0, 25) + "»"); } }
    }
  }
  return out;
}

async function eintraege(page, drole) {
  if (drole === "mitarbeiter") return page.evaluate(() => [...new Set([...document.querySelectorAll('[data-anker^="ma-tab-"]')].map((e) => e.getAttribute("data-anker")).filter((a) => !/-badge$/.test(a)))]);
  const views = new Set();
  const koepfe = await page.evaluate(() => [...document.querySelectorAll('.side-nav [data-anker^="menue-gruppe-kopf-"]')].map((e) => e.getAttribute("data-anker")));
  for (const k of [null, ...koepfe]) {
    if (k) { await page.evaluate((k) => { const e = document.querySelector(`[data-anker="${k}"]`); const g = e && e.closest(".side-grp"); if (e && g && !g.classList.contains("gopen")) e.click(); }, k); await warten(250); }
    for (const v of await page.evaluate(() => [...document.querySelectorAll(".side-nav [data-view]")].map((e) => e.getAttribute("data-view")))) views.add(v);
  }
  return [...views];
}

async function oeffnen(page, drole, eintrag) {
  if (drole === "mitarbeiter") { await page.evaluate((a) => { const e = document.querySelector(`[data-anker="${a}"]`); if (e) e.click(); }, eintrag); }
  else await page.evaluate((p) => { history.pushState({ josanOrt: p }, "", p); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); }, "/" + eintrag);
  await warten(1800);
}

/** MA : le Profil s'ouvre par le menu de l'avatar (au téléphone, la barre du bas n'a pas d'onglet « Profil » ;
 *  au bureau, `ma-tab-profil` ouvre ce même menu — modules/tutorial/hostGesten.js#profilZeile, mesuré le 11.11). */
async function maProfilOeffnen(page) {
  await page.evaluate(() => { const m = document.querySelector('[data-anker="ma-kopf-menu"]') || document.querySelector('[data-anker="ma-tab-profil"]'); if (m) m.click(); }); await warten(700);
  await page.evaluate(() => { const r = document.querySelector('[data-anker="ma-kopf-gesten"] [data-anker="ma-avatar"]'); if (r) r.click(); }); await warten(300);
}

async function dunkelSchalten(page, drole) {
  if (drole === "mitarbeiter") {
    await page.setViewportSize({ width: 375, height: 812 }); await warten(800);   // la boucle 403 finit à 1280 : l'onglet Profil est celui du téléphone
    await maProfilOeffnen(page); await warten(1500);
    await page.evaluate(() => { const b = [...document.querySelectorAll(".mx-seg button")].find((x) => x.innerText.trim() === "Dunkel") || [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Dunkel"); if (b) { b.scrollIntoView(); b.click(); } });
  } else await page.evaluate(() => { const b = document.querySelector('button[title="Hell / Dunkel"]'); if (b) b.click(); });
  await warten(800);
  return page.evaluate(() => document.documentElement.dataset.theme);
}

async function hellSchalten(page, drole) {
  if (drole === "mitarbeiter") {
    await page.setViewportSize({ width: 375, height: 812 }); await warten(800);   // la boucle 403 finit à 1280 : l'onglet Profil est celui du téléphone
    await maProfilOeffnen(page); await warten(1500);
    await page.evaluate(() => { const b = [...document.querySelectorAll(".mx-seg button")].find((x) => x.innerText.trim() === "Hell") || [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Hell"); if (b) { b.scrollIntoView(); b.click(); } });
  } else await page.evaluate(() => { if (document.documentElement.dataset.theme === "dark") { const b = document.querySelector('button[title="Hell / Dunkel"]'); if (b) b.click(); } });
  await warten(800);
  return page.evaluate(() => document.documentElement.dataset.theme);
}

/** Police par le VRAI bouton « Schrift größer » (en-tête ; MA : Profil), jusqu'au cran ≥ `ziel`. */
async function schriftGroesser(page, drole, ziel) {
  for (let n = 0; n < 8; n++) {
    const fs = Number(await page.evaluate(() => document.documentElement.dataset.fsProzent || 100));
    if (fs >= ziel) return fs;
    if (drole === "mitarbeiter") { await page.setViewportSize({ width: 375, height: 812 }); await warten(500); await maProfilOeffnen(page); await warten(1200); }
    await page.evaluate(() => { const b = [...document.querySelectorAll('button[aria-label="Schrift größer"]')].find((x) => !x.disabled); if (b) b.click(); });
    await warten(700);
  }
  return Number(await page.evaluate(() => document.documentElement.dataset.fsProzent || 100));
}

/** 12.11 (demande M2.reste-non-fait …touch) : la règle de la maison est TACTILE jusqu'à 1180 px — les planchers de 44 px
 *  vivent sous (pointer:coarse). Un 2e contexte { hasTouch, isMobile } mesure 375 et 1024 px, police 100 et 160 % :
 *  débordement, texte coupé, cibles < 44 px (à 1024 aussi). Le sombre et 1280 (souris) ne changent pas. RNF_NUR=tactile. */
async function tactile(drole) {
  const page = await W.anmelden(drole, { width: 375, height: 812 }, { hasTouch: true, isMobile: true });
  await warten(3000);
  expect(await page.evaluate(() => matchMedia("(pointer:coarse)").matches), "témoin : pointeur tactile").toBe(true);
  const liste = (await eintraege(page, drole)).filter((e) => !process.env.RNF_EINTRAG || e === process.env.RNF_EINTRAG);   // RNF_EINTRAG : une seule entrée
  expect(liste.length, "témoin : le menu a des entrées").toBeGreaterThan(0);
  const fautes = [];
  const lauf = async (breite, schrift) => {
    await page.setViewportSize({ width: breite, height: breite < 600 ? 812 : 800 }); await warten(600);
    for (const e of liste) {
      await oeffnen(page, drole, e);
      const m = await page.evaluate(messen, { modus: "403", telefon: true }).catch((x) => ({ fehler: String(x).slice(0, 120) }));
      if (m.fehler || m.ueberlauf || (m.gekappt && m.gekappt.length) || (m.klein && m.klein.length))
        fautes.push({ profil: drole, eintrag: e, pfad: await page.evaluate(() => location.pathname), modus: "403-tactile", breite, schrift, ...m });
    }
  };
  for (const b of [375, 1024]) await lauf(b, 100);
  expect(await schriftGroesser(page, drole, 150), "témoin : le vrai bouton « Schrift größer » pose 160 %").toBe(160);
  for (const b of [375, 1024]) await lauf(b, 160);
  fs.writeFileSync(path.join(AUS, `rnf-tactile-${drole}.json`), JSON.stringify({ profil: drole, kontext: "hasTouch+isMobile", eintraege: liste, fautes }, null, 1));
  const z = (f) => fautes.filter(f).length;
  console.log(`RNF-TACTILE ${drole} : ${liste.length} entrées | débordement ${z((f) => f.ueberlauf)} · coupé ${z((f) => f.gekappt && f.gekappt.length)} · <44px ${z((f) => f.klein && f.klein.length)} | erreurs ${z((f) => f.fehler)}`);
  expect(W.fremd, "aucune requête hors de la machine").toEqual([]);
  expect(fautes.map((f) => `${f.modus} ${f.breite}px ${f.schrift}% ${f.eintrag}`), "écrans fautifs (tactile)").toEqual([]);
}

/** 12.11 (reste-non-fait, après la correction html/body) : débordement 403 SEUL, souris (375/1024/1280) ou tactile
 *  (375/1024), police 100 et 160 %. Compte « ueberlauf » ; « abgeschnitten » est rangé à part. RNF_NUR=ueberlauf | ueberlauf-tactile. */
async function nurUeberlauf(drole, touch) {
  const tel = { width: 375, height: 812 };
  const page = await W.anmelden(drole, touch ? tel : (drole === "mitarbeiter" ? tel : { width: 1280, height: 800 }), touch ? { hasTouch: true, isMobile: true } : {});
  await warten(3000);
  if (touch) expect(await page.evaluate(() => matchMedia("(pointer:coarse)").matches), "témoin : pointeur tactile").toBe(true);
  const wahl = process.env.RNF_EINTRAG ? process.env.RNF_EINTRAG.split(",") : null;   // 12.11 : liste séparée par des virgules
  const liste = (await eintraege(page, drole)).filter((e) => !wahl || wahl.includes(e));
  expect(liste.length, "témoin : le menu a des entrées").toBeGreaterThan(0);
  const fautes = []; const coupes = []; const zeilen = []; const breiten = touch ? [375, 1024] : [375, 1024, 1280];
  // 12.11 (reste-non-fait, souris-160) : largeurs par cran, au choix (RNF_BREITEN100 / RNF_BREITEN160, ex. "1440" ou "1024,1280")
  const breitenVon = (cran) => (process.env["RNF_BREITEN" + cran] ? process.env["RNF_BREITEN" + cran].split(",").map(Number) : breiten);
  const lauf = async (breite, schrift) => {
    await page.setViewportSize({ width: breite, height: breite < 600 ? 812 : 800 }); await warten(600);
    for (const e of liste) {
      await oeffnen(page, drole, e);
      const m = await page.evaluate(messen, { modus: "403", telefon: false }).catch((x) => ({ fehler: String(x).slice(0, 120) }));
      const pfad = await page.evaluate(() => location.pathname);
      if (m.fehler || m.ueberlauf) fautes.push({ profil: drole, eintrag: e, pfad, breite, schrift, fehler: m.fehler, ueberlauf: m.ueberlauf, ueberlaufWer: m.ueberlaufWer, ueberlaufDiag: m.ueberlaufDiag });
      const seg2 = await page.evaluate(() => [...document.querySelectorAll(".plan-toolbar>.seg2")].map((e) => { const r = e.getBoundingClientRect();
        return { hoehe: Math.round(r.height), breite: Math.round(r.width), right: Math.round(r.right), zeilen: new Set([...e.children].map((k) => Math.round(k.getBoundingClientRect().top))).size, flexWrap: getComputedStyle(e).flexWrap }; }));
      zeilen.push({ eintrag: e, pfad, breite, schrift, ueberlauf: m.ueberlauf || 0, abgeschnitten: m.abgeschnitten || 0, seg2 });
      if (m.abgeschnitten) coupes.push({ profil: drole, eintrag: e, pfad, breite, schrift, abgeschnitten: m.abgeschnitten, abgeschnittenWer: m.abgeschnittenWer, abgeschnittenBody: m.abgeschnittenBody, abgeschnittenKette: m.abgeschnittenKette, abgeschnittenInnen: m.abgeschnittenInnen, zone: m.zone });
    }
  };
  for (const b of breitenVon(100)) await lauf(b, 100);
  expect(await schriftGroesser(page, drole, 150), "témoin : le vrai bouton « Schrift größer » pose 160 %").toBe(160);
  for (const b of breitenVon(160)) await lauf(b, 160);
  const art = touch ? "tactile" : "souris";
  fs.writeFileSync(path.join(AUS, `rnf-ueberlauf-${art}-${drole}.json`), JSON.stringify({ profil: drole, kontext: touch ? "hasTouch+isMobile" : "souris", eintraege: liste, fautes, abgeschnitten: coupes, zeilen }, null, 1));
  for (const z of zeilen) console.log(`RNF-ZEILE ${drole} ${z.pfad} ${z.breite}/${z.schrift} ueberlauf ${z.ueberlauf} coupé ${z.abgeschnitten} seg2 ${JSON.stringify(z.seg2)}`);
  console.log(`RNF-UEBERLAUF ${art} ${drole} : ${liste.length} entrées | débordement ${fautes.filter((f) => f.ueberlauf).length} · coupé par body ${coupes.length} | erreurs ${fautes.filter((f) => f.fehler).length}`);
  expect(W.fremd, "aucune requête hors de la machine").toEqual([]);
  expect(fautes.map((f) => `${art} ${f.breite}px ${f.schrift}% ${f.eintrag}`), "écrans qui débordent").toEqual([]);
}

/** 12.11 (reste-non-fait, après …ma3) : 405 SEUL, sombre par le vrai bouton, 375 et 1280 px, avec la lecture
 *  color(srgb …), le « fond non mesuré » et le blanc en dur avec sa chaîne de fond. RNF_NUR=405 ; JSON rnf-405-<profil>. */
async function nurDunkel(drole) {
  const page = await W.anmelden(drole, drole === "mitarbeiter" ? { width: 375, height: 812 } : { width: 1280, height: 800 });
  await warten(3000);
  const liste = await eintraege(page, drole);
  expect(liste.length, "témoin : le menu a des entrées").toBeGreaterThan(0);
  expect(await dunkelSchalten(page, drole), "témoin : le vrai bouton allume le sombre").toBe("dark");
  const fautes = [];
  for (const breite of [375, 1280]) {
    await page.setViewportSize({ width: breite, height: breite < 600 ? 812 : 800 }); await warten(600);
    for (const e of liste) {
      await oeffnen(page, drole, e);
      const m = await page.evaluate(messen, { modus: "405", telefon: breite < 600 }).catch((x) => ({ fehler: String(x).slice(0, 120) }));
      if (m.fehler || (m.kontrast && m.kontrast.length) || (m.weiss && m.weiss.length) || (m.fondNonMesure && m.fondNonMesure.length))
        fautes.push({ profil: drole, eintrag: e, pfad: await page.evaluate(() => location.pathname), modus: "405", breite, schrift: 100, ...m });
    }
  }
  fs.writeFileSync(path.join(AUS, `rnf-405-${drole}.json`), JSON.stringify({ profil: drole, eintraege: liste, fautes }, null, 1));
  const z = (f) => fautes.filter(f).length;
  console.log(`RNF-405 ${drole} : ${liste.length} entrées | contraste ${z((f) => f.kontrast && f.kontrast.length)} · blanc ${z((f) => f.weiss && f.weiss.length)} · fond non mesuré ${z((f) => f.fondNonMesure && f.fondNonMesure.length)} | erreurs ${z((f) => f.fehler)}`);
  expect(W.fremd, "aucune requête hors de la machine").toEqual([]);
  expect(fautes.filter((f) => f.fehler || (f.kontrast && f.kontrast.length) || (f.weiss && f.weiss.length)).map((f) => `405 ${f.breite}px ${f.eintrag}`), "écrans fautifs (405)").toEqual([]);
}

describe("Wortlaut 403 / 405 · chaque profil, chaque entrée du menu", () => {
  for (const drole of PROFILE) {
    it(`profil ${drole}`, async () => {
      const tel = { width: 375, height: 812 };
      if (process.env.RNF_NUR === "tactile") return tactile(drole);
      if (process.env.RNF_NUR === "405") return nurDunkel(drole);
      if (process.env.RNF_NUR === "ueberlauf") return nurUeberlauf(drole, false);
      if (process.env.RNF_NUR === "ueberlauf-tactile") return nurUeberlauf(drole, true);
      const page = await W.anmelden(drole, drole === "mitarbeiter" ? tel : { width: 1280, height: 800 });
      await warten(3000);
      const liste = await eintraege(page, drole);
      expect(liste.length, "témoin : le menu a des entrées").toBeGreaterThan(0);
      const fautes = [];
      const lauf = async (modus, breite, schrift) => {
        await page.setViewportSize({ width: breite, height: breite < 600 ? 812 : 800 }); await warten(600);
        for (const e of liste) {
          await oeffnen(page, drole, e);
          const m = await page.evaluate(messen, { modus, telefon: breite < 600 }).catch((x) => ({ fehler: String(x).slice(0, 120) }));
          const hat = m.fehler || m.ueberlauf || (m.gekappt && m.gekappt.length) || (m.klein && m.klein.length) || (m.kontrast && m.kontrast.length) || (m.weiss && m.weiss.length);
          if (hat) fautes.push({ profil: drole, eintrag: e, pfad: await page.evaluate(() => location.pathname), modus, breite, schrift, ...m });
        }
      };
      for (const b of [375, 1024, 1280]) await lauf("403", b, 100);
      const th = await dunkelSchalten(page, drole);
      expect(th, "témoin : le vrai bouton allume le sombre").toBe("dark");
      for (const b of [375, 1280]) await lauf("405", b, 100);
      expect(await hellSchalten(page, drole), "témoin : retour au clair").toBe("light");
      expect(await schriftGroesser(page, drole, 150), "témoin : le vrai bouton « Schrift größer » pose 160 %").toBe(160);
      for (const b of [375, 1024, 1280]) await lauf("403", b, 160);
      fs.writeFileSync(path.join(AUS, `rnf-${drole}.json`), JSON.stringify({ profil: drole, eintraege: liste, fautes }, null, 1));
      const z = (f) => fautes.filter(f).length;
      console.log(`RNF ${drole} : ${liste.length} entrées | 403 débordement ${z((f) => f.ueberlauf)} · coupé ${z((f) => f.gekappt && f.gekappt.length)} · <44px ${z((f) => f.klein && f.klein.length)} | 405 contraste ${z((f) => f.kontrast && f.kontrast.length)} · blanc ${z((f) => f.weiss && f.weiss.length)} | erreurs ${z((f) => f.fehler)}`);
      expect(W.fremd, "aucune requête hors de la machine").toEqual([]);
      expect(fautes.map((f) => `${f.modus} ${f.breite}px ${f.schrift}% ${f.eintrag}`), "écrans fautifs").toEqual([]);
    }, 3600000);
  }
});
