import { oeffnen, geh, knoepfe } from "./tuer.mjs";
const { browser, page, netz } = await oeffnen("master");
for (const ziel of ["Anträge", "Dokumente & Befähigungen", "Wochenplan"]) {
  console.log("==", ziel, await geh(page, ziel)); await page.waitForTimeout(4000);
  const t = await page.evaluate(() => (document.querySelector("main") || document.body).innerText);
  console.log("TEXT", t.slice(0, 1500).replace(/\n+/g, " | "));
  console.log("KNOEPFE", JSON.stringify([...new Set(await knoepfe(page))].slice(0, 60)));
  console.log("PK", await page.evaluate(() => { const h = [...document.querySelectorAll("h3")].find((x) => /Papierkorb/.test(x.innerText)); return h ? h.parentElement.innerText.slice(0, 800).replace(/\n+/g, " | ") : "-"; }));
}
console.log("NETZ", JSON.stringify(netz));
await browser.close();
