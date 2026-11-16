// ============================================================
//  11.11.2026 · M2 — LE PARCOURS GUIDÉ, AU NAVIGATEUR (interrupteur EIN).
//
//  Un banc de rendu statique ne clique pas : celui-ci monte le VRAI écran dans
//  Chromium (vite local, mode démo, réseau coupé hors 127.0.0.1) et fait les
//  six pas comme un Qualitätsmanager au téléphone (390 px) :
//  ① Umfang → l'audit naît avec un titre proposé ; ② les chantiers de la
//  période ; ③ les preuves reprises ; ④ les manques ; ⑤ une correction
//  attribuée, déclarée faite (« erledigt, Wirksamkeit offen »), puis prouvée
//  efficace (« wirksam ») ; ⑥ la Prüfmappe avec ses indicateurs.
//  Chaque cible tactile fait au moins 44 px, rien ne déborde à 390 px.
//
//  PARCOURS_FOTOS=1 : les captures de chaque pas, à 390 et 1440 px, vont dans
//  docs/audit-parcours-1111/ (sinon rien n'est écrit).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/audit/__tests__/browser/buehne-parcours.html";
const FOTOS = process.env.PARCOURS_FOTOS === "1" ? path.join(WURZEL, "docs/audit-parcours-1111") : null;
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
  if (FOTOS) mkdirSync(FOTOS, { recursive: true });
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const A = (a) => `[data-anker="${a}"]`;

async function foto(page, name) {
  if (!FOTOS) return;
  for (const breite of [390, 1440]) {
    await page.setViewportSize({ width: breite, height: breite === 390 ? 844 : 900 });
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(FOTOS, `${name}-${breite}.png`), fullPage: true });
  }
  await page.setViewportSize({ width: 390, height: 844 });
}

/** Ce qui se touche dans le parcours : au moins 44 px de haut, à 390 px. */
async function zuKlein(page) {
  return page.evaluate(() => [...document.querySelectorAll('[data-parcours="ein"] button, [data-parcours="ein"] input, [data-parcours="ein"] .jw-knopf, [data-parcours="ein"] summary')]
    .filter((e) => e.offsetParent !== null && !e.closest(".jw-blatt") && !(e.tagName === "INPUT" && e.type === "date"))
    .map((e) => ({ t: (e.innerText || e.getAttribute("aria-label") || e.tagName).slice(0, 40), h: Math.round(e.getBoundingClientRect().height) }))
    .filter((x) => x.h < 44));
}
const breiter = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
async function waehle(page, feld, wert) {
  await page.locator(feld).locator(".jw-knopf").first().click();
  await page.locator(`[role="option"][data-wert="${wert}"]`).first().click();
}

describe("M2 · le parcours guidé, de la Mappe vide à la Prüfmappe", () => {
  it("six pas au téléphone : périmètre, chantiers, preuves, manques, correction prouvée, dossier", async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
    await page.goto(basis + SEITE);
    await page.waitForSelector(A("parcours.umfang"), { timeout: 90000 });

    // ① UMFANG — la Mappe vide ouvre l'assistant, pas un champ titre.
    expect(await page.locator('input[placeholder="Titel"]').count()).toBe(0);
    const datum = page.locator(`${A("parcours.umfang")} input[type="date"]`);
    await datum.nth(0).fill("2026-10-01");
    await datum.nth(1).fill("2026-10-31");
    await page.click(A("parcours.umfang.anforderungen.oeffnen"));
    await page.click(`${A("parcours.anforderung")}[data-code="V4"]`);
    await page.click(`${A("parcours.anforderung")}[data-code="M6"]`);
    expect(await page.inputValue(A("parcours.umfang.titel"))).toBe("Audit des Auftraggebers (DB) · 01.10.2026 – 31.10.2026");
    expect(await zuKlein(page)).toEqual([]);
    expect(await breiter(page)).toBeLessThanOrEqual(0);
    await foto(page, "1-umfang");
    await page.click(A("parcours.weiter"));

    // ② BAUSTELLEN — les trois d'octobre, cochés ; celui de novembre n'y est pas.
    await page.waitForSelector(A("parcours.baustellen"));
    expect(await page.locator(A("parcours.baustelle")).count()).toBe(3);
    expect(await page.locator(`${A("parcours.baustelle")}[aria-pressed="true"]`).count()).toBe(3);
    await page.click(`${A("parcours.baustelle")}[data-anummer="A-207"]`);   // un chantier retiré à la main
    expect(await page.locator(`${A("parcours.baustelle")}[aria-pressed="true"]`).count()).toBe(2);
    expect(await zuKlein(page)).toEqual([]);
    expect(await breiter(page)).toBeLessThanOrEqual(0);
    await foto(page, "2-baustellen");
    await page.click(A("parcours.baustellen.festlegen"));

    // ③ NACHWEISE — reprises des sources (Auftrag, LN du plan, matériel).
    await page.waitForSelector(A("parcours.nachweise"));
    const gemessen = Number(await page.locator(A("parcours.nachweise.gemessen")).innerText());
    expect(gemessen).toBeGreaterThanOrEqual(3);
    await page.locator(`${A("parcours.nachweise.baustelle")}[data-anummer="A-431"] summary`).click();
    expect(await page.locator(`${A("parcours.nachweise.baustelle")}[data-anummer="A-431"] ${A("parcours.phase")}`).count()).toBe(3);
    expect(await zuKlein(page)).toEqual([]);
    expect(await breiter(page)).toBeLessThanOrEqual(0);
    await foto(page, "3-nachweise");
    await page.click(A("parcours.naechster"));

    // ④ LÜCKEN — par chantier, puis par exigence.
    await page.waitForSelector(A("parcours.luecken"));
    expect(Number(await page.locator(A("parcours.luecken.fehlt")).innerText())).toBeGreaterThanOrEqual(1);
    await foto(page, "4-luecken");
    await page.click(A("parcours.luecken.je-anforderung"));
    expect(await page.locator(A("parcours.luecken.anforderung")).count()).toBe(2);
    expect(await zuKlein(page)).toEqual([]);
    expect(await breiter(page)).toBeLessThanOrEqual(0);
    await foto(page, "4-luecken-je-anforderung");
    await page.click(A("parcours.naechster"));

    // ⑤ KORREKTUREN — attribuer, déclarer faite, prouver.
    await page.waitForSelector(A("parcours.korrekturen"));
    const zeile = page.locator(`${A("parcours.korrektur")}[data-ref$=":A-431:kontrolle"]`);
    await zeile.locator(A("parcours.korrektur.zuweisen.oeffnen")).click();
    await zeile.locator(A("parcours.korrektur.verantwortlich")).fill("Gerda Muster");
    await zeile.locator('input[type="date"]').fill("2026-11-30");
    expect(await zuKlein(page)).toEqual([]);
    expect(await breiter(page)).toBeLessThanOrEqual(0);
    await foto(page, "5-korrekturen");
    await zeile.locator(A("parcours.korrektur.zuweisen.senden")).click();
    await page.waitForSelector(`${A("parcours.korrektur")}[data-ref$=":A-431:kontrolle"][data-korrektur="offen"]`);
    await zeile.locator(A("parcours.korrektur.erledigt")).click();
    await page.waitForSelector(`${A("parcours.korrektur")}[data-ref$=":A-431:kontrolle"][data-korrektur="erledigt"]`);
    expect(await zeile.locator(A("parcours.korrektur.stand")).innerText()).toBe("erledigt, Wirksamkeit offen");
    // sans preuve, le bouton refuse et dit pourquoi
    expect(await zeile.locator(A("parcours.korrektur.wirksamkeit.senden")).isDisabled()).toBe(true);
    const wf = zeile.locator(A("parcours.korrektur.wirksamkeit"));
    await waehle(page, `${A("parcours.korrektur")}[data-ref$=":A-431:kontrolle"] ${A("parcours.korrektur.wirksamkeit")} label:nth-of-type(1)`, "ja");
    await wf.locator(A("parcours.korrektur.wirksamkeit.text")).fill("Kontrollbericht der Folgewoche liegt unterschrieben vor");
    await waehle(page, `${A("parcours.korrektur")}[data-ref$=":A-431:kontrolle"] ${A("parcours.korrektur.wirksamkeit")} label:nth-of-type(3)`, "nachkontrolle");
    await wf.locator('input[type="date"]').fill("2026-11-06");
    await foto(page, "5-korrekturen-wirksamkeit");
    await zeile.locator(A("parcours.korrektur.wirksamkeit.senden")).click();
    await page.waitForSelector(`${A("parcours.korrektur")}[data-ref$=":A-431:kontrolle"][data-korrektur="wirksam"]`);
    expect(await zeile.locator(A("parcours.korrektur.nachweis")).innerText()).toContain("Nachkontrolle am 06.11.2026");
    await foto(page, "5-korrekturen-wirksam");

    // ⑥ PRÜFMAPPE — résumé, indicateurs, preuves, corrections.
    await page.click(`${A("parcours.schritt")}[data-schritt="pruefmappe"]`);
    await page.waitForSelector(A("parcours.pruefmappe"));
    expect(await page.locator(A("audit.kennzahl")).count()).toBe(7);
    expect(await page.locator(`${A("audit.kennzahl")}[data-kennzahl="wirksamkeit"][data-gemessen="ja"]`).count()).toBe(1);
    expect(await page.locator(`${A("parcours.pruefmappe.korrektur")}[data-korrektur="wirksam"]`).count()).toBe(1);
    expect(await zuKlein(page)).toEqual([]);
    expect(await breiter(page)).toBeLessThanOrEqual(0);
    await foto(page, "6-pruefmappe");
    await page.close();
  }, 240000);
});
