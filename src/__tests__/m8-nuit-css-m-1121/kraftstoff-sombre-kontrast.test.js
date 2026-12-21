// ============================================================
//  M8.css-mobile · nuit du 21.11.2026 · lot css-sombre-kraftstoff (base 3858760959) — BANC ROUGE PUIS VERT.
//
//  Mesuré au navigateur (vite + Chromium, monde ?dev=dispo&welt=komm, profil Administrator,
//  réseau bloqué hors 127.0.0.1), Kraftstoff › « Belege & Konten » et › « Zuordnung », thème SOMBRE,
//  à 390 px comme à 1280 px (les règles sont hors @media) :
//    .kf-frei (« Freigegeben: »)                 vert  #2A6B45 sur #1B222D = 2,50:1
//    .kf-bew-b.pos (solde / mouvement positif)   vert  #2A6B45 sur #151B24 = 2,71:1
//    .kf-pruef-h (« Prüfung — du entscheidest…») bleu  #2E5C8A sur #16202B = 2,36:1
//    .kf-vt (« Σ Pauschale Besondere Fahrten »)  or    #8A6A1F sur #26221A = 3,14:1
//    .kf-vh (phrase sous le montant pauschal)    ambre #7A5A12 sur #26221A = 2,49:1
//  Aucune de ces cinq classes n'avait de règle [data-theme=dark]. En clair elles passent (≥ 6,3:1).
//
//  ROUGE : sombre < 4,5:1.   VERT : sombre ≥ 4,5:1 ; clair : encre INCHANGÉE (témoin, couleur exacte).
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

const KLASSEN = [".kf-frei", ".kf-bew-b.pos", ".kf-pruef-h", ".kf-vt", ".kf-vh"];
// encre du thème clair, telle qu'elle est sur la base (témoin : le lot ne la change pas)
const HELL = { ".kf-frei": "rgb(42, 107, 69)", ".kf-bew-b.pos": "rgb(42, 107, 69)", ".kf-pruef-h": "rgb(46, 92, 138)", ".kf-vt": "rgb(138, 106, 31)", ".kf-vh": "rgb(122, 90, 18)" };

const MESSEN = (klassen) => {
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  // fond : première couche opaque en remontant ; un dégradé (clair, .kf-vorschlag) ne se mesure pas ici
  const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage !== "none") return null; const c = rgb(s.backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return rgb(getComputedStyle(document.body).backgroundColor).slice(0, 3); };
  const aus = [];
  for (const k of klassen) for (const e of document.querySelectorAll(k)) {
    if (!(e.getBoundingClientRect().width > 0)) continue;
    const s = getComputedStyle(e), f = rgb(s.color).slice(0, 3), b = fond(e);
    const ratio = b ? Math.round(((Math.max(lum(f), lum(b)) + 0.05) / (Math.min(lum(f), lum(b)) + 0.05)) * 100) / 100 : null;
    aus.push({ klasse: k, farbe: s.color, fond: b ? "rgb(" + b.join(",") + ")" : "dégradé", ratio });
  }
  return aus;
};

async function kraftstoff(breite, dunkel) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, hasTouch: breite < 600, isMobile: breite < 600, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view=fuel]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  await page.evaluate(() => document.querySelector(".side [data-view=fuel]").click());
  await page.waitForSelector("[data-anker='kraftstoff.reiter-belege']", { state: "attached", timeout: 60000 });
  await page.evaluate(() => document.querySelector("[data-anker='kraftstoff.reiter-belege']").click());
  await page.waitForSelector(".kf-pruef-h", { timeout: 60000 });
  await page.waitForTimeout(600);
  const belege = await page.evaluate(MESSEN, KLASSEN);
  await page.evaluate(() => [...document.querySelectorAll(".kf-lt button")].find((e) => /^🛠/.test(e.textContent.trim())).click());
  await page.waitForSelector(".kf-vt", { timeout: 60000 });
  await page.waitForTimeout(600);
  const zuordnung = await page.evaluate(MESSEN, KLASSEN);
  const thema = await page.evaluate(() => document.documentElement.dataset.theme);
  await ctx.close();
  return { thema, alle: [...belege, ...zuordnung] };
}

describe.each([390, 1280])("css-sombre-kraftstoff · Kraftstoff (Disposition) à %i px", (breite) => {
  it("sombre : les cinq encres se lisent (≥ 4,5:1)", async () => {
    const m = await kraftstoff(breite, true);
    expect(m.thema).toBe("dark");
    for (const k of KLASSEN) expect(m.alle.filter((x) => x.klasse === k).length, `${k} est à l'écran`).toBeGreaterThan(0);
    const schwach = m.alle.filter((x) => !(x.ratio >= 4.5)).map((x) => `${x.klasse} ${x.farbe} sur ${x.fond} = ${x.ratio}`);
    expect([...new Set(schwach)]).toEqual([]);
  }, 240000);

  it("clair : l'encre des cinq classes est inchangée (témoin)", async () => {
    const m = await kraftstoff(breite, false);
    expect(m.thema).toBe("light");
    for (const k of KLASSEN) {
      const farben = [...new Set(m.alle.filter((x) => x.klasse === k).map((x) => x.farbe))];
      expect(farben, k).toEqual([HELL[k]]);
    }
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 240000);
});
