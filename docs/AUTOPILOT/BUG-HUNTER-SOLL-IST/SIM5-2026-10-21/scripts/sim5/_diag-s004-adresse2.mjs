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
  const dir = dossierPreuve("diag-s004-adresse2");
  try {
    const onglet = c.page.locator('[data-anker="ma-tab-profil"]');
    for (let i=0;i<30;i++) { await fensterSchliessen(c.page).catch(()=>{}); if (await onglet.count().then(n=>n>0).catch(()=>false)) { await onglet.first().click({timeout:5000}).catch(()=>{}); break; } await c.page.waitForTimeout(800); }
    await c.page.waitForTimeout(1200);
    const label = c.page.locator('label:has-text("Startpunkt")').first();
    const presentLabel = await label.count().then(n=>n>0).catch(()=>false);
    console.log("label Startpunkt present:", presentLabel);
    await label.scrollIntoViewIfNeeded().catch(()=>{});
    await c.page.screenshot({ path: join(dir, "zone-adresse.png") }).catch(()=>{});
    // input sibling (meme structure que Urlaub Von/Bis)
    const container = label.locator("xpath=..");
    const html = await container.innerHTML().catch(e=>"ERREUR:"+e.message);
    writeFileSync(join(dir, "zone-html.txt"), html);
    console.log("--- html zone (tronque) ---");
    console.log(html.slice(0, 2000));
  } finally {
    off(); await fermerCompte(c); await browser.close().catch(()=>{});
  }
}
main().catch(e=>{console.error("ECHEC", e); process.exit(2);});
