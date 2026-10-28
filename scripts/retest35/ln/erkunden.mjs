import { oeffnen, shot, text } from "./lib.mjs";
const rolle = process.argv[2] || "lnb";
const { browser, page } = await oeffnen(rolle);
console.log(await shot(page, `00-${rolle}-start`));
console.log((await text(page)).replace(/\n+/g, " ⏎ ").slice(0, 1500));
await browser.close();
