// ============================================================
//  M9 · 04.12.2026 — LA CARTE « Plan geändert — Dokumente warten auf Aktualisierung » (ordre de la propriétaire :
//  « ne mets pas ceci à l'en-tête… déplace cet écran en bas de la page, fais attention au CSS »).
//  Le COMPOSANT RÉEL (PlanVeraltetLeiste.jsx, rendu serveur, 10 pièces inventées) dans Chromium, feuille ENTIÈRE de
//  la maison, police Inter, sous un Postfach factice, 390 et 1280, clair et sombre. Le banc ROUGIT si :
//   ① la carte est encore montée AVANT le Baustellen-Postfach (App.jsx) ;
//   ② une ligne est haute (1280 : > 56 px), le bouton est un gros bouton blanc (fond opaque, > 34 px, texte ≠ --t-klein),
//      ou la méta n'est pas en --t-klein --tx-muted ;
//   ③ plus de 3 pièces sont dépliées d'office, sans « Alle 10 anzeigen » (aria-expanded=false) ; le repli ne cache rien
//      quand il est ouvert (pvlSicht) ;
//   ④ le titre porte un fond (le « surlignage » de la capture était la sélection du navigateur, ::selection) ;
//   ⑤ la page déborde en largeur ou un bouton sort de la carte.
//  BANC_BILDER=<dossier> : une capture par contexte. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { css } from "../../styles.js";
import { chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";

const LISTE = Array.from({ length: 10 }, (_, i) => ({ kette: "k" + i, id: "d" + i, version: 18 - i, vorlage: ["baustellen-checkliste", "JOS-QM-FB-IBK-001", "kontrolle"][i % 3],
  baustelle: ["Musterstraße 12|0", "Bahnhof Nord|2", "Werkhof Süd|0"][i % 3], zeitraum: { von: "2026-11-02", bis: "2026-11-08" }, gruppe: "g" }));
vi.mock("../../lib/dokument/nachfuehrenAufKommando.js", () => ({ nachfuehrenAufKommandoAn: () => true, veraltetListe: () => LISTE, veraltetAbonnieren: () => () => {} }));
vi.mock("../../lib/roles.js", async (orig) => ({ ...(await orig()), darfSchreiben: () => true }));
const { default: PlanVeraltetLeiste } = await import("../../modules/phasec/PlanVeraltetLeiste.jsx");
const { pvlSicht } = await import("../../modules/phasec/planVeraltetSicht.js");

const HOST = "http://banc-schrift.invalid";
const INTER = fs.readFileSync("public/fonts/inter.css", "utf8").replace(/url\('\/fonts\//g, `url('${HOST}/fonts/`);
const BILDER = process.env.BANC_BILDER || "";
const KARTE = renderToStaticMarkup(createElement(PlanVeraltetLeiste, { data: {}, drole: "disposition" }));
const POSTFACH = '<section class="card" data-anker="postfach.stub" style="min-height:220px"><h2 style="margin:0">Baustellen-Postfach</h2><p class="hint">Dossier (factice)</p></section>';
const szene = (telefon) => `<div class="app-bg"><div class="shell">${telefon ? "" : '<aside class="side no-print"></aside>'}<main class="main"><div class="content">${POSTFACH}${KARTE}`
  + `<span id="klein" style="font-size:var(--t-klein);color:var(--tx-muted)">0</span></div></main></div></div>`;
const KONTEXTE = [[390, false], [390, true], [1280, false], [1280, true]];
let c = null;
const M = {};
beforeAll(async () => {
  c = await chromiumOeffnen();
  if (!c.browser) return;
  for (const [breite, dunkel] of KONTEXTE) {
    const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 } });
    await ctx.route(/^https?:\/\//, (x) => x.abort());
    await ctx.route((u) => u.href.startsWith(HOST + "/fonts/"), (x) => x.fulfill({ contentType: "font/woff2", body: fs.readFileSync("public" + new URL(x.request().url()).pathname) }));   // posée APRÈS : la dernière route gagne
    const p = await ctx.newPage();
    await p.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${INTER}\n${css}\nhtml,body{margin:0;font-family:var(--jf)}</style></head><body>${szene(breite < 640)}</body></html>`);
    await p.evaluate(async () => { await document.fonts.load("600 16px Inter"); await document.fonts.ready; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });
    await p.waitForTimeout(300);
    M[`${breite}-${dunkel ? "dunkel" : "hell"}`] = await p.evaluate(() => {
      const q = (s) => document.querySelector(s), cs = (e) => getComputedStyle(e);
      const karte = q('[data-anker="plan-veraltet.leiste"]'), kr = karte.getBoundingClientRect(), klein = cs(q("#klein"));
      const zeilen = [...karte.querySelectorAll('[data-anker="plan-veraltet.stueck"]')].map((z) => {
        const b = z.querySelector("button"), bs = cs(b), br = b.getBoundingClientRect(), meta = cs(z.querySelector(".pvl-meta"));
        return { name: z.querySelector(".pvl-name").textContent, h: z.getBoundingClientRect().height, kh: br.height, kgr: bs.fontSize, kfond: bs.backgroundColor, krechts: br.right, klinks: br.left, mgr: meta.fontSize, mfarbe: meta.color };
      });
      const alle = q('[data-anker="plan-veraltet.alle"]'), titel = q(".pvl-titel");
      return { zeilen, alle: alle && { text: alle.textContent.trim(), exp: alle.getAttribute("aria-expanded") }, titelFond: cs(titel).backgroundColor, kopfFond: cs(titel.parentElement).backgroundColor,
        unterPostfach: q('[data-anker="postfach.stub"]').getBoundingClientRect().bottom <= kr.top, karteRechts: kr.right, karteLinks: kr.left,
        kleinGr: klein.fontSize, muted: klein.color, breite: document.documentElement.scrollWidth, fenster: window.innerWidth };
    });
    if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await p.screenshot({ path: path.join(BILDER, `plan-veraltet-${breite}-${dunkel ? "dunkel" : "hell"}.png`), fullPage: true }); }
    await ctx.close();
  }
}, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("carte Plan geändert (04.12) — en bas, compacte, repliée", () => {
  it("Chromium disponible", () => { expect(c && c.browser, c && c.grund).toBeTruthy(); });
  it("① App.jsx monte la carte APRÈS le Baustellen-Postfach", () => {
    const s = fs.readFileSync("src/legacy/App.jsx", "utf8");
    const pf = s.indexOf('{view==="postfach"&&<BaustellenPostfach'), pv = s.indexOf('{view==="postfach"&&<PlanVeraltetLeiste data={data} drole={drole} toast={props.toast}/>}');
    expect(pf).toBeGreaterThan(0); expect(pv).toBeGreaterThan(pf);
    expect(s.slice(pf, pv)).toContain("setLnState={props.setLnState}/>}");
  });
  it("③ pvlSicht : 3 d'office, tout une fois déplié, rien de replié sous 4", () => {
    expect(pvlSicht(LISTE, false)).toHaveLength(3);
    expect(pvlSicht(LISTE, true)).toHaveLength(10);
    expect(pvlSicht(LISTE.slice(0, 3), false)).toHaveLength(3);
  });
  for (const [breite, dunkel] of KONTEXTE) {
    const k = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`${k} ① sous le Postfach ; ③ 3 lignes + « Alle 10 anzeigen »`, () => {
      const m = M[k];
      expect(m.unterPostfach).toBe(true);
      expect(m.zeilen).toHaveLength(3);
      expect(m.alle).toEqual({ text: "Alle 10 anzeigen", exp: "false" });
      for (const z of m.zeilen) expect(z.name, "nom du type avec sa majuscule").toMatch(/^[A-ZÄÖÜ]/);
    });
    it(`${k} ② lignes compactes, bouton secondaire normal, méta --t-klein muted`, () => {
      const m = M[k];
      for (const z of m.zeilen) {
        if (breite >= 1280) expect(z.h, "une ligne").toBeLessThanOrEqual(56);
        expect(z.kh).toBeLessThanOrEqual(34);
        expect(z.kgr).toBe(m.kleinGr);
        expect(z.kfond, "pas de gros bouton blanc").toBe("rgba(0, 0, 0, 0)");
        expect(z.mgr).toBe(m.kleinGr); expect(z.mfarbe).toBe(m.muted);
      }
    });
    it(`${k} ④ le titre sans fond ; ⑤ ni débordement ni bouton hors carte`, () => {
      const m = M[k];
      expect(m.titelFond).toBe("rgba(0, 0, 0, 0)"); expect(m.kopfFond).toBe("rgba(0, 0, 0, 0)");
      expect(m.breite).toBeLessThanOrEqual(m.fenster);
      for (const z of m.zeilen) { expect(z.krechts).toBeLessThanOrEqual(m.karteRechts); expect(z.klinks).toBeGreaterThanOrEqual(m.karteLinks); }
    });
  }
});
