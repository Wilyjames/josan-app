import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const c = await ouvrirCompte(browser, "p-sim5-m01", { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("diag-s071-modal");
  try {
    const onglet = c.page.locator('[data-anker="ma-tab-material"]');
    for (let i=0;i<30;i++) { await fensterSchliessen(c.page).catch(()=>{}); if (await onglet.count().then(n=>n>0).catch(()=>false)) { await onglet.first().click({timeout:5000}).catch(()=>{}); break; } await c.page.waitForTimeout(800); }
    await c.page.waitForTimeout(1500);
    const carte = c.page.locator("section.ma-mat-open article.ma-mat-card").first();
    const boutonRetour = carte.getByRole("button", { name: /Ins Lager zurückbringen/ });
    await boutonRetour.click();
    await c.page.waitForTimeout(1500);
    const modal = c.page.locator(".modal-bg .modal").first();
    const modalVisible = await modal.isVisible().catch(()=>false);
    console.log("modal visible:", modalVisible);
    await c.page.screenshot({ path: join(dir, "apres-clic.png") }).catch(()=>{});
    const html = await modal.innerHTML().catch(e => "ERREUR: "+e.message);
    writeFileSync(join(dir, "modal-html.txt"), html);
    const fileInputs = await c.page.locator('input[type=file]').count().catch(()=>-1);
    console.log("input[type=file] count (page entiere):", fileInputs);
    const modalText = await modal.innerText().catch(e=>"ERREUR: "+e.message);
    console.log("--- modal text ---");
    console.log(modalText);
  } finally {
    off(); await fermerCompte(c); await browser.close().catch(()=>{});
  }
}
main().catch(e=>{console.error("ECHEC", e); process.exit(2);});
