// Welche Zeile ist Original, welche Kopie? Für jede B07-Zeile: Kasten-Nummer und Kopfzeile des Kastens.
import { oeffnen } from "./tuer.mjs";
import { kw48 } from "./gemein.mjs";
const { browser, page, netz } = await oeffnen("master");
await kw48(page);
const z = page.locator("[data-anker='wochenplan.raster'] .wm-zl[title='VT2609-B07 Kaiserslautern']");
for (let i = 0; i < await z.count(); i++) {
  await z.nth(i).click(); await page.waitForTimeout(2500);
  const bi = await page.locator("[data-anker='kasten.duplizieren']").getAttribute("data-id");
  const kopf = await page.evaluate(() => { const h = document.querySelector(".k2-hbtns"); const k = h && h.closest("[class*=k2]"); return k ? k.innerText.replace(/\n+/g, " | ").slice(0, 300) : ""; });
  console.log("ZEILE", i, "bi", bi, "LN-Marken", (kopf.match(/LN/g) || []).length, /VT2609/.test(kopf) ? kopf.replace(/[A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]+/g, "‹Name›").slice(0, 200) : "");
}
// Gesamtzahl Kästen: höchste data-id über alle Zeilen
const alle = page.locator("[data-anker='wochenplan.raster'] .wm-zl"); let max = -1;
for (let i = 0; i < await alle.count(); i++) { await alle.nth(i).click(); await page.waitForTimeout(1200); const b = Number(await page.locator("[data-anker='kasten.duplizieren']").getAttribute("data-id").catch(() => -1)); console.log("Z", i, b); max = Math.max(max, b); }
console.log("MAXBI", max, "NETZ", JSON.stringify(netz));
await browser.close();
