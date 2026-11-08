import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";
import { join } from "node:path";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  try {
    await navigieren(c.page, "/material");
    for (let i = 0; i < 6; i++) {
      await c.page.waitForTimeout(5000);
      const texte = await c.page.locator("body").innerText().then(t => t.slice(0, 200)).catch(() => "ERREUR");
      console.log(`t+${(i+1)*5}s:`, texte.replace(/\n/g, " | "));
      if (!/wird geladen/i.test(texte)) break;
    }
    const dir = dossierPreuve("_diag-ecran-material");
    await c.page.screenshot({ path: join(dir, "etat-final.png"), fullPage: true }).catch(() => {});
    const anchors = await c.page.locator('[data-anker]').evaluateAll(els => els.slice(0,20).map(e => e.getAttribute('data-anker')));
    console.log("anchors:", anchors);
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
}
main().catch(e => { console.error("ECHEC", e); process.exit(2); });
