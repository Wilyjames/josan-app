// ============================================================
//  NETZ · LOT T3 (M10-A6, 04.12 ; clé netz:signal_einmal_1204) — PORTE VISUELLE (PORTE-VISUELLE-1204, DESIGN-PROJEKTE-LN-1204).
//  Le lot n'a AUCUN composant ni CSS neuf : sous AN, la Glocke montre une ligne par fait (« · Auch gemeldet: … ») au lieu de
//  deux ou trois. Ce banc monte le VRAI NotificationCenter (scène signal-einmal-buehne.jsx, liste passée par einmalFalten
//  comme `list(who)`), clés d'en-tête de la prod + glocke:panel_v2, et mesure à 390 et 1280, clair et sombre :
//   ① aucun débordement horizontal (page et panneau), le panneau tient dans l'écran ;
//   ② une ligne par fait : 7 cloches brutes → 5 lignes (le refus de Tankanfrage reste à part, décision M10 n° 73) ;
//     la ligne repliée garde titre, texte, « Auch gemeldet » ;
//   ③ au plus 2 graisses par carte ; toutes les cartes ont la même marge intérieure ;
//   ④ contraste du texte ≥ 4,5:1 (AA) sur le fond de la carte ;
//   ⑤ aucun émoji ajouté par le lot (le texte replié n'en porte pas).
//  TÉMOIN clé AUS : 7 lignes (le doublon d'hier). Captures si T3_CAPTURES est posé. Aucune requête hors 127.0.0.1.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const CAPTURES = process.env.T3_CAPTURES || null;
const FAELLE = [[390, 844, "hell"], [390, 844, "dunkel"], [1280, 900, "hell"], [1280, 900, "dunkel"]];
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
const buehne = (page, an) => page.evaluate(`import("/src/lib/zwilling/__tests__/signal-einmal-buehne.jsx").then((m) => m.zeigen({ an: ${an ? "true" : "false"} }))`);

function messen() {
  const p = document.querySelector('[data-anker="buehne-panel"]'); const r = p.getBoundingClientRect();
  const sichtbar = (e) => !!e.offsetParent && e.getClientRects().length > 0;
  const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u;
  const farbe = (s) => (String(s).match(/[\d.]+/g) || []).slice(0, 4).map(Number);
  const hintergrund = (e) => { for (let x = e; x; x = x.parentElement) { const f = farbe(getComputedStyle(x).backgroundColor); if (f.length < 4 || f[3] > 0) return f.slice(0, 3); } return [255, 255, 255]; };
  const karten = [...p.querySelectorAll(".nc-item")].filter(sichtbar).map((c) => {
    const cs = getComputedStyle(c);
    const textEl = [...c.querySelectorAll("*")].filter((e) => sichtbar(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
    const graisses = [...new Set(textEl.map((e) => getComputedStyle(e).fontWeight))];
    const kontraste = textEl.map((e) => ({ fg: farbe(getComputedStyle(e).color).slice(0, 3), bg: hintergrund(e), t: e.textContent.trim().slice(0, 40) }));
    return { text: c.textContent, pl: cs.paddingLeft, pr: cs.paddingRight, pt: cs.paddingTop, graisses, kontraste, rechts: c.getBoundingClientRect().right };
  });
  return { links: r.left, rechts: r.right, unten: r.bottom, vw: innerWidth, vh: innerHeight,
    seiteBreit: document.documentElement.scrollWidth, karten, emoji: karten.some((k) => /Auch gemeldet/.test(k.text) && EMOJI.test(k.text.split("Auch gemeldet")[1] || "")) };
}
const lum = (rgb) => { const f = rgb.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
const kontrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
async function capture(page, name) {
  if (!CAPTURES) return;
  fs.mkdirSync(CAPTURES, { recursive: true });
  await page.screenshot({ path: path.join(CAPTURES, name + ".png") });
}

describe("TÉMOIN — clé AUS : la Glocke d'hier, une ligne par cloche", () => {
  it("390 clair : 7 lignes pour 5 faits", async () => {
    const { ctx, page } = await seite(390, 844, "hell");
    try {
      expect(await buehne(page, false)).toBe(7);
      await page.waitForSelector('[data-anker="buehne-panel"] .nc-item', { timeout: 30000 });
      await page.waitForTimeout(400);
      const m = await page.evaluate(messen);
      expect(m.karten.length).toBe(7);
      expect(m.karten.some((k) => /Auch gemeldet/.test(k.text))).toBe(false);
      await capture(page, "aus-390-hell");
    } finally { await ctx.close(); }
  }, 300000);
});

describe("clé AN — une ligne par fait, présentation de la Glocke intacte", () => {
  it.each(FAELLE)("%i×%i %s", async (w, h, theme) => {
    const { ctx, page, fehler } = await seite(w, h, theme);
    try {
      expect(await buehne(page, true)).toBe(5);
      await page.waitForSelector('[data-anker="buehne-panel"] .nc-item', { timeout: 30000 });
      await page.waitForTimeout(400);
      const m = await page.evaluate(messen);
      // ①
      expect(m.seiteBreit, "aucun défilement horizontal de la page").toBeLessThanOrEqual(m.vw);
      expect(m.links).toBeGreaterThanOrEqual(0);
      expect(m.rechts).toBeLessThanOrEqual(m.vw);
      for (const k of m.karten) expect(k.rechts, "carte dans le panneau").toBeLessThanOrEqual(m.rechts + 0.5);
      // ②
      expect(m.karten.length).toBe(5);
      const tuev = m.karten.filter((k) => /TÜV-Termin planen/.test(k.text) && /T3-AB 100/.test(k.text));
      expect(tuev.length, "TÜV du véhicule 1 (deux adresses) : une seule ligne").toBe(1);
      expect(m.karten.filter((k) => /Kraftstoff-Anfrage abgelehnt/.test(k.text)).length, "le refus : sa propre ligne (décision 73)").toBe(1);
      const beleg = m.karten.filter((k) => /Tankbeleg fehlt/.test(k.text));
      expect(beleg.length, "Beleg : une seule ligne").toBe(1);
      expect(beleg[0].text).toMatch(/Auch gemeldet: Tankbeleg fehlt seit 3 Tagen/);
      // ③
      for (const k of m.karten) {
        expect(k.graisses.length, "graisses : " + k.graisses.join(",")).toBeLessThanOrEqual(2);
        expect([k.pl, k.pr, k.pt]).toEqual([m.karten[0].pl, m.karten[0].pr, m.karten[0].pt]);
      }
      // ④
      for (const k of m.karten) for (const x of k.kontraste) expect(kontrast(x.fg, x.bg), x.t).toBeGreaterThanOrEqual(4.5);
      // ⑤
      expect(m.emoji).toBe(false);
      expect(fehler).toEqual([]);
      await capture(page, `an-${w}-${theme}`);
    } finally { await ctx.close(); }
  }, 300000);
});
