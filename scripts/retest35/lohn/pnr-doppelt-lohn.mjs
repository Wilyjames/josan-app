// RETEST 3.5 · Lohn · ② Doppelt-Hinweis für die Rolle lohn (A=99935 vorher von chefin gesetzt)
// und Wortlaut der Export-Box im Bereich « Lohn » (Namen ersetzt). Kein Speichern, keine Datei.
import fs from "node:fs";
import path from "node:path";
import { oeffnen, geh, shot, BELEG } from "./gemeinsam.mjs";
const WERT = "99935";
const PNR = 'main.main input[aria-label="DATEV-Personalnummer"]';
const erg = {};
async function sl(page) { geh(page, "Stundenlöhne"); await page.waitForTimeout(2500); await page.evaluate(() => window.dispatchEvent(new Event("beforeprint"))); await page.waitForTimeout(1500); await page.waitForSelector(PNR); }
async function doppelt(geraet) {
  const { browser, page } = await oeffnen("lohn", geraet); await sl(page);
  const A = await page.evaluate((s) => { const f = document.querySelectorAll(s)[0]; return { wert: f.value, name: (((f.closest("tr").querySelector("td.b") || {}).firstChild || {}).textContent || "").trim() }; }, PNR);
  const f = page.locator(PNR).nth(1); await f.scrollIntoViewIfNeeded(); await f.focus(); await f.press("Control+A"); await f.press("Backspace"); await f.type(WERT, { delay: 20 }); await f.press("Tab"); await page.waitForTimeout(1200);
  const h = await page.evaluate((s) => { const x = document.querySelectorAll(s)[1].closest("td").querySelector('.hint[role="alert"]'); return x ? x.textContent.trim() : ""; }, PNR);
  await f.scrollIntoViewIfNeeded(); await shot(page, `04-lohn-pnr-doppelt-${geraet}`);
  const r = { aTraegt: A.wert, hinweis: h.replace(A.name, "<Name Zeile A>"), nenntNamenA: !!A.name && h.includes(A.name), seitenbreite: await page.evaluate(() => document.documentElement.scrollWidth) };
  return { browser, page, r, nameA: A.name };
}
let x = await doppelt("desktop"); erg.desktop = x.r;
// Export-Box im Bereich « Lohn » (Lohn automatisch): nur lesen, « Abbrechen »
let dl = 0; x.page.on("download", () => dl++);
geh(x.page, "Lohn"); await x.page.waitForSelector('[data-anker="lohn-export-datev"]', { timeout: 60000 });
await x.page.evaluate(() => { const b = document.querySelector('[data-anker="lohn-export-datev"]'); b.scrollIntoView({ block: "center" }); b.click(); });
await x.page.waitForTimeout(2000);
const box = await x.page.evaluate(() => { const m = [...document.querySelectorAll(".modal-bg")].find((y) => /DATEV/.test(y.innerText || "")); return m ? m.innerText : ""; });
await shot(x.page, "05-lohn-export-lohn-bereich-box-desktop");
await x.page.evaluate(() => { const m = [...document.querySelectorAll(".modal-bg")].find((y) => /DATEV/.test(y.innerText || "")); const b = m && [...m.querySelectorAll("button")].find((y) => /Abbrechen/.test(y.innerText)); if (b) b.click(); });
erg.lohnBereichBox = { text: box.replace(/\n+/g, " | ").slice(0, 700), downloads: dl };
await x.browser.close();
x = await doppelt("telefon"); erg.telefon = x.r; await x.browser.close();
fs.writeFileSync(path.join(BELEG, "pnr-doppelt-lohn.json"), JSON.stringify(erg, null, 1) + "\n");
console.log(JSON.stringify(erg, null, 1));
