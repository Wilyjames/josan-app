// RETEST 3.5.4 ln · nur lesen: Verlauf (LN, KW 41) und Lohn-Monat — Vermerk « nach Abschluss », Monatsstand.
import { oeffnen, geh } from "./gemeinsam.mjs";
const { browser, page } = await oeffnen(process.argv[2] || "master");
await geh(page, "Leistungsnachweise"); await page.waitForTimeout(4000);
for (let i = 0; i < 3; i++) { await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "‹"); b && b.click(); }); await page.waitForTimeout(2500); }
await page.evaluate(() => { const b = [...document.querySelectorAll("main.main button")].find((x) => x.innerText.trim().startsWith("Verlauf")); b && b.click(); }); await page.waitForTimeout(3500);
const v = await page.evaluate(() => { const z = document.querySelector("main.main").innerText.split("\n");
  return { kw: (document.body.innerText.match(/KW \d+/) || [""])[0], abschluss: z.filter((x) => /nach Abschluss|Lohnwirkung/.test(x)).length,
    vt: z.map((x, i) => [i, x]).filter(([, x]) => /VT2609-B0[25]|nach Abschluss|Lohnwirkung|zugeordnet|verschoben/i.test(x)).slice(0, 14).map(([i, x]) => i + ": " + x.slice(0, 160)) }; });
console.log("verlauf", JSON.stringify(v, null, 1));
await geh(page, "Lohn-Monat"); await page.waitForTimeout(6000);
console.log("lohn-monat", JSON.stringify(await page.evaluate(() => document.querySelector("main.main").innerText.split("\n").filter((x) => /Abschluss|abgeschlossen|geschlossen|Oktober 2026/i.test(x)).slice(0, 10).map((x) => x.slice(0, 140)))));
await browser.close();
