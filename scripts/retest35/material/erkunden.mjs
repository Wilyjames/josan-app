import { oeffnen, SHOTS } from "./lib.mjs";
const rolle = process.argv[2] || "material";
const { browser, page } = await oeffnen(rolle);
await page.screenshot({ path: `${SHOTS}00-${rolle}-start-1280.png` });
const nav = await page.evaluate(() => [...document.querySelectorAll("nav button, nav a, [role=tab], .nav button, .sidebar button, aside button")].map((b) => (b.innerText || b.title || "").trim().replace(/\s+/g, " ")).filter(Boolean).slice(0, 60));
console.log(JSON.stringify(nav));
console.log((await page.evaluate(() => document.body.innerText)).slice(0, 1500));
await browser.close();
