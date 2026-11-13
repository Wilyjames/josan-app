// RESPONSIVE de l'app MA RÉELLE — condition d'acceptation de tout lot design
// (ordre de Wilfrid, relayé par A). Lance `vite` en développement (le compte de
// recette `?dev=ma` et les données démo locales n'existent qu'ici : aucune base,
// aucun réseau), ouvre chacun des 7 onglets du Mitarbeiter à 15 tailles et mesure :
//   1. aucun défilement horizontal de la page ;
//   2. aucun élément hors écran (hors conteneurs qui défilent eux-mêmes) ;
//   3. tous les boutons / champs ATTEIGNABLES : amenés dans la vue, le point
//      central de chacun frappe bien l'élément (rien de superposé par-dessus) ;
//   4. la barre du bas visible dans la fenêtre, et tout élément `position:fixed`
//      (bouton flottant compris) entièrement dans la fenêtre ;
//   5. la barre du bas est sticky sur les écrans bas (≤520 px de haut, ≤1000 de
//      large), fixed ailleurs.
// Tailles : 320×568, 360×740, 375×812, 390×844, 414×896, 430×932, 568×320 (couché),
// 844×390 (couché), 600×960, 768×1024, 1024×768, 1180×820, 1280×800, 1440×900, 1920×1080.
// Limite : ce sont les écrans de la démo locale ; un écran avec des données plus
// longues reste à mesurer. Usage : node scripts/v10/ma-groessen.mjs (code 0 = 0 défaut)
import { chromium } from "../lib/playwright-garde.mjs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const PORT = 5196;
const GROESSEN = process.env.MA_GROESSE ? [process.env.MA_GROESSE.split("x").map(Number)] : [[320, 568], [360, 740], [375, 812], [390, 844], [414, 896], [430, 932], [568, 320], [844, 390],
  [600, 960], [768, 1024], [1024, 768], [1180, 820], [1280, 800], [1440, 900], [1920, 1080]];
const TABS = process.env.MA_TAB ? [process.env.MA_TAB] : ["Heute", "Plan", "Stunden", "Team", "Tank", "Material", "Profil"];

const vite = spawn("node", ["node_modules/vite/bin/vite.js", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore" });
const URL_MA = `http://127.0.0.1:${PORT}/?dev=ma&mid=${process.env.MA_MID || "timon-neuber"}&welt=ma`;
for (let i = 0; i < 80; i++) { try { if ((await fetch(URL_MA)).ok) break; } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }

const messen = ({ vw, vh, process_debug }) => {
  const de = document.documentElement;
  de.style.scrollBehavior = "auto";   // sinon le défilement doux fausse la mesure du recouvrement
  const sichtbar = (e) => { const c = getComputedStyle(e); if (c.display === "none" || c.visibility === "hidden" || c.opacity === "0") return false; /* opacity 0 : J-Knopf « rollt », ausgeblendet */ /* Inhalt eines geschlossenen <details> wird nicht angezeigt (content-visibility), auch wenn Chromium noch ein Rechteck meldet */ for (let d = e.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) { if (!d.open && !(e.closest("summary") && e.closest("summary").parentElement === d)) return false; } const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const imScroll = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if ((o === "auto" || o === "scroll") && x.scrollWidth > x.clientWidth) return true; } return false; };
  const raus = [...document.querySelectorAll(".maapp *")].filter((e) => sichtbar(e) && !e.closest(".tabbar")
    && (e.getBoundingClientRect().right > vw + 1 || e.getBoundingClientRect().left < -1) && !imScroll(e));
  // Atteignable : amené dans la vue, le centre frappe l'élément (ou un de ses descendants).
  const ziele = [...document.querySelectorAll(".maapp button, .maapp a[href], .maapp input, .maapp select, .maapp textarea")]
    .filter((e) => sichtbar(e) && !e.disabled && !e.closest("[hidden],[aria-hidden='true']"));
  let verdeckt = 0, abgeschnitten = 0; const bsp = [];
  for (const e of ziele) {
    e.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    const r = e.getBoundingClientRect();
    const cy = r.top + r.height / 2, cx = r.left + r.width / 2;
    // Hors de la fenêtre même après défilement : le conteneur le COUPE (accordéon replié,
    // overflow:hidden) ; ce n'est pas un bouton affiché, il ne compte pas comme atteignable.
    if (cy < 0 || cy > vh - 1 || cx < 0 || cx > vw - 1) { abgeschnitten++; continue; }
    const top = document.elementFromPoint(cx, cy);
    // La notification transitoire (cloche, « Schicht erfasst ») se ferme d'un clic : pas un recouvrement.
    if (top && top.closest("[class*='nbell-ruf'],.toast")) continue;
    if (top && !(top === e || e.contains(top) || (e.labels && [...e.labels].some((l) => l.contains(top))))) { verdeckt++; if (bsp.length < 2) bsp.push(String(e.className || e.tagName).slice(0, 30) + "<" + String(top.className || top.tagName).slice(0, 30) + (process_debug ? " " + JSON.stringify([r.left, r.top, r.right, r.bottom].map(Math.round)) + JSON.stringify((() => { const t = top.getBoundingClientRect(); return [t.left, t.top, t.right, t.bottom].map(Math.round); })()) + (top.textContent || "").slice(0, 30) : "")); }
  }
  window.scrollTo(0, 0);
  const tb = document.querySelector(".maapp .tabbar"), tr = tb && tb.getBoundingClientRect();
  const fixiert = [...document.querySelectorAll("body *")].filter((e) => getComputedStyle(e).position === "fixed" && sichtbar(e) && !e.closest(".tabbar"))
    .filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.bottom > vh + 1 || r.left < -1 || r.top < -1; });
  return { ueber: de.scrollWidth - de.clientWidth, raus: raus.length, ziele: ziele.length, abgeschnitten, verdeckt, bsp,
    tabbarSichtbar: !!tr && tr.bottom <= vh + 1 && tr.top >= 0 && tr.height > 0, fixiertRaus: fixiert.length,
    pos: tb ? getComputedStyle(tb).position : null };
};

const b = await chromium.launch(); const out = [];
for (const [w, h] of GROESSEN) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(URL_MA, { waitUntil: "load" });
  await p.waitForSelector(".maapp", { timeout: 25000 }).catch(() => {});
  await p.waitForTimeout(2500);
  for (const t of TABS) {
    const knopf = p.locator(".maapp .tabbar button, .maapp nav button, .maapp .side button").filter({ hasText: new RegExp("^\\s*[^\\w]*" + t + "\\s*\\d*\\s*$") }).first();
    if (await knopf.count()) { await knopf.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(700); }
    out.push({ w, h, tab: t, ...(await p.evaluate(messen, { vw: w, vh: h, process_debug: !!process.env.MA_DEBUG })) });
  }
  await p.close();
}
await b.close(); vite.kill();
const flach = (r) => r.h <= 520 && r.w <= 1000;
const schlecht = out.filter((r) => r.ueber > 0 || r.raus > 0 || r.verdeckt > 0 || !r.tabbarSichtbar || r.fixiertRaus > 0
  || r.pos !== (flach(r) ? "sticky" : "fixed"));
console.log(JSON.stringify({ groessen: GROESSEN.length, gemessen: out.length, ziele: out.reduce((s, r) => s + r.ziele, 0), abgeschnitten: out.reduce((s, r) => s + r.abgeschnitten, 0), schlecht: schlecht.length }));
for (const s of schlecht.slice(0, 40)) console.log(JSON.stringify(s));
process.exit(schlecht.length ? 1 : 0);
