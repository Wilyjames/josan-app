import { browser, ouvrir } from "./balai.mjs";
const { page } = await ouvrir();
await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 180000 }); await page.waitForTimeout(1500);
await page.evaluate(() => document.querySelector(`.side [data-view="fuel"]`).click()); await page.waitForSelector("[data-anker='kraftstoff.reiter-belege']", { state: "attached" });
await page.evaluate(() => document.querySelector("[data-anker='kraftstoff.reiter-belege']").click()); await page.waitForSelector(".kf-saldozeile", { timeout: 60000 }); await page.waitForTimeout(800);
console.log(await page.evaluate(() => [...document.querySelectorAll(".kf-saldozeile")].slice(0, 4).map((z) => { const zr = z.getBoundingClientRect(); return `zeile ${Math.round(zr.width)}x${Math.round(zr.height)} :: ` + [...z.querySelectorAll("button, label, input, .kf-chip")].map((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return `${e.tagName.toLowerCase()}.${String(e.className).split(" ")[0]} ${Math.round(r.width)}x${Math.round(r.height)} mh=${s.minHeight}`; }).join(" | "); }).join("\n")));
await page.locator(".kf-saldozeile").first().scrollIntoViewIfNeeded(); await page.screenshot({ path: process.argv[3] });
await browser.close();
