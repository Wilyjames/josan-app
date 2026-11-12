// GARDIEN (plus « .rouge ») : cette faute est corrigée sur la tête du train express — le banc n'est plus là pour prouver
// le rouge mais pour empêcher le retour. Le rouge d'origine, chiffré, est gardé dans le commentaire ci-dessous et dans
// HOTFIX-TEAM-CSS/RAPPORT.md (branche de travail m2/hotfix-team-css-1111).
// ROUGE VOULU : dans Team › Aufgaben, « Für meine Abteilung übernehmen » est collé au bord gauche de la colonne (x = 0, la ligne commence à 8, son texte à 92), sans air — à verdir par HOTFIX-TEAM-CSS/1-dispoteam-aufgaben-uebernehmen.patch (src/modules/dispoteam/komm/kommRubriken.css, règle ajoutée en fin de fichier)
// ============================================================
//  HOTFIX-TEAM-CSS-1 (le propriétaire, 11.11.2026 : « hotfix css Team dispo (computer et tel) c'est une catastrophe ») —
//  banc NAVIGATEUR (Chromium, Vite), scène browser/aufgaben.jsx (panneau réel, feuilles réelles, aucun réseau).
//  Vu dans l'app (build de prod local, monde de banc, Einsatzleitung, 1900×980 / 1440×900 / 390×844 / 360×740) :
//  bouton à x = 0, 283 × 38 (44 au téléphone), ligne à x = 8, texte de la ligne à x = 92.
//  La règle jugée : le geste d'une ligne se range SOUS le texte de cette ligne (même bord gauche, ± 2 px),
//  garde de l'air à droite et en dessous (≥ 8 px), ne sort jamais de la colonne, et reste ≥ 44 px au téléphone.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/hotfix-team-css-1111/browser/aufgaben.html";
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function messen(width, height) {
  const tel = width < 700;
  const page = await browser.newPage({ viewport: { width, height }, ...(tel ? { isMobile: true, hasTouch: true } : {}) });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + SEITE);
  await page.waitForSelector('[data-anker^="team.aufgabe.uebernehmen."]', { timeout: 90000 });
  // au bureau, la colonne de Team fait 30 % de l'écran (432 px à 1440, 570 px à 1900) ; au téléphone, tout l'écran.
  await page.addStyleTag({ content: `#root{width:${tel ? width : Math.round(width * 0.3)}px}` });
  const m = await page.evaluate(() => [...document.querySelectorAll('[data-anker^="team.aufgabe.uebernehmen."]')].map((btn) => {
    const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, w: b.width, h: b.height }; };
    const wrap = btn.parentElement, row = wrap.querySelector(".row");
    const danach = wrap.nextElementSibling;   // la ligne suivante : l'air sous le bouton se mesure jusqu'à elle (la marge sort de l'enveloppe)
    return { btn: r(btn), wrap: r(wrap), row: r(row), body: r(row.querySelector(".body")), danach: danach ? r(danach) : null }; }));
  await page.close();
  return m;
}

describe("HOTFIX-TEAM-CSS-1 · Team › Aufgaben : « Für meine Abteilung übernehmen » appartient à sa ligne", () => {
  for (const [w, h] of [[1900, 980], [1440, 900], [390, 844], [360, 740]]) {
    it(`${w}×${h} : sous le texte de la ligne, de l'air à droite et dessous, dans la colonne`, async () => {
      const m = await messen(w, h);
      expect(m.length, "deux tâches à prendre dans la scène").toBe(2);
      for (const z of m) {
        expect(z.body.l - z.row.l, "témoin : le texte de la ligne est en retrait de l'avatar").toBeGreaterThan(40);
        expect(Math.abs(z.btn.l - z.body.l), `bord gauche du bouton (${z.btn.l}) = bord gauche du texte (${z.body.l})`).toBeLessThanOrEqual(2);
        expect(z.wrap.r - z.btn.r, "air à droite").toBeGreaterThanOrEqual(8);
        expect(z.danach, "témoin : une ligne suit").not.toBeNull();
        expect(z.danach.t - z.btn.b, "air entre le bouton et la ligne suivante").toBeGreaterThanOrEqual(8);
        expect(z.btn.t, "le bouton suit la ligne").toBeGreaterThanOrEqual(z.row.b - 1);
        if (w < 700) expect(z.btn.h, "au doigt : 44 px").toBeGreaterThanOrEqual(44);
      }
      expect(fremd).toEqual([]);
    }, 120000);
  }
});
