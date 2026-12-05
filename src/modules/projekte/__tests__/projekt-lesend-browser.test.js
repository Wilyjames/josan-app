// ============================================================
//  M11 · audit 05.12 (carte de prod) — profil lnb (LN-Management) : il VOIT Projekte (accès à LN-Versand) mais n'écrit pas.
//  Ses champs SOLL sont verrouillés (disabled) ; la refonte (qm.js) les repeignait en blanc à l'encre pleine, comme des
//  champs à remplir. Banc : un champ verrouillé se distingue d'un champ ouvert (fond, bord) et reste lisible (≥ 4,5:1),
//  en clair et en sombre. Scène : browser/projekt-format.html (VRAI ProjekteBereich, VRAIE feuille, données INVENTÉES).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/projekte/__tests__/browser/projekt-format.html";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { await browser?.close(); await server?.close(); });

const lesen = () => {
  const rgb = (c) => { const m = c.match(/[\d.]+/g).map(Number); return c.startsWith("color(") ? m.slice(0, 3).map((x) => x * 255) : m.slice(0, 3); };
  const lum = (c) => { const [r, g, b] = rgb(c).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const sec = document.querySelector('[data-anker="projekte.soll"]').closest("section");
  const zu = [...sec.querySelectorAll("input.inp")].filter((e) => e.offsetParent && e.disabled);
  const s = getComputedStyle(zu[0]); const karte = getComputedStyle(sec).backgroundColor;
  return { zu: zu.length, offen: [...sec.querySelectorAll("input.inp")].filter((e) => e.offsetParent && !e.disabled).length,
    bg: s.backgroundColor, karte, bordStil: s.borderTopStyle, stifte: [...sec.querySelectorAll(".pj-sm-legende svg.linien-icon, .pj-sm-mlbl>svg.linien-icon")].filter((e) => e.getBoundingClientRect().width > 0).length,
    editierbar: [...sec.querySelectorAll("[title]")].filter((e) => /Editierbar/.test(e.title)).length, kontrast: kontrast(s.color, s.backgroundColor), cursor: s.cursor };
};

describe("lnb : un champ verrouillé du SOLL se lit comme verrouillé", () => {
  for (const dunkel of [false, true]) it(dunkel ? "sombre" : "clair", async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
    await page.goto(`${basis}${SEITE}?p=p-t51&dark=${dunkel ? 1 : 0}&drole=lnb`);
    await page.waitForSelector("[data-pj-zentrale]", { timeout: 90000 });
    await page.locator(".kf-item-t, .kf-item b, .kf-liste b", { hasText: "Maßnahme T51 (erfunden)" }).filter({ visible: true }).first().click();
    await page.waitForSelector('[data-anker="projekte.soll"]', { timeout: 30000 }); await page.waitForTimeout(300);
    const m = await page.evaluate(lesen);
    await page.close();
    expect(fehler).toEqual([]);
    expect(m.offen, "lnb n'écrit pas le SOLL").toBe(0);
    expect(m.zu).toBeGreaterThan(10);
    expect(m.bg, "fond du champ verrouillé ≠ fond de la carte").not.toBe(m.karte);
    expect(m.bordStil, "bord en tirets").toBe("dashed");
    expect(m.cursor).toBe("not-allowed");
    expect(m.stifte, "pas de crayon « Editierbar » pour qui ne peut pas écrire").toBe(0);
    expect(m.editierbar, "pas d'infobulle « Editierbar » pour qui ne peut pas écrire").toBe(0);
    expect(m.kontrast, "valeur lisible").toBeGreaterThanOrEqual(4.5);
  }, 180000);
  it("contre-épreuve : qui écrit (master) garde ses champs ouverts et le crayon", async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
    await page.goto(`${basis}${SEITE}?p=p-t51&dark=0`);
    await page.waitForSelector("[data-pj-zentrale]", { timeout: 90000 });
    await page.locator(".kf-item-t, .kf-item b, .kf-liste b", { hasText: "Maßnahme T51 (erfunden)" }).filter({ visible: true }).first().click();
    await page.waitForSelector('[data-anker="projekte.soll"]', { timeout: 30000 }); await page.waitForTimeout(300);
    const m = await page.evaluate(() => { const sec = document.querySelector('[data-anker="projekte.soll"]').closest("section"); const i = [...sec.querySelectorAll("input.inp")].find((e) => e.offsetParent && !e.disabled);
      return { offen: !!i, stil: i && getComputedStyle(i).borderTopStyle, stifte: [...sec.querySelectorAll(".pj-sm-legende svg.linien-icon, .pj-sm-mlbl>svg.linien-icon")].filter((e) => e.getBoundingClientRect().width > 0).length,
      editierbar: [...sec.querySelectorAll("[title]")].filter((e) => /Editierbar/.test(e.title)).length }; });
    await page.close();
    expect(m.offen).toBe(true); expect(m.stil).toBe("solid"); expect(m.stifte).toBeGreaterThanOrEqual(1); expect(m.editierbar, "l'infobulle reste pour qui écrit").toBe(1);
  }, 180000);
});
