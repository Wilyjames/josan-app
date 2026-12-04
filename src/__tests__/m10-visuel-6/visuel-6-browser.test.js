// ============================================================
//  M10-V5 (04.12) — LA PORTE VISUELLE de l'intégration 6 (lots T7, T12, G1-bis, T6a) — mêmes mesures que visuel-5 — clé AN, sous
//  la carte des clés de PROD (ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf = an).
//  Ordre de la propriétaire : « tous les interrupteurs doivent être allumés avec un écran css ultra premium et beau ».
//  Pour chaque écran, 390 / 1280 px × clair / sombre, dans Chromium :
//   ① aucun défilement horizontal, rien hors de la fenêtre ;
//   ② au plus DEUX graisses par carte (graisse calculée de chaque texte visible) ;
//   ③ chaque case à cocher sur la même ligne que son libellé, libellé cliquable (la case est dans son <label>) ;
//   ④ colonnes alignées (les champs / nombres d'une même colonne ont le même bord gauche, ou le même haut pour une rangée) ;
//   ⑤ aucun emoji dans la carte (les icônes du design system, LinienIcon, au trait) ;
//   ⑥ cibles ≥ 44 × 44 px, contraste AA de chaque texte.
//  Captures : $VISUEL_BILDER/<lot>/<écran>-<$VISUEL_PHASE>-<largeur>-<hell|dunkel>.png (sinon aucune). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITEN = "/src/__tests__/m10-visuel-6/browser/";
const BILDER = process.env.VISUEL_BILDER || "";
const PHASE = process.env.VISUEL_PHASE === "vorher" ? "vorher" : "nachher";
const NUR_BILDER = process.env.VISUEL_NUR_BILDER === "1";   // la passe AVANT : capturer et consigner, sans juger
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

function messen({ sel, spalten = [], reihen = [] }) {
  const d = document.documentElement;
  const c = document.querySelector(sel);
  if (!c) return { fehlt: true };
  const sichtbar = (e) => { const r = e.getBoundingClientRect(); const st = getComputedStyle(e); return r.width > 0 && r.height > 0 && st.visibility !== "hidden" && st.display !== "none"; };
  const alle = [c, ...c.querySelectorAll("*")].filter(sichtbar);
  const rechts = Math.max(...alle.map((e) => e.getBoundingClientRect().right));
  const links = Math.min(...alle.map((e) => e.getBoundingClientRect().left));
  // ② les graisses des textes visibles
  const gewichte = {};
  const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (!n.textContent.trim()) continue;
    const e = n.parentElement; if (!e || !sichtbar(e)) continue;
    const fw = getComputedStyle(e).fontWeight; (gewichte[fw] = gewichte[fw] || []).push(n.textContent.trim().slice(0, 24));
  }
  // ③ cases à cocher
  const haken = [];
  for (const b of c.querySelectorAll("input[type=checkbox]")) {
    if (!sichtbar(b)) continue;
    const l = b.closest("label");
    if (!l) { haken.push(`${b.name}: hors <label>`); continue; }
    const t = [...l.querySelectorAll("*")].find((x) => x !== b && x.textContent.trim() && !x.querySelector("input")) || l;
    const rb = b.getBoundingClientRect(); const rt = t.getBoundingClientRect();
    const mb = (rb.top + rb.bottom) / 2; const mt = (rt.top + rt.bottom) / 2;
    if (Math.abs(mb - mt) > Math.max(4, rb.height / 2) || rt.left < rb.right - 1) haken.push(`${t.textContent.trim().slice(0, 24)}: case ${Math.round(mb)} / libellé ${Math.round(mt)}`);
  }
  // ④ colonnes / rangées
  const schief = [];
  for (const s of spalten) {
    const xs = [...c.querySelectorAll(s)].filter(sichtbar).map((e) => Math.round(e.getBoundingClientRect().left));
    if (xs.length > 1 && Math.max(...xs) - Math.min(...xs) > 1) schief.push(`colonne ${s}: ${xs.join("/")}`);
  }
  for (const s of reihen) {
    const ys = [...c.querySelectorAll(s)].filter(sichtbar).map((e) => Math.round(e.getBoundingClientRect().top));
    if (ys.length > 1 && Math.max(...ys) - Math.min(...ys) > 1) schief.push(`rangée ${s}: ${ys.join("/")}`);
  }
  // ⑤ emoji
  const emoji = [...new Set((c.innerText.match(/\p{Extended_Pictographic}/gu) || []))];
  // ⑥ cibles et contraste
  const ziele = [...c.querySelectorAll("button, select, input:not([type=checkbox]), label:has(input[type=checkbox])")].filter(sichtbar);
  const klein = ziele.map((b) => { const r = b.getBoundingClientRect(); return { t: (b.innerText || b.name || b.tagName).slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) }; })
    .filter((b) => b.w < 44 || b.h < 44);
  const rgb = (s) => {
    let m = /rgba?\(([^)]+)\)/.exec(s);
    if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
    m = /color\(srgb ([^)]+)\)/.exec(s);
    if (m) { const p = m[1].split(/[ /]+/).filter(Boolean).map(Number); return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p.length > 3 ? p[3] : 1 }; }
    return null;
  };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (e) => {
    const schichten = [];
    for (let x = e; x; x = x.parentElement) { const b = rgb(getComputedStyle(x).backgroundColor); if (b && b.a > 0) { schichten.push(b); if (b.a >= 1) break; } }
    if (!schichten.length || schichten[schichten.length - 1].a < 1) schichten.push(rgb(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 });
    let o = schichten.pop();
    while (schichten.length) { const s = schichten.pop(); o = { r: s.r * s.a + o.r * (1 - s.a), g: s.g * s.a + o.g * (1 - s.a), b: s.b * s.a + o.b * (1 - s.a), a: 1 }; }
    return o;
  };
  const schwach = []; let gemessen = 0;
  for (const e of alle) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)) continue;
    const st = getComputedStyle(e);
    const fg = rgb(st.color); const bg = fond(e);
    if (!fg || !bg) continue;
    const l1 = lum(fg); const l2 = lum(bg);
    const k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const px = parseFloat(st.fontSize); const fett = Number(st.fontWeight) >= 700;
    const soll = px >= 24 || (fett && px >= 18.66) ? 3 : 4.5;
    gemessen += 1;
    const btn = e.closest("button, fieldset");
    if (k < soll && !(btn && btn.disabled)) schwach.push(`${e.textContent.trim().slice(0, 30)} ${k.toFixed(2)}<${soll}`);
  }
  return { scroll: d.scrollWidth - d.clientWidth, rechts, links, gewichte, haken, schief, emoji, klein, schwach, gemessen, text: c.innerText };
}

const ruhig = async (page) => {
  await page.mouse.move(0, 0);
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running"));
  await page.waitForTimeout(150);
};
async function oeffnen(seite, breite, dark, extra = "") {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  page.on("pageerror", (e) => { page.__fehler = (page.__fehler || []).concat(e.message); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITEN}${seite}.html?dark=${dark}${extra}`, { timeout: 120000 });
  return page;
}

const PROTOKOLL = [];
/** Une vue : mesurer, consigner les défauts, capturer. */
async function aufnehmen(page, { lot, name, sel, bild = sel, pruefen = [sel], spalten = [], reihen = [], breite, dark, fehler }) {
  await ruhig(page);
  const n = `${lot} ${name} ${breite}px ${dark === "1" ? "dunkel" : "hell"}`;
  let m = null;
  for (const p of pruefen) {
    m = await page.evaluate(messen, { sel: p, spalten, reihen });
    if (m.fehlt) { fehler.push(`${n}: ${p} absent`); continue; }
    pruefe(m, `${n} ${p === sel ? "" : p}`.trim(), breite, fehler);
  }
  if (BILDER && await page.$(bild)) {
    const ziel = path.join(BILDER, lot);
    fs.mkdirSync(ziel, { recursive: true });
    await (await page.$(bild)).screenshot({ path: path.join(ziel, `${name}-${PHASE}-${breite}-${dark === "1" ? "dunkel" : "hell"}.png`) });
  }
  return m;
}
function pruefe(m, n, breite, fehler) {
  const f = [];
  if (m.scroll > 0) f.push(`défilement horizontal ${m.scroll}`);
  if (m.rechts > breite + 0.5 || m.links < -0.5) f.push(`déborde (${Math.round(m.links)}…${Math.round(m.rechts)})`);
  const g = Object.keys(m.gewichte);
  if (g.length > 2) f.push(`graisses ${g.map((x) => `${x} (${m.gewichte[x].slice(0, 2).join(" | ")})`).join(" · ")}`);
  if (m.haken.length) f.push(`cases ${m.haken.join(" | ")}`);
  if (m.schief.length) f.push(m.schief.join(" | "));
  if (m.emoji.length) f.push(`emoji ${m.emoji.join(" ")}`);
  if (m.klein.length) f.push(`cibles < 44 px ${JSON.stringify(m.klein)}`);
  if (m.schwach.length) f.push(`contraste ${m.schwach.join(" | ")}`);
  if (m.gemessen < 1) f.push(`aucun texte mesuré (${m.gemessen})`);   // porte 6 : une sous-partie repliée (T6a) n'a qu'un titre
  for (const x of f) fehler.push(`${n}: ${x}`);
  PROTOKOLL.push({ n, f });
}
const MASSE = [[390, "0"], [390, "1"], [1280, "0"], [1280, "1"]];
const urteil = (fehler) => {
  if (BILDER) fs.writeFileSync(path.join(BILDER, `protokoll-${PHASE}-${process.pid}.json`), `${JSON.stringify(PROTOKOLL, null, 1)}\n`);
  if (!NUR_BILDER) expect(fehler).toEqual([]);
};

describe("porte visuelle M10-V5 (6) — clé AN, clés de PROD, 390/1280 × clair/sombre", () => {
  it("T7 · Funktion einstellen (repliée, ouverte, résultat)", async () => {
    const fehler = [];
    const K = "[data-cockpit='funktion-regler']";
    for (const [breite, dark] of MASSE) {
      const page = await oeffnen("v6-t7", breite, dark, "&was=zu");
      await page.waitForSelector(K, { timeout: 90000 });
      const a = { lot: "T7", breite, dark, fehler, sel: K };
      await aufnehmen(page, { ...a, name: "funktion-zu" });
      await page.click(`${K} [data-fregler-geste='oeffnen']`);
      await page.waitForSelector("[data-fregler-form]");
      await page.waitForFunction(() => !document.querySelector("[data-fregler-liest]"));
      await page.click("[data-fregler-feld='funktion']"); await page.click("[role='option'][data-wert='disposition_el']");
      await page.fill("[data-fregler-feld='last']", "1");
      await page.click("[data-fregler-geste='rechnen']");
      await page.waitForSelector("[data-fregler-ergebnis]");
      await aufnehmen(page, { ...a, name: "funktion-ergebnis" });
      if (page.__fehler) fehler.push(`T7 ${breite}: ${page.__fehler.join(" | ")}`);
      await page.close();
    }
    urteil(fehler);
  }, 900000);

  it("T12 · Ablauf und Kette: eine Zeile (repliée, ouverte)", async () => {
    const fehler = [];
    const K = "[data-cockpit='kette-fusion']";
    for (const [breite, dark] of MASSE) {
      const page = await oeffnen("v6-t12", breite, dark, "&fall=laeuft");
      await page.waitForSelector(`${K} [data-fusion-geste='zeigen']`, { timeout: 90000 });
      const a = { lot: "T12", breite, dark, fehler, sel: K };
      await aufnehmen(page, { ...a, name: "fusion-zu" });
      await page.click(`${K} [data-fusion-geste='zeigen']`);
      await page.waitForSelector(`${K} [data-fusion='ergebnis']`);
      await aufnehmen(page, { ...a, name: "fusion-ergebnis" });
      if (page.__fehler) fehler.push(`T12 ${breite}: ${page.__fehler.join(" | ")}`);
      await page.close();
    }
    urteil(fehler);
  }, 900000);

  it("G1-bis · Einstellung testen, rejeu global (brouillon Frist, résultat de tout le réseau)", async () => {
    const fehler = [];
    const K = "[data-cockpit='regel-test']";
    const FRIST = { art: "frist", ablaufId: "urlaubsantrag", nr: 2, wert: 20, alt: 2, quelle: "lernen", beleg: { n: 6, median_wt: 9, tage: 28 } };
    for (const [breite, dark] of MASSE) {
      const page = await oeffnen("v6-g1bis", breite, dark, "&global=an");
      await page.waitForSelector(K, { timeout: 90000 });
      await page.waitForFunction(() => document.querySelectorAll("[data-cockpit-karte='laufen']").length === 2);
      await page.evaluate((x) => window.__entwurf(x), FRIST);
      await page.waitForSelector("[data-regel-geste='simulieren']:not([disabled])", { timeout: 60000 });
      const a = { lot: "G1bis", breite, dark, fehler, sel: K };
      await aufnehmen(page, { ...a, name: "global-entwurf" });
      await page.click("[data-regel-geste='simulieren']");
      await page.waitForSelector("[data-regel-ergebnis='frist'][data-regel-global]", { timeout: 180000 });
      await aufnehmen(page, { ...a, name: "global-ergebnis" });
      if (page.__fehler) fehler.push(`G1bis ${breite}: ${page.__fehler.join(" | ")}`);
      await page.close();
    }
    urteil(fehler);
  }, 900000);

  it("T6a · Schwellen in Tagen und Priorität (repliée, ouverte, simulée)", async () => {
    const fehler = [];
    const K = "[data-v6-karte='t6a']";
    for (const [breite, dark] of MASSE) {
      const page = await oeffnen("v6-t6a", breite, dark);
      await page.waitForSelector(`${K} [data-regler-geste='oeffnen']`, { timeout: 90000 });
      const a = { lot: "T6a", breite, dark, fehler, sel: K };
      await aufnehmen(page, { ...a, name: "regler-zu" });
      await page.click(`${K} [data-regler-geste='oeffnen']`);
      await page.waitForSelector("[data-regler-gilt]");
      await page.fill("[data-regler-zahl='1']", "75");
      await page.click("[data-regler-geste='simulieren']");
      await page.waitForSelector("[data-regler-ergebnis], [data-regler-fehler]");
      await aufnehmen(page, { ...a, name: "regler-simuliert" });
      if (page.__fehler) fehler.push(`T6a ${breite}: ${page.__fehler.join(" | ")}`);
      await page.close();
    }
    urteil(fehler);
  }, 900000);
});
