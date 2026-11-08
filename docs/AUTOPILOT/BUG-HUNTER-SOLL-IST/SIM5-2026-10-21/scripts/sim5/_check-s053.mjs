import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";
import { join } from "node:path";
async function allerVue(page, vue) {
  await navigieren(page, `/${vue}`);
  await wiederholtPruefen(async () => ({ ok: (await page.evaluate(() => document.body.innerText.length)) > 500 }), { timeoutMs: 15000, taktMs: 500 });
  await page.waitForTimeout(600);
}
async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  await allerVue(page, "fzzuord");
  const carte = page.locator('[data-anker="fuhrpark-zuordnen-periode"]', { hasText: "SIM5-VA" }).first();
  await carte.waitFor({ state: "visible", timeout: 15000 });
  await carte.locator("button", { hasText: "Historie" }).first().click();
  await page.waitForTimeout(500);
  const hist = await carte.locator(".fp-hist").innerText().catch(() => "");
  console.log("Historie SIM5-VA:\n", hist.replace(/\n+/g, " | "));
  const dir = dossierPreuve("S053");
  await carte.screenshot({ path: join(dir, "historie-finale-VA.png") }).catch(() => {});
  await fermerCompte(c);
  await browser.close();
}
main().catch((e) => { console.error(e.stack || e.message); process.exit(1); });
