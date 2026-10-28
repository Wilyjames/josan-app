// Stufe 1: VT2609-B07 Kaiserslautern (KW 48, Kasten 2) duplizieren. Erwartet: kein Fehler-Toast,
// Kopie direkt daneben, die Zeilen der übrigen Baustellen unverändert (nur nachgerückt).
import fs from "node:fs";
import { oeffnen } from "./tuer.mjs";
import { kw48, zeilen, dialog, toasts, dlgKnopf } from "./gemein.mjs";
const OUT = process.argv[2];
const { browser, page, netz } = await oeffnen("master");
await kw48(page);
const vor = await zeilen(page);
await page.locator("[data-anker='wochenplan.raster']").getByText(/^VT2609-B07 Kaiserslautern$/).first().click(); await page.waitForTimeout(2500);
const bi = await page.locator("[data-anker='kasten.duplizieren']").getAttribute("data-id");
if (bi !== "2") throw new Error("unerwarteter Kasten " + bi);
await page.locator("[data-anker='kasten.duplizieren']").click(); await page.waitForTimeout(1500);
const dtext = await dialog(page);
await dlgKnopf(page, /^Duplizieren$/).click(); 
const t = []; for (let i = 0; i < 8; i++) { await page.waitForTimeout(1000); for (const x of await toasts(page)) if (!t.find((y) => y.t === x.t)) t.push(x); }
const nach = await zeilen(page);
const erg = { bi, dtext, toasts: t, vor, nach, netz };
fs.writeFileSync(OUT, JSON.stringify(erg, null, 1));
console.log("TOASTS", JSON.stringify(t)); console.log("VOR", vor.length, "NACH", nach.length);
console.log("B07 vor", vor.filter((z) => /B07/.test(z.titel)).length, "nach", nach.filter((z) => /B07/.test(z.titel)).length);
console.log("NETZ", JSON.stringify(netz));
await browser.close();
