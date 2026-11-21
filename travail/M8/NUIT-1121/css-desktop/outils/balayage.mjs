#!/usr/bin/env node
// M8.css-desktop · nuit 1121 — balayage des écrans à 1280 × 800, clair et sombre.
// Local seulement : vite dev (`?dev=dispo`, données de démonstration, aucune session).
//   node balayage.mjs --profil Administrator [--nur plan,ln] [--json out.json] [--tabs 1]
// Mesures (dans le DOM) : querscroll, ausbruch (contrôle hors de sa carte / de l'écran),
// kontrast (texte < 4,5:1 ; grand texte < 3:1), schnitt (texte coupé sans « … »), ueberlapp.
import fs from "node:fs";
import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const BASIS = arg("basis", "http://127.0.0.1:5195");
const PROFIL = arg("profil", "Administrator");
const NUR = (arg("nur", "") || "").split(",").filter(Boolean);
const TABS = Number(arg("tabs", 1));
const AB = arg("ab", "");
const JSON_AUS = arg("json", "");
const W = Number(arg("w", 1280)), H = Number(arg("h", 800));
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(BASIS)) { console.error("local seulement"); process.exit(2); }

export function messen() {
  const W = document.documentElement.clientWidth;
  const AUS = ".toast, .toasts, [role=tooltip], [aria-hidden=true], .sr-only, .visually-hidden";
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; const s = getComputedStyle(e); if (s.visibility === "hidden" || s.display === "none") return false; if (e.closest(AUS)) return false; if (e.closest("details:not([open]) > :not(summary)")) return false; for (let p = e; p; p = p.parentElement) { if (+getComputedStyle(p).opacity === 0) return false; } return true; };
  const txt = (e) => (e.innerText || e.value || e.placeholder || "").replace(/\s+/g, " ").trim().slice(0, 40);
  const name = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "");
  const pfad = (e) => { const t = []; for (let p = e, i = 0; p && p !== document.body && i < 4; p = p.parentElement, i++) t.unshift(name(p)); return t.join(" > "); };
  const fest = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.position === "fixed" || (s.position === "sticky" && s.top !== "auto")) return true; } return false; };
  const sicht = (e) => { const r = e.getBoundingClientRect(); let L = r.left, T = r.top, R = r.right, B = r.bottom; for (let p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) { const s = getComputedStyle(p); if (s.overflowX !== "visible" || s.overflowY !== "visible") { const q = p.getBoundingClientRect(); if (s.overflowX !== "visible") { L = Math.max(L, q.left); R = Math.min(R, q.right); } if (s.overflowY !== "visible") { T = Math.max(T, q.top); B = Math.min(B, q.bottom); } } } return { left: L, top: T, right: R, bottom: B, width: R - L, height: B - T }; };
  const hatKasten = (e) => { const s = getComputedStyle(e); const bg = s.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor); const bgi = s.backgroundImage && s.backgroundImage !== "none"; const bd = parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== "none"; return bg || bgi || bd; };
  const r = { querscroll: Math.max(0, document.scrollingElement.scrollWidth - W), ausbruch: [], kontrast: [], schnitt: [], ueberlapp: [], rollkasten: [] };
  // conteneurs qui défilent en largeur (information : un tableau qui sort de sa carte défile ou déborde)
  for (const e of document.querySelectorAll("main *, .maapp *")) { if (e.scrollWidth > e.clientWidth + 8 && vis(e)) { const s = getComputedStyle(e); if (/auto|scroll/.test(s.overflowX)) r.rollkasten.push(`${pfad(e)} : ${e.scrollWidth}/${e.clientWidth}`); } }
  const ziele = [...document.querySelectorAll("button, a.btn, [role=tab], select, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea, .chip, .card, table")].filter(vis);
  for (const e of ziele) {
    if (fest(e) && e.matches("button, a.btn, select, input, textarea")) { const b0 = e.getBoundingClientRect(); const VH = window.innerHeight; if (b0.bottom > VH + 1 || b0.top < -1) { let roll = false; for (let p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 1) { roll = true; break; } if (s.position === "fixed") break; } let sticky = false; for (let p = e; p && p !== document.body; p = p.parentElement) { if (getComputedStyle(p).position === "sticky") sticky = true; if (getComputedStyle(p).position === "fixed") { sticky = false; break; } } if (!roll && !sticky) r.ausbruch.push({ was: pfad(e), text: txt(e), wie: `fixe, inatteignable en hauteur ${Math.round(b0.top)}–${Math.round(b0.bottom)} / ${VH}` }); } }
    if (fest(e)) { const b = e.getBoundingClientRect(); if (e.matches("button, a.btn, select, input") && (b.right > W + 1 || b.left < -1) && sicht(e).width > 2) r.ausbruch.push({ was: pfad(e), text: txt(e), wie: `fixe hors écran ${Math.round(b.left)}–${Math.round(b.right)} / ${W}` }); continue; }
    const b = e.getBoundingClientRect();
    let k = null;
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.overflowX !== "visible") { k = { p, roll: true }; break; } if (hatKasten(p)) { k = { p, roll: false }; break; } }
    if (k && !k.roll) { const q = k.p.getBoundingClientRect(); if (b.left < q.left - 1.5 || b.right > q.right + 1.5) r.ausbruch.push({ was: pfad(e), text: txt(e), wie: `⊄ ${name(k.p)} (${Math.round(b.left)}–${Math.round(b.right)} / ${Math.round(q.left)}–${Math.round(q.right)})` }); }
    else if (!k && (b.right > W + 1 || b.left < -1)) r.ausbruch.push({ was: pfad(e), text: txt(e), wie: `⊄ écran (${Math.round(b.left)}–${Math.round(b.right)} / ${W})` });
    else if (k && k.roll && e.matches("button, a.btn")) { const v = sicht(e); const ks = getComputedStyle(k.p); if (ks.overflowX === "hidden" && v.width < b.width - 2 && v.width >= 0) r.ausbruch.push({ was: pfad(e), text: txt(e), wie: `coupé par ${name(k.p)} overflow:hidden : ${Math.round(Math.max(0, v.width))} de ${Math.round(b.width)} px` }); }
  }
  // chevauchement de contrôles
  const kn = ziele.filter((e) => e.matches("button, a.btn, [role=tab], select, input, textarea") && !fest(e)).map((e) => [e, sicht(e)]).filter(([, s]) => s.width > 2 && s.height > 2);
  for (let i = 0; i < kn.length && kn.length < 700; i++) for (let j = i + 1; j < kn.length; j++) {
    const [a, ra] = kn[i], [b, rb] = kn[j]; if (a.contains(b) || b.contains(a)) continue;
    const ox = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left), oy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
    if (ox > 3 && oy > 3) r.ueberlapp.push({ was: pfad(a), text: txt(a), wie: `∩ ${name(b)} «${txt(b)}» (${Math.round(ox)}×${Math.round(oy)})` });
  }
  // contraste
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const g = cv.getContext("2d", { willReadFrequently: true });
  const cache = new Map();
  const rgba = (c) => { if (cache.has(c)) return cache.get(c); g.clearRect(0, 0, 1, 1); g.fillStyle = "#000"; g.fillStyle = c; g.fillRect(0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; const v = [d[0], d[1], d[2], d[3] / 255]; cache.set(c, v); return v; };
  const ueber = (o, u) => { const a = o[3]; return [o[0] * a + u[0] * (1 - a), o[1] * a + u[1] * (1 - a), o[2] * a + u[2] * (1 - a), 1]; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const grund = (e) => { const lagen = []; let bild = false; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.backgroundImage && s.backgroundImage !== "none") { bild = true; break; } const c = rgba(s.backgroundColor); if (c[3] > 0) { lagen.push(c); if (c[3] >= 0.999) break; } } if (bild) return null; let u = [255, 255, 255, 1]; const root = getComputedStyle(document.documentElement).backgroundColor; const rc = rgba(root); if (rc[3] > 0) u = ueber(rc, u); for (let i = lagen.length - 1; i >= 0; i--) u = ueber(lagen[i], u); return u; };
  const gesehen = new Set();
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    const t = n.nodeValue.replace(/\s+/g, " ").trim(); if (t.length < 2 || !/[\p{L}\p{N}]/u.test(t)) continue;
    const e = n.parentElement; if (!e || gesehen.has(e) || !vis(e)) continue; gesehen.add(e);
    if (e.closest("[disabled], [aria-disabled=true], option, script, style, svg, noscript")) continue;
    const v = sicht(e); if (v.width < 2 || v.height < 2) continue;
    const s = getComputedStyle(e);
    if (s.webkitTextFillColor && rgba(s.webkitTextFillColor)[3] === 0) continue;
    const bg = grund(e); if (!bg) continue;
    let op = 1; for (let p = e; p; p = p.parentElement) op *= +getComputedStyle(p).opacity;
    const fc = rgba(s.color); const f = ueber([fc[0], fc[1], fc[2], fc[3] * op], bg);
    const l1 = lum(f), l2 = lum(bg); const k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const px = parseFloat(s.fontSize), fett = +s.fontWeight >= 700; const gross = px >= 24 || (px >= 18.66 && fett);
    if (k < (gross ? 3 : 4.5)) r.kontrast.push({ was: pfad(e), text: t.slice(0, 40), wie: `${k.toFixed(2)}:1 ${s.color} sur rgb(${bg.slice(0, 3).map(Math.round)}) ${px}px${fett ? " gras" : ""}${op < 1 ? " opacité " + op.toFixed(2) : ""}`, k: +k.toFixed(2) });
    // texte coupé : boîte à overflow caché, sans ellipse, dont le contenu dépasse
    if (!e.children.length && s.overflowX === "hidden" && s.textOverflow !== "ellipsis" && e.scrollWidth > e.clientWidth + 2 && s.whiteSpace === "nowrap") r.schnitt.push({ was: pfad(e), text: t.slice(0, 40), wie: `${e.scrollWidth}/${e.clientWidth} px sans ellipse` });
  }
  return r;
}

async function oeffnen(browser, profil) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("  PAGEERROR " + String(e).slice(0, 160)));
  await page.goto(`${BASIS}/?dev=dispo`, { waitUntil: "domcontentloaded" });
  const b = page.getByRole("button").filter({ hasText: new RegExp("^" + profil) }).first();
  await b.waitFor({ state: "visible", timeout: 120000 });
  await b.click();
  await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" });
  await page.waitForTimeout(2500);
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
  return page;
}
const thema = (page, t) => page.evaluate((t) => { document.documentElement.dataset.theme = t; }, t);

const TIEF = Number(arg("tief", 0));
const GEFAHR = /lösch|entfern|abmelden|senden|freigeb|export|pdf|druck|download|herunter|hochlad|upload|whatsapp|profil wechseln|demo|zurücksetz|reset|import|archiv|abschlie|sperr|kopier|teilen|excel|csv|speicher leeren|neu laden/i;
const MODAL = ".modal-bg, .modal, .mx-sheet.on, [role=dialog], .datei-vorschau-bg, .phc-voile, .dle-voile, .tg-fenster";
/** Profondeur : ① tous les <details> ouverts ; ② chaque bouton du contenu qui ouvre une fenêtre (modale, feuille). */
async function tief(page, wo, miss, viewId) {
  const view = viewId || wo;
  const zurueck = async () => { await page.evaluate((v) => { const b = document.querySelector(`[data-anker='menue-eintrag-${v}']`); if (b) b.click(); }, view); await page.waitForTimeout(900); };
  const offen = () => page.evaluate((M) => [...document.querySelectorAll(M)].some((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== "hidden"; }), MODAL);
  const zu = async () => { for (let i = 0; i < 3 && await offen(); i++) { await page.keyboard.press("Escape"); await page.waitForTimeout(250); if (await offen()) { await page.evaluate(() => { const x = [...document.querySelectorAll(".m-x, .modal-h button, [aria-label='Schließen'], [aria-label='Schliessen']")].find((e) => e.getBoundingClientRect().width > 2); if (x) x.click(); }); await page.waitForTimeout(250); } } return !(await offen()); };
  const nDet = await page.evaluate(() => { let n = 0; for (const d of document.querySelectorAll("main details:not([open])")) { if (d.getBoundingClientRect().width > 2) { d.open = true; n++; } } return n; });
  if (nDet) { await page.waitForTimeout(500); await miss(`${wo} › <details ×${nDet}>`); }
  const sig = () => page.evaluate(() => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== "hidden"; }; const m = new Map(); [...document.querySelectorAll(".content button, .content a.btn")].filter(vis).forEach((e, i) => { if (e.disabled || e.closest("[role=tab], .seg2, .tabs, summary, [role=tablist]")) return; const t = (e.innerText || e.getAttribute("aria-label") || e.title || "").replace(/\s+/g, " ").trim().slice(0, 40); const k = String(e.className).split(/\s+/).slice(0, 2).join(".") + "|" + t.replace(/\d+/g, "#"); if (!m.has(k)) m.set(k, { k, t }); }); return [...m.values()]; });
  const knoepfe = (await sig()).filter((x) => !GEFAHR.test(x.t) && !GEFAHR.test(x.k)).slice(0, TIEF);
  const hash = () => page.evaluate(() => { const c = document.querySelector(".content"); return c ? c.querySelectorAll("*").length + ":" + c.scrollHeight : ""; });
  let h0 = await hash();
  for (const kn of knoepfe) {
    const hit = await page.evaluate((k) => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }; const e = [...document.querySelectorAll(".content button, .content a.btn, .modal button")].filter(vis).find((e) => { const t = (e.innerText || e.getAttribute("aria-label") || e.title || "").replace(/\s+/g, " ").trim().slice(0, 40); return String(e.className).split(/\s+/).slice(0, 2).join(".") + "|" + t.replace(/\d+/g, "#") === k; }); if (!e || e.disabled) return false; e.click(); return true; }, kn.k).catch(() => false);
    if (!hit) continue;
    await page.waitForTimeout(650);
    const h1 = await hash();
    if (!(await offen()) && h1 !== h0) { await miss(`${wo} › (${kn.t || kn.k})`); h0 = h1; }
    if (await offen()) { await miss(`${wo} › [${kn.t || kn.k}]`); if (!(await zu())) { console.log("   (fenêtre restée ouverte : " + kn.t + ")"); await zurueck(); if (await offen()) return; } }
    const da = await page.evaluate((v) => { const b = document.querySelector(`[data-anker='menue-eintrag-${v}']`); return !!b && b.classList.contains("on"); }, view);
    if (!da) { await zurueck(); if (viewId) return; }
  }
}

async function lauf() {
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }).catch(() => chromium.launch({ args: ["--no-sandbox"] }));
  const aus = [];
  try {
    const page = await oeffnen(browser, PROFIL);
    const views = await page.evaluate(() => [...document.querySelectorAll("[data-anker^='menue-eintrag-']")].map((b) => b.dataset.view));
    console.log(`${PROFIL} : ${views.length} vues`);
    const miss = async (wo) => {
      const z = { wo };
      for (const t of ["light", "dark"]) { await thema(page, t); await page.waitForTimeout(250); z[t] = await page.evaluate(messen); }
      await thema(page, "light");
      const n = (m) => `q=${m.querscroll} a=${m.ausbruch.length} k=${m.kontrast.length} s=${m.schnitt.length} ü=${m.ueberlapp.length}`;
      console.log(`  ${wo.padEnd(46)} clair ${n(z.light)} | sombre ${n(z.dark)}`);
      aus.push(z);
    };
    for (const v of views) {
      if (NUR.length && !NUR.includes(v)) continue;
      if (AB && views.indexOf(v) < views.indexOf(AB)) continue;
      const ok = await page.evaluate((v) => { const b = document.querySelector(`[data-anker='menue-eintrag-${v}']`); if (!b) return false; b.click(); return true; }, v);
      if (!ok) {
        // l'app a été quittée (un bouton a mené ailleurs) : on la rouvre et on réessaie une fois
        await page.goto(`${BASIS}/?dev=dispo`, { waitUntil: "domcontentloaded" }).catch(() => {});
        const b = page.getByRole("button").filter({ hasText: new RegExp("^" + PROFIL) }).first();
        if (await b.waitFor({ state: "visible", timeout: 30000 }).then(() => true, () => false)) await b.click();
        await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" }).catch(() => {}); await page.waitForTimeout(2500);
        await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" }).catch(() => {});
        const ok2 = await page.evaluate((v) => { const b = document.querySelector(`[data-anker='menue-eintrag-${v}']`); if (!b) return false; b.click(); return true; }, v).catch(() => false);
        if (!ok2) { console.log("  (absent) " + v); continue; }
        console.log("  (app rouverte avant " + v + ")");
      }
      await page.waitForTimeout(1600);
      await page.evaluate(() => window.scrollTo(0, 0));
      await miss(v);
      if (TIEF) await tief(page, v, miss);
      if (!TABS) continue;
      // un niveau d'onglets dans le contenu
      const tabs = await page.evaluate(() => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }; const l = [...document.querySelectorAll("main [role=tab], main .seg2 button, main .tabs button, main .tab, main .ln-reiter button, main .mat-reiter button")].filter(vis); return [...new Set(l.map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()).filter((t) => t && t.length < 40))].slice(0, 14); });
      for (const t of tabs) {
        const hit = await page.evaluate((t) => { const l = [...document.querySelectorAll("main [role=tab], main .seg2 button, main .tabs button, main .tab, main .ln-reiter button, main .mat-reiter button")].find((e) => (e.innerText || "").replace(/\s+/g, " ").trim() === t && e.getBoundingClientRect().width > 2); if (!l) return false; l.click(); return true; }, t);
        if (!hit) continue;
        await page.waitForTimeout(1100);
        const nochDa = await page.evaluate((v) => { const b = document.querySelector(`[data-anker='menue-eintrag-${v}']`); return !!b; }, v);
        await miss(`${v} › ${t}`);
        if (TIEF) await tief(page, `${v} › ${t}`, miss, v);
        if (!nochDa) break;
      }
    }
  } finally { await browser.close(); }
  if (JSON_AUS) fs.writeFileSync(JSON_AUS, JSON.stringify({ profil: PROFIL, w: W, h: H, aus }, null, 1));
}
if (process.argv[1] && process.argv[1].endsWith("balayage.mjs")) lauf().then(() => process.exit(0), (e) => { console.error(e && e.stack || e); process.exit(2); });
