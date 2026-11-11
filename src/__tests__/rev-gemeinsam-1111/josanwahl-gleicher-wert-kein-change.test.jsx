// ============================================================
//  REVUE gemeinsam 11.11.2026 · R1 — CHOISIR LA LIGNE DÉJÀ CHOISIE NE CHANGE RIEN.
//  JosanWahl se dit « exactement comme un <select> » : un <select> natif n'émet AUCUN
//  `change` quand on reprend l'option déjà choisie. JosanWahl appelait onChange quand même :
//  un appelant qui remet à zéro au changement (page 1, sous-choix, brouillon) perdait son état
//  sur un simple « je vérifie et je referme ». Relevé dans Chromium avant : __wahl = ["o30"].
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";
import { BUEHNE } from "../mod-gemeinsam-1111/_josanwahl-buehne.js";
import { css } from "../../styles.js";

let c, page;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) page = await c.seite(await buendeln(BUEHNE), { css }); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("JosanWahl · la même ligne", () => {
  it("clic sur la ligne déjà choisie : la liste se ferme, onChange n'est pas appelé", async () => {
    expect(page, c && c.grund).toBeTruthy();
    await page.click('[data-anker="lang"]');
    await page.click('.jw-blatt [data-wert="o30"]');
    expect(await page.locator(".jw-blatt").count()).toBe(0);
    expect(await page.evaluate(() => window.__wahl)).toEqual([]);
  }, 60000);
  it("Entrée sur la ligne déjà choisie : rien ; une autre ligne : onChange une fois", async () => {
    await page.click('[data-anker="lang"]');
    await page.keyboard.press("Enter");
    expect(await page.evaluate(() => window.__wahl)).toEqual([]);
    await page.click('[data-anker="lang"]');
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    expect(await page.evaluate(() => window.__wahl)).toEqual(["o31"]);
    expect(page.fehler).toEqual([]);
  }, 60000);
});
