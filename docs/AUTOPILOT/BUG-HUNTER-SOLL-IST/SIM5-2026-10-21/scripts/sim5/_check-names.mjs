import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/stamm" });
  await navigieren(c.page, "/stamm");
  let noms = [];
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    noms = await c.page.locator('table.stamm-mitarbeiter tbody tr[data-ma]').evaluateAll((els) => els.map((e) => e.getAttribute("data-ma"))).catch(() => []);
    if (noms.length > 0) break;
    await c.page.waitForTimeout(1500);
  }
  console.log("NOMS ACTUELS:", JSON.stringify(noms));
  await fermerCompte(c);
  await browser.close();
}
main().catch((e) => { console.error("ECHEC", e.message); process.exit(1); });
