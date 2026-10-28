import { oeffnen, menue, knoepfe } from "./tuer.mjs";
const { browser, page, netz } = await oeffnen("master");
const client = await page.evaluate(() => [...document.scripts].map((s) => s.src).find((s) => /index-.*\.js/.test(s)) || "");
console.log("CLIENT", client.split("/").pop());
console.log("MENUE", JSON.stringify(await menue(page)));
console.log("KNOEPFE", JSON.stringify((await knoepfe(page)).slice(0, 40)));
console.log("NETZ", JSON.stringify(netz));
await browser.close();
