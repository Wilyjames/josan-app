// ============================================================
//  M12 · audit 05.12 — D6 de M11 (relance M3 08:46Z) : le choix « LN-Modus » VERROUILLÉ (qui n'a pas sonder.vollzugriff,
//  ex. lnb) restait blanc à l'encre pleine, comme un champ à remplir. Il prend l'aspect lecture seule de M11
//  (projektFormat.js, m11/audit-projekte-1205) : fond --grund, encre atténuée, bord en tirets, curseur not-allowed.
//  Portée stricte : le seul déclencheur VERROUILLÉ de .pj-ln-form ; le même choix OUVERT (master) et les autres
//  choix de l'écran ne bougent pas. Clair et sombre, 390 et 1280. Scène : browser/ln-modus-audit.html (VRAI
//  ProjekteBereich, VRAIE feuille, jeu T51 INVENTÉ, aucun réseau).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/m12-audit-glocke-1205/browser/ln-modus-audit.html";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { await browser?.close(); await server?.close(); });

const messen = () => {
  const rgb = (c) => { const m = c.match(/[\d.]+/g).map(Number); return c.startsWith("color(") ? m.slice(0, 3).map((x) => x * 255) : m.slice(0, 3); };
  const lum = (c) => { const [r, g, b] = rgb(c).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const k = document.querySelector(".pj-ln-form .jw-knopf"); const s = getComputedStyle(k);
  const grund = document.createElement("i"); grund.style.background = "var(--grund)"; document.body.appendChild(grund);
  const grundRgb = getComputedStyle(grund).backgroundColor; grund.remove();
  const r = k.getBoundingClientRect();
  return { zu: k.disabled, bg: s.backgroundColor, grundRgb, karte: getComputedStyle(k.closest("section")).backgroundColor, bord: s.borderTopStyle, cursor: s.cursor,
    kontrast: kontrast(s.color, s.backgroundColor), hoehe: r.height, ueberlauf: document.documentElement.scrollWidth - innerWidth,
    andere: [...document.querySelectorAll(".rf-qm-projekte .jw-knopf")].filter((e) => !e.closest(".pj-ln-form")).map((e) => getComputedStyle(e).borderTopStyle) };
};
const oeffnen = async (drole, theme, breite) => {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?drole=${drole}&theme=${theme}`);
  await page.waitForSelector("[data-pj-zentrale]", { timeout: 90000 });
  await page.locator(".kf-item-t, .kf-item b, .kf-liste b", { hasText: "Maßnahme T51 (erfunden)" }).filter({ visible: true }).first().click();
  await page.waitForSelector(".pj-ln-form .jw-knopf", { timeout: 30000 }); await page.waitForTimeout(300);
  const m = await page.evaluate(messen); await page.close();
  expect(fehler).toEqual([]);
  return m;
};

describe("LN-Modus verrouillé : il se lit comme verrouillé (aspect lecture seule de M11)", () => {
  for (const theme of ["light", "dark"]) for (const breite of [390, 1280]) it(`lnb · ${theme} · ${breite}`, async () => {
    const m = await oeffnen("lnb", theme, breite);
    expect(m.zu, "lnb ne règle pas le LN-Modus").toBe(true);
    expect(m.bg, "fond du grund").toBe(m.grundRgb);
    expect(m.bg, "fond ≠ fond de la carte").not.toBe(m.karte);
    expect(m.bord, "bord en tirets").toBe("dashed");
    expect(m.cursor).toBe("not-allowed");
    expect(m.kontrast, "valeur lisible").toBeGreaterThanOrEqual(4.5);
    expect(m.hoehe).toBeGreaterThanOrEqual(44);
    expect(m.ueberlauf).toBe(0);
    expect(m.andere.every((x) => x === "solid"), "portée stricte : les autres choix de l'écran ne bougent pas").toBe(true);
  }, 180000);
  for (const theme of ["light", "dark"]) it(`contre-épreuve : qui règle (master) garde un champ ouvert · ${theme}`, async () => {
    const m = await oeffnen("master", theme, 1280);
    expect(m.zu).toBe(false);
    expect(m.bord).toBe("solid");
    expect(m.bg).not.toBe(m.grundRgb);
    expect(m.cursor).not.toBe("not-allowed");
  }, 180000);
});
