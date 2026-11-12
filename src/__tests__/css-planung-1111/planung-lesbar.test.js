// ============================================================
//  M3.css-planung · 11.11.2026 — wagon W2-planung (balayage M3, ordre du propriétaire 11.11 :
//  « corriger le CSS de toute l'app, tout défaut visible »).
//  Banc NAVIGATEUR (vite + Chromium, monde local ?dev=dispo&welt=komm, aucune requête hors 127.0.0.1).
//  Écrans : Wochenplan (plan), Wochen-Übersicht (quartal), Wochenbilanz (bilanz) ; clair et sombre.
//  Rouge sur f2390e145f (coord/train-ecrans-5) : contrastes 2,23–4,31:1, « fehlt » / « 1/2 » / « ✓ 2/2 »
//  coupés de 9–12 px, ligne de total collante de la Wochenbilanz translucide (alpha 0,024).
//  Correctif : src/modules/einsatzsteuerung/planungLesbar.css (+ GeoLauf.jsx, couleur « 0 / 200 »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const WAHL = { admin: "Administrator", gf: "Geschäftsführung", dispo: "Einsatzleitung", buero: "Verwaltung" };
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]); });

async function start(profil, theme) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* */ } });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText(WAHL[profil], { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  return page;
}
// Comme la sonde du balayage : l'écran s'ouvre à 1440, puis la fenêtre prend la largeur mesurée.
async function zeige(page, view, breite) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate((v) => document.querySelector(`.side [data-view="${v}"]`).click(), view);
  await page.waitForTimeout(1500);
  await page.setViewportSize({ width: breite, height: breite < 500 ? 780 : 900 });
  await page.waitForTimeout(800);
}

// Mesure dans la page : contraste composé (opacités des ancêtres, fonds translucides empilés),
// texte coupé par un ancêtre qui coupe, fond des cellules collantes.
function messung(auftrag) {
  const cs = (e) => getComputedStyle(e);
  const rgba = (c) => { if (!c) return null; let m = c.match(/color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.e-]+%?))?\)/);
    if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] == null ? 1 : (m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4])];
    m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const misch = (o, u) => [o[0] * o[3] + u[0] * (1 - o[3]), o[1] * o[3] + u[1] * (1 - o[3]), o[2] * o[3] + u[2] * (1 - o[3]), 1];
  const fond = (el) => { const lagen = []; for (let e = el; e; e = e.parentElement) { const c = rgba(cs(e).backgroundColor); if (c && c[3] > 0) { lagen.push(c); if (c[3] >= 1) break; } }
    let f = [255, 255, 255, 1]; if (!lagen.length || lagen[lagen.length - 1][3] < 1) { const c = rgba(cs(document.documentElement).backgroundColor); f = c && c[3] > 0 ? misch(c, f) : f; }
    for (let i = lagen.length - 1; i >= 0; i--) f = misch(lagen[i], f); return f; };
  const opac = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= +cs(e).opacity; return o; };
  const sicht = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && cs(el).visibility !== "hidden"; };
  const out = {};
  for (const [name, art, sel] of auftrag) {
    const els = [...document.querySelectorAll(sel)].filter(sicht);
    if (!els.length) { out[name] = { n: 0 }; continue; }
    let schlimmst = null;
    for (const el of els) {
      let wert;
      if (art === "kontrast") {
        const bg = fond(el); const c = rgba(cs(el).color); const fg = misch([c[0], c[1], c[2], c[3] * opac(el)], bg);
        const L1 = lum(fg), L2 = lum(bg); wert = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
        if (!schlimmst || wert < schlimmst.wert) schlimmst = { wert: Math.round(wert * 100) / 100, t: el.textContent.trim().slice(0, 20) };
      } else if (art === "coupe") {
        const rg = document.createRange(); rg.selectNodeContents(el); const tr = rg.getBoundingClientRect(); let de = 0;
        for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) { const s = cs(e); if (s.overflowX !== "visible") { const r = e.getBoundingClientRect(); de = Math.max(de, tr.right - r.right, r.left - tr.left); } }
        de = Math.max(de, el.scrollWidth - el.clientWidth > 1 && cs(el).overflowX !== "visible" ? el.scrollWidth - el.clientWidth : 0);
        wert = Math.round(de);
        if (!schlimmst || wert > schlimmst.wert) schlimmst = { wert, t: el.textContent.trim().slice(0, 20) };
      } else if (art === "deckend") {
        const c = rgba(cs(el).backgroundColor); wert = c ? c[3] : 0;
        if (!schlimmst || wert < schlimmst.wert) schlimmst = { wert, t: el.textContent.trim().slice(0, 20), pos: cs(el).position };
      }
    }
    out[name] = { n: els.length, ...schlimmst };
  }
  return out;
}

// [profil, theme, view, breite, [[nom, art, sélecteur]]]
const STORNO = ".wm-card.wm-storniert";
const FAELLE = [
  ["buero", "hell", "plan", 390, [
    ["HELFER (carte storniert)", "kontrast", `${STORNO} em.wm-fn`],
    ["LN/RE/LO (carte storniert)", "kontrast", `${STORNO} .wm-tick`],
    ["0/1 (carte storniert)", "kontrast", `${STORNO} .wm-conf`],
    ["« fehlt » (carte storniert)", "kontrast", `${STORNO} .wm-marke small`],
    ["🏠 (carte storniert)", "kontrast", `${STORNO} .wm-uk.warn`],
  ]],
  ["buero", "hell", "plan", 768, [
    ["« Heute »", "kontrast", ".wm-dh .wm-today"],
    ["« 0 / 200 » (Entfernungs-Matrix)", "kontrast", "#geo-lauf .fns"],
    ["« 1/2 » coupé", "coupe", ".wm-foot .wm-conf"],
  ]],
  ["buero", "hell", "plan", 820, [["« ✓ 2/2 » coupé", "coupe", ".wm-foot .wm-conf"]]],
  ["gf", "hell", "plan", 1280, [["« n fehlt » coupé", "coupe", ".wm-marke"]]],
  ["gf", "hell", "plan", 320, [["« n fehlt » coupé", "coupe", ".wm-marke"]]],
  ["gf", "dunkel", "plan", 768, [["nombre de la liste des contenus (sombre)", "kontrast", ".wm-inhalt-liste button small"], ["⚠ du pied de carte (sombre)", "kontrast", ".wm-card .wm-foot .wm-warn"]]],
  ["gf", "hell", "quartal", 768, [["en-tête KW future", "kontrast", "th.kwcol"], ["dates KW future", "kontrast", "th.kwcol small"]]],
  ["gf", "dunkel", "quartal", 768, [["en-tête KW future (sombre)", "kontrast", "th.kwcol"], ["dates KW future (sombre)", "kontrast", "th.kwcol small"]]],
  ["buero", "dunkel", "quartal", 390, [["heures de la case chargée (sombre)", "kontrast", "td.mcell.has > span"]]],
  ["gf", "hell", "bilanz", 1440, [["total collant opaque", "deckend", ".wb-bilanz .table-scroll tr.totrow2 > td"]]],
  ["gf", "dunkel", "bilanz", 1440, [["total collant opaque (sombre)", "deckend", ".wb-bilanz .table-scroll tr.totrow2 > td"]]],
];
const GRENZE = { kontrast: (w) => w >= 4.5, coupe: (w) => w <= 1, deckend: (w) => w >= 1 };

const gruppen = {};
for (const f of FAELLE) (gruppen[f[0] + "/" + f[1]] ||= []).push(f);
for (const [g, faelle] of Object.entries(gruppen)) {
  describe(`W2-planung lisible · ${g}`, () => {
    it(faelle.map((f) => `${f[2]}@${f[3]}`).join(", "), async () => {
      const page = await start(faelle[0][0], faelle[0][1]);
      const fehler = [], gemessen = [];
      for (const [, , view, breite, auftrag] of faelle) {
        await zeige(page, view, breite);
        const m = await page.evaluate(messung, auftrag);
        for (const [name, art] of auftrag) {
          const r = m[name];
          gemessen.push(`${view}@${breite} ${name}: n=${r.n} ${art}=${r.wert} « ${r.t ?? ""} »`);
          if (!r.n) fehler.push(`${view}@${breite} ${name} : élément introuvable`);
          else if (!GRENZE[art](r.wert)) fehler.push(`${view}@${breite} ${name} : ${art} ${r.wert} « ${r.t} »`);
        }
      }
      console.log(`[${g}]\n  ` + gemessen.join("\n  "));
      await page.context().close();
      expect(fehler).toEqual([]);
    }, 300000);
  });
}
