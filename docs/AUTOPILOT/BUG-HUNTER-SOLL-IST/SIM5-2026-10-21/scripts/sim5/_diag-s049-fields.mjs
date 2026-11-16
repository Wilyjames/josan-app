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
  try {
    const onglet = c.page.locator('[data-anker="ma-tab-antr"]');
    for (let i=0;i<30;i++) { await fensterSchliessen(c.page).catch(()=>{}); if (await onglet.count().then(n=>n>0).catch(()=>false)) { await onglet.first().click({timeout:5000}).catch(()=>{}); break; } await c.page.waitForTimeout(800); }
    await c.page.waitForTimeout(1000);
    await c.page.locator(".antr-vorschuss").first().click({timeout:8000});
    await c.page.waitForTimeout(800);
    const inputs = c.page.locator("input:visible, textarea:visible");
    const n = await inputs.count().catch(()=>0);
    console.log("nb champs:", n);
    for (let i=0;i<n;i++) {
      console.log(i, "tag:", await inputs.nth(i).evaluate(e=>e.tagName).catch(()=>null), "type:", await inputs.nth(i).getAttribute("type").catch(()=>null), "inputmode:", await inputs.nth(i).getAttribute("inputmode").catch(()=>null), "placeholder:", await inputs.nth(i).getAttribute("placeholder").catch(()=>null));
    }
  } finally {
    off(); await fermerCompte(c); await browser.close().catch(()=>{});
  }
}
main().catch(e=>{console.error("ECHEC", e); process.exit(2);});
