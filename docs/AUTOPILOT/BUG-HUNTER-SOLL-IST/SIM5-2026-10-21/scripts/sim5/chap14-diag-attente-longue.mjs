import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { journalEcrituresPoser } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

async function selectionnerSemaine(page, kwTexte) {
  await page.locator(".wp .jw-knopf").first().click();
  await page.waitForTimeout(250);
  const opt = page.locator('[role="listbox"] [role="option"]', { hasText: kwTexte }).first();
  await opt.waitFor({ state: "visible", timeout: 5000 });
  await opt.click();
  await page.waitForTimeout(400);
}
async function poserTag(page, cellLocator, dayIndexText) {
  await cellLocator.locator(".jw-knopf").first().click();
  await page.waitForTimeout(200);
  const opt = page.locator('[role="listbox"] [role="option"]', { hasText: dayIndexText }).first();
  await opt.waitFor({ state: "visible", timeout: 4000 });
  await opt.click();
  await page.waitForTimeout(150);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const R = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    await navigieren(c.page, "/material");
    await c.page.locator('[data-anker="mat-volet-woche"]').click();
    await c.page.waitForTimeout(1000);
    await selectionnerSemaine(c.page, "KW 45");
    const blocC = c.page.locator('[data-anker="mat.baustelle"]', { hasText: "Musterstadt C - évolution de commande" }).first();
    const lignes = blocC.locator('[data-anker="mat.position"]');
    R.avant = await lignes.count();
    await blocC.locator('[data-anker="mat.position-neu"]').click();
    await c.page.waitForTimeout(600);
    const derniere = lignes.last();
    await poserTag(c.page, derniere.locator("td").nth(0), "Di");
    await derniere.locator("td").nth(1).locator("input").fill("TEST-DIAG-LENT");
    await c.page.waitForTimeout(400);
    await derniere.locator("td").nth(2).locator("input").fill("9");
    R.apres_ajout_dom = await lignes.count();
    console.log("attente longue 12s, sans autre action...");
    await c.page.waitForTimeout(12000);
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await navigieren(c.page, "/material");
    await c.page.locator('[data-anker="mat-volet-woche"]').click();
    await c.page.waitForTimeout(1000);
    await selectionnerSemaine(c.page, "KW 45");
    const blocC2 = c.page.locator('[data-anker="mat.baustelle"]', { hasText: "Musterstadt C - évolution de commande" }).first();
    const lignes2 = blocC2.locator('[data-anker="mat.position"]');
    R.apres_reload = await lignes2.count();
    const vals = [];
    const n2 = await lignes2.count();
    for (let i = 0; i < n2; i++) {
      const tr = lignes2.nth(i);
      vals.push({
        name: await tr.locator("td").nth(1).locator("input").inputValue().catch(() => null),
        menge: await tr.locator("td").nth(2).locator("input").inputValue().catch(() => null),
      });
    }
    R.valeurs_apres_reload = vals;
    R.toutes_ecritures_plan_woche = ecritures.filter((e) => e.chemin.includes("plan_woche"));
    R.ok = true;
  } catch (e) { R.erreur = e.message; }
  finally { off(); await fermerCompte(c).catch(() => {}); }
  await browser.close().catch(() => {});
  console.log(JSON.stringify(R, null, 2));
}
main();
