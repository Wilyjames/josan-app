import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-lohn", { pfad: "/loehne" });
  try {
    await navigieren(c.page, "/loehne");
    await c.page.waitForTimeout(1500);
    const rechercheSel = "input.inp.search";
    await c.page.locator(rechercheSel).first().fill("Alice Muster").catch(() => {});
    await c.page.waitForTimeout(700);
    const html = await c.page.evaluate(() => {
      const tbls = Array.from(document.querySelectorAll("table"));
      let out = [];
      for (const t of tbls) {
        const trs = Array.from(t.querySelectorAll("tbody tr"));
        for (const tr of trs) {
          if ((tr.innerText || "").includes("Alice")) out.push(tr.outerHTML);
        }
      }
      return out;
    });
    writeFileSync("C:\\Users\\wilfr\\AppData\\Local\\Temp\\josan-sim5-klohn\\docs\\AUTOPILOT\\BUG-HUNTER-SOLL-IST\\SIM5-2026-10-21\\evidence\\_diag-row-alice.html", html.join("\n\n---\n\n"));
    console.log("rows found:", html.length);
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
}
main().catch((e) => { console.error(e); process.exit(2); });
