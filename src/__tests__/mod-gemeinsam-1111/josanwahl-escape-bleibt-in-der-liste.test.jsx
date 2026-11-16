// ============================================================
//  AUDIT gemeinsam 11.11.2026 · G1 — ÉCHAP FERME LA LISTE, PAS LA FENÊTRE QUI LA PORTE.
//  Relevé (Chromium) : une JosanWahl ouverte dans une fenêtre qui écoute Échap sur window
//  (c'est le cas de presque toutes celles de la maison) — Échap fermait la liste ET la
//  fenêtre : la saisie du formulaire était perdue. Le <select> natif, que la JosanWahl
//  remplace « à la lettre », ne laisse pas sortir cet Échap. Fermée, la liste ne retient rien.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "./_chromium.js";
import { BUEHNE } from "./_josanwahl-buehne.js";
import { css } from "../../styles.js";

let c, page;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) page = await c.seite(await buendeln(BUEHNE), { css }); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const ohne = () => { if (!page) { throw new Error("[mod-gemeinsam] kein Chromium — ce banc ne prouve rien sans navigateur (CHROME_PATH ou /opt/pw-browsers/chromium) : " + c.grund); } return false; };

describe("JosanWahl · Échap", () => {
  it("liste ouverte : Échap la ferme, rend le focus au bouton, et la fenêtre autour reste ouverte", async () => {
    if (ohne()) return;
    await page.click('[data-anker="lang"]');
    expect(await page.locator(".jw-blatt").count()).toBe(1);
    await page.keyboard.press("Escape");
    expect(await page.locator(".jw-blatt").count()).toBe(0);
    expect(await page.evaluate(() => document.activeElement.getAttribute("data-anker"))).toBe("lang");
    expect(await page.evaluate(() => window.__fensterZu)).toBe(0);
    expect(page.fehler).toEqual([]);
  }, 60000);
  it("témoin : liste fermée, Échap passe — la fenêtre se ferme comme avant", async () => {
    if (ohne()) return;
    await page.keyboard.press("Escape");
    expect(await page.evaluate(() => window.__fensterZu)).toBe(1);
  }, 60000);
});
