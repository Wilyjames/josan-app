// S072.P03 (suite) : accepter OU refuser-avec-motif une proposition RÉELLE
// du Rückgabe-Radar (Vorschläge), sans rien inventer. Diagnostic d'abord
// (texte des boutons de la première carte), puis le geste de refus.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, schreibungenAbwarten } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  try {
    await navigieren(c.page, "/material");
    await c.page.locator('[data-anker="mat-volet-bestand"]').click();
    await c.page.waitForTimeout(700);
    await c.page.getByRole("button", { name: /QR-Verfolgung/ }).click();
    await c.page.waitForTimeout(900);
    const vorschlaegeTab = c.page.locator("button", { hasText: /Vorschläge/ });
    await vorschlaegeTab.first().click();
    await c.page.waitForTimeout(1000);
    const items = c.page.locator('[data-anker="material-vorschlaege-radar"]');
    r.count = await items.count();
    const premier = items.first();
    r.boutons_premier = await premier.locator("button").evaluateAll((els) => els.map((e) => e.textContent.replace(/\s+/g, " ").trim()));
    // Cliquer le bouton "Ablehnen" (texte contient "Ablehnen", pas "korrigieren").
    const btnAblehnen = premier.locator("button", { hasText: "Ablehnen" }).first();
    r.btn_ablehnen_count = await btnAblehnen.count();
    if (await btnAblehnen.count()) {
      await btnAblehnen.click();
      await c.page.waitForTimeout(500);
      const dir = dossierPreuve("S072");
      await premier.screenshot({ path: join(dir, "vorschlag-apres-clic-ablehnen.png") }).catch(() => {});
      r.boutons_apres_clic = await premier.locator("button").evaluateAll((els) => els.map((e) => e.textContent.replace(/\s+/g, " ").trim()));
      const champMotif = premier.locator("input, textarea").first();
      r.champ_motif_count = await champMotif.count();
      if (await champMotif.count()) {
        await champMotif.fill("SIM5 ch.14 (S072.P03) — motif corrigé : radar propose, Materialwirtschaft refuse avec motif explicite");
        const btnConfirmer = premier.locator("button", { hasText: "korrigieren" }).first();
        r.btn_confirmer_count = await btnConfirmer.count();
        if (await btnConfirmer.count()) {
          await btnConfirmer.click();
          r.ecriture = await schreibungenAbwarten(c.page, { timeoutMs: 20000 });
          await c.page.waitForTimeout(800);
          r.refus_lu = await refusGelesen(c.page).catch(() => null);
          r.compte_apres = await c.page.locator('[data-anker="material-vorschlaege-radar"]').count();
          await c.page.screenshot({ path: join(dir, "vorschlag-apres-refus-confirme.png") }).catch(() => {});
        }
      }
    }
  } catch (e) { r.erreur = e.message; r.stack = e.stack; }
  finally { await fermerCompte(c).catch(() => {}); }
  await browser.close().catch(() => {});
  const dir = dossierPreuve("chap14-journal");
  const pfad = join(dir, `VORSCHLAG-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC", e); process.exit(2); });
