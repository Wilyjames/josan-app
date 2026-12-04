// ============================================================
//  NETZ · LOT T3-bis (M40-T3B, 04.12 ; clé netz:signal_einmal_kanaele_1204) — PORTE VISUELLE (PORTE-VISUELLE-1204,
//  DESIGN-PROJEKTE-LN-1204). Le lot n'a AUCUN composant ni CSS neuf : sous AN, dans « Mein Tagesbericht › KW », la ligne
//  d'un fait déjà repris dans la TodoEcke montre « Aufgabe läuft · <statut> » au lieu du bouton « Als Aufgabe ». Ce banc
//  monte le VRAI bloc WochenVorrat (scène signal-einmal-kanaele-buehne.jsx), clés d'en-tête de la prod, variantes
//  tb-modul simple et data-design, et mesure à 390 et 1280, clair et sombre :
//   ① aucun débordement horizontal (page et bloc) ;
//   ② le fait repris : « Aufgabe läuft », sans « Als Aufgabe » ; un nom (décision 76) et un autre fait gardent leur bouton ;
//   ③ même marge intérieure pour toutes les lignes ; boutons à la même hauteur ; la clé n'ajoute AUCUNE graisse à l'écran
//     d'hier (relevé absolu par ligne dans messungen.json, jugé dans le rapport) ;
//   ④ contraste du texte ≥ 4,5:1 (AA), ou pas pire que l'écran d'hier ;
//   ⑤ aucun émoji ; 0 erreur JS ; aucune requête hors 127.0.0.1.
//  Chaque cas : TÉMOIN clé AUS (l'écran d'hier : les deux faits offrent « Als Aufgabe ») puis AN, même taille, même thème.
//  Captures et mesures si T3B_CAPTURES est posé.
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
  // le fond réellement vu : les couches semi-transparentes (color-mix) composées jusqu'au premier fond opaque
  const hintergrund = (e) => {
    const lagen = [];
    for (let x = e; x; x = x.parentElement) { const f = farbe(getComputedStyle(x).backgroundColor); const a = f.length < 4 ? 1 : f[3]; if (a > 0) lagen.push([f[0], f[1], f[2], a]); if (a >= 1) break; }
    let c = lagen.length && lagen[lagen.length - 1][3] >= 1 ? lagen.pop().slice(0, 3) : [255, 255, 255];
    while (lagen.length) { const [r, g, b, a] = lagen.pop(); c = [r * a + c[0] * (1 - a), g * a + c[1] * (1 - a), b * a + c[2] * (1 - a)]; }
    return c;
  };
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

const MESSUNGEN = {};
async function lauf(w, h, theme, an, design) {
  const { ctx, page, fehler } = await seite(w, h, theme);
  try {
    await buehne(page, an, design);
    await page.waitForSelector('[data-anker="buehne-vorrat"] li.tb-vorrat-fall', { timeout: 30000 });
    await page.waitForFunction(() => document.querySelectorAll('[data-anker="buehne-vorrat"] li.tb-vorrat-fall').length >= 5, null, { timeout: 30000 });
    await page.waitForTimeout(400);
    const m = await page.evaluate(messen);
    await capture(page, `${an ? "an" : "aus"}-${w}-${theme}${design ? "" : "-ohne-design"}`);
    return { m, fehler };
  } finally { await ctx.close(); }
}
const kurz = (m) => m.faelle.map((f) => ({ id: f.id, graisses: f.graisses, kontrastMin: Math.min(...f.kontraste.map((x) => kontrast(x.fg, x.bg))).toFixed(2) }));
afterAll(() => { if (CAPTURES) fs.writeFileSync(path.join(CAPTURES, "messungen.json"), JSON.stringify(MESSUNGEN, null, 1)); });

describe("porte visuelle — témoin AUS puis AN, même écran, même taille, même thème", () => {
  it.each(FAELLE)("%i×%i %s design=%s", async (w, h, theme, design) => {
    const aus = await lauf(w, h, theme, false, design);
    const an = await lauf(w, h, theme, true, design);
    MESSUNGEN[`${w}-${theme}-${design ? "design" : "ohne-design"}`] = { aus: kurz(aus.m), an: kurz(an.m) };
    const m = an.m;
    // témoin AUS : l'écran d'hier, les deux faits offrent « Als Aufgabe »
    for (const id of ["beleg_fehlt:anf-t3b-0001", "kraftstoff_offen:anf-t3b-0002"]) {
      expect(fall(aus.m, id).aufgabeKnopf, "AUS " + id).toBe(true);
      expect(fall(aus.m, id).laeuft, "AUS " + id).toBe(false);
    }
    // ① (absolu, AUS et AN)
    for (const x of [aus.m, m]) {
      expect(x.seiteBreit, "aucun défilement horizontal de la page").toBeLessThanOrEqual(x.vw);
      expect(x.blockBreit, "aucun défilement horizontal du bloc").toBeLessThanOrEqual(0);
      expect(x.links).toBeGreaterThanOrEqual(0);
      expect(x.rechts).toBeLessThanOrEqual(x.vw);
      for (const f of x.faelle) expect(f.rechts, "ligne dans le bloc").toBeLessThanOrEqual(x.rechts + 0.5);
    }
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
    // ③ marges égales, boutons d'une ligne à la même hauteur (absolu) ; graisses : la clé n'en AJOUTE aucune à l'écran
    //    d'hier (le relevé absolu est écrit dans messungen.json : la règle « ≤ 2 graisses » se juge sur le bloc, pas sur le lot)
    const ausGraisses = new Set(aus.m.faelle.flatMap((f) => f.graisses));
    for (const f of m.faelle) {
      expect([f.pl, f.pr, f.pt], f.id).toEqual([m.faelle[0].pl, m.faelle[0].pr, m.faelle[0].pt]);
      expect(new Set(f.knoepfe).size, f.id + " boutons de même hauteur").toBeLessThanOrEqual(1);
      for (const g of f.graisses) expect(ausGraisses.has(g), `${f.id} : graisse ${g} absente de l'écran d'hier`).toBe(true);
      // la ligne qui change : au plus les graisses de la même ligne d'hier qui disait déjà « Aufgabe läuft »
      if (f.laeuft) expect(f.graisses.length, f.id).toBeLessThanOrEqual(fall(aus.m, "beleg_fehlt:anf-t3b-0003").graisses.length);
    }
    // ④ contraste : AA, ou pas pire que le même élément d'hier
    const ausMin = Math.min(...aus.m.faelle.flatMap((f) => f.kontraste.map((x) => kontrast(x.fg, x.bg))));
    for (const f of m.faelle) for (const x of f.kontraste) expect(kontrast(x.fg, x.bg), x.t).toBeGreaterThanOrEqual(Math.min(4.5, ausMin));
    // ⑤
    expect(m.emoji).toBe(false);
    expect([...aus.fehler, ...an.fehler]).toEqual([]);
  }, 600000);
});
