// ============================================================
//  M8.css-mobile · nuit du 21.11.2026 · lot css-m-antrag-zeile (base 3858760959) — BANC ROUGE PUIS VERT.
//
//  Vu par M8.personal dans le monde de banc (captures travail/M8/NUIT-1121/personal/r9-zurueck-frisch/
//  an-weg-390-hell.png) : écran Anträge du Mitarbeiter (App.jsx, MaAntraege, « Meine Anträge »), 390 px,
//  ligne d'un Antrag « eingereicht » qui porte le bouton « ↩ Antrag zurückziehen » : le texte de la demande
//  (.antr-item > .grow) est écrasé dans une colonne d'UN caractère, lettres à la verticale ; le bouton et la
//  pastille EINGEREICHT prennent toute la largeur.
//
//  Le banc MESURE LES FEUILLES RÉELLES (vite + Chromium, ?dev=ma&mid=enno-sandmark, 390 × 844 tactile, réseau
//  bloqué hors 127.0.0.1). L'écran MaAntraege ne s'atteint pas dans le monde de démonstration : la ligne est
//  posée en SONDE dans le vrai conteneur (.maapp .macontent), avec le balisage exact de App.jsx (.antr-list >
//  .antr-item > .antrag-ic.sm + .grow + button.btn-ghost.sm + .st-chip) — comme la sonde ⑦ de css-ma-1111.
//
//  ROUGE : la colonne du texte fait moins de 60 px.
//  VERT  : dans le @media (max-width:620px) existant, la ligne se replie : le texte garde sa ligne (≥ 250 px),
//          le bouton et la pastille passent dessous ; rien ne sort ; bouton ≥ 44 px de haut.
//  TÉMOIN 1280 px : la ligne reste sur UNE rangée (aucun repli).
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

async function zeile(breite, mobil) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", ...(mobil ? { hasTouch: true, isMobile: true } : {}) });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=ma&mid=enno-sandmark");
  await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 120000 });
  await page.waitForSelector(".maapp .macontent", { timeout: 60000 });
  await page.waitForTimeout(800);
  const m = await page.evaluate(() => {
    const h = document.querySelector(".maapp .macontent");
    const s = document.createElement("div"); s.className = "card"; s.id = "m8-sonde";
    s.innerHTML = '<div class="antr-list"><div class="antr-item"><span class="antrag-ic sm">🏖</span>'
      + '<div class="grow"><b>Urlaub / Abwesenheit</b><span class="antr-detail">Urlaub: Familienfeier, 27.11. bis 30.11. · 27.11.2026→30.11.2026</span></div>'
      + '<button type="button" class="btn-ghost sm" data-anker="ma-antrag-zurueckziehen">↩ Antrag zurückziehen</button>'
      + '<span class="st-chip eingereicht" data-anker="ma-antrag-status">eingereicht</span></div></div>';
    h.prepend(s);
    const z = s.querySelector(".antr-item"), g = z.querySelector(".grow"), b = z.querySelector("button"), c = z.querySelector(".st-chip"), zr = z.getBoundingClientRect();
    const o = { text: Math.round(g.getBoundingClientRect().width), textH: Math.round(g.getBoundingClientRect().height), knopfH: Math.round(b.getBoundingClientRect().height),
      eineReihe: Math.abs((b.getBoundingClientRect().top + b.getBoundingClientRect().height / 2) - (g.getBoundingClientRect().top + g.getBoundingClientRect().height / 2)) < 12,
      drin: [g, b, c].every((k) => k.getBoundingClientRect().right <= zr.right + 1 && k.getBoundingClientRect().left >= zr.left - 1),
      hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    return o;
  });
  await ctx.close();
  return m;
}

describe("css-m-antrag-zeile · « Meine Anträge » : le texte d'une demande garde sa largeur au téléphone (390 px)", () => {
  it("390 px : le texte ≥ 250 px, bouton et pastille dans la ligne, bouton ≥ 44 px", async () => {
    const m = await zeile(390, true);
    expect(m.text, `colonne du texte (hauteur ${m.textH})`).toBeGreaterThanOrEqual(250);
    expect(m.drin, "rien ne sort de la ligne").toBe(true);
    expect(m.knopfH).toBeGreaterThanOrEqual(44);
    expect(m.hScroll, "aucun défilement horizontal").toBeLessThanOrEqual(0);
  }, 240000);

  it("témoin 1280 px : la ligne reste sur une rangée", async () => {
    const m = await zeile(1280, false);
    expect(m.eineReihe, `texte ${m.text} px`).toBe(true);
    expect(m.text).toBeGreaterThanOrEqual(250);
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 240000);
});
