// ============================================================
//  C2-MAQUETTE (lot 29, 19.12.2026) — l'outil commun des bancs « écran C2 contre la maquette »
//  (docs/v2-1216/MAQUETTE.md, docs/v2-1216/maquette/index.html). Les VRAIS composants, assemblés (rolldown) et posés
//  dans Chromium, clé AN sur la copie, 390 (téléphone) et 1440 (bureau), clair et sombre. Ce que la maquette exige et que
//  l'outil mesure dans la page :
//   - pas de <select>, pas d'input date/heure ; aucune longueur en px dans les styles en ligne (sauf 1px) ;
//   - pas de défilement en largeur ; cibles tactiles ≥ 2.25rem au téléphone ;
//   - contraste du texte ≥ 4.5:1 (3:1 au-delà de 18,66 CSS-px gras / 24 CSS-px), couleurs résolues par un canvas ;
//   - chaque bouton a un nom accessible ; chaque groupe de boutons a un aria-label ; « h » jamais en unité d'heure ;
//   - aucune requête réseau, aucune erreur de page.
//  Données INVENTÉES (copie). Aucun nom réel, aucun montant de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

export const BREITEN = [390, 1440];
export const WURZEL = process.cwd();
export const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";

/** Ouvre Chromium et assemble la scène `buehne` (module source, imports « src/… »). */
export async function vorbereiten(buehne) {
  const c = await chromiumOeffnen();
  if (!c.browser) return { grund: c.grund };
  return { browser: c.browser, skript: await buendeln(buehne) };
}

export async function seite(b, { breite, dunkel }) {
  const ctx = await b.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html lang="de" data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: b.skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}

/** L'audit « maquette » d'une zone (sélecteur) de la page. Rend la liste des écarts (vide = conforme). */
export async function pruefen(page, wurzel, { breite }) {
  return page.evaluate(({ wurzel, telefon }) => {
    const z = document.querySelector(wurzel);
    if (!z) return [`zone absente : ${wurzel}`];
    const e = [];
    const cv = document.createElement("canvas"); cv.width = cv.height = 1;
    const cx = cv.getContext("2d", { willReadFrequently: true });
    const rgba = (s) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#010203"; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const misch = (o, u) => [0, 1, 2].map((i) => o[i] * o[3] + u[i] * (1 - o[3]));
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const grund = (el) => { const st = []; for (let n = el; n; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage && s.backgroundImage !== "none") { const m = s.backgroundImage.match(/(rgba?\([^)]*\)|color\([^)]*\)|oklab\([^)]*\)|oklch\([^)]*\)|#[0-9a-f]{3,8})/i); if (m) st.push(rgba(m[1])); } const c = rgba(s.backgroundColor); if (c[3] > 0) st.push(c); if (c[3] >= 1) break; }
      let b = [255, 255, 255]; for (let i = st.length - 1; i >= 0; i--) b = misch(st[i], b); return b; };
    const sichtbar = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
    const name = (el) => `${el.tagName.toLowerCase()}${el.dataset && Object.keys(el.dataset).length ? "[" + Object.keys(el.dataset)[0] + "]" : ""} « ${(el.textContent || "").trim().slice(0, 40)} »`;
    if (z.querySelector("select")) e.push("<select> présent");
    if (z.querySelector('input[type=date],input[type=time],input[type="datetime-local"]')) e.push("input date/heure présent");
    for (const el of z.querySelectorAll("[style]")) { const m = el.getAttribute("style").match(/(\d*\.?\d+)px/g) || []; for (const x of m) if (x !== "1px") e.push(`px en ligne (${x}) : ${name(el)}`); }
    if (document.documentElement.scrollWidth > window.innerWidth) e.push(`défilement en largeur : ${document.documentElement.scrollWidth} > ${window.innerWidth}`);
    const text = z.innerText;
    const h = text.match(/\b\d+(?:,\d+)?\s?h\b/g); if (h) e.push(`unité « h » : ${h.join(", ")}`);
    const iso = text.match(/\b\d{4}-\d\d-\d\d\b/g); if (iso) e.push(`date AAAA-MM-JJ à l'écran (maquette : TT.MM.JJJJ) : ${iso.slice(0, 3).join(", ")}`);
    if (/(^|[^\d,.])0(?:,0+)?\s?€/.test(text)) e.push("0 € affiché au lieu de « nicht gemessen »");
    for (const b of z.querySelectorAll("button,summary,[role=button]")) {
      if (!sichtbar(b)) continue;
      const nm = (b.getAttribute("aria-label") || b.innerText || "").trim();
      if (!nm) e.push(`bouton sans nom : ${b.outerHTML.slice(0, 80)}`);
      if (telefon && b.getBoundingClientRect().height < 36 - 0.5 && !b.classList.contains("v2e-vd")) e.push(`cible tactile < 2.25rem (${Math.round(b.getBoundingClientRect().height)}) : ${name(b)}`);
    }
    for (const g of z.querySelectorAll("[role=group]")) if (!g.getAttribute("aria-label") && !g.getAttribute("aria-labelledby")) e.push(`groupe sans aria-label : ${name(g)}`);
    const pruef = new Set();
    const tw = document.createTreeWalker(z, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
    for (let n = tw.nextNode(); n; n = tw.nextNode()) { const el = n.parentElement; if (!el || pruef.has(el) || !sichtbar(el) || el.closest("[aria-hidden=true]")) continue; pruef.add(el);
      const s = getComputedStyle(el); const vg = rgba(s.color); const hg = grund(el); const fg = misch([vg[0], vg[1], vg[2], vg[3] * parseFloat(s.opacity || "1")], hg);
      let op = 1; for (let p = el; p && p !== document.body; p = p.parentElement) op *= parseFloat(getComputedStyle(p).opacity || "1");
      if (op < 1 && el.closest(":disabled,[disabled]")) continue;   // bouton inactif : WCAG 1.4.3 l'exempte
      const L1 = lum(fg), L2 = lum(hg); const k = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      const px = parseFloat(s.fontSize); const gross = px >= 24 || (px >= 18.66 && parseInt(s.fontWeight, 10) >= 700);
      if (k < (gross ? 3 : 4.5)) e.push(`contraste ${k.toFixed(2)}:1 : ${name(el)}`);
    }
    return e;
  }, { wurzel, telefon: breite < 600 });
}

/** Tabulation depuis juste avant la zone : chaque bouton visible reçoit le focus, avec un anneau visible. */
export async function tastatur(page, wurzel) {
  const n = await page.evaluate((w) => [...document.querySelector(w).querySelectorAll("button:not(:disabled),summary,a[href]")].filter((b) => b.getBoundingClientRect().width > 0).length, wurzel);
  await page.evaluate((w) => { const a = document.createElement("button"); a.id = "__start"; a.textContent = "start"; document.querySelector(w).before(a); a.focus(); }, wurzel);
  const fehlt = []; const erreicht = new Set();
  for (let i = 0; i < n + 5; i++) {
    await page.keyboard.press("Tab");
    const r = await page.evaluate((w) => { const a = document.activeElement; if (!a || !document.querySelector(w).contains(a)) return null; const s = getComputedStyle(a); const id = [...document.querySelector(w).querySelectorAll("*")].indexOf(a);
      return { id, ring: (parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== "none") || s.boxShadow !== "none", t: (a.innerText || "").trim().slice(0, 30) }; }, wurzel);
    if (!r) continue;
    erreicht.add(r.id);
    if (!r.ring) fehlt.push(`focus sans anneau : « ${r.t} »`);
  }
  await page.evaluate(() => document.getElementById("__start").remove());
  if (erreicht.size < n) fehlt.push(`clavier : ${erreicht.size} éléments atteints sur ${n}`);
  return fehlt;
}

/** Les fichiers source d'un écran : pas de <select>, pas de px sauf 1px, « Std. » jamais « h ». */
export function quellePruefen(dateien) {
  const e = [];
  for (const d of dateien) {
    const q = lies(d).split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    if (/<select\b/.test(q)) e.push(`${d} : <select>`);
    for (const m of q.match(/\b\d*\.?\d+px\b/g) || []) if (m !== "1px") e.push(`${d} : ${m}`);
    // un identifiant interne (`key: "24h"`) n'est pas affiché : seul un texte visible compte (retiré avant le test, sans lookbehind)
    if (/["'`]\s*\d+\s?h\b|\$\{[^}]+\}\s?h\b/.test(q.replace(/\bkey:\s*(["'`])[^"'`\n]*\1/g, "key:_"))) e.push(`${d} : unité « h »`);
  }
  return e;
}
