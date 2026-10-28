// lnb/teamleiter · LN-Tafel KW40: Reiter-Pastillen (title/aria-label) und die Box mit der RETEST35-Einreichung lesen — ohne zu schreiben.
import { oeffnen, shot, warte } from "./lib.mjs";
const rolle = process.argv[2] || "lnb", breite = Number(process.argv[3] || 1280), tag = process.argv[4] || "03";
const { browser, page } = await oeffnen(rolle, { breite });
if (breite <= 500) { await page.locator(".burger").first().click(); await warte(800); }
await page.getByText("Leistungsnachweise").filter({ visible: true }).first().click(); await warte(2000);
for (let i = 0; i < 4; i++) { await page.getByText("‹", { exact: true }).filter({ visible: true }).first().click(); await warte(1500); }
await warte(1500);
const pastillen = await page.$$eval(".seg-badge", (n) => n.map((e) => ({ zahl: e.innerText, title: e.getAttribute("title"), aria: e.getAttribute("aria-label"), reiter: (e.parentElement && e.parentElement.innerText || "").replace(/\s+/g, " ") })));
console.log("PASTILLEN", JSON.stringify(pastillen));
const ein = page.locator('[data-anker="lnb-box-einreichung"]').filter({ hasText: "RETEST35" });
console.log("RETEST35-Einreichungen:", await ein.count());
if (await ein.count()) {
  await ein.first().scrollIntoViewIfNeeded();
  const box = await ein.first().evaluate((e) => { let b = e; for (let i = 0; i < 8 && b; i++) { b = b.parentElement; if (b && b.querySelector('[data-anker="lnb-box-akzeptieren"]')) break; } return b ? b.innerText.replace(/\n+/g, " ⏎ ").slice(0, 1500) : ""; });
  console.log("BOX", box);
  console.log("SHOT", await shot(page, `${tag}-${rolle}-${breite}-tafel-box`));
}
await browser.close();
