// Hilfsskript: welche Wochen-Navigation bietet die Material-Ansicht?
import { oeffnen } from "./lib.mjs";
const { browser, page } = await oeffnen(process.argv[2] || "material");
await page.locator("button").filter({ hasText: /^Material\s*\d*$/ }).first().click();
await page.waitForTimeout(2500);
console.log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll("button,select")].filter((b) => b.offsetParent).map((b) => `${b.tagName}|${(b.innerText || "").trim().slice(0, 30)}|${b.title || b.getAttribute("aria-label") || ""}`).filter((s) => /woche|KW|‹|›|◀|▶|←|→|select/i.test(s)).slice(0, 40))));
await browser.close();
