import { oeffnen, geh } from "./tuer.mjs";
const { browser, page, netz } = await oeffnen("master");
await geh(page, "Wochenplan"); await page.waitForTimeout(4000);
for (let i = 0; i < 8; i++) {
  const r = await page.evaluate(() => {
    const kw = [...document.querySelectorAll("button")].map((b) => b.innerText).find((t) => /^KW \d+/.test(t)) || "";
    const dups = document.querySelectorAll('[data-anker="kasten.duplizieren"]').length;
    const vt = [...new Set(((document.querySelector("main") || document.body).innerText.match(/VT2609-B\d+[^\n|]{0,25}/g) || []))];
    return { kw, dups, vt };
  });
  console.log(JSON.stringify(r));
  const nxt = await page.$$("button"); let ok = false;
  for (const b of nxt) { if ((await b.innerText()).trim() === "›") { const kwBtn = await b.evaluate((x) => x.previousElementSibling && /KW/.test(x.previousElementSibling.innerText)); if (kwBtn) { await b.click(); ok = true; break; } } }
  if (!ok) { console.log("kein ›"); break; }
  await page.waitForTimeout(3500);
}
console.log("NETZ", JSON.stringify(netz));
await browser.close();
