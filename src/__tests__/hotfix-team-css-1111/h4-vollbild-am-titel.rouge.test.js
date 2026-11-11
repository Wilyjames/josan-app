// ROUGE VOULU : en tête de la colonne de gauche de Team, le geste « ⤢ Vollbild » / « ⤡ Zurück » est posé SUR la rangée du
// titre, 8 px devant lui, en texte nu — « + Vollbild Aufgaben » se lit comme un seul titre, et le titre perd le bord gauche
// de sa colonne (il ne s'aligne plus sur le texte qui le suit) — à verdir par HOTFIX-TEAM-CSS/4-dispoteam-vollbild-am-titel.patch
// ============================================================
//  HOTFIX-TEAM-CSS-4 (Wilfrid, 11.11.2026 : « 4 "+ Vollbild" collé au titre ») —
//  banc NAVIGATEUR (Chromium, Vite), scène browser/vollbild.jsx (sortie réelle + rubrique réelle, feuilles réelles, aucun réseau).
//  Vu dans l'app bâtie (monde de banc, Einsatzleitung, les 4 tailles, plein écran ET après « Zurück ») :
//  bord droit du geste → bord gauche du titre = 8 px partout (1900 : 423 → 431 ; 1440 : 413 → 421 ; 390 et 360 : 113 → 121).
//  LA RÈGLE JUGÉE est celle que la maison a DÉJÀ écrite pour les colonnes étroites (kommRahmen.css, commentaire de la l. 446) :
//  « la sortie et ses pastilles prennent leur propre rangée au-dessus du titre (le titre garde toute la largeur, rien ne se
//  chevauche) ». Donc : le titre commence au MÊME bord gauche que le texte de sa colonne (± 2 px), et le geste est AU-DESSUS
//  de lui, pas devant. Témoin : à 1100 px, où cette règle s'applique déjà, le banc est vert sans rien changer.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/hotfix-team-css-1111/browser/vollbild.html";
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

async function messen(width, height, voll) {
  const tel = width < 700;
  const page = await browser.newPage({ viewport: { width, height }, ...(tel ? { isMobile: true, hasTouch: true } : {}) });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + SEITE + (voll ? "" : "?voll=aus"));
  await page.waitForSelector('[data-anker="team.vollbild"] .km-voll-knopf', { timeout: 90000 });
  await page.waitForSelector("#left .lh h1", { timeout: 90000 });
  await page.waitForTimeout(200);   // le ResizeObserver de KommVollbild pose --team-voll-breite
  const m = await page.evaluate(() => {
    // Le bord gauche du TEXTE, pas de la boîte : `.rq-lead` porte son retrait en padding, le titre le reçoit de `.lh`.
    const r = (e) => { const b = e.getBoundingClientRect(); const pl = parseFloat(getComputedStyle(e).paddingLeft) || 0;
      return { l: Math.round(b.left + pl), kasten: Math.round(b.left), r: Math.round(b.right), t: Math.round(b.top), b: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height) }; };
    const knopf = document.querySelector('[data-anker="team.vollbild"] .km-voll-knopf');
    const titel = document.querySelector("#left .lh h1");
    const lead = document.querySelector("#left .rq-lead");   // le texte de la colonne, juste sous le titre : le bord gauche de référence
    return { knopf: r(knopf), titel: r(titel), lead: r(lead), wort: knopf.innerText.trim(),
      spalte: r(document.getElementById("left")), zeile: r(document.querySelector("#left .list .row")) };
  });
  await page.close();
  return m;
}

describe("HOTFIX-TEAM-CSS-4 · Team : la sortie du plein écran n'est pas collée au titre de la colonne", () => {
  for (const [w, h, zeuge] of [[1900, 980, false], [1440, 900, false], [1100, 900, true], [390, 844, false], [360, 740, false]]) {
    for (const voll of [true, false]) {
      it(`${w}×${h}${voll ? " (plein écran)" : " (après Zurück)"}${zeuge ? " — TÉMOIN : la règle de la maison s'y applique déjà" : ""} : le titre garde le bord gauche de sa colonne, le geste est au-dessus`, async () => {
        const m = await messen(w, h, voll);
        expect(m.wort, "le geste est bien celui du plein écran").toMatch(/Vollbild|Zurück/);
        expect(m.lead.w, "témoin : la colonne porte bien son texte").toBeGreaterThan(100);
        expect(Math.abs(m.titel.l - m.lead.l), `bord gauche du titre (${m.titel.l}) = bord gauche du texte de la colonne (${m.lead.l})`).toBeLessThanOrEqual(2);
        expect(m.knopf.b, `le geste est AU-DESSUS du titre (bas du geste ${m.knopf.b}, haut du titre ${m.titel.t})`).toBeLessThanOrEqual(m.titel.t);
        expect(fremd).toEqual([]);
      }, 120000);
    }
  }
});
