// ============================================================
//  HF 20.11 · ⑦ LA PASTILLE CLIQUABLE (Wochenplan) — vrai composant, vrai Chromium.
//   · AN + kontext : la pastille est un bouton (aria-haspopup="dialog") ; un clic ouvre le
//     panneau : quota, source, heures, écart, état ; « Für diese Woche freigeben » pour
//     l'Einsatzleitung → Freigabe enregistrée (serveur en mémoire), « freigegeben von … » ;
//     « Freigabe zurücknehmen » la retire ; « Planung nach Vertrag öffnen » appelle l'écran ;
//   · sans le droit (Lohn) : le panneau s'ouvre, sans bouton de Freigabe ;
//   · AUS (clé durchgehend absente) : la pastille d'hier, un <span>, pas de bouton.
//  Rouge sans le correctif : la pastille n'était qu'un <span>.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";
import { css } from "../../styles.js";
import { BUEHNE, mitParam } from "./_buehne.js";

const AN = { "planung:vertrag_kontingent_1119": "an", "planung:vertrag_kontingent_sperre_1119": "an", "planung:vertrag_kontingent_durchgehend_1120": "an" };
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const seite = async (p, breite = 1280) => {
  if (!c.browser) throw new Error("[hf-kontingent] kein Chromium — ce banc ne prouve rien sans navigateur : " + c.grund);
  const page = await c.seite(mitParam(skript, p), { css, breite });
  await page.waitForSelector("[data-anker='plan.vertrag-kontingent']");
  return page;
};
const ben = "[data-anker='plan.vertrag-kontingent'][data-stufe='ueber']";

describe("⑦ pastille cliquable (Chromium)", () => {
  it("AN, Einsatzleitung : bouton → panneau complet → freigeben → zurücknehmen → öffnen", async () => {
    const page = await seite({ modus: "marke", drole: "einsatzleiter", karte: AN });
    const b = page.locator(ben);
    expect(await b.evaluate((e) => e.tagName)).toBe("BUTTON");
    expect(await b.getAttribute("aria-haspopup")).toBe("dialog");
    await b.click();
    const panel = page.locator("[data-anker='plan.vertrag-kontingent.panel']");
    await panel.waitFor();
    const txt = await panel.innerText();
    for (const s of ["Ben Muster", "10,0 h", "Lohnbuchhaltung (gültig ab", "12,0 h", "+20 %", "Toleranz 15 %"]) expect(txt, s).toContain(s);
    expect(await panel.locator("[data-stufe=ueber]").innerText()).toMatch(/^über$/i);
    await page.click("[data-testid='kontingent-panel-freigeben']");
    await page.waitForSelector("[data-testid='kontingent-panel-freigegeben']");
    expect(await page.locator("[data-testid='kontingent-panel-freigegeben']").innerText()).toMatch(/^freigegeben von Einsatzleitung Muster am \d\d\.\d\d\.\d{4}, \d\d:\d\d$/);
    expect(await page.evaluate(() => window.__zeilen.length)).toBe(1);
    await page.click("[data-testid='kontingent-panel-zuruecknehmen']");
    await page.waitForSelector("[data-testid='kontingent-panel-freigeben']");
    expect(await page.evaluate(() => window.__zeilen[0].weg)).toBe(true);
    await page.click("[data-testid='kontingent-panel-oeffnen']");
    expect(await page.evaluate(() => window.__geoeffnet)).toBe(1);
    expect(await panel.count()).toBe(0);
    expect(page.fehler).toEqual([]);
  }, 90000);
  it("AN, sans le droit (Lohn) : panneau sans bouton de Freigabe ; Échap ferme", async () => {
    const page = await seite({ modus: "marke", drole: "lohn", karte: AN });
    await page.click(ben);
    await page.waitForSelector("[data-anker='plan.vertrag-kontingent.panel']");
    expect(await page.locator("[data-testid='kontingent-panel-freigeben']").count()).toBe(0);
    expect(await page.locator("[data-testid='kontingent-panel-oeffnen']").count()).toBe(1);
    await page.keyboard.press("Escape");
    expect(await page.locator("[data-anker='plan.vertrag-kontingent.panel']").count()).toBe(0);
  }, 90000);
  it("AUS : la pastille d'hier (un span, pas de bouton, pas de panneau)", async () => {
    const page = await seite({ modus: "marke", drole: "einsatzleiter", karte: { "planung:vertrag_kontingent_1119": "an", "planung:vertrag_kontingent_sperre_1119": "an" } });
    expect(await page.locator(ben).evaluate((e) => e.tagName)).toBe("SPAN");
    expect(await page.locator("button[data-kontingent-knopf]").count()).toBe(0);
  }, 90000);
});
