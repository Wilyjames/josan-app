import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { chromium } from "@playwright/test";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const c = await ouvrirCompte(browser, "p-sim5-m01", { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("diag-s071-modal2");
  try {
    const onglet = c.page.locator('[data-anker="ma-tab-material"]');
    for (let i=0;i<30;i++) { await fensterSchliessen(c.page).catch(()=>{}); if (await onglet.count().then(n=>n>0).catch(()=>false)) { await onglet.first().click({timeout:5000}).catch(()=>{}); break; } await c.page.waitForTimeout(800); }
    await c.page.waitForTimeout(1500);
    const carte = c.page.locator("section.ma-mat-open article.ma-mat-card").first();
    const boutonRetour = carte.getByRole("button", { name: /Ins Lager zurückbringen/ });
    await boutonRetour.click();
    await c.page.waitForTimeout(1200);
    const modal1 = c.page.locator(".modal-bg .modal").first();
    const boutonInterne = modal1.getByRole("button", { name: /Zurückbringen \(ins Lager\)/ });
    const presentInterne = await boutonInterne.count().then(n=>n>0).catch(()=>false);
    console.log("bouton interne present:", presentInterne);
    if (presentInterne) {
      await boutonInterne.click();
      await c.page.waitForTimeout(1200);
    }
    await c.page.screenshot({ path: join(dir, "apres-clic2.png") }).catch(()=>{});
    const modal2 = c.page.locator(".modal-bg .modal").first();
    const text2 = await modal2.innerText().catch(e=>"ERREUR: "+e.message);
    console.log("--- modal (apres 2e clic) texte ---");
    console.log(text2);
    const fileCount = await c.page.locator('input[type=file]').count().catch(()=>-1);
    console.log("input[type=file] count:", fileCount);
    writeFileSync(join(dir, "modal2-html.txt"), await modal2.innerHTML().catch(e=>"ERREUR:"+e.message));
  } finally {
    off(); await fermerCompte(c); await browser.close().catch(()=>{});
  }
}
main().catch(e=>{console.error("ECHEC", e); process.exit(2);});
