// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-ckl-wer (EMPILÉ sur css-d-survol, ed7175eb3f) — BANC ROUGE PUIS VERT.
//
//  Baustellen-Postfach (?dev=dispo, profil Administrator, fenêtre 1280 × 800) › « Checkliste » : un point coché
//  (« Nicht geprüft · A.1.1 » → coché, dans le monde LOCAL jetable du banc) affiche sous sa case la trace
//  « qui a contrôlé, quand, à quel titre » (.ckl-ok-wer, styles.js l. 21293). Elle garde en SOMBRE l'encre
//  du clair ${C.slate} : #5F6672 sur le fond sombre de la fenêtre = 2,57:1.
//
//  ROUGE : sombre < 4,5:1.   VERT : sombre ≥ 4,5:1, clair inchangé ≥ 4,5:1.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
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

// 22.11 (M8) : sous charge, au PREMIER contexte (Vite froid), la fenêtre Checkliste ne s'ouvrait pas en 8 × 20 s
// (« point A.1.1 absent — fenêtre : aucune », 2 fois sur 3 sur la prod 3208) ; le 2e contexte, serveur chaud, passait.
// On rejoue UNE fois dans un contexte neuf — seulement sur cette absence ; la mesure du contraste ne change pas.
async function trace(dunkel) {
  try { return await traceEinmal(dunkel); }
  catch (e) { if (!/point A\.1\.1 absent/.test(String(e && e.message))) throw e; return traceEinmal(dunkel); }
}

async function traceEinmal(dunkel) {
  const sel = ".ckl-ok-wer";
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  const profil = page.getByRole("button").filter({ hasText: /^Administrator/ }).first();
  await profil.waitFor({ state: "visible", timeout: 120000 });
  await profil.click();
  await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" });
  await page.waitForTimeout(1500);
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
  await page.evaluate(() => document.querySelector("[data-anker='menue-eintrag-postfach']").click());
  const punkt = page.locator("[aria-label='Nicht geprüft · A.1.1']").first();
  const knopf = page.locator("[data-anker='bau-postfach.checkliste']").first();
  await knopf.waitFor({ state: "visible", timeout: 120000 });
  for (let versuch = 0; versuch < 8; versuch++) {   // sous charge, la vue ou la liste se montent tard : on reclique seulement si aucune fenêtre n'est ouverte
    if (!(await page.locator(".phc-voile").count())) await knopf.evaluate((e) => e.click()).catch(() => {});   // clic DOM : sous charge le clic souris était intercepté
    if (await punkt.waitFor({ state: "attached", timeout: 20000 }).then(() => true, () => false)) break;
    const voile = page.locator(".phc-voile");   // fenêtre ouverte sans liste : on la referme pour rouvrir au tour suivant
    if (await voile.count()) { await page.keyboard.press("Escape"); await page.waitForTimeout(500); if (await voile.count()) await voile.getByRole("button", { name: /✕|Schließen/ }).first().click({ timeout: 5000 }).catch(() => {}); }
  }
  if (!(await punkt.count())) {
    const fenster = ((await page.locator(".phc-voile").first().innerText().catch(() => "aucune")) || "").replace(/\s+/g, " ").slice(0, 300);
    await ctx.close().catch(() => {});
    throw new Error("point A.1.1 absent — fenêtre : " + fenster);
  }
  await punkt.scrollIntoViewIfNeeded({ timeout: 60000 });
  await punkt.click({ timeout: 60000 });   // monde local du banc, jeté à la fin
  await page.waitForSelector(".ckl-ok-wer", { timeout: 60000 });
  await page.waitForTimeout(400);
  const m = await page.evaluate((sel) => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
    const e = document.querySelector(sel); let t = e;
    const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n = tw.nextNode(); n; n = tw.nextNode()) { if (/[\p{L}\p{N}]/u.test(n.nodeValue)) { t = n.parentElement; break; } }
    const f = rgb(getComputedStyle(t).color).slice(0, 3), b = fond(e), a = lum(f), c = lum(b);
    return { thema: document.documentElement.dataset.theme, hover: e.matches(":hover"), text: e.textContent.trim().slice(0, 20), farbe: getComputedStyle(t).color, fond: "rgb(" + b.join(",") + ")",
      ratio: Math.round(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)) * 100) / 100 };
  }, sel);
  await ctx.close();
  return m;
}

describe("css-d-ckl-wer · la trace d'un point coché de la Checkliste se lit (≥ 4,5:1) à 1280 px", () => {
  for (const dunkel of [false, true]) {
    it(`${dunkel ? "sombre" : "clair (inchangé)"} : « qui a contrôlé, quand » ≥ 4,5:1`, async () => {
      const m = await trace(dunkel);
      expect(m.thema).toBe(dunkel ? "dark" : "light");
      expect(m.text.length).toBeGreaterThan(0);
      expect(m.ratio, `« ${m.text} » ${m.farbe} sur ${m.fond}`).toBeGreaterThanOrEqual(4.5);
      expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
    }, 480000);
  }
});
