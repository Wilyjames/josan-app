// ============================================================
//  AUDIT gemeinsam 11.11.2026 · G2 — UNE LISTE VERROUILLÉE L'EST AUSSI AU CLAVIER.
//  La forme `lesen` (un filtre sous le garde de lecture seule, audit 10.11 M3) est un
//  `role="button"` ; verrouillée (`disabled`), le clic ne faisait rien — mais le clavier
//  restait branché : un clic pose le focus, Entrée ouvrait la liste, ↓ Entrée choisissait,
//  et `onChange` partait d'un contrôle que l'écran dit « Gesperrt ».
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "./_chromium.js";
import { BUEHNE } from "./_josanwahl-buehne.js";
import { css } from "../../styles.js";

let c, page;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) page = await c.seite(await buendeln(BUEHNE), { css }); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const ohne = () => { if (!page) { throw new Error("[mod-gemeinsam] kein Chromium — ce banc ne prouve rien sans navigateur (CHROME_PATH ou /opt/pw-browsers/chromium) : " + c.grund); } return false; };

describe("JosanWahl · lesen + disabled", () => {
  it("clic puis Entrée, Espace, ↓ : la liste verrouillée ne s'ouvre pas et rien n'est choisi", async () => {
    if (ohne()) return;
    await page.click('[data-anker="gesperrt"]', { force: true });   // un vrai clic de souris (Playwright refuse sinon un aria-disabled)
    for (const t of ["Enter", " ", "ArrowDown"]) {
      await page.evaluate(() => document.querySelector('[data-anker="gesperrt"]').focus());
      await page.keyboard.press(t);
      expect(await page.locator(".jw-blatt").count(), "touche " + JSON.stringify(t)).toBe(0);
    }
    await page.keyboard.press("ArrowDown"); await page.keyboard.press("Enter");
    expect(await page.evaluate(() => window.__wahl)).toEqual([]);
  }, 60000);
  it("témoin : la même liste `lesen`, non verrouillée, s'ouvre et choisit au clavier", async () => {
    if (ohne()) return;
    await page.evaluate(() => document.querySelector('[data-anker="lesen"]').focus());
    await page.keyboard.press("Enter");
    expect(await page.locator(".jw-blatt").count()).toBe(1);
    await page.keyboard.press("ArrowDown"); await page.keyboard.press("Enter");
    expect(await page.evaluate(() => window.__wahl)).toEqual(["LESEN:y"]);
    expect(page.fehler).toEqual([]);
  }, 60000);
});
