// RETEST 3.5.2 · Zeiterfassung · Wer ist HEUTE Sakra? (chefin, nur lesen; Ausgabe: Namen der
// Staging-Testwelt VT2609 und ihre Baustelle — keine Zugangsdaten).
import { oeffnen, menue, geh } from "../lohn/gemeinsam.mjs";
const { browser, page } = await oeffnen("chefin");
const m = await menue(page); console.log("menue:", JSON.stringify(m));
for (const v of ["Cockpit", "Heute", "Lage", "Durchführung", "Wochenplan"]) {
  if (!m.includes(v)) continue;
  geh(page, v); await page.waitForTimeout(3500);
  const r = await page.evaluate(() => [...document.querySelectorAll(".sakra-chip")].map((c) => { let p = c; for (let i = 0; i < 4 && p.parentElement; i++) p = p.parentElement; return (p.innerText || "").replace(/\s+/g, " ").slice(0, 160); }));
  console.log(v, r.length, JSON.stringify(r.slice(0, 12)));
}
await browser.close();
