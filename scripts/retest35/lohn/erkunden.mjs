import { oeffnen, menue, shot } from "./gemeinsam.mjs";
const rolle = process.argv[2] || "lohn";
const { browser, page } = await oeffnen(rolle);
console.log(JSON.stringify(await menue(page)));
const txt = await page.evaluate(() => document.body.innerText);
console.log("version-treffer:", (txt.match(/.{0,30}491b1039.{0,10}|Version[^\n]{0,40}/g) || []).slice(0, 5));
await shot(page, `00-${rolle}-start-desktop`);
await browser.close();
