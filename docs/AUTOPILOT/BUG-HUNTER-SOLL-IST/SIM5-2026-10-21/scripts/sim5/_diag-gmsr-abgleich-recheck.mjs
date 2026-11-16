import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function selectionnerSemaine(page, { kwTexte }) {
  const wrapper = page.locator(".wp");
  const knopf = wrapper.locator(".jw-knopf").first();
  await knopf.click();
  await page.waitForTimeout(250);
  const opt = page.locator('[role="listbox"] [role="option"]', { hasText: kwTexte }).first();
  await opt.waitFor({ state: "visible", timeout: 5000 });
  await opt.click();
  await page.waitForTimeout(400);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const R = { quand: new Date().toISOString(), portee: "diagnostic lecture seule, aucun sujet nomme" };
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  try {
    await navigieren(c.page, "/material");
    await c.page.waitForTimeout(2000);
    await c.page.locator('[data-anker="mat-volet-woche"]').click();
    await c.page.waitForTimeout(1000);
    await selectionnerSemaine(c.page, { kwTexte: "KW 45" });
    const blocD = c.page.locator('[data-anker="mat.baustelle"]', { hasText: "Musterstadt D - essai reseau" }).first();
    const blocE = c.page.locator('[data-anker="mat.baustelle"]', { hasText: "Musterstadt E - essai materiel" }).first();
    R.D_positions = (await blocD.locator('[data-anker="mat.position"]').allInnerTexts().catch(() => [])).map((t) => t.replace(/\s+/g, " ").trim());
    R.E_positions = (await blocE.locator('[data-anker="mat.position"]').allInnerTexts().catch(() => [])).map((t) => t.replace(/\s+/g, " ").trim());

    await c.page.locator('[data-anker="mat-volet-abgleich"]').click();
    await c.page.waitForTimeout(1500);
    const dir = dossierPreuve("_diag-gmsr-abgleich-recheck");
    await c.page.screenshot({ path: join(dir, "abgleich-vue-ensemble.png"), fullPage: true }).catch(() => {});
    const ligneGmsr = c.page.locator('[data-anker="mat.abgleich.zeile"]', { hasText: "GMSR" }).first();
    R.gmsr_trouvee = await ligneGmsr.count();
    if (R.gmsr_trouvee) {
      await ligneGmsr.locator("summary").click().catch(() => {});
      await c.page.waitForTimeout(500);
      R.gmsr_resultat_chip = await ligneGmsr.locator('[data-anker="mat.abgleich.ergebnis"]').innerText().catch(() => null);
      R.gmsr_lignes_baustellen = await ligneGmsr.locator("table tbody tr").allInnerTexts().catch(() => []);
      await ligneGmsr.screenshot({ path: join(dir, "gmsr-detail.png") }).catch(() => {});
    }
    R.ok = true;
  } catch (e) {
    R.erreur_fatale = e.message;
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("_diag-gmsr-abgleich-recheck");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(R, null, 2) + "\n");
  console.log(JSON.stringify(R, null, 2));
}
main().catch((e) => { console.error(e); process.exit(2); });
