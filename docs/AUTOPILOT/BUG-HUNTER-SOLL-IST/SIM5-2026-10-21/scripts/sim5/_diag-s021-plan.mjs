// Diagnostic SANS ECRITURE — S021 (chapitre 4) exige une mission dans le Plan
// du salarie avec volets PSA & Kleidung / Sicherheit. Avant d'ecrire un script
// d'ecran complet, verifie si une telle mission existe deja pour M01 (aucune
// Baustelle A/B/C creee a ce jour, cf WELT-SIM5.json).
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-sim5-m01", { pfad: "/" });
  const dir = dossierPreuve("_diag-s021-plan");
  try {
    const onglet = c.page.locator('[data-anker="ma-tab-plan"]');
    const spaeter = c.page.getByRole("button", { name: /Später einrichten/ });
    const debut = Date.now();
    while (Date.now() - debut < 45000) {
      await fensterSchliessen(c.page).catch(() => {});
      if (await onglet.count().then((n) => n > 0).catch(() => false)) { await onglet.first().click({ timeout: 5000 }).catch(() => {}); break; }
      if (await spaeter.count().then((n) => n > 0).catch(() => false)) { await spaeter.first().click().catch(() => {}); }
      await c.page.waitForTimeout(1000);
    }
    r.attente_ms = Date.now() - debut;
    await c.page.waitForTimeout(1500);
    r.url = c.page.url();
    r.btn_ics_present = await c.page.locator('[data-anker="btn-ics"], button:has-text(".ics")').count().catch(() => 0);
    r.corps_texte = await c.page.locator("body").innerText().then((t) => t.slice(0, 2500)).catch((e) => `erreur: ${e.message}`);
    await c.page.screenshot({ path: join(dir, "plan-m01.png"), fullPage: true }).catch(() => {});
  } catch (e) { r.erreur = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "diag.json"), JSON.stringify(r, null, 2));
  console.log("ECRIT-DIAG-S021:", JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
