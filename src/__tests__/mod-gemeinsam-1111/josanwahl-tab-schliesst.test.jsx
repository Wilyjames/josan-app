// ============================================================
//  AUDIT gemeinsam 11.11.2026 · G4 — TAB QUITTE LA LISTE : ELLE SE FERME.
//  Relevé (Chromium) : liste ouverte, Tab — le focus passait au champ suivant et la feuille
//  restait posée par-dessus l'écran (elle vit dans le corps du document), sans plus rien qui
//  l'écoute au clavier ; on tapait dans le champ suivant sous une liste ouverte. Un <select>
//  natif se ferme quand le focus le quitte. Tab ne choisit rien et n'est pas retenu.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "./_chromium.js";
import { BUEHNE } from "./_josanwahl-buehne.js";
import { css } from "../../styles.js";

let c, page;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) page = await c.seite(await buendeln(BUEHNE), { css }); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const ohne = () => { if (!page) { throw new Error("[mod-gemeinsam] kein Chromium — ce banc ne prouve rien sans navigateur (CHROME_PATH ou /opt/pw-browsers/chromium) : " + c.grund); } return false; };

describe("JosanWahl · Tab", () => {
  it("liste ouverte, Tab : la feuille se ferme, le focus avance, rien n'est choisi", async () => {
    if (ohne()) return;
    await page.click('[data-anker="lang"]');
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Tab");
    expect(await page.locator(".jw-blatt").count()).toBe(0);
    expect(await page.evaluate(() => document.activeElement.getAttribute("data-anker"))).toBe("lesen");
    expect(await page.evaluate(() => window.__wahl)).toEqual([]);
    expect(await page.getAttribute('[data-anker="lang"]', "aria-expanded")).toBe("false");
  }, 60000);
  it("Maj+Tab aussi ; témoin : fermée, Tab ne fait qu'avancer", async () => {
    if (ohne()) return;
    await page.click('[data-anker="lesen"]');
    expect(await page.locator(".jw-blatt").count()).toBe(1);
    await page.keyboard.press("Shift+Tab");
    expect(await page.locator(".jw-blatt").count()).toBe(0);
    await page.keyboard.press("Tab"); await page.keyboard.press("Tab");
    expect(await page.evaluate(() => document.activeElement.id)).toBe("danach");
    expect(page.fehler).toEqual([]);
  }, 60000);
});
