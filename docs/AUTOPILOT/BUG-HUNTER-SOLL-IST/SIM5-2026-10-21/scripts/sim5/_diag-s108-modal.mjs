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
  const c = await ouvrirCompte(browser, "p-sim5-m02", { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("diag-s108-modal");
  try {
    const onglet = c.page.locator('[data-anker="ma-tab-heute"]');
    for (let i=0;i<30;i++) { await fensterSchliessen(c.page).catch(()=>{}); if (await onglet.count().then(n=>n>0).catch(()=>false)) { await onglet.first().click({timeout:5000}).catch(()=>{}); break; } await c.page.waitForTimeout(800); }
    await c.page.waitForTimeout(1200);
    const bouton = c.page.getByRole("button", { name: /Abweichung melden/ }).first();
    const present = await bouton.count().then(n=>n>0).catch(()=>false);
    console.log("bouton present:", present);
    await bouton.click({timeout:8000}).catch(e=>console.log("clic echec:", e.message));
    await c.page.waitForTimeout(1200);
    await c.page.screenshot({ path: join(dir, "apres-clic.png") }).catch(()=>{});
    const modal = c.page.locator(".modal-bg .modal").first();
    const modalVisible = await modal.isVisible().catch(()=>false);
    console.log("modal visible:", modalVisible);
    const text = await (modalVisible ? modal.innerText() : c.page.locator("body").innerText()).catch(e=>"ERREUR: "+e.message);
    console.log("--- texte ---");
    console.log(text.slice(0,1500));
  } finally {
    off(); await fermerCompte(c); await browser.close().catch(()=>{});
  }
}
main().catch(e=>{console.error("ECHEC", e); process.exit(2);});
