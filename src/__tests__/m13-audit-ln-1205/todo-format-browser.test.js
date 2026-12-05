// ============================================================
//  M13 · 05.12.2026 · AUDIT TODO (relance M3 07:55Z) — « Meine Aufgaben » sous la carte de PROD EXACTE.
//  La carte : fixtures/carte-prod-afd5b1e51c-0801.json (relevée par M3 avec outils/m4/carte-md5.mjs, 1370 clés,
//  md5 ef46ff04285f), posée TELLE QUELLE par `_readFromFuerBank` ; le banc vérifie son md5 dans la page.
//  Vrai navigateur (vite + Chromium), monde ?dev=dispo&welt=komm, Administrator, réseau bloqué hors 127.0.0.1.
//  Mesuré sur l'écran (hors « Meine Ziele » / « Tagesziele » / « Wochenziele » / « Berichte » : module tagesbericht et
//  boîte Bericht, hors de ce lot) :
//   ① aucun emoji d'affichage dans les cartes, les titres et les boutons (les icônes sont au trait) ;
//   ② aucun titre de section en MAJUSCULES ;
//   ③ aucun texte en italique ;
//   ④ 390 : dans chaque System-Vorschlag, la priorité et « Übernehmen » sont sur une même ligne.
//  Rouge sur afd5b1e51c : ① 🤖 📅 ⏰ 📌 ✍ 🗒 ☀ ⏳ 🔔 ; ② « SYSTEM-VORSCHLÄGE », « MEINE AUFGABEN — … » ; ③ « System-Radar … » ;
//  ④ le bouton seul sur sa ligne.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { readFileSync } from "node:fs";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../..");
const KARTE = JSON.parse(readFileSync(path.join(HIER, "fixtures/carte-prod-afd5b1e51c-0801.json"), "utf8"));
const form = (m) => "{\n" + Object.keys(m).sort().map((k) => JSON.stringify(k) + ": " + JSON.stringify(m[k])).join(",\n") + "\n}";
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex").slice(0, 12);
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function aufgaben(breite, dunkel) {
  const mobil = breite < 600;
  const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 844 : 900 }, ...(mobil ? { hasTouch: true, isMobile: true } : {}),
    reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  for (let n = 0; n < 480 && !(await page.locator(".side [data-view=todos], [data-view=todos]").count()); n++) {
    const p = page.getByText("Administrator", { exact: true }).first();
    if (await p.count()) await p.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(250);
  }
  const ist = await page.evaluate(`import("/src/data/backendFlag.js").then((m) => { m._readFromFuerBank(${JSON.stringify(KARTE)}); const z = m.konfigZuletzt() || {};
    return "{\\n" + Object.keys(z).sort().map((k) => JSON.stringify(k) + ": " + JSON.stringify(z[k])).join(",\\n") + "\\n}"; })`);
  expect(md5(ist), "carte de prod dans la page").toBe(md5(form(KARTE)));
  await page.waitForTimeout(800);
  await page.evaluate(() => (document.querySelector(".side [data-view=todos]") || document.querySelector("[data-view=todos]")).click());
  await page.waitForSelector('[data-anker="todos"] .kf-item', { timeout: 60000 });
  await page.waitForTimeout(1500);
  return { ctx, page };
}

const MESSEN = () => {
  const BILD = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{23F0}-\u{23FF}\u{2B50}\u{2263}]/u;
  const wurzel = document.querySelector('[data-anker="todos"]');
  const fremdSec = (e) => { const s = e.closest(".sec"); const t = s && s.querySelector(".sec-t"); return !!(e.closest('[data-anker="einsatzleiter-todos-ziele-bericht"],[data-anker^="tagesbericht"]') || (t && /Ziele|Bericht/i.test(t.textContent))); };
  const sicht = (e) => e.checkVisibility() && !fremdSec(e);
  const eigen = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
  const alle = [...wurzel.querySelectorAll("*")].filter(sicht);
  return {
    emoji: [...new Set(alle.filter((e) => BILD.test(eigen(e))).map((e) => eigen(e).slice(0, 30)))],
    gross: [...wurzel.querySelectorAll(".sec-t")].filter(sicht).map((t) => t.textContent.trim()).filter((t) => /[A-ZÄÖÜ]{3}/.test(t) && t.replace(/[^A-Za-zÄÖÜäöü]/g, "") === t.replace(/[^A-Za-zÄÖÜäöü]/g, "").toUpperCase()),
    kursiv: [...new Set(alle.filter((e) => eigen(e) && getComputedStyle(e).fontStyle === "italic").map((e) => eigen(e).slice(0, 30)))],
    vorschlag: [...wurzel.querySelectorAll(".kf-item")].filter(sicht).filter((k) => /Übernehmen/.test(k.textContent)).map((k) => {
      const chip = k.querySelector(".kf-item-h>.kf-chip"), knopf = [...k.querySelectorAll(".kf-item-h>button")].find((b) => /Übernehmen/.test(b.textContent));
      if (!chip || !knopf) return null;
      const a = chip.getBoundingClientRect(), b = knopf.getBoundingClientRect();
      return Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2) <= 6 ? "" : k.querySelector(".kf-item-t").textContent.trim().slice(0, 30);
    }).filter((x) => x !== null),
  };
};

describe("M13 · audit TODO — « Meine Aufgaben » sous la carte de prod exacte", () => {
  for (const [breite, dunkel] of [[390, true], [1280, false]]) {
    it(`${breite} ${dunkel ? "sombre" : "clair"} : icônes au trait, casse normale, pas d'italique${breite < 600 ? ", Vorschlag sur une ligne" : ""}`, async () => {
      const { ctx, page } = await aufgaben(breite, dunkel);
      const m = await page.evaluate(MESSEN);
      await ctx.close();
      expect(m.emoji, "emoji d'affichage").toEqual([]);
      expect(m.gross, "titre en MAJUSCULES").toEqual([]);
      expect(m.kursiv, "texte en italique").toEqual([]);
      expect(m.vorschlag.length, "des System-Vorschläge sont mesurés").toBeGreaterThan(0);
      if (breite < 600) expect(m.vorschlag.filter(Boolean), "priorité et « Übernehmen » sur une même ligne").toEqual([]);
    }, 300000);
  }
  it("aucune requête hors de 127.0.0.1", () => { expect(fremd).toEqual([]); });
});
