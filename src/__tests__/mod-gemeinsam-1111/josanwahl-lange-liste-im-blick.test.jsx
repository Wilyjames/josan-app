// ============================================================
//  AUDIT gemeinsam 11.11.2026 · G3 — DANS UNE LONGUE LISTE, ON VOIT CE QUI EST CHOISI ET OÙ L'ON EST.
//  Relevé (Chromium, 1280 × 900, 40 Baustellen, la 31e choisie) : la feuille s'ouvrait en haut
//  de liste — la ligne choisie était à y = 1173 pour une feuille visible de 88 à 508 ; ↓ ↓ au
//  clavier menait le curseur à y = 1245, hors de la vue : on choisissait à l'aveugle. Le
//  <select> natif montre toujours la ligne choisie et suit le clavier.
//  Et la feuille qui défile ne se remesure plus elle-même (40 textes mesurés à chaque cran).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "./_chromium.js";
import { BUEHNE, zeileSichtbar } from "./_josanwahl-buehne.js";
import { css } from "../../styles.js";

// Le compteur de mesures : chaque remesure de la feuille mesure le texte de chaque option sur une toile.
const ZAEHLER = `const alt = CanvasRenderingContext2D.prototype.measureText; window.__mess = 0;
CanvasRenderingContext2D.prototype.measureText = function (t) { window.__mess++; return alt.call(this, t); };`;

let c, page;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) { page = await c.seite(await buendeln(BUEHNE), { css }); await page.addScriptTag({ content: ZAEHLER }); } }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const ohne = () => { if (!page) { throw new Error("[mod-gemeinsam] kein Chromium — ce banc ne prouve rien sans navigateur (CHROME_PATH ou /opt/pw-browsers/chromium) : " + c.grund); } return false; };

describe("JosanWahl · longue liste", () => {
  it("à l'ouverture, la ligne choisie (la 31e de 40) est entièrement visible dans la feuille", async () => {
    if (ohne()) return;
    await page.click('[data-anker="lang"]');
    expect(await zeileSichtbar(page, ".jw-an")).toEqual({ text: "Baustelle 30", ganz: true });
  }, 60000);
  it("↓ au clavier : le curseur reste visible jusqu'à la dernière ligne, puis revient à la première", async () => {
    if (ohne()) return;
    for (let i = 31; i <= 39; i++) {
      await page.keyboard.press("ArrowDown");
      expect(await zeileSichtbar(page, ".jw-zeiger")).toEqual({ text: "Baustelle " + i, ganz: true });
    }
    await page.keyboard.press("ArrowDown");
    expect(await zeileSichtbar(page, ".jw-zeiger")).toEqual({ text: "Baustelle 0", ganz: true });
    await page.keyboard.press("ArrowUp");
    expect(await zeileSichtbar(page, ".jw-zeiger")).toEqual({ text: "Baustelle 39", ganz: true });
  }, 60000);
  it("la première lettre mène à une ligne visible ; Entrée la choisit", async () => {
    if (ohne()) return;
    await page.keyboard.press("b");
    expect(await zeileSichtbar(page, ".jw-zeiger")).toEqual({ text: "Baustelle 0", ganz: true });
    await page.keyboard.press("Enter");
    expect(await page.evaluate(() => window.__wahl)).toEqual(["o0"]);
  }, 60000);
  it("la feuille qui défile ne se remesure pas ; la page qui défile la remesure toujours (elle suit son bouton)", async () => {
    if (ohne()) return;
    await page.click('[data-anker="lang"]');
    await page.evaluate(() => { window.__mess = 0; });
    await page.evaluate(async () => { const b = document.querySelector(".jw-blatt"); for (let i = 1; i <= 5; i++) { b.scrollTop = i * 60; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); } });
    expect(await page.evaluate(() => window.__mess)).toBe(0);
    await page.evaluate(async () => { window.dispatchEvent(new Event("scroll")); await new Promise((r) => requestAnimationFrame(r)); });
    expect(await page.evaluate(() => window.__mess)).toBe(40);
    expect(page.fehler).toEqual([]);
  }, 60000);
});
