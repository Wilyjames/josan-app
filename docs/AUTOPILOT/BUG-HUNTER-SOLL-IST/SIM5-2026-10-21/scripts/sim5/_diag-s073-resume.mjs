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
  const dir = dossierPreuve("diag-s073-resume");
  try {
    const onglet = c.page.locator('[data-anker="ma-tab-antr"]');
    for (let i=0;i<30;i++) { await fensterSchliessen(c.page).catch(()=>{}); if (await onglet.count().then(n=>n>0).catch(()=>false)) { await onglet.first().click({timeout:5000}).catch(()=>{}); break; } await c.page.waitForTimeout(800); }
    await c.page.waitForTimeout(1000);
    await c.page.locator('[data-anker="ma-antrag-kraftstoff"]').first().click({timeout:8000});
    await c.page.waitForTimeout(800);
    await c.page.getByText("+ Neue Anfrage").first().click({timeout:8000});
    await c.page.waitForTimeout(1200);
    await c.page.screenshot({ path: join(dir, "etat-reel.png") }).catch(()=>{});
    const inputs = c.page.locator("input:visible"); const n = await inputs.count().catch(()=>0); for (let i=0;i<n;i++) console.log("input",i,"placeholder:",await inputs.nth(i).getAttribute("placeholder").catch(()=>null),"value:",await inputs.nth(i).inputValue().catch(()=>null)); const text = await c.page.locator("body").innerText().catch(()=>null);
    console.log(text.slice(text.indexOf("JOSAN DENKT MIT"), text.indexOf("JOSAN DENKT MIT")+1200));
  } finally {
    off(); await fermerCompte(c); await browser.close().catch(()=>{});
  }
}
main().catch(e=>{console.error("ECHEC", e); process.exit(2);});
