// Trockenlauf: öffnet KW 48 / VT2609-B07, liest Zeilen-Attribute, öffnet den Duplizieren-Dialog und BRICHT AB.
import { oeffnen, geh } from "./tuer.mjs";
const { browser, page, netz } = await oeffnen("master");
await geh(page, "Wochenplan"); await page.waitForTimeout(3000);
for (let i = 0; i < 3; i++) { await page.locator("button", { hasText: /^›$/ }).first().click({ timeout: 8000 }); await page.waitForTimeout(3000); }
console.log("ZL-ATTR", await page.evaluate(() => [...document.querySelectorAll(".wm-zl")].filter((e) => /VT2609-B07/.test(e.innerText)).map((e) => [...e.attributes].map((a) => a.name + "=" + a.value).join(" ") + " ‖ " + [...e.parentElement.attributes].map((a) => a.name + "=" + a.value).join(" "))));
await page.locator("[data-anker='wochenplan.raster']").getByText(/^VT2609-B07 Kaiserslautern$/).first().click();
await page.waitForTimeout(2500);
console.log("K2", await page.evaluate(() => { const b = document.querySelector("[data-anker='kasten.duplizieren']"); return b ? b.getAttribute("data-id") : null; }));
await page.locator("[data-anker='kasten.duplizieren']").click();
await page.waitForTimeout(2000);
console.log("DIALOG", await page.evaluate(() => { const d = document.querySelector("[role=dialog], .modal, dialog[open]"); return d ? d.className + " :: " + d.innerText.replace(/\n+/g, " | ").slice(0, 600) + " :: BTN " + [...d.querySelectorAll("button")].map((b) => b.innerText).join(",") : "kein Dialog"; }));
const abbr = page.locator("[role=dialog] button, .modal button").filter({ hasText: /Abbrechen|Nein|Zurück/ }).first();
await abbr.click({ timeout: 5000 }).catch((e) => console.log("abbrechen?", e.message.split("\n")[0]));
await page.waitForTimeout(1000);
console.log("TOASTKLASSEN", await page.evaluate(() => [...new Set([...document.querySelectorAll("[class*=toast]")].map((e) => e.className))].slice(0, 10)));
console.log("NETZ", JSON.stringify(netz));
await browser.close();
