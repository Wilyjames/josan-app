// Retente la saisie Soll/Preis de SIM-C (code 150 = 8h / 60 EUR) : la
// premiere tentative n'a pas persiste (releve_apres_reload vide), tres
// probablement une ecriture coupee par le reload trop tot sous charge.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite, schreibungenAbwarten } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function attendreMaison(page) {
  const deadline = Date.now() + 90000;
  let h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  while (!h.haus && !h.profilwahl && !h.formular && Date.now() < deadline) {
    await page.waitForTimeout(500);
    h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  }
  return h;
}
async function listeFraiche(page) {
  let liste = []; let precedent = -1;
  for (let i = 0; i < 15; i++) {
    liste = await page.locator('[data-anker="projekte.projekt"]').evaluateAll((els) => els.map((e) => (e.textContent || "").trim()));
    if (liste.length > 0 && liste.length === precedent) break;
    precedent = liste.length;
    await page.waitForTimeout(2500);
  }
  return liste;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  const c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/projekte" });
  try {
    await attendreMaison(c.page);
    await navigieren(c.page, "/projekte");
    await listeFraiche(c.page);
    const carte = c.page.locator('[data-anker="projekte.projekt"]', { hasText: "SIM-C" }).first();
    r.trouve = await carte.count();
    await carte.click();
    await c.page.waitForTimeout(1200);
    const sollSection = c.page.locator('[data-anker="projekte.soll"]').locator("xpath=ancestor::section").first();
    const col = sollSection.locator("thead th", { hasText: /^150$/ });
    const idx = await col.evaluate((el) => Array.from(el.parentElement.children).indexOf(el));
    r.idx = idx;
    const sollInput = sollSection.locator("tbody tr").nth(0).locator("td").nth(idx).locator("input");
    await sollInput.fill("8");
    await sollInput.blur();
    await schreibungenAbwarten(c.page, { timeoutMs: 20000 }).catch(() => {});
    await c.page.waitForTimeout(1000);
    const preisInput = sollSection.locator("tbody tr").nth(1).locator("td").nth(idx).locator("input");
    await preisInput.fill("60");
    await preisInput.blur();
    await schreibungenAbwarten(c.page, { timeoutMs: 20000 }).catch(() => {});
    await c.page.waitForTimeout(1500);
    r.releve_immediat = { soll: await sollInput.inputValue(), preis: await preisInput.inputValue() };

    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await attendreMaison(c.page);
    await navigieren(c.page, "/projekte");
    await listeFraiche(c.page);
    const carte2 = c.page.locator('[data-anker="projekte.projekt"]', { hasText: "SIM-C" }).first();
    await carte2.click();
    await c.page.waitForTimeout(1200);
    const sollSection2 = c.page.locator('[data-anker="projekte.soll"]').locator("xpath=ancestor::section").first();
    const idx2 = await sollSection2.locator("thead th", { hasText: /^150$/ }).evaluate((el) => Array.from(el.parentElement.children).indexOf(el));
    r.releve_apres_reload = {
      soll: await sollSection2.locator("tbody tr").nth(0).locator("td").nth(idx2).locator("input").inputValue(),
      preis: await sollSection2.locator("tbody tr").nth(1).locator("td").nth(idx2).locator("input").inputValue(),
    };
    await c.page.screenshot({ path: join(dossierPreuve("S023-S026-COMMUN"), "s024-SIM-C-retry-apres-reload.png") }).catch(() => {});
  } catch (e) { r.erreur = e.message; r.stack = e.stack; }
  finally { await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  const pfad = join(dossierPreuve("chap5-journal"), `S024-SIMC-RETRY-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
