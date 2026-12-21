// ============================================================
//  04.12.2026 · M40-BV1 — PORTE VISUELLE du lot B1 (ordre de la propriétaire, travail/M10/PORTE-VISUELLE-1204.md) :
//  les écrans que B1 touche — le board « Unbestätigt » (correction nue #2) et la cloche « bitte bestätigen »
//  (clé einsatzsteuerung:avis_eine_pro_woche_1204, correction nue #3). Chromium, vraie feuille de l'app dans la coque
//  `.app-bg .shell main.content`, carte des clés de PROD (+ les deux clés du lot), 390 et 1280, clair et sombre,
//  DONNÉES INVENTÉES, réseau bloqué hors 127.0.0.1.
//  Bornes : 0 erreur JS, 0 débordement horizontal, case à cocher sur la ligne de son libellé ; board : ≤ 2 graisses
//  par carte, pastille « Stufe » de la hauteur de ses voisines, contraste AA du texte des cartes, aucun emoji isolé
//  (D3 de M40 ; sauf le 📤 de `ub-erst-senden`, figé par deux bancs).
//  Mesuré et écrit (pas borné : NotificationCenter est commun, hors lot) : graisses du panneau de la cloche.
//  Captures : $B1_BILDER (sinon aucune).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/b1/browser-b1/porte-visuelle.html";
const BILDER = process.env.B1_BILDER || "";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async (s, breite, dark) => {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, ...(BILDER ? { deviceScaleFactor: 2 } : {}) });
  page.__fehler = []; page.on("pageerror", (e) => page.__fehler.push(e.message));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?s=${s}&dark=${dark ? 1 : 0}`, { timeout: 120000 });
  await page.waitForFunction(() => window.__bereit === true);
  await page.waitForTimeout(600);
  return page;
};
const messen = () => {
  const d = document.documentElement;
  const sichtbar = (e) => e.offsetParent !== null || getComputedStyle(e).position === "fixed";
  const mitText = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const rgb = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return null; const p = m[1].split(",").map((x) => parseFloat(x)); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const grund = (e) => { for (let x = e; x; x = x.parentElement) { const c = rgb(getComputedStyle(x).backgroundColor); if (c && c.a > 0.5 && getComputedStyle(x).backgroundImage === "none") return c; } return null; };
  const kontrast = (e) => { const f = rgb(getComputedStyle(e).color); const g = grund(e); if (!f || !g) return null; const a = lum(f), b = lum(g); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
  const karten = [...document.querySelectorAll(".ub.rf-komm-best > .sec")].filter(sichtbar).map((k) => {
    const t = [...k.querySelectorAll("*")].filter((e) => sichtbar(e) && mitText(e));
    const schwach = t.map((e) => ({ text: e.textContent.trim().slice(0, 30), k: kontrast(e) })).filter((x) => x.k !== null && x.k < 4.5);
    // D3 (M40) : aucun emoji isolé dans les cartes, sauf le 📤 de `ub-erst-senden` que deux bancs figent
    const EMOJI = /[\u{1F300}-\u{1FAFF}\u{23E9}-\u{23FA}\u{2600}-\u{26FF}]/u;   // pictogrammes ; ✓ ✕ (dingbats) restent des signes de texte
    const emoji = t.filter((e) => !e.closest("[data-testid='ub-erst-senden']") && [...e.childNodes].some((n) => n.nodeType === 3 && EMOJI.test(n.textContent))).map((e) => e.textContent.trim().slice(0, 30));
    return { gewichte: [...new Set(t.map((e) => getComputedStyle(e).fontWeight))].sort(), schwach, emoji };
  });
  const stufen = [...document.querySelectorAll(".ub-stufe")].filter(sichtbar).map((e) => {
    const nachbar = e.parentElement.querySelector(".kf-chip,.ub-chip"); return { h: e.getBoundingClientRect().height, nachbar: nachbar ? nachbar.getBoundingClientRect().height : null };
  });
  const panel = document.querySelector(".nbell-panel");
  const panelGewichte = panel ? [...new Set([...panel.querySelectorAll("*")].filter((e) => sichtbar(e) && mitText(e)).map((e) => getComputedStyle(e).fontWeight))].sort() : [];
  const kaesten = [...document.querySelectorAll("input[type=checkbox]")].filter(sichtbar).map((c) => { const l = c.closest("label") || (c.id && document.querySelector(`label[for='${c.id}']`)); if (!l) return null;
    const rc = c.getBoundingClientRect(); const tn = [...l.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()); if (!tn) return null; const rg = document.createRange(); rg.selectNodeContents(tn); const rt = rg.getBoundingClientRect();
    return Math.abs((rc.top + rc.bottom) / 2 - (rt.top + rt.bottom) / 2) < rt.height; }).filter((x) => x !== null);
  return { scroll: d.scrollWidth - d.clientWidth, karten, stufen, panelGewichte, kaestenNebenLabel: kaesten.every(Boolean), text: document.body.innerText.slice(0, 300) };
};
const BERICHT = [];

describe("B1 · porte visuelle — écrans du lot sous la carte de prod", () => {
  for (const s of ["unbest", "glocke"]) it(`${s} : 390/1280 × clair/sombre — 0 erreur, 0 débordement, cases sur leur ligne`, async () => {
    for (const breite of [390, 1280]) for (const dark of [false, true]) {
      const page = await oeffnen(s, breite, dark);
      const m = await page.evaluate(messen);
      BERICHT.push({ s, breite, dark, scroll: m.scroll, karten: m.karten.map((k) => k.gewichte.join("/")), panel: m.panelGewichte.join("/"), schwach: m.karten.flatMap((k) => k.schwach) });
      if (BILDER) await page.screenshot({ path: path.join(BILDER, `${s}-${breite}-${dark ? "dunkel" : "hell"}.png`), fullPage: true });
      expect(page.__fehler, `${s} ${breite} ${dark}`).toEqual([]);
      expect(m.text.length, `${s} : la scène rend quelque chose`).toBeGreaterThan(10);
      expect(m.scroll, `${s} ${breite} ${dark} : débordement horizontal`).toBeLessThanOrEqual(0);
      expect(m.kaestenNebenLabel, `${s} ${breite} : case à cocher hors de la ligne de son libellé`).toBe(true);
      if (s === "unbest") {
        expect(m.karten.length, "les quatre cartes du board").toBe(4);
        for (const k of m.karten) {
          expect(k.gewichte.length, `${breite} ${dark} : graisses ${k.gewichte}`).toBeLessThanOrEqual(2);
          expect(k.schwach, `${breite} ${dark} : texte sous AA`).toEqual([]);
          expect(k.emoji, `${breite} ${dark} : emoji isolés`).toEqual([]);
        }
        expect(m.stufen.length, "la pastille Stufe est là").toBeGreaterThan(0);
        for (const st of m.stufen) expect(st.h, `${breite} : « Stufe » ${st.h}px à côté d'une puce de ${st.nachbar}px`).toBeLessThanOrEqual((st.nachbar || 24) + 4);
      }
      await page.close();
    }
  }, 300000);
  it("mesures écrites", () => { if (BILDER) fs.writeFileSync(path.join(BILDER, "messung.json"), JSON.stringify(BERICHT, null, 1)); expect(BERICHT.length).toBe(8); });
});
