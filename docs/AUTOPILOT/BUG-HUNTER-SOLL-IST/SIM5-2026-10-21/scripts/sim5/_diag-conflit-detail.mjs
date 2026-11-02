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
    const dir = dossierPreuve("_diag-conflit-detail");
    // Chercher le bandeau de conflit et cliquer pour le detailler.
    const bandeau = c.page.locator('text=/Jemand anderes hat inzwischen gespeichert/').first();
    const existe = await bandeau.count();
    console.log("bandeau_present:", existe);
    if (existe) {
      await bandeau.scrollIntoViewIfNeeded().catch(() => {});
      await c.page.screenshot({ path: join(dir, "avant-clic.png"), fullPage: true }).catch(() => {});
      await bandeau.click().catch((e) => console.log("clic_erreur:", e.message));
      await c.page.waitForTimeout(1000);
      await c.page.screenshot({ path: join(dir, "apres-clic.png"), fullPage: true }).catch(() => {});
      const boutonsApres = await c.page.locator("button:visible").allInnerTexts().catch(() => []);
      console.log("boutons apres clic (filtres):", JSON.stringify(boutonsApres.filter(b => /verwerf|send|OK|retry|erneut|wiederhol/i.test(b))));
    }
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
}
main().catch(e => { console.error("ECHEC", e); process.exit(2); });
