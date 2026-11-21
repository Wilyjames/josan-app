import { browser, ouvrir } from "./balai.mjs";
const { page } = await ouvrir();
await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 }); await page.waitForTimeout(+process.argv[3] || 300);
await page.evaluate(() => document.querySelector(`.side [data-view="postfach"]`).click());
await page.waitForSelector("[data-anker='bau-postfach.checkliste']", { state: "attached" });
await page.evaluate(() => document.querySelector("[data-anker='bau-postfach.checkliste']").click());
const t0 = Date.now();
for (let i = 0; i < 16; i++) { await page.waitForTimeout(500); console.log(Date.now() - t0, await page.evaluate(() => { const c = document.querySelector(".ckl"); return c ? c.innerText.replace(/\s+/g, " ").slice(78, 125) + " | btn=" + !!document.querySelector("[data-anker='checkliste.akte-anlegen']") : "pas de feuille"; })); }
await browser.close();
