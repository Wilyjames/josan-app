// RETEST 3.5.2 · Zeiterfassung · (3) nur lesend: zeigt die Lohn-Sicht Soll · Ist (Sakra) · Ist (Lohn)?
// lohn, Lohn-Monat › Zeiterfassung. Keine Eingabe. Bild nur vom Tabellenkopf (keine Namen).
import { oeffnen, geh, BELEG } from "../lohn/gemeinsam.mjs";
import path from "node:path";
const ZBELEG = path.resolve(BELEG, "../zeit");
const { browser, page } = await oeffnen("lohn");
geh(page, "Lohn-Monat"); await page.waitForTimeout(3000);
await page.evaluate(() => { const b = [...document.querySelectorAll("main.main button")].find((x) => /Zeiterfassung/.test(x.textContent || "")); if (b) b.click(); });
await page.waitForSelector("main.main .ze-tbl thead", { timeout: 60000 }); await page.waitForTimeout(1500);
const r = await page.evaluate(() => ({
  kopf: [...document.querySelector("main.main .ze-tbl thead").querySelectorAll("th")].map((t) => t.innerText.replace(/\s+/g, " ").trim()),
  stand: ((document.querySelector("main.main [data-anker=ze-schirm]") || {}).innerText || "").split("\n").slice(0, 3).join(" · ").slice(0, 160),
  kaesten: document.querySelectorAll('main.main [data-anker="ze-kasten"]').length,
  gemeldet: document.querySelectorAll('main.main [data-anker="ze-ist-gemeldet"]').length,
  geprueft: document.querySelectorAll('main.main [data-anker="ze-ist-geprueft"]').length }));
await page.locator("main.main .ze-tbl thead").first().screenshot({ path: path.join(ZBELEG, "03-lohn-zeiterfassung-tabellenkopf-desktop.png") }).catch((e) => console.error("[shot]", e.message.split("\n")[0]));
console.log(JSON.stringify({ kopf: r.kopf, kaestenGesetzt: r.kaesten, zellenIstSakraTeam: r.gemeldet, chipsGeprueft: r.geprueft }));
await browser.close();
