import { chromium } from "@playwright/test";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/stamm" });
  const dir = dossierPreuve("S006-M0x");
  await navigieren(c.page, "/stamm");
  await wiederholtPruefen(async () => ({ ok: await c.page.locator('[data-anker="stammdaten.mitarbeiter-suche"]').count().then((n) => n > 0) }), { timeoutMs: 40000, taktMs: 1500 });
  const recherche = c.page.locator('[data-anker="stammdaten.mitarbeiter-suche"]');
  await recherche.fill("Muster");
  await c.page.waitForTimeout(800);
  const noms = await c.page.locator('table.stamm-mitarbeiter tbody tr[data-ma]').evaluateAll((els) => els.map((e) => e.getAttribute("data-ma")));
  console.log("noms juste avant la capture:", JSON.stringify(noms));
  await c.page.locator('table.stamm-mitarbeiter').first().screenshot({ path: join(dir, "table-filtre-muster.png") });
  await fermerCompte(c);
  await browser.close();
}
main().catch((e) => { console.error("ECHEC", e.message); process.exit(1); });
