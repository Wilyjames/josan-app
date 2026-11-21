import { browser, ouvrir, theme } from "./balai.mjs";
const { page } = await ouvrir();
await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 }); await page.waitForTimeout(1500);
await page.evaluate(() => document.querySelector(`.side [data-view="ln"]`).click()); await page.waitForTimeout(1800);
await page.locator("button", { hasText: "Dokument öffnen" }).first().click(); await page.waitForTimeout(1800);
for (const t of ["light", "dark"]) { await theme(page, t); console.log(t, JSON.stringify(await page.evaluate(() => [...document.querySelectorAll(".dka-block h5, .dka-sign-f small, .dka-leer")].map((e) => e.tagName + "." + e.parentElement.className + " " + getComputedStyle(e).color + " «" + e.textContent.slice(0, 14) + "»")))); }
await browser.close();
