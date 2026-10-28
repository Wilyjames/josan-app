// RETEST 3.5.2 · Zeiterfassung · Zeigt das Mitarbeiter-Testkonto heute die Sakra-Karte (data-anker ma-sakra-zeit)?
// Nur lesen. Ausgabe ohne Namen.
import { oeffnen, shot } from "../lohn/gemeinsam.mjs";
const rolle = process.argv[2] || "mitarbeiter";
const { browser, page } = await oeffnen(rolle, "telefon");
await page.waitForTimeout(3000);
await page.evaluate(() => { const b = [...document.querySelectorAll("button, a")].find((x) => (x.innerText || "").trim() === "Plan"); if (b) b.click(); });
await page.waitForTimeout(4000);
const r = await page.evaluate(() => ({ sakraKarte: !!document.querySelector('[data-anker="ma-sakra-zeit"]'),
  sakraChip: document.querySelectorAll(".sakra-chip").length, woche: ((document.querySelector(".ma-hsum") || {}).textContent || "").trim(),
  text: (document.querySelector("main") || document.body).innerText.slice(0, 300).replace(/\s+/g, " ") }));
console.log(JSON.stringify({ sakraKarte: r.sakraKarte, sakraChip: r.sakraChip, woche: r.woche }));
console.error("[lokal]", r.text);
await browser.close();
