// ============================================================
//  AUDIT gemeinsam 11.11.2026 · G3 (suite, téléphone) — LE TIROIR DU BAS MONTRE AUSSI LA LIGNE CHOISIE.
//  Sous 560 px la feuille est un tiroir fixe en bas (règle CSS 459) : même faute, même remède — à
//  360 × 740, 40 Baustellen, la 31e choisie doit être dans la vue à l'ouverture ; un tap choisit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "./_chromium.js";
import { BUEHNE, zeileSichtbar } from "./_josanwahl-buehne.js";
import { css } from "../../styles.js";

let c, page;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) page = await c.seite(await buendeln(BUEHNE), { css, breite: 360, hoehe: 740, touch: true }); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("JosanWahl · tiroir du téléphone (360 × 740)", () => {
  it("à l'ouverture la ligne choisie est visible, le tiroir tient dans l'écran, un tap choisit et ferme", async () => {
    if (!page) { throw new Error("[mod-gemeinsam] kein Chromium — ce banc ne prouve rien sans navigateur (CHROME_PATH ou /opt/pw-browsers/chromium) : " + c.grund); }
    await page.tap('[data-anker="lang"]');
    expect(await zeileSichtbar(page, ".jw-an")).toEqual({ text: "Baustelle 30", ganz: true });
    const r = await page.evaluate(() => { const b = document.querySelector(".jw-blatt").getBoundingClientRect(); return { l: b.left, r: b.right, u: b.bottom, o: b.top, w: innerWidth, h: innerHeight, breit: document.documentElement.scrollWidth <= innerWidth }; });
    expect(r.l).toBeGreaterThanOrEqual(0); expect(r.r).toBeLessThanOrEqual(r.w); expect(r.u).toBeLessThanOrEqual(r.h); expect(r.o).toBeGreaterThanOrEqual(0); expect(r.breit).toBe(true);
    await page.tap('.jw-blatt [data-wert="o31"]');
    expect(await page.locator(".jw-blatt").count()).toBe(0);
    expect(await page.evaluate(() => window.__wahl)).toEqual(["o31"]);
    expect(page.fehler).toEqual([]);
  }, 60000);
});
