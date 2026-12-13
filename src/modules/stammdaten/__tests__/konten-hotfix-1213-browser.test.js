// ============================================================
//  Z1 HOTFIX 5 (13.12) — « Konten prüfen » MESURÉ dans Chromium (scène browser/konten-hotfix-1213.jsx).
//  2560×1080 (21:9 du bureau), 1920, 1440, 390 ; clair et sombre : aucun débord horizontal (page ni panneau), aucun texte
//  coupé, contraste ≥ 4.5 de tout texte, aucun <select> ni input date. Puis les gestes : la liste de choix (recherche),
//  « Mit Akte verknüpfen » → l'orphelin disparaît ; « Konto deaktivieren » → la fiche n'a plus de double ; « Einladen ».
//  KH_CAPTURES=<dossier> : les captures.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/stammdaten/__tests__/browser/konten-hotfix-1213.html";
const CAPTURES = process.env.KH_CAPTURES || "";
const P = "[data-anker='stammdaten.konten-pruefung']";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const MESSEN = (sel) => {
  // les couleurs telles que Chromium les PEINT (color-mix rend « color(srgb …) ») : fonds composés du document à l'élément, puis le texte
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const px = () => [...cx.getImageData(0, 0, 1, 1).data].slice(0, 3);
  const lum = ([r, g, b]) => [r, g, b].map((v) => { const w = v / 255; return w <= 0.03928 ? w / 12.92 : ((w + 0.055) / 1.055) ** 2.4; }).reduce((s, w, i) => s + w * [0.2126, 0.7152, 0.0722][i], 0);
  const kontrast = (el) => {
    let o = 1; for (let e = el; e; e = e.parentElement) o *= +getComputedStyle(e).opacity;
    if (o < 1) return 21;   // geste désactivé (atténué exprès)
    const stapel = []; for (let e = el; e; e = e.parentElement) stapel.unshift(getComputedStyle(e).backgroundColor);
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = getComputedStyle(document.body).backgroundColor; cx.fillRect(0, 0, 1, 1);
    for (const b of stapel) { cx.fillStyle = b; cx.fillRect(0, 0, 1, 1); }
    const g = px(); cx.fillStyle = getComputedStyle(el).color; cx.fillRect(0, 0, 1, 1); const t = px();
    const [h, d] = [lum(t), lum(g)].sort((x, y) => y - x); return (h + 0.05) / (d + 0.05);
  };
  const wurzel = document.querySelector(sel);
  const texte = [...wurzel.querySelectorAll("*")].filter((e) => e.offsetParent !== null && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  const schwach = texte.map((e) => ({ t: e.textContent.trim().slice(0, 40), k: Math.round(kontrast(e) * 100) / 100 })).filter((x) => x.k < 4.5);
  const r = wurzel.getBoundingClientRect();
  const raus = [...wurzel.querySelectorAll("*")].filter((e) => e.offsetParent !== null).filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.right > r.right + 0.5 || b.left < r.left - 0.5); }).map((e) => e.className || e.tagName).slice(0, 5);
  const gekappt = texte.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible" && !e.matches("ul,input")).map((e) => e.textContent.trim().slice(0, 30));
  return { debord: document.documentElement.scrollWidth - window.innerWidth, schwach, raus, gekappt, text: wurzel.innerText,
    verboten: wurzel.querySelectorAll("select, input[type=date], input[type=datetime-local]").length, log: document.getElementById("log").textContent };
};

async function seite(breite, dark) {
  const page = await browser.newPage({ viewport: { width: breite, height: 1080 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(basis + SEITE + (dark ? "?dark=1" : ""));
  await page.waitForSelector(P + " h3", { timeout: 90000 });
  await page.waitForTimeout(400);
  return page;
}
const bild = async (page, name) => { if (CAPTURES) await page.screenshot({ path: path.join(CAPTURES, `${name}.png`), fullPage: true }); };

describe("Konten prüfen : 2560 / 1920 / 1440 / 390 × clair / sombre", () => {
  for (const breite of [2560, 1920, 1440, 390]) for (const dark of [false, true]) {
    const tag = `${breite}-${dark ? "dunkel" : "hell"}`;
    it(tag, async () => {
      const page = await seite(breite, dark);
      const a = await page.evaluate(MESSEN, P);
      await bild(page, `uebersicht-${tag}`);
      expect(a.debord, tag).toBeLessThanOrEqual(0);
      expect(a.raus, tag).toEqual([]);
      expect(a.schwach, tag).toEqual([]);
      expect(a.verboten).toBe(0);
      expect(a.text).toContain("Konten prüfen");
      expect(a.text).toContain("17 Mitarbeiter ohne App-Zugang");
      // la liste de choix ouverte, cherchée ; le bandeau ouvert
      await page.click("[data-anker='stammdaten.konten-pruefung.verknuepfen']");
      await page.click(".khf-band-auf");
      await page.fill(".khf-such", "testhof");
      await page.waitForTimeout(150);
      const b = await page.evaluate(MESSEN, P);
      await bild(page, `wahl-offen-${tag}`);
      expect(b.debord, tag).toBeLessThanOrEqual(0);
      expect(b.raus, tag).toEqual([]);
      expect(b.gekappt, tag).toEqual([]);
      expect(b.schwach, tag).toEqual([]);
      expect(b.verboten).toBe(0);
      expect(b.text).toMatch(/\d+ von 17/);
      await page.close();
    }, 120000);
  }
});

describe("les gestes", () => {
  it("chercher, verknüpfen → l'orphelin disparaît ; deaktivieren → plus de double ; einladen", async () => {
    const page = await seite(1440, false);
    await page.click("[data-anker='stammdaten.konten-pruefung.verknuepfen']");
    expect(await page.locator(".khf-wahl").count()).toBe(17);
    await page.fill(".khf-such", "zzzz-nichts");
    expect(await page.locator(".khf-leer").innerText()).toContain("Keine passende Personalakte");
    await page.fill(".khf-such", "emil test");
    expect(await page.locator(".khf-wahl").count()).toBe(1);
    const erste = await page.locator(".khf-wahl").first().getAttribute("data-akte");
    await page.locator(".khf-wahl").first().click();
    await page.waitForTimeout(100);
    let m = await page.evaluate(MESSEN, P);
    expect(m.log).toContain(`verknuepft:konto-waise:${erste}`);
    expect(m.text).not.toContain("verwaist.konto@josan-bank.test");
    expect(m.text).toContain("16 Mitarbeiter ohne App-Zugang");
    await page.locator("[data-anker='stammdaten.konten-pruefung.deaktivieren']").first().click();
    await page.locator("[data-anker='stammdaten.konten-pruefung.deaktivieren']").first().click();
    await page.waitForTimeout(100);
    m = await page.evaluate(MESSEN, P);
    expect(m.text).not.toContain("Zweites Konto derselben Akte");
    await page.click(".khf-band-auf");
    await page.locator("[data-anker='stammdaten.konten-pruefung.einladen']:not([disabled])").first().click();
    m = await page.evaluate(MESSEN, P);
    expect(m.log).toMatch(/eingeladen:ma\d+/);
    expect(await page.locator("[data-anker='stammdaten.konten-pruefung.einladen'][disabled]").count()).toBe(2);   // sans e-mail
    await bild(page, "nach-den-gesten-1440-hell");
    await page.close();
  }, 120000);
});
