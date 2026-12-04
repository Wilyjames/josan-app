// ============================================================
//  NETZ · LOT T3-bis (M40-T3B, 04.12 ; clé netz:signal_einmal_kanaele_1204) — PORTE VISUELLE (PORTE-VISUELLE-1204,
//  DESIGN-PROJEKTE-LN-1204). Le lot n'a AUCUN composant ni CSS neuf : sous AN, dans « Mein Tagesbericht › KW », la ligne
//  d'un fait déjà repris dans la TodoEcke montre « Aufgabe läuft · <statut> » au lieu du bouton « Als Aufgabe ». Ce banc
//  monte le VRAI bloc WochenVorrat (scène signal-einmal-kanaele-buehne.jsx), clés d'en-tête de la prod, variantes
//  tb-modul simple et data-design, et mesure à 390 et 1280, clair et sombre :
//   ① aucun débordement horizontal (page et bloc) ;
//   ② le fait repris : « Aufgabe läuft », sans « Als Aufgabe » ; un nom (décision 76) et un autre fait gardent leur bouton ;
//   ③ au plus 2 graisses par ligne de fait ; même marge intérieure pour toutes les lignes ; boutons à la même hauteur ;
//   ④ contraste du texte ≥ 4,5:1 (AA) ;
//   ⑤ aucun émoji ; 0 erreur JS ; aucune requête hors 127.0.0.1.
//  TÉMOIN clé AUS : les deux faits offrent « Als Aufgabe » (l'écran d'hier). Captures si T3B_CAPTURES est posé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const CAPTURES = process.env.T3B_CAPTURES || null;
const FAELLE = [390, 1280].flatMap((w) => ["hell", "dunkel"].flatMap((theme) => [true, false].map((design) => [w, w < 1200 ? 844 : 900, theme, design])));
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"),
    logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 180000);
afterAll(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
  expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
});

async function seite(w, h, theme) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", hasTouch: w < 1200 });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* refusé */ } });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Einsatzleitung", { exact: true }).first().click({ timeout: 180000 });
  await page.waitForSelector('[data-anker="schale-glocke-knopf"]', { state: "attached", timeout: 180000 });
  await page.waitForTimeout(1000);
  return { ctx, page, fehler };
}
// Chaîne, pas une fonction : vitest réécrit `import()` dans le source du banc.
const buehne = (page, an, design) => page.evaluate(`import("/src/modules/tagesbericht/__tests__/signal-einmal-kanaele-buehne.jsx").then((m) => m.zeigen({ an: ${an ? "true" : "false"}, design: ${design ? "true" : "false"} }))`);

function messen() {
  const b = document.querySelector('[data-anker="buehne-vorrat"] .tb-vorrat'); const r = b.getBoundingClientRect();
  const sichtbar = (e) => !!e.offsetParent && e.getClientRects().length > 0;
  const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u;
  const farbe = (s) => (String(s).match(/[\d.]+/g) || []).slice(0, 4).map(Number);
  const hintergrund = (e) => { for (let x = e; x; x = x.parentElement) { const f = farbe(getComputedStyle(x).backgroundColor); if (f.length < 4 || f[3] > 0) return f.slice(0, 3); } return [255, 255, 255]; };
  const faelle = [...b.querySelectorAll("li.tb-vorrat-fall")].filter(sichtbar).map((c) => {
    const cs = getComputedStyle(c);
    const textEl = [...c.querySelectorAll("*")].filter((e) => sichtbar(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
    const graisses = [...new Set(textEl.map((e) => getComputedStyle(e).fontWeight))];
    const kontraste = textEl.map((e) => ({ fg: farbe(getComputedStyle(e).color).slice(0, 3), bg: hintergrund(e), t: e.textContent.trim().slice(0, 40) }));
    const knoepfe = [...c.querySelectorAll("button")].filter(sichtbar).map((k) => Math.round(k.getBoundingClientRect().height));
    const cr = c.getBoundingClientRect();
    return { id: c.getAttribute("data-fall"), text: c.textContent, aufgabeKnopf: !!c.querySelector('[data-geste="aufgabe"]'),
      laeuft: !!c.querySelector(".tb-vorrat-aufgabe"), pl: cs.paddingLeft, pr: cs.paddingRight, pt: cs.paddingTop,
      graisses, kontraste, knoepfe, links: cr.left, rechts: cr.right };
  });
  return { links: r.left, rechts: r.right, vw: innerWidth, seiteBreit: document.documentElement.scrollWidth,
    blockBreit: b.scrollWidth - b.clientWidth, faelle, emoji: EMOJI.test(b.textContent) };
}
const lum = (rgb) => { const f = rgb.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
const kontrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
async function capture(page, name) {
  if (!CAPTURES) return;
  fs.mkdirSync(CAPTURES, { recursive: true });
  const el = page.locator('[data-anker="buehne-vorrat"] .tb-vorrat');
  await page.screenshot({ path: path.join(CAPTURES, name + ".png") });
  await el.screenshot({ path: path.join(CAPTURES, name + "-block.png") });
}
const fall = (m, id) => m.faelle.find((f) => f.id === id);

describe("TÉMOIN — clé AUS : l'écran d'hier, chaque fait offre « Als Aufgabe »", () => {
  it.each([[390, 844, "hell"], [1280, 900, "dunkel"]])("%i×%i %s", async (w, h, theme) => {
    const { ctx, page, fehler } = await seite(w, h, theme);
    try {
      await buehne(page, false, true);
      await page.waitForSelector('[data-anker="buehne-vorrat"] li.tb-vorrat-fall', { timeout: 30000 });
      await page.waitForTimeout(400);
      const m = await page.evaluate(messen);
      for (const id of ["beleg_fehlt:anf-t3b-0001", "kraftstoff_offen:anf-t3b-0002"]) {
        expect(fall(m, id).aufgabeKnopf, id).toBe(true);
        expect(fall(m, id).laeuft, id).toBe(false);
      }
      expect(fehler).toEqual([]);
      await capture(page, `aus-${w}-${theme}`);
    } finally { await ctx.close(); }
  }, 300000);
});

describe("clé AN — le fait repris dans la TodoEcke dit « Aufgabe läuft », présentation intacte", () => {
  it.each(FAELLE)("%i×%i %s design=%s", async (w, h, theme, design) => {
    const { ctx, page, fehler } = await seite(w, h, theme);
    try {
      await buehne(page, true, design);
      await page.waitForSelector('[data-anker="buehne-vorrat"] li.tb-vorrat-fall', { timeout: 30000 });
      await page.waitForTimeout(400);
      const m = await page.evaluate(messen);
      // ①
      expect(m.seiteBreit, "aucun défilement horizontal de la page").toBeLessThanOrEqual(m.vw);
      expect(m.blockBreit, "aucun défilement horizontal du bloc").toBeLessThanOrEqual(0);
      expect(m.links).toBeGreaterThanOrEqual(0);
      expect(m.rechts).toBeLessThanOrEqual(m.vw);
      for (const f of m.faelle) expect(f.rechts, "ligne dans le bloc").toBeLessThanOrEqual(m.rechts + 0.5);
      // ②
      expect(m.faelle.length).toBe(5);
      for (const [id, status] of [["beleg_fehlt:anf-t3b-0001", "in_arbeit"], ["kraftstoff_offen:anf-t3b-0002", "zugewiesen"]]) {
        expect(fall(m, id).laeuft, id).toBe(true);
        expect(fall(m, id).text).toContain(`Aufgabe läuft · ${status}`);
        expect(fall(m, id).aufgabeKnopf, id).toBe(false);
      }
      expect(fall(m, "beleg_fehlt:anf-t3b-0003").text).toContain("Aufgabe läuft · offen");
      expect(fall(m, "beleg_fehlt:anf-t3b-0004").aufgabeKnopf, "refId différent (décision 76)").toBe(true);
      expect(fall(m, "kraftstoff_offen:anf-t3b-0005").aufgabeKnopf).toBe(true);
      // ③
      for (const f of m.faelle) {
        expect(f.graisses.length, f.id + " graisses : " + f.graisses.join(",")).toBeLessThanOrEqual(2);
        expect([f.pl, f.pr, f.pt], f.id).toEqual([m.faelle[0].pl, m.faelle[0].pr, m.faelle[0].pt]);
        expect(new Set(f.knoepfe).size, f.id + " boutons de même hauteur").toBeLessThanOrEqual(1);
      }
      // ④
      for (const f of m.faelle) for (const x of f.kontraste) expect(kontrast(x.fg, x.bg), x.t).toBeGreaterThanOrEqual(4.5);
      // ⑤
      expect(m.emoji).toBe(false);
      expect(fehler).toEqual([]);
      await capture(page, `an-${w}-${theme}${design ? "" : "-ohne-design"}`);
    } finally { await ctx.close(); }
  }, 300000);
});
