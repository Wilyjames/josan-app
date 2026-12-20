// ============================================================
//  12.12 · projekte:soll_lv_gruppen_1212 — MESURÉ dans Chromium : le VRAI écran Projekte › détail, la grille Soll d'un
//  projet INVENTÉ à la forme d'Offenbach (scène browser/soll-lv-1212.jsx), aucun réseau. 390 et 1440, clair ET sombre.
//   AN  : les 13 fonctions visibles et remplies (valeur ou valeur du LV), 4 bandeaux (01.01, 01.02, 03.02, sans position),
//         Kopf « Soll » = 22.500 h, aucune case qui déborde de sa colonne, aucun débordement horizontal de la page,
//         pas de bouton « + Funktion » ; au téléphone chaque carte porte son badge.
//   AUS : la grille d'hier (.pj-sm, pas de .pj-sl), les colonnes vides repliées au téléphone.
//  Captures : SOLL_LV_CAPTURES=<dossier> (sinon aucune image écrite).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/projekte/__tests__/browser/soll-lv-1212.html";
const JETZT = new Date("2026-12-12T11:00:00+01:00");
const BILDER = process.env.SOLL_LV_CAPTURES || "";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function szene(an, breite, dunkel) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.clock.setFixedTime(JETZT);
  await page.goto(`${basis}${SEITE}?an=${an ? 1 : 0}&dark=${dunkel ? 1 : 0}`);
  await page.waitForSelector("[data-pj-zentrale]", { timeout: 90000 });
  await page.locator(".kf-item-t, .kf-item b, .kf-liste b", { hasText: "BS OFF Musterplatz (erfunden)" }).filter({ visible: true }).first().click();
  await page.waitForSelector('[data-anker="projekte.soll"]', { timeout: 30000 });
  await page.waitForTimeout(400);
  const m = await page.evaluate(() => {
    const r = (e) => e.getBoundingClientRect();
    const sichtbar = (e) => e && r(e).height > 0 && getComputedStyle(e).display !== "none";
    const matrix = document.querySelector('[data-pj-soll="matrix"]');
    const spalten = [...matrix.querySelectorAll("[data-fn]")].filter(sichtbar);
    const leer = spalten.filter((s) => { const i = s.querySelector("[data-zeile=soll] input"); return !(i.value || i.placeholder); }).map((s) => s.dataset.fn);
    const ueberlauf = [];
    for (const s of spalten) { const b = r(s); for (const i of s.querySelectorAll("input")) { const x = r(i); if (x.left < b.left - 0.5 || x.right > b.right + 0.5) ueberlauf.push(s.dataset.fn); } }
    const baender = [...matrix.querySelectorAll(".pj-sl-band")].filter(sichtbar).map((b) => ({ text: b.textContent, cut: b.scrollWidth > b.clientWidth + 1 }));
    const tags = [...matrix.querySelectorAll("[data-pj-sl-tag]")].filter(sichtbar).length;
    const kopfSoll = [...document.querySelectorAll(".pj-kennzahlen .pj-mz, .pj-kennzahlen > *")].map((x) => x.textContent).find((t) => /^Soll/.test(t)) || "";
    return { an: matrix.dataset.sollLv === "an", spalten: spalten.map((s) => s.dataset.fn), leer, ueberlauf, baender, tags, kopfSoll,
      mehr: !!document.querySelector(".pj-sm-mehr") && sichtbar(document.querySelector(".pj-sm-mehr")),
      seite: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  if (BILDER) {
    const name = `soll-lv-${an ? "an" : "aus"}-${breite}-${dunkel ? "dunkel" : "hell"}`;
    await page.locator('[data-anker="projekte.soll"]').locator("xpath=ancestor::section[1]").screenshot({ path: path.join(BILDER, `${name}.png`) });
  }
  await page.close();
  return { ...m, fehler };
}

describe("12.12 · Soll aus den LV-Gruppen — Chromium", () => {
  for (const breite of [390, 1440]) for (const dunkel of [false, true]) {
    it(`AN · ${breite} · ${dunkel ? "dunkel" : "hell"}`, async () => {
      const m = await szene(true, breite, dunkel);
      expect(m.fehler).toEqual([]);
      expect(m.an).toBe(true);
      expect(m.spalten.length).toBe(13);
      expect(m.leer).toEqual([]);
      expect(m.ueberlauf).toEqual([]);
      expect(m.baender.length).toBe(4);
      if (breite === 390) { expect(m.tags).toBe(13); expect(m.baender.filter((b) => b.cut)).toEqual([]); }
      expect(m.kopfSoll).toContain("22500,0 h");
      expect(m.mehr).toBe(false);
      expect(m.seite).toBeLessThanOrEqual(0);
    }, 120000);
    it(`AUS · ${breite} · ${dunkel ? "dunkel" : "hell"}`, async () => {
      const m = await szene(false, breite, dunkel);
      expect(m.fehler).toEqual([]);
      expect(m.an).toBe(false);
      expect(m.baender.length).toBe(0);
      if (breite === 390) expect(m.spalten.length).toBeLessThan(13); else expect(m.spalten.length).toBe(13);
      expect(m.seite).toBeLessThanOrEqual(0);
    }, 120000);
  }
});
