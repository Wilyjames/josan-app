// LN-Postfach (Reiter „Postfach“ der LN-Ansicht) lesen: Eintrag der RETEST35-Einreichung (VT2609-B05 Darmstadt, 01.10.26) — ohne zu schreiben.
import { oeffnen, shot, text, warte } from "./lib.mjs";
const rolle = process.argv[2] || "lnb", breite = Number(process.argv[3] || 1280), tag = process.argv[4] || "05";
const { browser, page } = await oeffnen(rolle, { breite });
if (breite <= 500) { await page.locator(".burger").first().click(); await warte(800); }
await page.getByText("Leistungsnachweise").filter({ visible: true }).first().click(); await warte(2000);
await page.locator("button:text-is('Postfach')").filter({ visible: true }).first().click();
for (let i = 0; i < 60; i++) { await warte(500); if (!/Dokumente — nicht gemessen/.test(await text(page))) break; }
await warte(1500);
const t = await text(page);
console.log("NICHT GEMESSEN noch da:", /nicht gemessen/.test(t));
const reiter = await page.$$eval("button", (b) => b.filter((x) => /Klassisch/.test(x.innerText)).map((x) => ({ t: x.innerText.replace(/\s+/g, " "), title: x.getAttribute("title"), aria: x.getAttribute("aria-label"), kinder: [...x.querySelectorAll("span")].map((s) => ({ t: s.innerText, title: s.getAttribute("title"), aria: s.getAttribute("aria-label"), cls: s.className })) })));
console.log("KLASSISCH-REITER", JSON.stringify(reiter));
const treffer = page.locator("li, article, [data-anker], div").filter({ hasText: "VT2609-B05 Darmstadt" }).filter({ hasText: "01.10.26 – 01.10.26" }).filter({ hasText: "Nächste Handlung" });
const n = await treffer.count(); console.log("Karten B05/01.10:", n);
if (n) { const el = treffer.last(); await el.scrollIntoViewIfNeeded(); console.log("EINTRAG", (await el.innerText()).replace(/\n+/g, " ⏎ ").slice(0, 900)); await el.evaluate((e) => e.scrollIntoView({ block: "center" })); await warte(400); }
else { for (const w of ["B05", "Darmstadt", "01.10"]) { const i = t.indexOf(w); console.log("UM", w, i >= 0 ? t.slice(Math.max(0, i - 200), i + 500).replace(/\n+/g, " ⏎ ") : "—"); } }
console.log("SHOT", await shot(page, `${tag}-${rolle}-${breite}-postfach`));
await browser.close();
