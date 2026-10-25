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
    const dir = dossierPreuve("_diag-de-woche-presence");
    for (const nom of ["Musterstadt D - essai reseau", "Musterstadt E - essai materiel"]) {
      const bloc = c.page.locator('[data-anker="mat.baustelle"]', { hasText: nom }).first();
      await bloc.scrollIntoViewIfNeeded();
      await bloc.screenshot({ path: join(dir, `${nom.slice(0,13).replace(/\s+/g,"-")}.png`) }).catch(() => {});
      const lignes = await bloc.locator('[data-anker="mat.position"]').allInnerTexts().catch(() => []);
      R[nom] = lignes.map((t) => t.replace(/\s+/g, " ").trim());
    }
    R.ok = true;
  } catch (e) {
    R.erreur_fatale = e.message;
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("_diag-de-woche-presence");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(R, null, 2) + "\n");
  console.log(JSON.stringify(R, null, 2));
}
main().catch((e) => { console.error(e); process.exit(2); });
