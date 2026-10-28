// RETEST 3.5 · Lohn · Bestandsaufnahme der Spalte « DATEV-PNr. » (nur lesen; Ausgabe nur Zahlen).
import { oeffnen, geh } from "./gemeinsam.mjs";
const rolle = process.argv[2] || "lohn";
const { browser, page } = await oeffnen(rolle);
geh(page, "Stundenlöhne"); await page.waitForTimeout(2500);
await page.evaluate(() => window.dispatchEvent(new Event("beforeprint"))); await page.waitForTimeout(1500);
const r = await page.evaluate(() => {
  const f = [...document.querySelectorAll('input[aria-label="DATEV-Personalnummer"]')];
  return { felder: f.length, gesperrt: f.filter((x) => x.disabled).length, mitWert: f.filter((x) => x.value).length,
    werte: f.map((x) => x.value).filter(Boolean) };
});
console.log(JSON.stringify({ rolle, felder: r.felder, gesperrt: r.gesperrt, mitWert: r.mitWert, doppelteWerte: r.werte.length - new Set(r.werte.map(Number)).size, max: Math.max(0, ...r.werte.map(Number)) }));
await browser.close();
