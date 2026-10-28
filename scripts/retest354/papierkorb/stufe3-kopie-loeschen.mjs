// Stufe 3: NUR die eigene Kopie (KW 48, Kasten 17) per « Zeile löschen » entfernen — Abbruch, wenn der
// Dialog nicht genau 1 Baustellenkasten nennt. Papierkorb (Stufe 2) vorher/nachher: Anzahl + VT2609/RETEST-Zeilen.
import { oeffnen, geh } from "./tuer.mjs";
import { kw48, kopieOeffnen, dialog, toasts, dlgKnopf, zeilen } from "./gemein.mjs";
const korb = async (page) => { await geh(page, "Dokumente & Befähigungen"); await page.waitForTimeout(5000);
  return page.evaluate(() => { const r = [...document.querySelectorAll("[data-testid=papierkorb-zeile]")].map((z) => z.innerText.replace(/\s+/g, " "));
    return { n: r.length, eigene: r.filter((t) => /VT2609|RETEST|Einsatzplan/.test(t)).slice(0, 10) }; }); };
const { browser, page, netz } = await oeffnen("master");
const vorK = await korb(page); console.log("KORB vor", JSON.stringify(vorK));
await kw48(page); const vor = await zeilen(page); await kopieOeffnen(page);
await page.locator("[data-anker='kasten.zeile-loeschen']").click(); await page.waitForTimeout(1500);
const d = await dialog(page); console.log("DIALOG", d.replace(/[A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]+/g, "‹Name›"));
if (!/VT2609-B07 Kaiserslautern/.test(d) || !/(^|\D)1 Baustellenkasten/.test(d)) { await dlgKnopf(page, /Abbrechen/).click(); console.log("ABBRUCH: Dialog nennt nicht genau 1 Kasten"); await browser.close(); process.exit(2); }
await page.locator(".frage-bg input, .frage-bg textarea").first().fill("LÖSCHEN");
await dlgKnopf(page, /OK, Zeile löschen/).click();
const t = []; for (let i = 0; i < 10; i++) { await page.waitForTimeout(1000); for (const x of await toasts(page)) if (!t.find((y) => y.t === x.t)) t.push(x); }
console.log("TOASTS", JSON.stringify(t));
const nach = await zeilen(page);
const v = vor.map((z) => z.titel + "#" + z.h), n = nach.map((z) => z.titel + "#" + z.h);
console.log("ZEILEN vor", vor.length, "nach", nach.length, "B07 nach", nach.filter((z) => /B07/.test(z.titel)).length, "fremde verändert", n.filter((x) => !v.includes(x)).length);
const nachK = await korb(page); console.log("KORB nach", JSON.stringify(nachK));
console.log("NETZ", JSON.stringify(netz));
await browser.close();
