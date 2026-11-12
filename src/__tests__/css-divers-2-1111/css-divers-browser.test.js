// ============================================================
//  12.11.2026 · M3.css-divers-2 — wagon W4b-divers-2 (balayage CSS m3/css-balayage-1111).
//
//  Le banc du wagon W4, REPRIS tel quel dans ses mesures, sur un correctif qui
//  n'ajoute AUCUN fichier à `dist/assets` : les huit feuilles `.css` de module
//  du W4 (sept morceaux CSS de plus, build arrêté à 142 > MAX_ASSETS 140) sont
//  devenues UN SEUL texte, `modules/gemeinsam/diversLesbarStil.js`, posé dans
//  <head> depuis `DispoTeamLeiste` (l'écran de bureau le monte toujours).
//
//  Banc NAVIGATEUR (Chromium + vite, monde local ?dev=dispo&welt=komm ; aucun réseau hors 127.0.0.1).
//  ROUGE sur la tête prod (coord/train-ecrans-5 @8ccb1e3112), VERT avec la feuille du wagon.
//  Contraste : WCAG 2.x, couleur composée avec l'opacité de l'élément et de ses parents, sur le
//  premier fond opaque (ou semi-opaque composé) en remontant. Débordement : scrollWidth > clientWidth.
//  Les seuils et les sélecteurs sont ceux du W4 : mêmes chiffres, même preuve.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const WAHL = { admin: "Administrator", gf: "Geschäftsführung", dispo: "Einsatzleitung", buero: "Verwaltung" };
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]); });

async function schirm(profil, view, breite, theme) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite < 500 ? 780 : 900 }, reducedMotion: "reduce" });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* */ } });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText(WAHL[profil], { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  await page.evaluate((v) => document.querySelector(`.side [data-view="${v}"]`).click(), view);
  await page.waitForTimeout(1800);
  await page.evaluate(() => {
    const parse = (s) => { const n = (s.match(/[\d.]+/g) || []).map(Number);
      if (s.startsWith("color(")) return { r: n[0] * 255, g: n[1] * 255, b: n[2] * 255, a: n.length > 3 ? n[3] : 1 };
      return { r: n[0], g: n[1], b: n[2], a: n.length > 3 ? n[3] : 1 }; };
    const ueber = (o, u) => ({ r: o.r * o.a + u.r * (1 - o.a), g: o.g * o.a + u.g * (1 - o.a), b: o.b * o.a + u.b * (1 - o.a), a: 1 });
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const fond = (el) => { const schichten = []; for (let n = el; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c.a > 0) { schichten.push(c); if (c.a >= 1) break; } }
      let f = { r: 255, g: 255, b: 255, a: 1 }; for (let i = schichten.length - 1; i >= 0; i--) f = ueber(schichten[i], f); return f; };
    window.__kontrast = (el) => { let op = 1; for (let n = el; n; n = n.parentElement) op *= Number(getComputedStyle(n).opacity);
      const bg = fond(el); const fg = parse(getComputedStyle(el).color); fg.a *= op; const t = ueber(fg, bg);
      const [a, b] = [lum(t), lum(bg)].sort((x, y) => y - x); return Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100; };
    window.__ueber = (el) => el.scrollWidth - el.clientWidth;
  });
  return page;
}
const min = (xs) => xs.length ? Math.min(...xs) : null;
const max = (xs) => xs.length ? Math.max(...xs) : null;

describe("W4b-divers-2 · débordements", () => {
  it("dispoteam.leiste : « Team online » tient dans sa colonne à 320 px (avant +24 px)", async () => {
    const page = await schirm("dispo", "wa", 320, "hell");
    const r = await page.evaluate(() => { const e = document.querySelector('[data-anker="dispoteam.leiste"] .dt-ueber'); if (!e) return null;
      return { de: window.__ueber(e), droite: e.getBoundingClientRect().right, kopf: e.parentElement.getBoundingClientRect().right }; });
    expect(r, ".dt-ueber présent").not.toBeNull();
    expect(r.de, "« Team online » : scrollWidth − clientWidth").toBeLessThanOrEqual(0);
    await page.context().close();
  }, 240000);

  it("verlauf : l'heure « JJ.MM.AAAA, hh:mm » tient dans sa case à 320 px (avant +3 px)", async () => {
    const page = await schirm("admin", "verlauf", 320, "hell");
    const de = await page.evaluate(() => [...document.querySelectorAll(".vlf-e-h .vlf-zeit.w150")].map(window.__ueber));
    expect(de.length, "lignes du Verlauf").toBeGreaterThan(0);
    expect(max(de), "pire débordement de .vlf-zeit.w150 (px)").toBeLessThanOrEqual(0);
    await page.context().close();
  }, 240000);

  it("diagnose : les libellés des mini-cartes tiennent dans la carte à 768 px (avant +5…+25 px)", async () => {
    const page = await schirm("admin", "diagnose", 768, "hell");
    const de = await page.evaluate(() => [...document.querySelectorAll(".dg-grid .dg-mini .dg-mini-l")].map(window.__ueber));
    expect(de.length, "mini-cartes").toBeGreaterThan(0);
    expect(max(de), "pire débordement de .dg-mini-l (px)").toBeLessThanOrEqual(0);
    await page.context().close();
  }, 240000);
});

describe("W4b-divers-2 · contrastes", () => {
  for (const theme of ["hell", "dunkel"]) {
    it(`verlauf (${theme}) : la flèche « → » d'un changement ≥ 4,5:1 (avant 2,36:1 clair)`, async () => {
      const page = await schirm("admin", "verlauf", 1440, theme);
      const k = await page.evaluate(() => [...document.querySelectorAll(".vlf-e-f .vlf-wandel em")].map(window.__kontrast));
      expect(k.length, "changements affichés").toBeGreaterThan(0);
      expect(min(k), "pire contraste de « → »").toBeGreaterThanOrEqual(4.5);
      await page.context().close();
    }, 240000);

    it(`durchfuehrung (${theme}) : le tiret d'un écart vide ≥ 4,5:1 (avant 2,64:1 clair)`, async () => {
      const page = await schirm("dispo", "durchfuehrung", 768, theme);
      const k = await page.evaluate(() => [...document.querySelectorAll(".pkx-row .pk-diff .pk-leer")].map(window.__kontrast));
      expect(k.length, "tirets affichés").toBeGreaterThan(0);
      expect(min(k), "pire contraste de .pk-leer").toBeGreaterThanOrEqual(4.5);
      await page.context().close();
    }, 240000);

    it(`bestaetigungen (${theme}) : l'icône de liste vide ≥ 3:1 (avant 1,94:1 clair)`, async () => {
      const page = await schirm("admin", "bestaetigungen", 768, theme);
      const k = await page.evaluate(() => [...document.querySelectorAll(".sec-b .vw-leer .empty-ic")].map(window.__kontrast));
      expect(k.length, "listes vides").toBeGreaterThan(0);
      expect(min(k), "pire contraste de .empty-ic").toBeGreaterThanOrEqual(3);
      await page.context().close();
    }, 240000);
  }

  it("ln (sombre, 320 px) : période d'une carte et compteur du bereich actif ≥ 4,5:1 (avant 2,99 et 1,53)", async () => {
    const page = await schirm("admin", "ln", 320, "dunkel");
    const r = await page.evaluate(() => ({
      tag: [...document.querySelectorAll(".ln-card .ln-card-h .ln-card-tag")].map(window.__kontrast),
      zahl: [...document.querySelectorAll(".ln-bereiche>.ln-bereich .ln-bereich-zahl")].map(window.__kontrast),
    }));
    expect(r.tag.length, "cartes avec période").toBeGreaterThan(0);
    expect(r.zahl.length, "compteurs des bereiche").toBeGreaterThan(0);
    expect(min(r.tag), "pire contraste de .ln-card-tag").toBeGreaterThanOrEqual(4.5);
    expect(min(r.zahl), "pire contraste de .ln-bereich-zahl").toBeGreaterThanOrEqual(4.5);
    await page.context().close();
  }, 240000);
});

describe("W4b-divers-2 · KpiKachel (src/components)", () => {
  for (const theme of ["hell", "dunkel"]) {
    it(`ln (${theme}, 768 px) : le chiffre d'une Kpi en or ≥ 3:1, grand texte (avant « 0/19 » 2,36:1 clair)`, async () => {
      const page = await schirm("admin", "ln", 768, theme);
      const k = await page.evaluate(() => [...document.querySelectorAll(".rf-ln .kpi .kpi-row .kv")].map(window.__kontrast));
      expect(k.length, "Kpi de l'écran LN").toBeGreaterThan(0);
      expect(min(k), "pire contraste d'un chiffre de Kpi").toBeGreaterThanOrEqual(3);
      await page.context().close();
    }, 240000);
  }
});

describe("W4b-divers-2 · G3 (sous-wagon 2)", () => {
  it("entscheidungen (sombre) : le « ⓘ » d'un titre ≥ 4,5:1 (avant 3,05)", async () => {
    const page = await schirm("admin", "entscheidungen", 1440, "dunkel");
    const k = await page.evaluate(() => [...document.querySelectorAll(".ef-kopf-t .ef-h3 .ef-info")].map(window.__kontrast));
    expect(k.length, "titres avec ⓘ").toBeGreaterThan(0);
    expect(min(k), "pire contraste de .ef-info").toBeGreaterThanOrEqual(4.5);
    await page.context().close();
  }, 240000);
  for (const theme of ["hell", "dunkel"]) {
    it(`assistent (${theme}, 768 px) : marques, avis et porteurs du catalogue ≥ 4,5:1 (avant 4,07…4,32 clair, 3,98…4,12 sombre)`, async () => {
      const page = await schirm(theme === "hell" ? "dispo" : "buero", "assistent", 768, theme);   // sombre : la ligne verrouillée ne se voit qu'au profil Verwaltung
      const k = await page.evaluate(() => [...document.querySelectorAll(".kat-zeile .kat-marke, .kat-zeile .kat-hinweis, .kat-zeile .kat-traeger")].map(window.__kontrast));
      expect(k.length, "lignes du catalogue").toBeGreaterThan(0);
      expect(min(k), "pire contraste du catalogue").toBeGreaterThanOrEqual(4.5);
      await page.context().close();
    }, 240000);
  }
});
