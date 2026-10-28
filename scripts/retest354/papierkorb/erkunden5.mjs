import { oeffnen, geh } from "./tuer.mjs";
const { browser, page, netz } = await oeffnen("master");
await geh(page, "Wochenplan"); await page.waitForTimeout(3000);
for (let i = 0; i < 3; i++) { await page.locator("button", { hasText: /^›$/ }).first().click({ timeout: 8000 }); await page.waitForTimeout(3000); }
const kw = await page.locator("button", { hasText: /^KW \d+/ }).first().innerText(); console.log("KW", kw.split("\n")[0]);
const zeilen = await page.evaluate(() => [...document.querySelectorAll("[data-anker='wochenplan.raster'] *")].filter((e) => e.children.length === 0 && /^VT2609-B\d/.test((e.innerText || "").trim())).map((e) => ({ t: e.innerText.trim(), cls: e.className, p: e.parentElement.className })).slice(0, 20));
console.log("ZEILEN", JSON.stringify(zeilen));
const reihen = await page.evaluate(() => { const r = document.querySelector("[data-anker='wochenplan.raster']"); return [...r.querySelectorAll(".wm-zl, [class*=kopf]")].map((e) => (e.innerText || "").split("\n")[0].trim()).filter(Boolean).slice(0, 40); });
console.log("KOEPFE", JSON.stringify(reihen.map((x) => /VT2609/.test(x) ? x : "(andere)")));
const ziel = page.locator("[data-anker='wochenplan.raster']").getByText(/^VT2609-B07 Kaiserslautern$/).first();
await ziel.click({ timeout: 10000 }).catch((e) => console.log("klick", e.message.split("\n")[0]));
await page.waitForTimeout(3000);
console.log("HBTNS", await page.evaluate(() => [...document.querySelectorAll(".k2-hbtns button")].map((b) => `${b.getAttribute("data-anker")}|${b.title}`.slice(0, 80))));
console.log("NETZ", JSON.stringify(netz));
await browser.close();
