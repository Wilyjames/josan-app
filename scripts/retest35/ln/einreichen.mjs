// Schritt 1 · Mitarbeiter m01 (390) reicht einen LN ein: KW40, Do 01.10.26, VT2609-B05 Darmstadt.
import { oeffnen, shot, text, warte } from "./lib.mjs";
const DATEI = new URL("./RETEST35-LN-m01-B05-2026-10-01.pdf", import.meta.url).pathname;
const { browser, page } = await oeffnen("mitarbeiter", { breite: 390 });
await page.locator("text=Plan").filter({ visible: true }).first().click(); await warte(1500);
for (let i = 0; i < 4; i++) { await page.getByText("‹", { exact: true }).filter({ visible: true }).first().click(); await warte(1200); }
// die Karte des 01.10: die dritte „hochladen“-Verknüpfung der Woche (Mo 28, Di 29, Do 01)
const knoepfe = page.getByRole("button", { name: "hochladen", exact: true });
const anzahl = await knoepfe.count(); console.log("hochladen-Knöpfe:", anzahl);
if (anzahl !== 5) { console.log("ABBRUCH: erwartet 5 offene Tage (Mo 28, Di 29, Do 01, Sa 03, So 04)"); await browser.close(); process.exit(2); }
await knoepfe.nth(2).scrollIntoViewIfNeeded(); await knoepfe.nth(2).click(); await warte(800);
const modal = page.locator(".modal").filter({ hasText: "Leistungsnachweis hochladen" });
console.log("MODAL", (await modal.innerText()).replace(/\n+/g, " ⏎ ").slice(0, 600));
console.log("SHOT", await shot(page, "01-ma-390-einreichen-dialog"));
const [chooser] = await Promise.all([page.waitForEvent("filechooser"), modal.getByText("Datei wählen & hochladen").click()]);
await chooser.setFiles(DATEI);
let toast = "";
for (let i = 0; i < 60; i++) { await warte(500); toast = (await page.locator(".toast, [class*=toast]").allInnerTexts().catch(() => [])).join(" | ") || toast; if (!(await modal.count())) break; }
await warte(800); console.log("TOAST", toast, "· Dialog offen:", await modal.count());
console.log("SHOT", await shot(page, "02-ma-390-nach-einreichen"));
const t = await text(page);
const i = t.indexOf("DONNERSTAG"); console.log("KARTE", t.slice(i, i + 500).replace(/\n+/g, " ⏎ "));
console.log("ENDE", t.slice(-400).replace(/\n+/g, " ⏎ "));
await browser.close();
