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
    const nav = await navigieren(c.page, "/material");
    console.log("navigation:", JSON.stringify(nav));
    await c.page.waitForTimeout(2000);
    const dir = dossierPreuve("_diag-ecran-material");
    await c.page.screenshot({ path: join(dir, "etat.png"), fullPage: true }).catch(() => {});
    const url = c.page.url();
    console.log("url:", url);
    const corpsTexte = await c.page.locator("body").innerText().then(t => t.slice(0, 500)).catch(() => "ERREUR");
    console.log("debut texte body:", corpsTexte);
    const anchors = await c.page.locator('[data-anker]').evaluateAll(els => els.slice(0,30).map(e => e.getAttribute('data-anker')));
    console.log("anchors visibles (30 premiers):", anchors);
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
}
main().catch(e => { console.error("ECHEC", e); process.exit(2); });
