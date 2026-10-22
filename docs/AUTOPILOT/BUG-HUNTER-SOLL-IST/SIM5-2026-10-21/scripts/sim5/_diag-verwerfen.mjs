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
    for (let i = 0; i < 10; i++) {
      await c.page.waitForTimeout(8000);
      const texte = await c.page.locator("body").innerText().then(t => t.slice(0, 200)).catch(() => "");
      if (!/wird geladen/i.test(texte)) break;
    }
    const dir = dossierPreuve("_diag-verwerfen");
    const bouton = c.page.locator('button:has-text("Verwerfen")').first();
    const present = await bouton.count();
    console.log("bouton_verwerfen_present:", present);
    if (present) {
      await bouton.click();
      await c.page.waitForTimeout(1500);
      await c.page.screenshot({ path: join(dir, "apres-verwerfen.png"), fullPage: true }).catch(() => {});
      const texteApres = await c.page.locator("body").innerText().then(t => t.slice(0, 400)).catch(() => "");
      console.log("texte_apres:", texteApres.replace(/\n/g, " | "));
    }
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
}
main().catch(e => { console.error("ECHEC", e); process.exit(2); });
