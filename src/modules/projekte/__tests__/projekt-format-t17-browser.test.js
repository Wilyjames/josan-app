// ============================================================
//  M11 · PROJEKT-FORMAT train 17 (revue de M3, 04.12 15:45Z) — banc navigateur sur la scène du format
//  (browser/projekt-format.html, VRAI ProjekteBereich sous la VRAIE feuille, données INVENTÉES, aucun réseau).
//  #17 bouton principal en sombre : or PLEIN (C.prim), contraste AA, jamais le beige --akzent sombre ·
//  A  aucune liste du projet ne défile dans sa carte · #11 #16 les boutons des cartes à 44 px, « zuordnen » sur la ligne
//  de son champ · C les dates comme les autres champs (même bord, pas d'italique), l'aide ne touche pas les dates ·
//  #22 champ Kunde du Preiskatalog à 44 px · E la recherche globale est sur le Register · D à 390 les A-Nr restent ensemble.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/projekte/__tests__/browser/projekt-format.html";
const JETZT = new Date("2026-12-04T11:00:00+01:00");
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { await browser?.close(); await server?.close(); });

async function seite(breite, dunkel) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.clock.setFixedTime(JETZT);
  await page.goto(`${basis}${SEITE}?p=p-t51&dark=${dunkel ? 1 : 0}`);
  await page.waitForSelector("[data-pj-zentrale]", { timeout: 90000 });
  return { page, fehler };
}
const reiter = async (page, label) => { await page.locator("[data-pj-zentrale] button", { hasText: label }).filter({ visible: true }).first().click(); await page.waitForTimeout(300); };
const projekt = async (page) => {
  await page.locator(".kf-item-t, .kf-item b, .kf-liste b", { hasText: "Maßnahme T51 (erfunden)" }).filter({ visible: true }).first().click();
  await page.waitForSelector('[data-anker="projekte.soll"]', { timeout: 30000 }); await page.waitForTimeout(300);
};

const projektMessen = () => {
  const r = (e) => e.getBoundingClientRect(); const sicht = (e) => e && r(e).height > 0;
  const lum = (c) => { const m = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x = +x / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
  const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const root = document.querySelector(".rf-qm-projekte");
  const prim = [...root.querySelectorAll(".btn-dark:not(:disabled),.btn-prim:not(:disabled)")].filter(sicht)
    .filter((b) => !b.closest(".kf-item.orange"))   // les candidats : action secondaire exprès (#15)
    .map((b) => { const s = getComputedStyle(b); return { bg: s.backgroundColor, k: kontrast(s.backgroundColor, s.color), op: +s.opacity }; });
  const listen = [...root.querySelectorAll(".sec-b>.kf-liste, .sec-b")].filter(sicht).map((e) => e.scrollHeight - e.clientHeight);
  const knoepfe = [...root.querySelectorAll(".sec-b>.kf-lt-akt>.btn-ghost.sm,.sec-b>.pj-abstand>.btn-ghost.sm,.sec-b>.fgrid>.fakt>.btn-ghost.sm")].filter(sicht).map((b) => Math.round(r(b).height));
  const hand = root.querySelector(".pj-bst-hand"); const zu = hand && { feld: r(hand.querySelector("input")).bottom, knopf: r(hand.querySelector(".fakt button")).bottom };
  const soll = document.querySelector('[data-anker="projekte.soll"]').closest("section");
  const dat = soll.querySelector(".datum-feld"), txt = soll.querySelector(".fgrid input.inp:not([type=date])");
  const anz = soll.querySelector(".datum-feld.leer .datum-anzeige");
  const hilfe = soll.querySelector(".fgrid+.fns.pj-erkl");
  return { prim, listen, knoepfe, zu, datBord: getComputedStyle(dat).borderTopColor, txtBord: getComputedStyle(txt).borderTopColor,
    datH: Math.round(r(dat).height), txtH: Math.round(r(txt).height), kursiv: anz ? getComputedStyle(anz).fontStyle : "normal",
    hilfeLuecke: hilfe ? Math.round(r(hilfe).top - r(hilfe.previousElementSibling).bottom) : null };
};

describe("train 17 : le projet ouvert", () => {
  for (const dunkel of [false, true]) for (const breite of [1280, 390]) it(`${breite} ${dunkel ? "sombre" : "clair"}`, async () => {
    const { page, fehler } = await seite(breite, dunkel); await projekt(page);
    const m = await page.evaluate(projektMessen); await page.close();
    expect(fehler).toEqual([]);
    if (dunkel) {
      expect(m.prim.length, "au moins un bouton principal visible").toBeGreaterThan(0);
      for (const p of m.prim) { expect(p.bg, "#17 or plein C.prim").toBe("rgb(201, 164, 76)"); expect(p.k, "#17 AA").toBeGreaterThanOrEqual(4.5); expect(p.op).toBe(1); }
    } else for (const p of m.prim) expect(p.k, "clair : AA").toBeGreaterThanOrEqual(3);
    expect(Math.max(0, ...m.listen), "A : aucune carte ne défile en elle-même").toBeLessThanOrEqual(1);
    expect(m.knoepfe.length).toBeGreaterThan(0);
    for (const h of m.knoepfe) expect(h, "#11 #16 boutons à 44 px").toBeGreaterThanOrEqual(44);
    if (m.zu && breite === 1280) expect(Math.abs(m.zu.feld - m.zu.knopf), "#11 « zuordnen » sur la ligne de son champ").toBeLessThanOrEqual(1);
    expect(m.datBord, "C : bord des dates = bord des champs").toBe(m.txtBord);
    expect(m.datH).toBe(m.txtH);
    expect(m.kursiv, "C : indication droite").toBe("normal");
    if (m.hilfeLuecke !== null) expect(m.hilfeLuecke, "C : l'aide ne touche pas les dates").toBeGreaterThanOrEqual(4);
  }, 120000);
});

describe("train 17 : Register et Preiskatalog", () => {
  it.each([1280, 390])("%i : recherche globale sur le Register (E), A-Nr ensemble (D), Kunde à 44 px (#22)", async (breite) => {
    const { page, fehler } = await seite(breite, false);
    await reiter(page, "Baustellen-Register");
    await page.evaluate(() => { for (const k of document.querySelectorAll(".pj-rg-kopf[aria-expanded=false]")) k.click(); });
    await page.waitForTimeout(300);
    const rg = await page.evaluate(() => {
      const r = (e) => e.getBoundingClientRect();
      const such = document.querySelector(".rf-qm-projekte>.msuche, .rf-qm-projekte .msuche");
      const luecken = [...document.querySelectorAll("td.pj-rg-anr")].filter((t) => t.querySelectorAll(".pj-nw").length > 1)
        .map((t) => { const s = [...t.querySelectorAll(".pj-nw")]; return Math.round(r(s[1]).left - r(s[0]).right); });
      return { such: !!such && r(such).height > 0, luecken };
    });
    await reiter(page, "Preiskatalog");
    const kunde = await page.evaluate(() => Math.round(document.querySelector(".pj-kat-kunde input").getBoundingClientRect().height));
    await page.close();
    expect(fehler).toEqual([]);
    expect(rg.such, "E : la recherche globale est là").toBe(true);
    for (const l of rg.luecken) expect(l, "D : numéros côte à côte").toBeLessThanOrEqual(12);
    expect(kunde, "#22").toBe(44);
  }, 120000);
});
