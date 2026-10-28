// RETEST 3.5.4 ln · nur lesen: Leistungsnachweise (Woche, VT2609-Zeilen, Knöpfe, Monat-Stand).
import { oeffnen, geh } from "./gemeinsam.mjs";
const rolle = process.argv[2] || "master";
const { browser, page } = await oeffnen(rolle);
console.log("geh:", await geh(page, "Leistungsnachweise")); await page.waitForTimeout(5000);
const r = await page.evaluate(() => {
  const m = document.querySelector("main.main") || document.body; const t = m.innerText;
  return {
    kopf: t.split("\n").filter((z) => /KW|Woche|\d\d\.\d\d\.\d\d/.test(z)).slice(0, 8),
    tabs: [...m.querySelectorAll("button")].map((b) => b.innerText.trim()).filter((x) => x && x.length < 40).slice(0, 60),
    vt: t.split("\n").filter((z) => /VT2609|RETEST/.test(z)).slice(0, 40),
    karten: m.querySelectorAll(".ln-card").length,
    geschlossen: t.split("\n").filter((z) => /geschlossen|Abschluss/i.test(z)).slice(0, 10),
  };
});
console.log(JSON.stringify(r, null, 1));
await browser.close();
