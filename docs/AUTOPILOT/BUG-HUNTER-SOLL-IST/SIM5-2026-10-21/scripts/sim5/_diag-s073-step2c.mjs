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
  const dir = dossierPreuve("diag-s073-step2c");
  try {
    const onglet = c.page.locator('[data-anker="ma-tab-antr"]');
    for (let i=0;i<30;i++) { await fensterSchliessen(c.page).catch(()=>{}); if (await onglet.count().then(n=>n>0).catch(()=>false)) { await onglet.first().click({timeout:5000}).catch(()=>{}); break; } await c.page.waitForTimeout(800); }
    await c.page.waitForTimeout(1000);
    await c.page.locator('[data-anker="ma-antrag-kraftstoff"]').first().click({timeout:8000});
    await c.page.waitForTimeout(800);
    await c.page.getByText("+ Neue Anfrage").first().click({timeout:8000});
    await c.page.waitForTimeout(1000);
    await c.page.getByText("Sonstiges", { exact: true }).first().click({timeout:8000});
    await c.page.waitForTimeout(600);
    await c.page.locator('input[type="text"], textarea').first().fill("SIM5 S073 (S1B remesure 24.10) — fahrt fuer das buero, test auto-service");
    await c.page.getByRole("button", { name: /Weiter/ }).first().click({timeout:8000});
    await c.page.waitForTimeout(1000);
    const inputs = c.page.locator('input:visible, textarea:visible');
    const n = await inputs.count().catch(()=>0);
    console.log("nb champs visibles step2:", n);
    for (let i=0;i<n;i++) {
      console.log(i, "type:", await inputs.nth(i).getAttribute("type").catch(()=>null), "placeholder:", await inputs.nth(i).getAttribute("placeholder").catch(()=>null), "value:", await inputs.nth(i).inputValue().catch(()=>null));
    }
    await c.page.screenshot({ path: join(dir, "step2.png") }).catch(()=>{});
  } finally {
    off(); await fermerCompte(c); await browser.close().catch(()=>{});
  }
}
main().catch(e=>{console.error("ECHEC", e); process.exit(2);});
