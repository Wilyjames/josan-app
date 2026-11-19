// ============================================================
//  M3.css-ma · WAGON W3-ma (balayage CSS du 11.11, base a1d194224d) — BANC ROUGE PUIS VERT.
//
//  Le banc MESURE L'APP RÉELLE (vite + Chromium, monde ?dev=ma&mid=linus-tannreich&welt=ma, feuilles réelles,
//  réseau bloqué hors 127.0.0.1) : il ne lit aucun source. Clair ET sombre (localStorage josan:anzeige).
//
//  ROUGE VOULU (relevé avant correction, 1440 / 1280 / 390) :
//   ① plan  · « Meine Verfügbarkeit » (.mx-q-plan .mx-q-verf) en SOMBRE : blanc sur #D4BC85 = 1,85:1.
//   ② chat  · « ✎ Bearbeiten » (.mx-bm.me .mx-mini) en CLAIR : blanc sur la bulle verte #DCF8C6 = 1,15:1.
//   ③ chat  · l'heure de la bulle « moi » (.mx-bm.me .mx-bb .mx-tm2) : clair 4,04:1 — sombre 2,04:1.
//   ④ chat  · le compteur d'onglet (.mx-tseg > button > i) : blanc sur #00A884 = 3,03:1 (2 thèmes).
//   ⑤ chat  · la pastille non-lu (.mx-trow .mx-ub) : blanc sur #00A884 = 3,03:1 (2 thèmes).
//   ⑥ chat  · « Einschalten » (.mx-team-push .mx-btn) : blanc sur #00A884 = 3,03:1 (2 thèmes).
//   ⑦ heute · var(--mx-rot) n'est définie NULLE PART : .mx-q-ws-p li.rot ne prend aucune couleur rouge.
//   ⑧ chat  · « Vollbild » (.mx-team-voll) : 100×28, AUCUNE zone ::after — cible < 44.
//   ⑨ chat  · la recherche (label.mx-team-suche) : 402×40, AUCUNE zone ::after — cible < 44.
//
//  FAUX POSITIFS de la sonde (elle lit getBoundingClientRect, pas la zone ::after posée par la maison) :
//  .mx-r, .mx-x (heute.panel.schliessen), team.ma.emoji, .mx-ib0, .mx-tseg button, .mx-btn.glass,
//  .mx-einr, .mx-mini, .mx-btn.sm — le banc le PROUVE (⑩) au lieu de les « corriger ».
//
//  Aucune personne réelle, aucune donnée de paie : le monde de démonstration du harnais.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEUIL = 4.5;      // WCAG 1.4.3, texte normal
const ZIEL = 44;        // WCAG 2.5.5, cible tactile
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

/** Mesure, DANS LA PAGE : contraste réel (alpha composé, color-mix résolu au canvas) et zone tactile réelle (::after comprise). */
const MESSEN = ([sels, probe]) => {
  const cv = document.createElement("canvas").getContext("2d");
  const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
  const ueber = (f, bg, a) => f.map((v, i) => v * a + bg[i] * (1 - a));
  const px = (v) => (v && v.endsWith("px") ? parseFloat(v) : 0);
  let bak = null;
  if (probe) { // ⑦ : la règle .mx-q-ws-p li.rot vit dans la feuille, l'écran ne la porte pas toujours.
    const h = document.querySelector(".maapp"); if (h) { bak = document.createElement("ul"); bak.className = "mx-q-ws-p";
      bak.innerHTML = '<li class="rot">rot</li><li>normal</li>'; h.appendChild(bak); }
  }
  const out = {};
  for (const [nom, sel] of Object.entries(sels)) {
    const e = [...document.querySelectorAll(sel)].find((x) => x.getBoundingClientRect().width > 0 && x.getBoundingClientRect().height > 0);
    if (!e) { out[nom] = { da: false }; continue; }
    const cs = getComputedStyle(e), r = e.getBoundingClientRect(), af = getComputedStyle(e, "::after");
    const bg = fond(e), f = rgb(cs.color), fg = ueber(f.slice(0, 3), bg, f[3]);
    const L1 = lum(fg), L2 = lum(bg);
    const zoneB = af.content === "none" ? 0 : px(af.width), zoneH = af.content === "none" ? 0 : px(af.height);
    out[nom] = { da: true, txt: (e.textContent || "").trim().slice(0, 24),
      ratio: Math.round(((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)) * 100) / 100,
      farbe: cs.color, fond: "rgb(" + bg.map(Math.round) + ")",
      b: Math.round(r.width), h: Math.round(r.height),
      zoneB: Math.round(Math.max(r.width, zoneB)), zoneH: Math.round(Math.max(r.height, zoneH)) };
  }
  if (bak) { const li = bak.querySelector("li.rot"), li2 = bak.querySelector("li:not(.rot)");
    out.wsRot = { da: true, rot: getComputedStyle(li).color, normal: getComputedStyle(li2).color };
    const bg = fond(li), f = rgb(getComputedStyle(li).color), fg = ueber(f.slice(0, 3), bg, f[3]);
    const L1 = lum(fg), L2 = lum(bg);
    out.wsRot.ratio = Math.round(((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)) * 100) / 100;
    out.wsRot.fond = "rgb(" + bg.map(Math.round) + ")";
    bak.remove(); }
  return out;
};

const SELS = {
  plan: { verf: '[data-anker="ma-plan-verfuegbarkeit"]' },
  heute: {},
  chat: {
    mini: 'span[data-anker="ma-team-b1.dispo-aendern"] button.mx-mini',
    tm2: "div.mx-bm.me > div.mx-bb > span.mx-tm2",
    tsegI: "div.mx-tseg > button > i",
    ub: "span.mx-tx > span.mx-l2 > i.mx-ub",
    push: "div.mx-team-push > button.mx-btn",
    voll: ".mx-team-voll",
    suche: 'label[data-anker="ma-team-b1.suche"]',
    // ⑩ faux positifs de la sonde : la zone ::after de la maison les couvre déjà
    fpEmoji: '[data-anker="team.ma.emoji"]',
    fpTseg: "div.mx-team-kopfblock > div.mx-tseg > button",
    fpIb0: "div.mx-team-push > button.mx-ib0",
  },
  profil: { fpX: '[data-anker="heute.panel.schliessen"]' },
};

async function lauf(theme, breite) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite < 500 ? 844 : 900 },
    colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, theme === "dunkel");
  const p = await ctx.newPage();
  p.setDefaultTimeout(60000);
  await p.route("**/*", (r) => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") ? r.continue() : r.abort(); });
  await p.goto(basis + "/?dev=ma&mid=linus-tannreich&welt=ma");
  await p.waitForSelector('[data-anker^="ma-tab-"]', { state: "attached", timeout: 180000 });
  await p.waitForTimeout(1500);
  const ist = await p.evaluate(() => document.documentElement.dataset.theme);
  expect(`${theme}:${ist}`).toBe(theme === "dunkel" ? "dunkel:dark" : "hell:light");
  const res = {};
  for (const [view, sels] of Object.entries(SELS)) {
    await p.evaluate((v) => document.querySelector(`[data-anker="ma-tab-${v}"]`)?.click(), view);
    await p.waitForTimeout(1500);
    res[view] = await p.evaluate(MESSEN, [sels, view === "heute"]);
  }
  await ctx.close();
  return res;
}

const CAS = [["hell", 1440], ["dunkel", 1440], ["hell", 1280], ["dunkel", 1280], ["hell", 390], ["dunkel", 390]];
const mess = {};
beforeAll(async () => {
  for (const [t, b] of CAS) mess[t + "@" + b] = await lauf(t, b);
  const L = [];
  for (const [t, b] of CAS) { const m = mess[t + "@" + b];
    for (const [view, sels] of Object.entries(SELS)) for (const k of Object.keys(sels)) { const x = m[view][k];
      if (x && x.da) L.push(`${t}@${b} ${view}.${k} ratio=${x.ratio} ${x.farbe} / ${x.fond} boite=${x.b}x${x.h} zone=${x.zoneB}x${x.zoneH}`); }
    const r = m.heute.wsRot; if (r) L.push(`${t}@${b} heute.wsRot rot=${r.rot} normal=${r.normal} ratio=${r.ratio} fond=${r.fond}`); }
  console.log("\n== MESURES W3-ma ==\n" + L.join("\n") + "\n");
}, 600000);

const chaque = (f) => { for (const [t, b] of CAS) f(mess[t + "@" + b], t, b); };

describe("W3-ma · contraste (WCAG 1.4.3, 4,5:1)", () => {
  it("① « Meine Verfügbarkeit » (.mx-q-plan .mx-q-verf), clair et sombre", () => {
    chaque((m, t, b) => { const x = m.plan.verf; expect(`${t}@${b} présent`).toBe(`${t}@${b} ${x.da ? "présent" : "ABSENT"}`);
      expect([`${t}@${b}`, x.ratio >= SEUIL, x]).toEqual([`${t}@${b}`, true, x]); });
  });
  it("② « ✎ Bearbeiten » (.mx-bm.me .mx-mini)", () => {
    chaque((m, t, b) => { const x = m.chat.mini; if (!x.da) return; expect([`${t}@${b}`, x.ratio >= SEUIL, x]).toEqual([`${t}@${b}`, true, x]); });
  });
  it("③ l'heure de la bulle « moi » (.mx-tm2)", () => {
    chaque((m, t, b) => { const x = m.chat.tm2; if (!x.da) return; expect([`${t}@${b}`, x.ratio >= SEUIL, x]).toEqual([`${t}@${b}`, true, x]); });
  });
  it("④ le compteur d'onglet (.mx-tseg > button > i)", () => {
    chaque((m, t, b) => { const x = m.chat.tsegI; if (!x.da) return; expect([`${t}@${b}`, x.ratio >= SEUIL, x]).toEqual([`${t}@${b}`, true, x]); });
  });
  it("⑤ la pastille non-lu (.mx-ub)", () => {
    chaque((m, t, b) => { const x = m.chat.ub; if (!x.da) return; expect([`${t}@${b}`, x.ratio >= SEUIL, x]).toEqual([`${t}@${b}`, true, x]); });
  });
  it("⑥ « Einschalten » (.mx-team-push .mx-btn)", () => {
    chaque((m, t, b) => { const x = m.chat.push; if (!x.da) return; expect([`${t}@${b}`, x.ratio >= SEUIL, x]).toEqual([`${t}@${b}`, true, x]); });
  });
  it("⑦ var(--mx-rot) est définie : .mx-q-ws-p li.rot porte une couleur À ELLE, lisible", () => {
    chaque((m, t, b) => { const x = m.heute.wsRot; if (!x) return;
      expect([`${t}@${b} couleur propre`, x.rot !== x.normal, x]).toEqual([`${t}@${b} couleur propre`, true, x]);
      expect([`${t}@${b} lisible`, x.ratio >= SEUIL, x]).toEqual([`${t}@${b} lisible`, true, x]); });
  });
});

describe("W3-ma · cibles tactiles (WCAG 2.5.5, 44 px — zone ::after comprise)", () => {
  it("⑧ « Vollbild » (.mx-team-voll)", () => {
    chaque((m, t, b) => { const x = m.chat.voll; if (!x.da) return;
      expect([`${t}@${b}`, x.zoneB >= ZIEL && x.zoneH >= ZIEL, x]).toEqual([`${t}@${b}`, true, x]); });
  });
  it("⑨ la recherche (label.mx-team-suche)", () => {
    chaque((m, t, b) => { const x = m.chat.suche; if (!x.da) return;
      expect([`${t}@${b}`, x.zoneB >= ZIEL && x.zoneH >= ZIEL, x]).toEqual([`${t}@${b}`, true, x]); });
  });
  it("⑩ faux positifs de la sonde : la zone ::after de la maison fait déjà 44 (emoji, onglets, Später, Schließen)", () => {
    chaque((m, t, b) => { for (const k of ["fpEmoji", "fpTseg", "fpIb0"]) { const x = m.chat[k]; if (!x || !x.da) continue;
        expect([`${t}@${b} ${k}`, x.zoneB >= ZIEL && x.zoneH >= ZIEL, x]).toEqual([`${t}@${b} ${k}`, true, x]); }
      const x = m.profil.fpX; if (x && x.da) expect([`${t}@${b} fpX`, x.zoneB >= ZIEL && x.zoneH >= ZIEL, x]).toEqual([`${t}@${b} fpX`, true, x]); });
  });
});
