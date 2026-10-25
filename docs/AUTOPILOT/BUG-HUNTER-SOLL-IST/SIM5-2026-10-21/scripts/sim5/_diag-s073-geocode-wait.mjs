import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { chromium } from "@playwright/test";
import { join } from "node:path";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const c = await ouvrirCompte(browser, "p-sim5-m01", { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("diag-s073-geocode-wait");
  try {
    const onglet = c.page.locator('[data-anker="ma-tab-antr"]');
    for (let i=0;i<30;i++) { await fensterSchliessen(c.page).catch(()=>{}); if (await onglet.count().then(n=>n>0).catch(()=>false)) { await onglet.first().click({timeout:5000}).catch(()=>{}); break; } await c.page.waitForTimeout(800); }
    await c.page.waitForTimeout(1000);
    await c.page.locator('[data-anker="ma-antrag-kraftstoff"]').first().click({timeout:8000});
    await c.page.waitForTimeout(800);
    await c.page.getByText("+ Neue Anfrage").first().click({timeout:8000});
    await c.page.waitForTimeout(1000);
    // on part du principe qu'on est a l'etape START (brouillon deja avance)
    const startInput = c.page.locator('input[placeholder*="Straße"]').first();
    await startInput.fill("Domplatz 1, 67346 Speyer");
    console.log("rempli, on attend et on releve toutes les 2s pendant 20s...");
    for (let i=0;i<10;i++) {
      await c.page.waitForTimeout(2000);
      const statut = await c.page.locator("body").innerText().then(t => {
        const idx = t.indexOf("STARTADRESSE");
        return t.slice(idx, idx+150);
      }).catch(()=>null);
      console.log(i*2+2, "s:", statut.replace(/\n/g,' | '));
    }
    await c.page.screenshot({ path: join(dir, "apres-attente.png") }).catch(()=>{});
  } finally {
    off(); await fermerCompte(c); await browser.close().catch(()=>{});
  }
}
main().catch(e=>{console.error("ECHEC", e); process.exit(2);});
