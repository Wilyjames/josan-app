import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { join } from "node:path";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  try {
    await navigieren(c.page, "/material");
    let charge = false;
    for (let i = 0; i < 12; i++) {
      await c.page.waitForTimeout(8000);
      const texte = await c.page.locator("body").innerText().then(t => t.slice(0, 200)).catch(() => "");
      if (!/wird geladen/i.test(texte)) { charge = true; break; }
    }
    console.log("charge:", charge);
    const dir = dossierPreuve("_diag-etat-actuel");
    await c.page.screenshot({ path: join(dir, "etat.png"), fullPage: true }).catch(() => {});
    const texteComplet = await c.page.locator("body").innerText().catch(() => "");
    const aBandeau = /Jemand anderes hat inzwischen gespeichert|wartet auf dein OK/.test(texteComplet);
    console.log("bandeau_conflit_present:", aBandeau);
    console.log(texteComplet.slice(0, 500));
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
}
main().catch(e => { console.error("ECHEC", e); process.exit(2); });
