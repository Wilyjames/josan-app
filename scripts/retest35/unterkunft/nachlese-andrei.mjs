// RETEST 3.5 · Unterkunft — nur lesen: in welchen Häusern steht Andrei Popescu, und die Benachrichtigung dazu.
import { writeFileSync } from "node:fs";
import { oeffnen, BELEG } from "./lib.mjs";
const { browser, page } = await oeffnen(process.argv[2] || "unterkunft");
await page.getByText("Unterkunft", { exact: true }).first().click();
await page.waitForSelector('[data-anker="unterkunft.seg-haeuser"]', { timeout: 30000 });
await page.click('[data-anker="unterkunft.seg-haeuser"]'); await page.waitForTimeout(3000);
const r = await page.$$eval('[data-anker="unterkunft.haeuser.karte"]', (els) => els.filter((e) => /Andrei Popescu/.test(e.innerText)).map((e) => {
  const name = e.querySelector(".uk-name")?.innerText;
  const zeilen = [...e.querySelectorAll("tr")].map((t) => t.innerText.replace(/\s+/g, " ")).filter((t) => /Andrei/.test(t));
  const miete = e.querySelector('[data-anker="unterkunft.haeuser.karte.miete"]')?.innerText; return { name, miete, zeilen };
}));
console.log(JSON.stringify(r, null, 1));
writeFileSync(`${BELEG}/nachlese-andrei.json`, JSON.stringify(r, null, 2) + "\n");
const k = page.locator('[data-anker="unterkunft.haeuser.karte"]').filter({ has: page.locator(".uk-name", { hasText: /^🏠 ECRAN-TEST Haus$/ }) }).first();
await k.locator("tr", { hasText: "Andrei" }).first().scrollIntoViewIfNeeded();
await page.screenshot({ path: `${BELEG}/unterkunft-1d-ecran-test-haus-andrei-schon-belegt.png` });
const glocke = (await page.evaluate(() => document.body.innerText)).split("\n").filter((l) => /Zweimal Miete/.test(l));
console.log("GLOCKE", JSON.stringify(glocke));
await browser.close();
