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
  const dir = dossierPreuve("diag-s004-adresse");
  try {
    const onglet = c.page.locator('[data-anker="ma-tab-profil"]');
    for (let i=0;i<30;i++) { await fensterSchliessen(c.page).catch(()=>{}); if (await onglet.count().then(n=>n>0).catch(()=>false)) { await onglet.first().click({timeout:5000}).catch(()=>{}); break; } await c.page.waitForTimeout(800); }
    await c.page.waitForTimeout(1200);
    const champ = c.page.getByPlaceholder(/Straße|Adresse/i).first();
    const present = await champ.count().then(n=>n>0).catch(()=>false);
    console.log("champ adresse (par placeholder) present:", present);
    if (!present) {
      const inputs = c.page.locator('input[type="text"]:visible');
      console.log("nb input texte visibles:", await inputs.count().catch(()=>-1));
      for (let i=0;i<Math.min(10, await inputs.count().catch(()=>0));i++) {
        console.log(i, "placeholder:", await inputs.nth(i).getAttribute("placeholder").catch(()=>null));
      }
    }
    await champ.fill("Bahnhofstr. 5, 67346 Speyer").catch(e=>console.log("fill echec:", e.message));
    await c.page.waitForTimeout(1500);
    await c.page.screenshot({ path: join(dir, "apres-saisie.png") }).catch(()=>{});
    const suggestions = c.page.locator('[role="listbox"], .suggestions, .autocomplete, ul li');
    console.log("suggestions count:", await suggestions.count().catch(()=>-1));
  } finally {
    off(); await fermerCompte(c); await browser.close().catch(()=>{});
  }
}
main().catch(e=>{console.error("ECHEC", e); process.exit(2);});
