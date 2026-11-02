import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  try {
    await navigieren(c.page, "/material");
    await c.page.waitForTimeout(2000);
    await c.page.locator('[data-anker="mat-volet-woche"]').click();
    await c.page.waitForTimeout(1000);
    await c.page.locator(".wp .jw-knopf").first().click();
    await c.page.waitForTimeout(300);
    await c.page.locator('[role="listbox"] [role="option"]', { hasText: "KW 45" }).first().click();
    await c.page.waitForTimeout(1000);
    for (const titre of ["Musterstadt D", "Musterstadt E"]) {
      const bloc = c.page.locator('[data-anker="mat.baustelle"]', { hasText: titre }).first();
      const positions = bloc.locator('[data-anker="mat.position"]');
      const n = await positions.count();
      console.log(`=== ${titre} : ${n} positions ===`);
      for (let i = 0; i < n; i++) {
        const row = positions.nth(i);
        const tagSel = await row.locator("td").nth(0).locator("select").first().inputValue().catch(() => "?");
        const nameVal = await row.locator("td").nth(1).locator("input").inputValue().catch(() => "?");
        const mengeVal = await row.locator("td").nth(2).locator("input").first().inputValue().catch(() => "?");
        const statusVal = await row.locator('[data-anker="mat.position-status"]').inputValue().catch(() => "?");
        console.log(`  tag=${tagSel} name=${nameVal} menge=${mengeVal} status=${statusVal}`);
      }
    }
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
}
main().catch((e) => { console.error(e); process.exit(2); });
