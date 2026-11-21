import { browser, ouvrir } from "./balai.mjs";
const { page } = await ouvrir();
await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 }); await page.waitForTimeout(1500);
await page.evaluate((v) => document.querySelector(`.side [data-view="${v}"]`).click(), process.argv[3]); await page.waitForTimeout(1500);
await page.evaluate((t) => [...document.querySelectorAll("button,a")].filter((e) => e.getBoundingClientRect().width > 0).find((e) => (e.innerText || "").includes(t)).click(), process.argv[4]); await page.waitForTimeout(1500);
console.log(await page.evaluate(() => [...document.querySelectorAll("table.tbl")].filter((t) => t.getBoundingClientRect().right > innerWidth + 2).map((t) => { const ch = []; for (let p = t; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p), r = p.getBoundingClientRect(); ch.push(p.tagName.toLowerCase() + "." + String(p.className).split(" ").slice(0, 2).join(".") + ` [${Math.round(r.left)}..${Math.round(r.right)} ox=${s.overflowX} sw=${p.scrollWidth} cw=${p.clientWidth}]`); } return ch.slice(0, 7).join("\n   < "); }).join("\n\n")));
const t = page.locator("table.tbl").first(); await t.scrollIntoViewIfNeeded(); if (process.env.DROITE) await page.evaluate(() => document.querySelectorAll("table.tbl").forEach((x) => { x.scrollLeft = 9999; })); await page.screenshot({ path: process.argv[5] });
await browser.close();
