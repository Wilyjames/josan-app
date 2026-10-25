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
  try {
    const onglet = c.page.locator('[data-anker="ma-tab-heute"]');
    for (let i=0;i<30;i++) { await fensterSchliessen(c.page).catch(()=>{}); if (await onglet.count().then(n=>n>0).catch(()=>false)) { await onglet.first().click({timeout:5000}).catch(()=>{}); break; } await c.page.waitForTimeout(800); }
    await c.page.waitForTimeout(1200);
    await c.page.getByRole("button", { name: /Abweichung melden/ }).first().click({timeout:8000});
    await c.page.waitForTimeout(1000);
    const modal = c.page.locator("body");
    const selects = modal.locator("select, button[aria-haspopup]");
    const nS = await selects.count().catch(()=>0);
    console.log("selects/jw-knopf:", nS);
    for (let i=0;i<nS;i++) console.log(i, await selects.nth(i).innerText().catch(()=>null));
    const texts = modal.locator('input[type="text"], textarea');
    const nT = await texts.count().catch(()=>0);
    console.log("text/textarea:", nT);
    for (let i=0;i<nT;i++) console.log(i, "placeholder:", await texts.nth(i).getAttribute("placeholder").catch(()=>null));
  } finally {
    off(); await fermerCompte(c); await browser.close().catch(()=>{});
  }
}
main().catch(e=>{console.error("ECHEC", e); process.exit(2);});
