// ============================================================
//  M8.css-mobile · nuit du 21.11.2026 · lot css-sombre-ckl-akte (base 3858760959) — BANC ROUGE PUIS VERT.
//
//  Mesuré au navigateur (vite + Chromium, monde ?dev=dispo&welt=komm, profil Administrator,
//  réseau bloqué hors 127.0.0.1) : Baustellen-Postfach › « Checkliste » (Baustellen-Checkliste),
//  bouton « Akte anlegen und Entwurf erzeugen » ([data-anker="checkliste.akte-anlegen"]).
//  La règle d'ancre le peint « en creux » (fond var(--flaeche), encre var(--tinte)) ; en SOMBRE la
//  règle [data-theme=dark] .ckl-akt-btn{color:var(--akzent-tinte)} — écrite pour le bouton or —
//  l'emporte : encre #221A08 sur fond #1B222D, le libellé ne se lit plus.
//
//  Vu à l'écran à 390 px, sombre, le 21.11 à 03:1xZ (capture au bus : css-sombre-ckl-akte/avant-sombre.png).
//
//  ROUGE : sombre < 4,5:1.   VERT : sombre ≥ 4,5:1 ; clair : encre INCHANGÉE (témoin) ;
//  le bouton or voisin (.ckl-akt-btn sans cette ancre) garde son encre dans les deux thèmes.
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

const AKTE = "[data-anker='checkliste.akte-anlegen']";
const GOLD = ".ckl-akt-btn:not([data-anker='checkliste.akte-anlegen'])";
const KLASSEN = [AKTE, GOLD];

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

async function checkliste(breite, dunkel) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, hasTouch: breite < 600, isMobile: breite < 600, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view=postfach]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  await page.evaluate(() => document.querySelector(".side [data-view=postfach]").click());
  await page.waitForSelector("[data-anker='bau-postfach.checkliste']", { timeout: 60000 });
  await page.waitForTimeout(800);
  // Le bouton réel n'existe que tant que la Baustelle n'a PAS d'Akte, et le monde de démonstration ne tient pas
  // cet état de façon stable (vu à 03:1xZ, « Akte zugeordnet » ensuite). Le banc mesure donc la FEUILLE DE STYLE
  // de l'app chargée : deux boutons témoins AJOUTÉS au document (rien n'est retiré du DOM de React), l'un avec
  // la classe et l'ancre du bouton « Akte anlegen… », l'autre avec la classe seule (le bouton or).
  await page.evaluate(() => {
    const kasten = document.createElement("div"); kasten.className = "ckl"; kasten.setAttribute("data-m8-zeuge", "1");
    kasten.innerHTML = '<button type="button" class="ckl-akt-btn" data-anker="checkliste.akte-anlegen">Akte anlegen und Entwurf erzeugen</button><button type="button" class="ckl-akt-btn">Zeitraum übernehmen</button>';
    document.body.appendChild(kasten);
  });
  const alle = await page.evaluate(MESSEN, KLASSEN);
  const thema = await page.evaluate(() => document.documentElement.dataset.theme);
  await ctx.close();
  return { thema, alle };
}

describe.each([390, 1280])("css-sombre-ckl-akte · Baustellen-Checkliste à %i px", (breite) => {
  it("sombre : « Akte anlegen und Entwurf erzeugen » se lit (≥ 4,5:1), le bouton or aussi", async () => {
    const m = await checkliste(breite, true);
    expect(m.thema).toBe("dark");
    for (const k of KLASSEN) expect(m.alle.filter((x) => x.klasse === k).length, `${k} est à l'écran`).toBeGreaterThan(0);
    const schwach = m.alle.filter((x) => !(x.ratio >= 4.5)).map((x) => `${x.klasse} ${x.farbe} sur ${x.fond} = ${x.ratio}`);
    expect([...new Set(schwach)]).toEqual([]);
    expect([...new Set(m.alle.filter((x) => x.klasse === GOLD).map((x) => x.farbe))], "encre du bouton or, sombre").toEqual(["rgb(34, 26, 8)"]);
  }, 240000);

  it("clair : les deux encres sont inchangées (témoin)", async () => {
    const m = await checkliste(breite, false);
    expect(m.thema).toBe("light");
    for (const k of KLASSEN) expect([...new Set(m.alle.filter((x) => x.klasse === k).map((x) => x.farbe))], k).toEqual(["rgb(28, 32, 39)"]);
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 240000);
});
