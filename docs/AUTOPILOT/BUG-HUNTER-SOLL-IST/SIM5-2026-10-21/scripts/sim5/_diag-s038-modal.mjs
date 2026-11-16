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
  const dir = dossierPreuve("diag-s038-modal");
  try {
    const onglet = c.page.locator('[data-anker="ma-tab-antr"]');
    for (let i=0;i<30;i++) { await fensterSchliessen(c.page).catch(()=>{}); if (await onglet.count().then(n=>n>0).catch(()=>false)) { await onglet.first().click({timeout:5000}).catch(()=>{}); break; } await c.page.waitForTimeout(800); }
    await c.page.waitForTimeout(1200);
    const boutonUrlaub = c.page.locator('[data-anker="ma-antrag-urlaub"]');
    await boutonUrlaub.first().waitFor({ state: "visible", timeout: 10000 });
    await boutonUrlaub.first().click();
    await c.page.waitForTimeout(1200);
    const modal = c.page.locator(".modal-bg .modal").first();
    await c.page.screenshot({ path: join(dir, "apres-clic.png") }).catch(()=>{});
    const html = await modal.innerHTML().catch(e => "ERREUR: "+e.message);
    writeFileSync(join(dir, "modal-html.txt"), html);
    const text = await modal.innerText().catch(e=>"ERREUR: "+e.message);
    console.log("--- modal text ---");
    console.log(text);
    const dateInputs = await modal.locator('input[type="date"]').count().catch(()=>-1);
    console.log("input[type=date] count dans modale:", dateInputs);
  } finally {
    off(); await fermerCompte(c); await browser.close().catch(()=>{});
  }
}
main().catch(e=>{console.error("ECHEC", e); process.exit(2);});
